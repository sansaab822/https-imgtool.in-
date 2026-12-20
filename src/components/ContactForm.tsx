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
    window.location.href = `mailto:${SITE.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setSubmitted(true);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-[#e5e0d7] dark:border-[#2f2c27] bg-white dark:bg-[#1b1a18] p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="w-10 h-10 rounded-lg bg-[#ebf4f1] dark:bg-[#132922] text-[#0f6b56] dark:text-[#34d399] flex items-center justify-center shrink-0">
            <Mail className="w-5 h-5" />
          </span>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#6f6960]">Direct email</p>
            <a href={`mailto:${SITE.email}`} className="text-[16px] font-semibold text-[#0f6b56] dark:text-[#34d399] hover:underline">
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
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#d8d3ca] dark:border-[#2f2c27] bg-[#faf9f7] dark:bg-[#161513] text-xs font-semibold"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-[#0f6b56]" /> : <Copy className="w-3.5 h-3.5" />}
          {copied ? "Copied" : "Copy address"}
        </button>
      </div>

      <form onSubmit={handleSubmit} className="rounded-2xl border border-[#e5e0d7] dark:border-[#2f2c27] bg-white dark:bg-[#1b1a18] p-6 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="block text-xs font-semibold text-[#4a4640] dark:text-[#cfc9bf]">
            Your name
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Ananya Verma"
              className="mt-1.5 w-full rounded-lg border border-[#d8d3ca] dark:border-[#2f2c27] bg-[#faf9f7] dark:bg-[#161513] px-3.5 py-2.5 text-sm text-[#171614] dark:text-[#f5f3ef]"
            />
          </label>
          <label className="block text-xs font-semibold text-[#4a4640] dark:text-[#cfc9bf]">
            Reply email
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="mt-1.5 w-full rounded-lg border border-[#d8d3ca] dark:border-[#2f2c27] bg-[#faf9f7] dark:bg-[#161513] px-3.5 py-2.5 text-sm text-[#171614] dark:text-[#f5f3ef]"
            />
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="block text-xs font-semibold text-[#4a4640] dark:text-[#cfc9bf]">
            Topic
            <select
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-[#d8d3ca] dark:border-[#2f2c27] bg-[#faf9f7] dark:bg-[#161513] px-3.5 py-2.5 text-sm text-[#171614] dark:text-[#f5f3ef]"
            >
              <option value="Bug Report">Bug Report</option>
              <option value="Exam Preset Update">Exam / Portal Spec Update</option>
              <option value="Feature Request">Tool Suggestion</option>
              <option value="Privacy or Legal">Privacy / Legal / Correction</option>
              <option value="General Inquiry">General Inquiry</option>
            </select>
          </label>

          <label className="block text-xs font-semibold text-[#4a4640] dark:text-[#cfc9bf]">
            Related tool (optional)
            <select
              value={toolSlug}
              onChange={(e) => setToolSlug(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-[#d8d3ca] dark:border-[#2f2c27] bg-[#faf9f7] dark:bg-[#161513] px-3.5 py-2.5 text-sm text-[#171614] dark:text-[#f5f3ef]"
            >
              <option value="general">General / Homepage</option>
              {TOOLS_REGISTRY.map((t) => (
                <option key={t.slug} value={t.slug}>
                  {t.name}
                </option>
              ))}
            </select>
          </label>
        </div>

        <label className="block text-xs font-semibold text-[#4a4640] dark:text-[#cfc9bf]">
          Message
          <textarea
            required
            rows={5}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Describe the issue, browser version, or updated exam spec you would like verified..."
            className="mt-1.5 w-full rounded-lg border border-[#d8d3ca] dark:border-[#2f2c27] bg-[#faf9f7] dark:bg-[#161513] px-3.5 py-2.5 text-sm text-[#171614] dark:text-[#f5f3ef]"
          />
        </label>

        {submitted && (
          <div className="rounded-lg bg-[#ebf4f1] dark:bg-[#132922] border border-[#b9dfd3] dark:border-[#1e4a3d] p-3 text-xs text-[#0b4638] dark:text-[#a7f3d0] font-medium">
            Your email app opened with a draft addressed to {SITE.email}. If nothing opened, copy the email address above
            and send it directly.
          </div>
        )}

        <button
          type="submit"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#0f6b56] hover:bg-[#0b5342] text-white text-sm font-semibold transition-colors"
        >
          <Send className="w-4 h-4" /> Open email draft
        </button>
      </form>
    </div>
  );
}
