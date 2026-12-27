// Static loopback server for Windows development. No runtime packages required.
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname } from "node:path";

const base = "/prescription-tracker/";
const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css",
  ".js": "text/javascript",
  ".webmanifest": "application/manifest+json",
  ".png": "image/png",
  ".svg": "image/svg+xml"
};

const server = createServer(async (request, response) => {
  const path = request.url.split("?")[0];
  if (path === "/" || path === base.slice(0, -1)) {
    response.writeHead(302, { Location: base }).end();
    return;
  }
  const file = path.slice(base.length) || "index.html";
  const type = types[extname(file)];
  if (path.startsWith(base) && /^(icons\/)?[\w-]+\.[a-z]+$/.test(file) && type) {
    try {
      const data = await readFile(new URL("./docs/" + file, import.meta.url));
      response.writeHead(200, { "Content-Type": type, "Cache-Control": "no-cache" }).end(data);
      return;
    } catch {
      // Missing asset.
    }
  }
  response.writeHead(404).end();
});

server.listen(4173, "127.0.0.1", () => {
  console.log("Prescriptions running at http://127.0.0.1:4173" + base);
});
