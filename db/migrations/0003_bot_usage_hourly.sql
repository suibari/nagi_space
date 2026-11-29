-- botたんの利用状況の1時間ごとの集計（OPS-03、add-operator-usage-dashboard design D3）。
-- アカウントと Space を特定する列は持たない。90日より古い行は返さず、まれに消す。

create table if not exists nagi_space.bot_usage_hourly (
	hour timestamptz primary key,
	samples integer not null default 0,
	used_sum integer not null default 0,
	used_peak integer not null default 0,
	full_samples integer not null default 0,
	resting_samples integer not null default 0,
	max_sessions integer not null default 0,
	busy_rejections_bot_space integer not null default 0,
	busy_rejections_invite integer not null default 0
);

revoke all on nagi_space.bot_usage_hourly from public;

create or replace function nagi_space.bot_usage_retention() returns interval
language sql immutable as $$ select interval '90 days' $$;

-- space-agent の通知1回分を、今の時の行に足す。上限が0なら convo に届かない（BOT-06）として数える。
create or replace function nagi_space.bot_usage_sample(p_used integer, p_max integer) returns void
language plpgsql security definer set search_path = nagi_space as $$
declare
	used integer := greatest(0, least(coalesce(p_used, 0), greatest(coalesce(p_max, 0), 0)));
	resting boolean := coalesce(p_max, 0) <= 0;
begin
	if random() < 0.001 then
		delete from bot_usage_hourly where hour < now() - bot_usage_retention();
	end if;
	insert into bot_usage_hourly as b (
		hour, samples, used_sum, used_peak, full_samples, resting_samples, max_sessions
	) values (
		date_trunc('hour', now()),
		case when resting then 0 else 1 end,
		case when resting then 0 else used end,
		case when resting then 0 else used end,
		case when not resting and used >= p_max then 1 else 0 end,
		case when resting then 1 else 0 end,
		greatest(coalesce(p_max, 0), 0)
	)
	on conflict (hour) do update set
		samples = b.samples + excluded.samples,
		used_sum = b.used_sum + excluded.used_sum,
		used_peak = greatest(b.used_peak, excluded.used_peak),
		full_samples = b.full_samples + excluded.full_samples,
		resting_samples = b.resting_samples + excluded.resting_samples,
		max_sessions = greatest(b.max_sessions, excluded.max_sessions);
end;
$$;

-- 「いっぱい」で断った回数を1足す。p_kind は bot_space か invite。
create or replace function nagi_space.bot_usage_reject(p_kind text) returns void
language plpgsql security definer set search_path = nagi_space as $$
begin
	if p_kind not in ('bot_space', 'invite') then
		raise exception 'unknown rejection kind: %', p_kind;
	end if;
	insert into bot_usage_hourly as b (hour, busy_rejections_bot_space, busy_rejections_invite)
	values (
		date_trunc('hour', now()),
		case when p_kind = 'bot_space' then 1 else 0 end,
		case when p_kind = 'invite' then 1 else 0 end
	)
	on conflict (hour) do update set
		busy_rejections_bot_space = b.busy_rejections_bot_space + excluded.busy_rejections_bot_space,
		busy_rejections_invite = b.busy_rejections_invite + excluded.busy_rejections_invite;
end;
$$;

create or replace function nagi_space.bot_usage_list(p_since timestamptz)
returns setof nagi_space.bot_usage_hourly
language sql stable security definer set search_path = nagi_space as $$
	select * from bot_usage_hourly
	where hour >= greatest(p_since, date_trunc('hour', now() - bot_usage_retention()))
	order by hour;
$$;

revoke all on function
	nagi_space.bot_usage_sample(integer, integer),
	nagi_space.bot_usage_reject(text),
	nagi_space.bot_usage_list(timestamptz)
from public;
grant execute on function
	nagi_space.bot_usage_sample(integer, integer),
	nagi_space.bot_usage_reject(text),
	nagi_space.bot_usage_list(timestamptz)
to nagi_space_api;
