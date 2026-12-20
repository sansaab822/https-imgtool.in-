import type { Metadata } from "next";
import { Clock, MapPin, ShieldCheck } from "lucide-react";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { ContactForm } from "@/components/ContactForm";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact imgtool.in — Support, Bug Reports & Exam Preset Updates",
  description:
    "Email Sandeep Singh at contact@imgtool.in for bug reports, exam portal specification updates, privacy questions, or suggestions. Typical reply within 24–48 hours.",
  alternates: { canonical: `${SITE.url}/contact` },
};

export default function ContactPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
      <Breadcrumbs items={[{ label: "Contact" }]} />

      <div className="space-y-8">
        <header className="space-y-3 border-b border-[#e5e0d7] dark:border-[#2f2c27] pb-6">
          <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-[#0f6b56] dark:text-[#34d399]">
            Get in Touch
          </p>
          <h1 className="font-editorial text-4xl sm:text-[44px] font-semibold text-[#171614] dark:text-[#f5f3ef] leading-tight">
            Contact imgtool.in
          </h1>
          <p className="text-[17px] text-[#4a4640] dark:text-[#cfc9bf] leading-relaxed">
            Found a bug on your browser, noticed a revised exam photo spec, or have a privacy question? Every message goes
            straight to {SITE.founder} — no ticket bots or auto-responders.
          </p>
          <div className="flex flex-wrap gap-x-5 gap-y-2 pt-2 text-[13px] text-[#57534e] dark:text-[#cfc9bf]">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-[#0f6b56] dark:text-[#34d399]" /> Replies: {SITE.replyWindow}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#0f6b56] dark:text-[#34d399]" /> Operated in {SITE.location}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-[#0f6b56] dark:text-[#34d399]" /> Never send private ID scans
            </span>
          </div>
        </header>

        <ContactForm />

        <div className="border-t border-[#e5e0d7] dark:border-[#2f2c27] pt-6 space-y-2 text-[14px] text-[#57534e] dark:text-[#cfc9bf] leading-relaxed">
          <h2 className="text-[15.5px] font-semibold text-[#171614] dark:text-[#f5f3ef]">
            Helpful details for bug reports
          </h2>
          <p>
            Please do <strong>not</strong> email personal documents such as Aadhaar cards, PAN scans, or passwords.
            Just share the tool URL, your browser and device (for example, Android Chrome or Windows Edge), the file
            format (JPG, HEIC, PNG, PDF), and what happened instead of what you expected.
          </p>
        </div>
      </div>
    </div>
  );
}
