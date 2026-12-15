import Script from "next/script";
import { SITE } from "@/lib/site";

export function AdSenseScript() {
  return (
    <Script
      id="adsense-loader"
      async
      strategy="afterInteractive"
      src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${SITE.adsenseClient}`}
      crossOrigin="anonymous"
    />
  );
}
