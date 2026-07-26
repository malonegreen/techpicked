/** Public site origin used for metadata, sitemap, and robots. */
export function getSiteUrl(): string {
  const fromEnv = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (fromEnv) return fromEnv.replace(/\/$/, "");

  const vercel = process.env.VERCEL_URL?.trim();
  if (vercel) {
    const host = vercel.replace(/\/$/, "");
    return host.startsWith("http") ? host : `https://${host}`;
  }

  return "https://techpicked.com";
}

export function getGaId(): string | undefined {
  const id = process.env.NEXT_PUBLIC_GA_ID?.trim();
  if (!id || id === "G-XXX") return undefined;
  return id;
}

export function getGscVerification(): string | undefined {
  return process.env.NEXT_PUBLIC_GSC_VERIFICATION?.trim() || undefined;
}
