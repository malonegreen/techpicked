/**
 * Submit URL(s) to IndexNow (Bing/Yandex) for faster indexing.
 *
 * Usage:
 *   npm run indexnow -- /phones/best-budget-smartphones-2026
 *   npm run indexnow -- --from-state   # uses lastSlug from data/state.json
 *
 * Env:
 *   NEXT_PUBLIC_SITE_URL  (required)
 *   INDEXNOW_KEY          (optional; generated & stored in public/<key>.txt)
 */

import crypto from "crypto";
import fs from "fs";
import path from "path";
import { optionalEnv, ROOT_DIR, STATE_FILE } from "./lib/env";
import { config } from "dotenv";

config({ path: path.join(ROOT_DIR, ".env") });

function getSiteUrl(): string {
  const url = optionalEnv("NEXT_PUBLIC_SITE_URL") || "https://techpicked.com";
  return url.replace(/\/$/, "");
}

function ensureIndexNowKey(): string {
  const fromEnv = optionalEnv("INDEXNOW_KEY");
  if (fromEnv) {
    const keyFile = path.join(ROOT_DIR, "public", `${fromEnv}.txt`);
    if (!fs.existsSync(keyFile)) {
      fs.mkdirSync(path.dirname(keyFile), { recursive: true });
      fs.writeFileSync(keyFile, fromEnv, "utf-8");
    }
    return fromEnv;
  }

  // Reuse existing key file if present
  const publicDir = path.join(ROOT_DIR, "public");
  fs.mkdirSync(publicDir, { recursive: true });
  const existing = fs
    .readdirSync(publicDir)
    .find((f) => /^[a-f0-9]{32}\.txt$/i.test(f));
  if (existing) return existing.replace(/\.txt$/i, "");

  const key = crypto.randomBytes(16).toString("hex");
  fs.writeFileSync(path.join(publicDir, `${key}.txt`), key, "utf-8");
  console.log(`Created IndexNow key file: public/${key}.txt`);
  console.log("Set INDEXNOW_KEY in .env / GitHub Secrets to reuse this key.");
  return key;
}

async function submit(urls: string[]): Promise<void> {
  const host = new URL(getSiteUrl()).host;
  const key = ensureIndexNowKey();
  const keyLocation = `${getSiteUrl()}/${key}.txt`;

  const body = {
    host,
    key,
    keyLocation,
    urlList: urls,
  };

  const res = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify(body),
  });

  // 200/202 = accepted; 422 often means key not yet crawled
  console.log(`IndexNow status: ${res.status}`);
  if (!res.ok) {
    const text = await res.text();
    console.warn(text.slice(0, 400));
  } else {
    console.log(`Submitted ${urls.length} URL(s):`);
    for (const u of urls) console.log(`  ${u}`);
  }
}

async function main() {
  const args = process.argv.slice(2);
  const site = getSiteUrl();
  let paths: string[] = [];

  if (args.includes("--from-state")) {
    if (!fs.existsSync(STATE_FILE)) {
      throw new Error("No state.json — nothing to submit");
    }
    const state = JSON.parse(fs.readFileSync(STATE_FILE, "utf-8")) as {
      lastCategory?: string;
      lastSlug?: string;
    };
    if (!state.lastCategory || !state.lastSlug) {
      throw new Error("state.json missing lastCategory/lastSlug");
    }
    paths.push(`/${state.lastCategory}/${state.lastSlug}`);
  } else {
    paths = args.filter((a) => !a.startsWith("--"));
  }

  if (paths.length === 0) {
    console.log("Usage: npm run indexnow -- /category/slug");
    console.log("       npm run indexnow -- --from-state");
    process.exit(1);
  }

  const urls = paths.map((p) => {
    const normalized = p.startsWith("http")
      ? p
      : `${site}${p.startsWith("/") ? p : `/${p}`}`;
    return normalized;
  });

  await submit(urls);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
