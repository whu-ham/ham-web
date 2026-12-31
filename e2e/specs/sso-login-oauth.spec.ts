/**
 * @author Claude
 * @version 1.0
 * @date 2026/12/8 12:19:34
 *
 * Verifies that OAuth parameters survive a signed-out browser login and
 * reach the consent API intact for DCR and CIMD client identifiers.
 */
import { expect, test } from '../fixtures/index.ts';
import { setupStub } from '../stub/control.ts';
import { SsoAuthorizePage } from '../pages/index.ts';
import { REDIRECT_URI } from '../fixtures/data.ts';

test.describe('SSO login request preservation', () => {
	for (const clientId of [
		'dyn_test_client',
		'https://client.example/vendor%2Fmodule/client.json',
	]) {
		test(`carries OAuth parameters through sign-in for ${clientId}`, async ({
			anonPage,
		}) => {
			await setupStub({ qrState: 'CONFIRMED' });
			const redirectUri =
				'https://example.com/callback?tenant=a%2Fb&channel=web';
			const query = new URLSearchParams({
				client_id: clientId,
				redirect_uri: redirectUri,
				scope: 'identity mcp',
				state: 'state+/=&',
				code_challenge: 'xTYRBLTDt1gS3-rw_3FBVafZ0iNg9bZYBbG8fRPvkEs',
				code_challenge_method: 'S256',
				nonce: ' client+nonce/= ',
				unrelated: 'ignore-this',
			});
			const infoRequest = anonPage.waitForRequest(
				(req) =>
					req.method() === 'POST' &&
					new URL(req.url()).pathname === '/api/sso/consent/info'
			);

			await anonPage.goto(`/sso-authorize?${query}`);
			const request = await infoRequest;
			expect(request.postDataJSON()).toEqual({
				client_id: clientId,
				redirect_uri: redirectUri,
				scope: ['identity', 'mcp'],
				state: query.get('state'),
				code_challenge: query.get('code_challenge'),
				code_challenge_method: 'S256',
				nonce: query.get('nonce'),
			});
			expect(new URL(anonPage.url()).searchParams.has('unrelated')).toBe(false);
			await expect(
				new SsoAuthorizePage(anonPage).authorizeButton
			).toBeVisible();
			expect(
				(await anonPage.context().cookies()).find(
					(cookie) => cookie.name === 'ham_session'
				)?.value
			).toBe('e2e-session');
		});
	}

	test('rejects ambiguous OAuth parameters before login', async ({
		anonPage,
	}) => {
		const query = new URLSearchParams({
			client_id: 'dyn_test_client',
			redirect_uri: REDIRECT_URI,
			code_challenge: 'first',
		});
		query.append('code_challenge', 'second');
		await anonPage.goto(`/sso-authorize?${query}`);
		await expect(new SsoAuthorizePage(anonPage).invalidTitle).toBeVisible();
	});
});
