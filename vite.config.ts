import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { Readable } from 'node:stream';
import type { ReadableStream as WebReadableStream } from 'node:stream/web';

// Dev only: serve the Vercel function in api/chat.ts from the Vite dev server,
// so `npm run dev` works without the Vercel CLI. On Vercel, the api/ folder is deployed as-is.
function localApi(): Plugin {
  return {
    name: 'local-api',
    apply: 'serve',
    configureServer(server) {
      // Expose non-VITE_ vars (e.g. GEMINI_API_KEY from .env.local) to the server-side function only.
      Object.assign(process.env, loadEnv(server.config.mode, process.cwd(), ''));

      server.middlewares.use('/api/chat', async (req, res) => {
        try {
          if (req.method !== 'POST') {
            res.statusCode = 405;
            return res.end();
          }
          const { POST } = await server.ssrLoadModule('/api/chat.ts');
          const chunks: Buffer[] = [];
          for await (const c of req) chunks.push(c as Buffer);
          const request = new Request('http://localhost/api/chat', {
            method: 'POST',
            headers: { 'content-type': 'application/json', 'x-forwarded-for': req.socket.remoteAddress || 'local' },
            body: Buffer.concat(chunks),
          });
          const response: Response = await POST(request);
          res.statusCode = response.status;
          response.headers.forEach((v, k) => res.setHeader(k, v));
          if (response.body) Readable.fromWeb(response.body as unknown as WebReadableStream).pipe(res);
          else res.end();
        } catch (err) {
          console.error(err);
          res.statusCode = 500;
          res.end(JSON.stringify({ error: 'Local API error' }));
        }
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), localApi()],
  // three.js is one lazily loaded chunk (~130 kB gzip); that's expected.
  build: { chunkSizeWarningLimit: 600 },
});
