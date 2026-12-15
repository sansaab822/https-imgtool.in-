"use client";

import { useState } from "react";
import { Check, Copy, Mail, Send } from "lucide-react";
import { SITE } from "@/lib/site";
import { TOOLS_REGISTRY } from "@/lib/tools-registry";

export function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [topic, setTopic] = useState("Bug Report");
  const [toolSlug, setToolSlug] = useState("general");
  const [message, setMessage] = useState("");
  const [copied, setCopied] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const subject = `[imgtool.in] ${topic}${toolSlug !== "general" ? ` — ${toolSlug}` : ""}`;
    const body = `Name: ${name}\nReply Email: ${email}\nTool: ${toolSlug}\n\nMessage:\n${message}`;
    const mailto = `mailto:${SITE.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.location.href = mailto;
    setSubmitted(true);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0">
            <Mail className="w-5 h-5" />
          </span>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Direct Support Email</p>
            <a href={`mailto:${SITE.email}`} className="text-base font-extrabold text-blue-600 dark:text-blue-400 hover:underline">
              {SITE.email}
            </a>
          </div>
        </div>
        <button
          type="button"
          onClick={async () => {
            await navigator.clipboard.writeText(SITE.email);
            setCopied(true);
            setTimeout(() => setCopied(false), 1800);
          }}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
          {copied ? "Copied Email" : "Copy Address"}
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="block text-xs font-semibold">
            Your Name
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Ananya Verma"
              className="mt-1.5 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm"
            />
          </label>
          <label className="block text-xs font-semibold">
            Email Address
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="mt-1.5 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm"
            />
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="block text-xs font-semibold">
            Topic
            <select
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm font-medium"
            >
              <option value="Bug Report">Bug Report</option>
              <option value="Exam Preset Update">Exam / Portal Spec Update</option>
              <option value="Feature Request">New Tool Suggestion</option>
              <option value="Privacy or Legal">Privacy / Legal / DMCA</option>
              <option value="General Inquiry">General Inquiry</option>
            </select>
          </label>

          <label className="block text-xs font-semibold">
            Related Tool (Optional)
            <select
              value={toolSlug}
              onChange={(e) => setToolSlug(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm font-medium"
            >
              <option value="general">General / Homepage</option>
              {TOOLS_REGISTRY.map((t) => (
                <option key={t.slug} value={t.slug}>{t.name}</option>
              ))}
            </select>
          </label>
        </div>

        <label className="block text-xs font-semibold">
          Details (For bug reports, mention browser, device &amp; file format)
          <textarea
            required
            rows={5}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Describe what happened, or share the exam notification spec you want added..."
            className="mt-1.5 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm"
          />
        </label>

        {submitted && (
          <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 p-3 text-xs text-emerald-800 dark:text-emerald-300 font-medium">
            Your email client has been opened with a pre-filled message to {SITE.email}. If your browser blocked mailto launch, simply email {SITE.email} directly.
          </div>
        )}

        <button
          type="submit"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold"
        >
          <Send className="w-4 h-4" /> Send Message via Email
        </button>
      </form>
    </div>
  );
}
