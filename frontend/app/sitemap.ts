import type { MetadataRoute } from "next";
import { siteOrigin } from "@/lib/site-origin";

export const dynamic = "force-dynamic";

export default function sitemap(): MetadataRoute.Sitemap {
    const origin = siteOrigin();
    return origin ? ["/", "/legal/privacy", "/legal/terms"].map((path) => ({ url: origin + path })) : [];
}
