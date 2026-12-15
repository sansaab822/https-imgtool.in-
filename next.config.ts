import type { NextConfig } from "next";

const legacyGovernmentRedirects = [
  "/ssc-cgl-photo-resizer",
  "/ssc-chsl-photo-signature-resizer",
  "/ssc-gd-photo-resizer",
  "/ssc-mts-photo-resizer",
  "/ibps-po-photo-resizer",
  "/ibps-clerk-photo-signature-resizer",
  "/ibps-rrb-photo-resizer",
  "/sbi-po-photo-resizer",
  "/sbi-clerk-photo-resizer",
  "/upsc-photo-resizer",
  "/neet-photo-resizer",
  "/jee-main-photo-resizer",
  "/rrb-ntpc-photo-resizer",
  "/up-police-photo-resizer",
  "/bihar-police-photo-resizer",
  "/rajasthan-police-photo-resizer",
  "/mp-police-photo-resizer",
  "/ctet-photo-resizer",
  "/gate-photo-resizer",
  "/post-office-gds-photo-resizer",
  "/army-agniveer-photo-resizer",
  "/navy-agniveer-photo-resizer",
  "/mpsc-photo-resizer",
  "/wbcs-photo-resizer",
  "/aadhaar-photo-resizer",
  "/voter-id-photo-resizer",
  "/driving-licence-photo-resizer",
  "/visa-photo-resizer",
  "/resume-photo-resizer",
  "/thumb-impression-resizer",
  "/handwritten-declaration-resizer",
];

const legacyCompressionRedirects = [
  "/compress-image-to-30kb",
  "/compress-image-to-40kb",
  "/compress-image-to-60kb",
  "/compress-image-to-70kb",
  "/compress-image-to-80kb",
  "/compress-image-to-120kb",
  "/compress-image-to-150kb",
  "/compress-image-20kb-30kb",
  "/compress-image-under-100kb",
];

const legacySocialRedirects = [
  "/whatsapp-dp-resize",
  "/whatsapp-status-photo-resize",
  "/instagram-profile-photo-resize",
  "/instagram-post-resize",
  "/instagram-reels-thumbnail-resize",
  "/facebook-profile-photo-resize",
  "/facebook-cover-photo-resize",
  "/linkedin-profile-photo-resize",
  "/linkedin-banner-resize",
  "/twitter-profile-photo-resize",
  "/youtube-channel-art-resize",
];

const legacyConverterRedirects = [
  "/bmp-to-jpg",
  "/bmp-to-png",
  "/bmp-to-webp",
  "/bmp-to-gif",
  "/gif-to-jpg",
  "/gif-to-png",
  "/gif-to-webp",
  "/gif-to-ico",
  "/gif-to-bmp",
  "/ico-to-png",
  "/ico-to-jpg",
  "/ico-to-gif",
  "/svg-to-png",
  "/svg-to-jpg",
  "/svg-to-pdf",
  "/tiff-to-jpg",
  "/tiff-to-png",
  "/tiff-to-webp",
  "/png-to-ico",
  "/png-to-bmp",
  "/png-to-gif",
  "/png-to-tiff",
  "/png-to-avif",
  "/jpg-to-ico",
  "/jpg-to-bmp",
  "/jpg-to-gif",
  "/jpg-to-tiff",
  "/jpg-to-avif",
  "/webp-to-ico",
  "/webp-to-bmp",
  "/webp-to-tiff",
  "/webp-to-gif",
  "/avif-to-webp",
  "/heic-to-webp",
  "/heic-to-gif",
];

const nextConfig: NextConfig = {
  turbopack: {
    root: import.meta.dirname,
  },
  images: {
    unoptimized: true,
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
    ];
  },
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.imgtool.in" }],
        destination: "https://imgtool.in/:path*",
        permanent: true,
      },
      { source: "/about-us", destination: "/about", permanent: true },
      { source: "/contact-us", destination: "/contact", permanent: true },
      { source: "/terms-of-service", destination: "/terms", permanent: true },
      { source: "/blog.html", destination: "/blog", permanent: true },
      { source: "/ai-denoiser", destination: "/image-enhancer", permanent: true },
      { source: "/ai-old-photo-restorer", destination: "/image-enhancer", permanent: true },
      { source: "/ai-colorizer", destination: "/image-to-art", permanent: true },
      {
        source: "/extract-signature-from-image",
        destination: "/signature-to-transparent-png",
        permanent: true,
      },
      {
        source: "/convert-image-to-300-dpi",
        destination: "/image-dpi-converter",
        permanent: true,
      },
      { source: "/extract-pdf-pages", destination: "/split-pdf", permanent: true },
      { source: "/delete-pdf-pages", destination: "/split-pdf", permanent: true },
      { source: "/pdf-to-gif", destination: "/pdf-to-jpg", permanent: true },
      { source: "/heic-to-pdf", destination: "/jpg-to-pdf", permanent: true },
      { source: "/ssc-signature-resizer", destination: "/signature-to-transparent-png", permanent: true },
      { source: "/signature-resize-140x60", destination: "/signature-to-transparent-png", permanent: true },
      ...legacyGovernmentRedirects.map((source) => ({
        source,
        destination: "/government-photo-resizer",
        permanent: true,
      })),
      ...legacyCompressionRedirects.map((source) => ({
        source,
        destination: "/image-compressor",
        permanent: true,
      })),
      ...legacySocialRedirects.map((source) => ({
        source,
        destination: "/image-resizer",
        permanent: true,
      })),
      ...legacyConverterRedirects.map((source) => ({
        source,
        destination: "/image-converter",
        permanent: true,
      })),
    ];
  },
};

export default nextConfig;
