import type { MetadataRoute } from "next";
import { siteOrigin } from "@/lib/site-origin";

export const dynamic = "force-dynamic";

export default function robots(): MetadataRoute.Robots {
    const origin = siteOrigin();
    if (!origin) return { rules: { userAgent: "*", disallow: "/" } };
    return {
        rules: { userAgent: "*", allow: "/", disallow: ["/auth", "/generator", "/api/"] },
        sitemap: origin + "/sitemap.xml",
    };
}
