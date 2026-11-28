// Structural checks on the built files — no browser needed.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const PUBLIC = new URL("../../public/", import.meta.url).pathname;
const html = readFileSync(join(PUBLIC, "index.html"), "utf8");
const mainJs = readFileSync(join(PUBLIC, "main.js"), "utf8");

const attrValues = (attr) => [...html.matchAll(new RegExp(`${attr}="([^"]+)"`, "g"))].map((m) => m[1]);
const ids = new Set(attrValues("id"));

test("every local file referenced by href/src exists", () => {
  const local = [...attrValues("href"), ...attrValues("src")].filter(
    (u) => !/^(https?:|mailto:|tel:|#)/.test(u),
  );
  assert.ok(local.length > 0, "expected some local assets");
  for (const path of local) {
    assert.ok(existsSync(join(PUBLIC, path)), `missing file: ${path}`);
  }
});

test("every in-page #anchor points at an existing id", () => {
  const anchors = attrValues("href").filter((u) => u.startsWith("#") && u.length > 1);
  assert.ok(anchors.length > 0);
  for (const a of anchors) assert.ok(ids.has(a.slice(1)), `no element with id="${a.slice(1)}"`);
});

test("has title, description and social preview tags", () => {
  assert.match(html, /<title>[^<]*Xaerofly[^<]*<\/title>/);
  assert.match(html, /<meta name="description" content="[^"]{50,160}">/);
  assert.match(html, /<meta property="og:title" content="[^"]+">/);
  assert.match(html, /<meta name="viewport" content="width=device-width/);
});

test("TELEGRAM_BOT is empty or a valid Telegram bot username", () => {
  const m = mainJs.match(/const TELEGRAM_BOT = "([^"]*)";/);
  assert.ok(m, "TELEGRAM_BOT constant not found in main.js");
  const name = m[1];
  // Telegram: 5–32 chars, letters/digits/underscores, bot usernames end in "bot".
  if (name) assert.match(name, /^[A-Za-z][A-Za-z0-9_]{3,30}[Bb][Oo][Tt]$/, `invalid bot username: ${name}`);
});

test("example messages match the bot's format (one WAIT, one BUY)", () => {
  // Keep in sync with formatPrediction() in the bot repo.
  for (const line of [
    "Recommendation: ❌ <b>WAIT</b>",
    "Recommendation: ✅ <b>BUY</b>",
    "chance of a ≥5% drop before departure",
    "chance within the next 7 days",
  ]) {
    assert.ok(html.includes(line), `example is missing: ${line}`);
  }
  assert.ok(html.includes("illustrative"), "example must be labelled as illustrative");
});

test("no leftover features from the old design", () => {
  for (const word of ["/watch", "/unwatch", "alert"]) {
    assert.ok(!html.toLowerCase().includes(word), `unexpected "${word}" in page`);
  }
});
