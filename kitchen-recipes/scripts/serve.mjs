import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve('dist', 'kitchen-recipes');
const contentTypes = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.webmanifest': 'application/manifest+json',
};

http.createServer((req, res) => {
  const url = new URL(req.url, 'http://localhost');
  const pathname = url.pathname.replace(/^\/+/, '/');
  let file = path.resolve(root, '.' + pathname);
  if (file !== root && !file.startsWith(root + path.sep)) {
    res.writeHead(404);
    return res.end('Not found');
  }

  if (fs.statSync(file, { throwIfNoEntry: false })?.isDirectory()) {
    file = path.join(file, 'index.html');
    if (!pathname.endsWith('/') && fs.statSync(file, { throwIfNoEntry: false })?.isFile()) {
      res.writeHead(307, { Location: pathname + '/' + url.search });
      return res.end();
    }
  }
  if (!fs.statSync(file, { throwIfNoEntry: false })?.isFile()) {
    res.writeHead(404);
    return res.end('Not found');
  }

  res.setHeader('Content-Type', contentTypes[path.extname(file)] || 'application/octet-stream');
  fs.createReadStream(file).pipe(res);
}).listen(4173, '127.0.0.1', () => console.log('http://127.0.0.1:4173'));
