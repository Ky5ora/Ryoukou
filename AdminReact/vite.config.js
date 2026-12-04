import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const projectDir = path.dirname(fileURLToPath(import.meta.url));
const adminDir = path.resolve(projectDir, '../Admin');
const adminDirectories = ['assets', 'css', 'html', 'js'];
const contentTypes = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp'
};

function serveAdminFiles() {
  let productionBuild = false;

  return {
    name: 'serve-admin-files',
    configResolved(config) {
      productionBuild = config.command === 'build';
    },
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (!req.url || !req.url.startsWith('/admin/')) return next();
        if (req.method !== 'GET' && req.method !== 'HEAD') return next();

        let relativePath;
        try {
          relativePath = decodeURIComponent(new URL(req.url, 'http://localhost').pathname.slice('/admin/'.length));
        } catch {
          res.statusCode = 400;
          res.end('Bad Request');
          return;
        }

        if (!adminDirectories.includes(relativePath.split(/[\\/]/)[0])) return next();

        const filePath = path.resolve(adminDir, relativePath);
        const resolvedPath = path.relative(adminDir, filePath);
        if (resolvedPath.startsWith('..') || path.isAbsolute(resolvedPath)) {
          res.statusCode = 403;
          res.end('Forbidden');
          return;
        }

        fs.stat(filePath, (error, stats) => {
          if (error || !stats.isFile()) {
            res.statusCode = 404;
            res.end('Not Found');
            return;
          }

          res.setHeader('Content-Type', contentTypes[path.extname(filePath).toLowerCase()] || 'application/octet-stream');
          res.setHeader('X-Content-Type-Options', 'nosniff');
          if (req.method === 'HEAD') {
            res.end();
            return;
          }

          const stream = fs.createReadStream(filePath);
          stream.on('error', (streamError) => {
            server.config.logger.error(`Unable to serve ${filePath}: ${streamError.message}`);
            if (!res.headersSent) res.statusCode = 500;
            res.end();
          });
          stream.pipe(res);
        });
      });
    },
    closeBundle() {
      if (!productionBuild) return;
      const outputDir = path.resolve(projectDir, 'dist', 'admin');
      for (const directory of adminDirectories) {
        fs.cpSync(path.resolve(adminDir, directory), path.resolve(outputDir, directory), { recursive: true });
      }
    }
  };
}

export default defineConfig({
  plugins: [react(), serveAdminFiles()],
  server: { port: 5173, open: true },
  build: { outDir: 'dist' }
});
