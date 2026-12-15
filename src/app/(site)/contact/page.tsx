import type { Metadata } from "next";
import { Clock, ShieldCheck } from "lucide-react";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { ContactForm } from "@/components/ContactForm";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact imgtool.in — Support, Bug Reports & Preset Requests",
  description:
    "Reach Sandeep Singh at contact@imgtool.in for tool bug reports, government exam photo spec updates, privacy questions, or feature requests. Replies within 48 hours.",
  alternates: { canonical: `${SITE.url}/contact` },
};

export default function ContactPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <Breadcrumbs items={[{ label: "Contact Us" }]} />

      <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-10 space-y-8 shadow-sm">
        <div className="space-y-3">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Contact imgtool.in
          </h1>
          <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            Spot a bug on a specific browser, need an updated exam portal preset, or have a privacy question? Every
            message goes straight to founder {SITE.founder}—no automated ticket bots.
          </p>
          <div className="flex flex-wrap gap-3 pt-1 text-xs font-semibold">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300">
              <Clock className="w-3.5 h-3.5" /> Typical Reply: Within 24–48 Hours
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300">
              <ShieldCheck className="w-3.5 h-3.5" /> Maintained Independently in India
            </span>
          </div>
        </div>

        <ContactForm />

        <div className="border-t border-slate-200 dark:border-slate-800 pt-6 space-y-2 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">How to Write a Fast Bug Report</h2>
          <p>
            Please do <strong>not</strong> attach sensitive personal files (like Aadhaar scans or passwords) when
            reporting a layout issue. Instead, mention your browser (e.g., Android Chrome 131, Windows Edge), the tool
            URL, file type (JPG/HEIC/PDF), and what behavior you expected.
          </p>
        </div>
      </div>
    </div>
  );
}
