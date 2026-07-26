import fs from "fs";
import path from "path";
import { optionalEnv, ROOT_DIR } from "./env";

/**
 * Generate a hero image with Gemini (Imagen) when GEMINI_API_KEY is set.
 * Returns a public path like /heroes/<slug>.png, or undefined if unavailable.
 */
export async function generateHeroImage(args: {
  slug: string;
  title: string;
  categoryName: string;
}): Promise<string | undefined> {
  const apiKey = optionalEnv("GEMINI_API_KEY");
  if (!apiKey) {
    console.log("GEMINI_API_KEY not set — skipping hero image");
    return undefined;
  }

  const prompt = `Clean editorial product photography style hero image for a tech buying guide titled "${args.title}". Category: ${args.categoryName}. Soft gradient background, modern tech products arranged neatly, no text, no logos, no watermarks, photorealistic, wide 16:9 composition.`;

  try {
    const model = process.env.GEMINI_IMAGE_MODEL?.trim() || "gemini-2.5-flash-image";
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          responseModalities: ["TEXT", "IMAGE"],
        },
      }),
    });

    if (!res.ok) {
      const body = await res.text();
      console.warn(`Hero image generation failed (${res.status}): ${body.slice(0, 200)}`);
      return undefined;
    }

    const data = (await res.json()) as {
      candidates?: {
        content?: {
          parts?: { inlineData?: { mimeType?: string; data?: string } }[];
        };
      }[];
    };

    const part = data.candidates?.[0]?.content?.parts?.find((p) => p.inlineData?.data);
    const b64 = part?.inlineData?.data;
    const mime = part?.inlineData?.mimeType ?? "image/png";
    if (!b64) {
      console.warn("Hero image: no image data in Gemini response");
      return undefined;
    }

    const ext = mime.includes("jpeg") || mime.includes("jpg") ? "jpg" : "png";
    const dir = path.join(ROOT_DIR, "public", "heroes");
    fs.mkdirSync(dir, { recursive: true });
    const filename = `${args.slug}.${ext}`;
    const filePath = path.join(dir, filename);
    fs.writeFileSync(filePath, Buffer.from(b64, "base64"));
    console.log(`Hero image saved: public/heroes/${filename}`);
    return `/heroes/${filename}`;
  } catch (err) {
    console.warn("Hero image error:", err);
    return undefined;
  }
}
