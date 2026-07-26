import type { Metadata } from "next";
import { getGaId, getGscVerification, getSiteUrl } from "@/lib/site";

const siteUrl = getSiteUrl();
const gaId = getGaId();
const gsc = getGscVerification();

export const metadata: Metadata = {
  title: "TechPicked — Smart Tech Buying Guides",
  description:
    "Expert-picked tech comparisons and buying guides. Find the best gear for your needs, backed by research.",
  metadataBase: new URL(siteUrl),
  verification: gsc ? { google: gsc } : undefined,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        {gaId ? (
          <>
            <script async src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`} />
            <script
              dangerouslySetInnerHTML={{
                __html: `window.dataLayer = window.dataLayer || [];function gtag(){dataLayer.push(arguments);}gtag('js', new Date());gtag('config', '${gaId}');`,
              }}
            />
          </>
        ) : null}
      </head>
      <body className="antialiased">{children}</body>
    </html>
  );
}
