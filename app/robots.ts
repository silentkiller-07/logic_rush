import { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL;

  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/community", "/privacy", "/terms"],
        disallow: ["/api/", "/profile/", "/builder/", "/levels/", "/play/"],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
