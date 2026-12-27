import { afterEach, describe, expect, it, vi } from 'vitest';
import { buildClientMetadata, createOAuthClient, isLoopbackOrigin } from './client';
import { OAUTH_SCOPE } from './scope';

describe('isLoopbackOrigin', () => {
	it('http の 127.0.0.1 と [::1] だけをループバックとみなす', () => {
		expect(isLoopbackOrigin('http://127.0.0.1:5173')).toBe(true);
		expect(isLoopbackOrigin('http://[::1]:5173')).toBe(true);
		expect(isLoopbackOrigin('http://localhost:5173')).toBe(false);
		expect(isLoopbackOrigin('https://space.example.com')).toBe(false);
	});
});

describe('buildClientMetadata', () => {
	it('本番は private_key_jwt の confidential client にする', () => {
		const metadata = buildClientMetadata('https://space.example.com');
		expect(metadata).toMatchObject({
			client_id: 'https://space.example.com/oauth-client-metadata.json',
			redirect_uris: ['https://space.example.com/oauth/callback'],
			jwks_uri: 'https://space.example.com/jwks.json',
			token_endpoint_auth_method: 'private_key_jwt',
			scope: OAUTH_SCOPE,
			dpop_bound_access_tokens: true
		});
	});

	it('ローカル開発はループバッククライアントにし、スコープと callback を client_id に含める', () => {
		const metadata = buildClientMetadata('http://127.0.0.1:5173');
		const clientId = metadata.client_id ?? '';
		expect(clientId.startsWith('http://localhost')).toBe(true);
		const params = new URL(clientId).searchParams;
		expect(params.get('scope')).toBe(OAUTH_SCOPE);
		expect(params.get('redirect_uri')).toBe('http://127.0.0.1:5173/oauth/callback');
		expect(metadata.token_endpoint_auth_method).toBe('none');
	});
});

describe('createOAuthClient の送信先', () => {
	afterEach(() => vi.unstubAllGlobals());

	const PDS = 'https://pds.example.jp';
	const ISSUER = 'https://auth.example.jp';

	/** PDS と認可サーバーの応答を差し替えて authorize し、実際に送った URL を返す。 */
	async function authorize({ issuer = ISSUER, par = `${ISSUER}/par` } = {}) {
		const sent: string[] = [];
		vi.stubGlobal('fetch', async (input: Request | string | URL) => {
			const url = input instanceof Request ? input.url : String(input);
			sent.push(url);
			if (url === `${PDS}/.well-known/oauth-protected-resource`)
				return Response.json({ resource: PDS, authorization_servers: [issuer] });
			if (url === `${ISSUER}/.well-known/oauth-authorization-server`)
				return Response.json({
					issuer: ISSUER,
					authorization_endpoint: `${ISSUER}/authorize`,
					token_endpoint: `${ISSUER}/token`,
					pushed_authorization_request_endpoint: par,
					require_pushed_authorization_requests: true,
					client_id_metadata_document_supported: true,
					response_types_supported: ['code'],
					code_challenge_methods_supported: ['S256'],
					token_endpoint_auth_methods_supported: ['none'],
					dpop_signing_alg_values_supported: ['ES256']
				});
			return Response.json({ request_uri: 'urn:request:1', expires_in: 60 }, { status: 201 });
		});
		const store = { get: async () => undefined, set: async () => {}, del: async () => {} };
		const client = await createOAuthClient({
			origin: 'http://127.0.0.1:5173',
			stateStore: store,
			sessionStore: store,
			requestLock: async (_name, fn) => fn()
		});
		const result = await client.authorize(PDS).catch((cause: unknown) => cause);
		return { sent, result };
	}

	it('公開の認可サーバーには PAR を送って認可へ進む', async () => {
		const { sent, result } = await authorize();
		expect(sent.at(-1)).toBe(`${ISSUER}/par`);
		expect(result).toBeInstanceOf(URL);
	});

	it.each(['http://127.0.0.1:8795', 'http://[::1]:8795'])(
		'PDS が指した認可サーバーが %s なら、メタデータを取りに行かない',
		async (issuer) => {
			const { sent, result } = await authorize({ issuer });
			expect(sent.filter((url) => !url.startsWith(PDS))).toEqual([]);
			expect(result).toBeInstanceOf(Error);
		}
	);

	it.each(['http://127.0.0.1:8795/par', 'http://[::1]:8795/par', `${ISSUER}:8443/par`])(
		'PAR の送信先が %s なら送らない',
		async (par) => {
			const { sent, result } = await authorize({ par });
			expect(sent).toContain(`${ISSUER}/.well-known/oauth-authorization-server`);
			expect(sent).not.toContain(par);
			expect(result).toBeInstanceOf(Error);
		}
	);
});
