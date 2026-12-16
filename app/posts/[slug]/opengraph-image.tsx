import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { getPost } from "@/lib/posts";
import { site } from "@/lib/site";
import { renderFeaturedImage } from "@/lib/featured-image";

export const alt = site.name;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
// Re-check every few minutes so a newly added featured photo shows up in
// link previews without a redeploy.
export const revalidate = 300;

// Loads just the glyphs we need from Google Fonts so the card uses the same
// Lora italic as the site. Falls back to the system serif if the fetch fails.
async function loadGoogleFont(family: string, text: string) {
  try {
    const css = await (
      await fetch(
        `https://fonts.googleapis.com/css2?family=${family}&text=${encodeURIComponent(text)}`
      )
    ).text();
    const url = css.match(/src: url\((.+?)\) format\('(opentype|truetype)'\)/)?.[1];
    if (!url) return null;
    const res = await fetch(url);
    return res.ok ? await res.arrayBuffer() : null;
  } catch {
    return null;
  }
}

// Reads the logo from disk, falling back to the live site, and returns null
// if both fail so the card still renders (without the logo) instead of a 500.
async function loadLogo(): Promise<string | null> {
  const file = "logos/merlin-mark-transparent.png";
  try {
    const buf = await readFile(join(process.cwd(), "public", file));
    return `data:image/png;base64,${buf.toString("base64")}`;
  } catch {
    try {
      const res = await fetch(`${site.url}/${file}`);
      if (!res.ok) return null;
      const buf = Buffer.from(await res.arrayBuffer());
      return `data:image/png;base64,${buf.toString("base64")}`;
    } catch {
      return null;
    }
  }
}

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await getPost(slug);

  // A post with a featured photo uses the photo itself as its link preview,
  // the way Substack does. Falls back to the text card if it can't be loaded.
  if (post?.featuredImage) {
    try {
      const photo = await renderFeaturedImage(post, "og");
      if (photo) {
        const src = `data:image/jpeg;base64,${photo.toString("base64")}`;
        return new ImageResponse(
          (
            <div style={{ display: "flex", width: "100%", height: "100%" }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} width={size.width} height={size.height} alt="" />
            </div>
          ),
          { ...size }
        );
      }
    } catch (error) {
      console.error(`[opengraph-image] featured photo for ${slug}:`, error);
    }
  }

  const title = post?.frontmatter.title ?? site.name;
  const tag = (post?.frontmatter.tags ?? [])[0];
  const label = tag ? `Writing  ·  ${tag}` : "Writing";

  const logoSrc = await loadLogo();

  const lora = await loadGoogleFont("Lora:ital,wght@1,500", title);
  const figtree = await loadGoogleFont(
    "Figtree:wght@600",
    `${label.toUpperCase()}By Jeremy Rossmerlinleadership.com`
  );

  const fonts = [
    ...(lora
      ? [{ name: "Lora", data: lora, style: "italic" as const, weight: 500 as const }]
      : []),
    ...(figtree
      ? [{ name: "Figtree", data: figtree, style: "normal" as const, weight: 600 as const }]
      : []),
  ];

  const titleSize = title.length > 70 ? 66 : title.length > 45 ? 76 : 84;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#f7f7f6",
          padding: "72px 88px",
          fontFamily: "Figtree, Helvetica, Arial, sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div style={{ display: "flex", width: 36, height: 3, background: "#ff914d" }} />
          <div
            style={{
              display: "flex",
              fontSize: 22,
              letterSpacing: 4,
              textTransform: "uppercase",
              color: "#08677b",
              fontWeight: 600,
            }}
          >
            {label}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            fontFamily: "Lora, Georgia, serif",
            fontStyle: "italic",
            fontWeight: 500,
            fontSize: titleSize,
            lineHeight: 1.1,
            color: "#1a1a19",
            maxWidth: 980,
          }}
        >
          {title}
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "space-between",
          }}
        >
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              fontSize: 24,
              color: "#444443",
              lineHeight: 1.5,
            }}
          >
            <span>By Jeremy Ross</span>
            <span style={{ color: "#08677b", fontWeight: 600 }}>merlinleadership.com</span>
          </div>
          {logoSrc && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={logoSrc} width={300} height={111} alt="" />
          )}
        </div>
      </div>
    ),
    { ...size, fonts }
  );
}
