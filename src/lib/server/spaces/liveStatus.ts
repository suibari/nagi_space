import type { SpaceLifecycle } from './lifecycle';
import type { SpaceRepository } from './repository';

/** Nagi Web クライアントの origin。開催状況の CORS はここだけに許可する（LIFE-10）。 */
export const NAGI_WEB_ORIGIN = 'https://nagi.suibari.com';

/** 開催中のパブリック Space が1つでもあるか。期限を過ぎたものは数えずに終える（LIFE-09）。 */
export async function hasLivePublicSpace(
	spaces: Pick<SpaceRepository, 'listLivePublic'>,
	lifecycle: Pick<SpaceLifecycle, 'enforce'>
): Promise<boolean> {
	for (const space of await spaces.listLivePublic()) {
		if (space.kind === 'public' && (await lifecycle.enforce(space))) return true;
	}
	return false;
}

export function liveStatusHeaders(origin: string | null): Record<string, string> {
	const headers: Record<string, string> = {
		'cache-control': 'public, max-age=30',
		vary: 'Origin'
	};
	if (origin === NAGI_WEB_ORIGIN) headers['access-control-allow-origin'] = origin;
	return headers;
}
