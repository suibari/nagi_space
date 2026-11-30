import { renderSpaceOg } from '#lib/server/og.ts';
import { getRuntime } from '#lib/server/runtime.ts';
import { isSpaceId } from '#lib/server/spaces/model.ts';
import type { RequestHandler } from './$types';

/**
 * Space の OGP 画像（LOOK-04）。パブリックSpace だけタイトルとホストを入れ、botたんSpace と
 * 存在しない Space は、Space 固有の情報を含まない共通の画像にする。
 */
export const GET: RequestHandler = async ({ params }) => {
	const id = params.id.replace(/\.png$/, '');
	const { spaces } = await getRuntime();
	const space = isSpaceId(id) ? await spaces.get(id) : undefined;
	return renderSpaceOg(space);
};
