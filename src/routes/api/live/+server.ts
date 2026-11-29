import { json } from '@sveltejs/kit';
import { getRuntime } from '#lib/server/runtime.ts';
import { hasLivePublicSpace, liveStatusHeaders } from '#lib/server/spaces/liveStatus.ts';
import type { RequestHandler } from './$types';

/** 開催中のパブリック Space があるかだけを返す（LIFE-10）。閲覧者によって答えを変えない。 */
export const GET: RequestHandler = async ({ request }) => {
	const { spaces, lifecycle } = await getRuntime();
	return json(
		{ live: await hasLivePublicSpace(spaces, lifecycle) },
		{ headers: liveStatusHeaders(request.headers.get('origin')) }
	);
};
