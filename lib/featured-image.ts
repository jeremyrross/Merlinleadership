import sharp from "sharp";
import { fetchFeaturedImageUrl } from "@/lib/notion";
import type { Post } from "@/lib/posts";
import { site } from "@/lib/site";

const MAX_SOURCE_BYTES = 30 * 1024 * 1024; // phone photos can be large
const FETCH_TIMEOUT_MS = 15_000;

/** Where the original photo lives right now, or null if the post has none. */
async function sourceUrl(post: Post): Promise<string | null> {
  if (post.notionPageId) return fetchFeaturedImageUrl(post.notionPageId);
  const image = post.frontmatter.image;
  if (!image) return null;
  return /^https?:\/\//.test(image) ? image : `${site.url}${image.startsWith("/") ? "" : "/"}${image}`;
}

async function download(url: string): Promise<Buffer> {
  const res = await fetch(url, {
    cache: "no-store",
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
  });
  if (!res.ok) throw new Error(`featured image fetch failed: ${res.status}`);
  const type = res.headers.get("content-type") ?? "";
  if (type && !type.startsWith("image/") && type !== "application/octet-stream") {
    throw new Error(`featured image is not an image (${type})`);
  }
  const length = Number(res.headers.get("content-length") ?? "0");
  if (length > MAX_SOURCE_BYTES) throw new Error("featured image is too large");
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.length > MAX_SOURCE_BYTES) throw new Error("featured image is too large");
  return buf;
}

/**
 * The post's featured photo, resized for the web. "page" keeps the photo's
 * own shape (up to 1600px wide); "og" crops it to 1200x630 for link previews.
 */
export async function renderFeaturedImage(
  post: Post,
  size: "page" | "og" = "page"
): Promise<Buffer | null> {
  const url = await sourceUrl(post);
  if (!url) return null;
  const original = await download(url);
  const image = sharp(original, { failOn: "none" }).rotate(); // respect phone orientation
  const resized =
    size === "og"
      ? image.resize(1200, 630, { fit: "cover", position: "attention" })
      : image.resize({ width: 1600, withoutEnlargement: true });
  return resized.jpeg({ quality: 82, mozjpeg: true }).toBuffer();
}
