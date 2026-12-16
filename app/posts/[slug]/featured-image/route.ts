import { getPost } from "@/lib/posts";
import { renderFeaturedImage } from "@/lib/featured-image";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Serves a post's featured photo from this site's own address. Notion's links
// to uploaded files expire after about an hour, so the photo is fetched fresh
// from Notion and then cached by the CDN under a versioned URL (?v=...).
export async function GET(
  request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const size = new URL(request.url).searchParams.get("size") === "og" ? "og" : "page";

  const post = await getPost(slug);
  if (!post?.featuredImage) {
    return new Response("Not found", { status: 404, headers: { "Cache-Control": "no-store" } });
  }

  try {
    const jpeg = await renderFeaturedImage(post, size);
    if (!jpeg) {
      return new Response("Not found", { status: 404, headers: { "Cache-Control": "no-store" } });
    }
    return new Response(new Uint8Array(jpeg), {
      headers: {
        "Content-Type": "image/jpeg",
        // The URL carries a version that changes with the photo, so it is safe
        // to cache for a long time.
        "Cache-Control": "public, max-age=86400, s-maxage=31536000, stale-while-revalidate=86400",
      },
    });
  } catch (error) {
    console.error(`[featured-image] ${slug}:`, error);
    return new Response("Image unavailable", {
      status: 502,
      headers: { "Cache-Control": "no-store" },
    });
  }
}
