-- 通知1回を重み付きで足す（reduce-agent-sync-requests design D3）。space-agent の同期の間隔が
-- 3秒と60秒で変わっても、平均と「上限に達していた時間」が偏らないよう、3秒を1つとして数える。
-- 既定値を付けるので、この適用より前のコード（引数2つ）からもそのまま呼べる。

drop function if exists nagi_space.bot_usage_sample(integer, integer);

create or replace function nagi_space.bot_usage_sample(
	p_used integer,
	p_max integer,
	p_weight integer default 1
) returns void
language plpgsql security definer set search_path = nagi_space as $$
declare
	used integer := greatest(0, least(coalesce(p_used, 0), greatest(coalesce(p_max, 0), 0)));
	resting boolean := coalesce(p_max, 0) <= 0;
	w integer := greatest(1, least(coalesce(p_weight, 1), 30));
begin
	if random() < 0.001 then
		delete from bot_usage_hourly where hour < now() - bot_usage_retention();
	end if;
	insert into bot_usage_hourly as b (
		hour, samples, used_sum, used_peak, full_samples, resting_samples, max_sessions
	) values (
		date_trunc('hour', now()),
		case when resting then 0 else w end,
		case when resting then 0 else used * w end,
		case when resting then 0 else used end,
		case when not resting and used >= p_max then w else 0 end,
		case when resting then w else 0 end,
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

revoke all on function nagi_space.bot_usage_sample(integer, integer, integer) from public;
grant execute on function nagi_space.bot_usage_sample(integer, integer, integer) to nagi_space_api;

-- PostgREST に関数の引数が増えたことを知らせる（再起動しなくてよい）
notify pgrst, 'reload schema';
