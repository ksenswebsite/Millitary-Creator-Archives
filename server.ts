import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  extractSlugFromRequestUrl,
  fetchPublishedPublicationForSeo,
  injectSeoMetaIntoHtml,
} from './src/lib/seoServer.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

function resolveOrigin(req: express.Request): string {
  if (process.env.APP_URL && process.env.APP_URL.startsWith('http')) {
    return process.env.APP_URL;
  }
  const protoHeader = req.headers['x-forwarded-proto'];
  const proto = Array.isArray(protoHeader)
    ? protoHeader[0]
    : (protoHeader || req.protocol || 'http').split(',')[0].trim();
  const host = req.get('x-forwarded-host') || req.get('host') || `localhost:${PORT}`;
  return `${proto}://${host}`;
}

async function startServer() {
  const app = express();
  app.set('trust proxy', true);

  let vite: Awaited<ReturnType<typeof import('vite')['createServer']>> | null = null;

  if (!isProduction) {
    const { createServer } = await import('vite');
    vite = await createServer({
      server: {
        middlewareMode: true,
        hmr: false,
      },
      plugins: [
        {
          name: 'disable-hmr-client-ws',
          enforce: 'post',
          transform(code, id) {
            if (id.replace(/\\/g, '/').endsWith('/vite/dist/client/client.mjs')) {
              return code.replace(
                /const transport = normalizeModuleRunnerTransport\(\(\(\) => \{[\s\S]*?\}\)\(\)\);/,
                'const transport = normalizeModuleRunnerTransport({ async connect() {}, async disconnect() {}, send() {} });'
              );
            }
          },
        },
      ],
      appType: 'custom',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(
      express.static(distDir, {
        index: false,
      })
    );
  }

  // Dynamic SEO HTML response for SPA & /konten share links
  app.get('*', async (req, res, next) => {
    const reqPath = req.path;
    if (reqPath.startsWith('/api/')) {
      return next();
    }

    try {
      const origin = resolveOrigin(req);
      const rawUrl = req.originalUrl;

      let templateHtml = '';
      if (!isProduction && vite) {
        const indexHtmlPath = path.resolve(__dirname, 'index.html');
        const rawTemplate = fs.readFileSync(indexHtmlPath, 'utf-8');
        templateHtml = await vite.transformIndexHtml(rawUrl, rawTemplate);
      } else {
        const distHtmlPath = path.resolve(__dirname, 'dist', 'index.html');
        templateHtml = fs.readFileSync(distHtmlPath, 'utf-8');
      }

      const slug = extractSlugFromRequestUrl(rawUrl);
      const publication = slug ? await fetchPublishedPublicationForSeo(slug) : null;
      const finalHtml = injectSeoMetaIntoHtml(templateHtml, origin, rawUrl, publication);

      res
        .status(200)
        .set('Content-Type', 'text/html; charset=utf-8')
        .send(finalHtml);
    } catch (err) {
      next(err);
    }
  });

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
