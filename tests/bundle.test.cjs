"use strict";

const { test } = require("node:test");
const assert = require("node:assert/strict");
const { execFileSync } = require("node:child_process");
const { mkdtempSync, readFileSync, rmSync } = require("node:fs");
const { tmpdir } = require("node:os");
const { join, resolve } = require("node:path");

const root = resolve(__dirname, "..");
const lineEndings = text => text.replace(/\r\n/g, "\n");

test("CryptoLab.html ở thư mục gốc khớp bản build từ mã nguồn", () => {
  const folder = mkdtempSync(join(tmpdir(), "cryptolab-"));
  try {
    const target = join(folder, "CryptoLab.html");
    execFileSync(process.execPath, [join(root, "tools", "build.mjs"), target], { stdio: "pipe" });
    const rebuilt = lineEndings(readFileSync(target, "utf8"));
    const committed = lineEndings(readFileSync(join(root, "CryptoLab.html"), "utf8"));
    assert.ok(rebuilt === committed, "CryptoLab.html đã cũ. Chạy `npm run build` rồi commit lại.");
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
});

test("Mọi tệp mã nguồn trong index.html đều tồn tại", () => {
  const html = readFileSync(join(root, "index.html"), "utf8");
  const sources = Array.from(html.matchAll(/<script src="(src\/[a-z-]+\.js)"><\/script>/g), match => match[1]);
  assert.ok(sources.length >= 10);
  for (const source of sources) assert.doesNotThrow(() => readFileSync(join(root, source)), source);
});
