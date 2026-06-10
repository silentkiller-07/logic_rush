export default function Head() {
  return (
    <>
      <title>Logic Rush | Pixel-Art Coding Adventure</title>
      <link
        rel="icon"
        type="image/png"
        href="/favicon-96x96.png"
        sizes="96x96"
      />
      <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
      <link rel="shortcut icon" href="/favicon.ico" />
      <link
        rel="apple-touch-icon"
        sizes="180x180"
        href="/apple-touch-icon.png"
      />
      <link rel="manifest" href="/site.webmanifest" />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Organization",
            name: "Logic Rush",
            url: "https://logicrush.vercel.app",
            logo: "https://logicrush.vercel.app/logo.png",
          }),
        }}
      />
    </>
  );
}
