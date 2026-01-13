/**
 * Welcome to Cloudflare Workers! This is your first worker.
 *
 * - Run `npm run dev` in your terminal to start a development server
 * - Open a browser tab at http://localhost:8787/ to see your worker in action
 * - Run `npm run deploy` to publish your worker
 *
 * Bind resources to your worker in `wrangler.jsonc`. After adding bindings, a type definition for the
 * `Env` object can be regenerated with `npm run cf-typegen`.
 *
 * Learn more at https://developers.cloudflare.com/workers/
 */

export default {
	async fetch(request, env, ctx): Promise<Response> {
		// Extract prompt from query parameter or request body
		const url = new URL(request.url);
		let prompt = url.searchParams.get('prompt');

		// If no query parameter, try to get from JSON body (for POST requests)
		if (!prompt && request.method === 'POST') {
			try {
				const body = (await request.json()) as { prompt?: string };
				prompt = body.prompt || null;
			} catch {
				// If body parsing fails, continue with prompt as null
			}
		}

		// Default prompt if none provided
		if (!prompt) {
			return new Response(
				JSON.stringify({ error: 'Prompt is required. Provide it via ?prompt=... query parameter or JSON body: {"prompt": "..."}' }),
				{
					status: 400,
					headers: { 'content-type': 'application/json' },
				}
			);
		}

		const inputs = {
			prompt: prompt,
		};

		const response = await env.AI.run('@cf/bytedance/stable-diffusion-xl-lightning', inputs);

		return new Response(response, {
			headers: {
				'content-type': 'image/jpg',
			},
		});
	},
} satisfies ExportedHandler<Env>;
