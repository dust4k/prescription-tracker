import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const root = new URL("../docs/", import.meta.url);

test("standalone manifest and icons work under a project path", async () => {
  const manifest = JSON.parse(await readFile(new URL("manifest.webmanifest", root)));
  assert.equal(manifest.name, "Prescriptions");
  assert.equal(manifest.short_name, "Meds");
  assert.equal(manifest.display, "standalone");
  for (const path of [manifest.start_url, manifest.scope, manifest.id]) {
    assert.equal(new URL(path, root).href, root.href);
  }
  for (const size of ["192x192", "512x512"]) {
    assert.ok(manifest.icons.some(icon => icon.sizes === size && !icon.purpose));
  }
  const html = await readFile(new URL("index.html", root), "utf8");
  const touch = html.match(/rel="apple-touch-icon" href="([^"]+)"/)[1];
  for (const { src, sizes } of [...manifest.icons, { src: touch, sizes: "180x180" }]) {
    const url = new URL(src, root);
    assert.ok(url.href.startsWith(root.href));
    const png = await readFile(url);
    assert.equal(png.toString("hex", 0, 8), "89504e470d0a1a0a");
    assert.equal(png.readUInt32BE(16) + "x" + png.readUInt32BE(20), sizes);
  }
});
