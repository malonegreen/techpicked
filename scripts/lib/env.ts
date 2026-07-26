import { config } from "dotenv";
import path from "path";

const ROOT = path.resolve(__dirname, "../..");

config({ path: path.join(ROOT, ".env") });

export function requireEnv(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

export function optionalEnv(name: string): string | undefined {
  const value = process.env[name]?.trim();
  return value || undefined;
}

export const ROOT_DIR = ROOT;
export const ARTICLES_DIR = path.join(ROOT, "content", "articles");
export const DATA_DIR = path.join(ROOT, "data");
export const STATE_FILE = path.join(DATA_DIR, "state.json");
