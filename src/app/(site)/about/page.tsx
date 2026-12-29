import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Code2, ShieldCheck } from "lucide-react";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { SITE } from "@/lib/site";
import { TOOLS_REGISTRY } from "@/lib/tools-registry";

export const metadata: Metadata = {
  title: "About imgtool.in — Independent Browser Photo & PDF Studio",
  description:
    "Learn why Sandeep Singh built imgtool.in: free, zero-upload browser tools for photo editing, exam photo specs, format conversion, and PDF work.",
  alternates: { canonical: `${SITE.url}/about` },
};

export default function AboutPage() {
  const aboutSchema = {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    name: "About imgtool.in",
    url: `${SITE.url}/about`,
    mainEntity: {
      "@type": "Organization",
      "@id": `${SITE.url}/#organization`,
      name: SITE.name,
      url: SITE.url,
      sameAs: [SITE.socials.youtube, SITE.socials.facebook, SITE.socials.instagram],
      founder: {
        "@type": "Person",
        "@id": `${SITE.authorUrl}#person`,
        name: SITE.founder,
        url: SITE.authorUrl,
        image: `${SITE.url}${SITE.authorImage}`,
        sameAs: [SITE.socials.youtube, SITE.socials.facebook, SITE.socials.instagram],
      },
      contactPoint: { "@type": "ContactPoint", email: SITE.email, contactType: "customer support" },
    },
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
      <JsonLd data={aboutSchema} />
      <Breadcrumbs items={[{ label: "About" }]} />

      <article className="editorial-prose space-y-8">
        <header className="space-y-3 border-b border-[#e5e0d7] dark:border-[#2f2c27] pb-6">
          <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-[#0f6b56] dark:text-[#34d399]">
            About the Project
          </p>
          <h1 className="font-editorial text-4xl sm:text-[44px] font-semibold text-[#171614] dark:text-[#f5f3ef] leading-tight">
            Hi, I&apos;m {SITE.founder}. I built imgtool.in.
          </h1>
          <p className="text-[18px] text-[#4a4640] dark:text-[#cfc9bf] leading-relaxed">
            An independent, zero-upload browser studio built in India for students, designers, writers, and anyone tired
            of handing private photos over to ad-heavy upload servers.
          </p>
        </header>

        <figure className="rounded-2xl border border-[#e5e0d7] dark:border-[#2f2c27] bg-white dark:bg-[#1b1a18] p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center gap-5">
          <img
            src={SITE.authorImage}
            alt={`${SITE.founder}, Founder and Developer of imgtool.in`}
            width={112}
            height={112}
            className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl object-cover border border-[#e5e0d7] dark:border-[#2f2c27] shrink-0"
          />
          <div className="space-y-2 text-sm">
            <p className="font-semibold text-base text-[#171614] dark:text-[#f5f3ef]">
              {SITE.founder} · {SITE.founderRole}
            </p>
            <p className="text-[#57534e] dark:text-[#cfc9bf] leading-relaxed">
              Independent developer &amp; educator behind imgtool.in and Gyan With Sandip. Follow tutorials or verify author details directly below:
            </p>
            <div className="flex flex-wrap gap-3 pt-1 text-xs font-semibold">
              <Link href="/author/sandeep-singh" className="text-[#0f6b56] dark:text-[#34d399] hover:underline">
                Full Author Profile →
              </Link>
              <a href={SITE.socials.youtube} target="_blank" rel="noopener noreferrer me" className="hover:text-[#0f6b56]">
                YouTube
              </a>
              <a href={SITE.socials.instagram} target="_blank" rel="noopener noreferrer me" className="hover:text-[#0f6b56]">
                Instagram
              </a>
              <a href={SITE.socials.facebook} target="_blank" rel="noopener noreferrer me" className="hover:text-[#0f6b56]">
                Facebook
              </a>
            </div>
          </div>
        </figure>

        <section className="space-y-4 text-[#2f2c27] dark:text-[#dcd6cb]">
          <h2 className="font-editorial text-2xl sm:text-[28px] font-semibold text-[#171614] dark:text-[#f5f3ef]">
            Why this site exists
          </h2>
          <p>
            imgtool.in started after a frustrating afternoon helping family resize a passport photo, clean shadows off a
            scanned signature, and compress a PDF under a portal cap for an official application. Nearly every site
            ranking on page one asked us to upload private identity documents onto remote servers, ran intrusive
            countdown timers, or silently wiped 300 DPI metadata headers back to 72 DPI.
          </p>
          <p>
            Modern browsers already do every single one of those jobs faster directly on your own device. HTML5 Canvas,
            WebAssembly codecs, binary JPEG/PNG header editors, Mozilla PDF.js, and pdf-lib keep your files strictly in
            local browser RAM — zero server storage, zero retention policy to trust, and zero waiting on uploads.
          </p>
        </section>

        <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="rounded-xl border border-[#e5e0d7] dark:border-[#2f2c27] bg-white dark:bg-[#1b1a18] p-5 space-y-2">
            <ShieldCheck className="w-5 h-5 text-[#0f6b56] dark:text-[#34d399]" />
            <h3 className="text-[16px] font-semibold text-[#171614] dark:text-[#f5f3ef]">Local by design</h3>
            <p className="text-[14px] text-[#57534e] dark:text-[#cfc9bf] leading-relaxed">
              Your photos, Aadhaar cards, signatures, and bank PDFs never touch an imgtool.in disk or database. Turn off
              Wi-Fi after opening a tool and verify it yourself.
            </p>
          </div>
          <div className="rounded-xl border border-[#e5e0d7] dark:border-[#2f2c27] bg-white dark:bg-[#1b1a18] p-5 space-y-2">
            <Code2 className="w-5 h-5 text-[#0f6b56] dark:text-[#34d399]" />
            <h3 className="text-[16px] font-semibold text-[#171614] dark:text-[#f5f3ef]">Measured over hype</h3>
            <p className="text-[14px] text-[#57534e] dark:text-[#cfc9bf] leading-relaxed">
              Guides and format tables on our blog report real byte counts tested directly on sample files, alongside
              honest caveats when a tool or method is not the right fit.
            </p>
          </div>
        </section>

        <section className="space-y-3 text-[#2f2c27] dark:text-[#dcd6cb]">
          <h2 className="font-editorial text-2xl sm:text-[28px] font-semibold text-[#171614] dark:text-[#f5f3ef]">
            How imgtool.in stays free
          </h2>
          <p>
            Static pages stay inexpensive to host precisely because your own device handles the image and PDF compute —
            we do not rent heavy cloud GPU queues or store gigabytes of temporary uploads. Lightweight display
            advertising (via Google AdSense) helps cover domain renewal, CDN bandwidth, and ongoing development without
            locking tools behind accounts or paywalls.
          </p>
        </section>

        <div className="border-t border-[#e5e0d7] dark:border-[#2f2c27] pt-6 flex flex-wrap gap-3">
          <Link
            href="/all-image-converters"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#171614] dark:bg-[#f5f3ef] text-white dark:text-[#121110] text-sm font-semibold hover:opacity-90"
          >
            Browse all {TOOLS_REGISTRY.length} tools <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            href="/contact"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-[#d8d3ca] dark:border-[#3b3731] bg-white dark:bg-[#1b1a18] text-sm font-medium hover:border-[#0f6b56]"
          >
            Contact {SITE.founder}
          </Link>
        </div>
      </article>
    </div>
  );
}
