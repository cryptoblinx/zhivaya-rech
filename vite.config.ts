import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv, type Plugin } from 'vite'

// Runs functions/api/chat.js under `vite dev` so the tutor works locally; in production Cloudflare Pages serves it.
function pagesFunctionsDev(): Plugin {
  let env: Record<string, unknown> = {}
  const kv = new Map<string, string>()
  const devKv = { get: async (k: string) => kv.get(k) ?? null, put: async (k: string, v: string) => void kv.set(k, v) }
  return {
    name: 'pages-functions-dev',
    apply: 'serve',
    async configResolved(config) {
      // @ts-expect-error plain JS helper that makes .env.local win over stale system-wide keys
      await import('./scripts/env.mjs')
      env = { ...loadEnv(config.mode, config.root, ''), SYNC: devKv }
    },
    configureServer(server) {
      server.middlewares.use('/api', async (req, res, next) => {
        const name = req.url?.split('?')[0].replace(/^\//, '')
        const method = req.method ?? 'GET'
        if (!name || !/^[a-z]+$/.test(name)) return next()
        try {
          const mod = await server.ssrLoadModule(`/functions/api/${name}.js`)
          const handler = mod[`onRequest${method[0]}${method.slice(1).toLowerCase()}`]
          if (!handler) return next()
          const chunks: Buffer[] = []
          for await (const c of req) chunks.push(c as Buffer)
          const request = new Request(`http://localhost/api/${name}`, {
            method,
            headers: { 'content-type': req.headers['content-type'] ?? 'application/json' },
            body: method === 'GET' || method === 'HEAD' ? undefined : Buffer.concat(chunks),
          })
          const response: Response = await handler({ request, env })
          res.statusCode = response.status
          response.headers.forEach((v, k) => res.setHeader(k, v))
          if (response.body) for await (const c of response.body as unknown as AsyncIterable<Uint8Array>) res.write(c)
          res.end()
        } catch (e) {
          next(e)
        }
      })
    },
  }
}

// Dev only: inside Phone Sim (served on :5300) load its bridge so touches, keyboard and the console reach the simulator.
function phoneSimBridge(): Plugin {
  return {
    name: 'phone-sim-bridge',
    apply: 'serve',
    transformIndexHtml: () => [{
      tag: 'script',
      injectTo: 'head-prepend',
      children: `if (window.parent !== window) document.write('<script src="http://127.0.0.1:5300/sim-bridge.js"><\\/script>')`,
    }],
  }
}

// https://vite.dev/config/
export default defineConfig({
  // Relative paths let the built app run from any folder or subpath (HashRouter keeps the URL path fixed).
  base: "./",
  plugins: [react(), pagesFunctionsDev(), phoneSimBridge()],
})
