import Link from "next/link";
import { Mail, MapPin, ShieldCheck } from "lucide-react";
import { SITE } from "@/lib/site";
import { TOOLS_REGISTRY } from "@/lib/tools-registry";

export function Footer() {
  return (
    <footer className="mt-20 border-t border-[#e5e0d7] dark:border-[#2f2c27] bg-[#171614] text-[#d6d1c7]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
          {/* Publisher & Contact Info */}
          <div className="lg:col-span-4 space-y-4 pr-0 lg:pr-6">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-lg bg-[#0f6b56] flex items-center justify-center shrink-0">
                <svg viewBox="0 0 24 24" className="w-4.5 h-4.5 text-white" fill="none" stroke="currentColor" strokeWidth="2.2">
                  <path d="M4 8V5a1 1 0 0 1 1-1h3" strokeLinecap="round" />
                  <path d="M20 8V5a1 1 0 0 0-1-1h-3" strokeLinecap="round" />
                  <path d="M4 16v3a1 1 0 0 0 1 1h3" strokeLinecap="round" />
                  <path d="M20 16v3a1 1 0 0 1-1 1h-3" strokeLinecap="round" />
                  <circle cx="12" cy="12" r="3" />
                </svg>
              </span>
              <span className="text-[19px] font-bold tracking-tight text-white">
                imgtool<span className="text-[#5eead4]">.in</span>
              </span>
            </Link>

            <p className="text-[13.5px] leading-relaxed text-[#b3aca0]">
              Free browser-based photo, ID, and PDF tools built independently by {SITE.founder}. Every file stays on
              your device from open to download — nothing is sent to a server.
            </p>

            <div className="space-y-2 pt-1 text-[13px] text-[#c7c1b6]">
              <p className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-[#5eead4] shrink-0" />
                <a href={`mailto:${SITE.email}`} className="hover:text-white underline decoration-[#44403c] underline-offset-4">
                  {SITE.email}
                </a>
              </p>
              <p className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-[#5eead4] shrink-0" />
                <span>Operated independently from {SITE.location}</span>
              </p>
              <p className="flex items-center gap-2 text-[#9fd8c7]">
                <ShieldCheck className="w-3.5 h-3.5 text-[#5eead4] shrink-0" />
                <span>No file uploads · No account required</span>
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-1.5 text-[12.5px]">
                <a href={SITE.socials.youtube} target="_blank" rel="noopener noreferrer me" className="hover:text-white underline decoration-[#44403c] underline-offset-4">
                  YouTube
                </a>
                <a href={SITE.socials.instagram} target="_blank" rel="noopener noreferrer me" className="hover:text-white underline decoration-[#44403c] underline-offset-4">
                  Instagram
                </a>
                <a href={SITE.socials.facebook} target="_blank" rel="noopener noreferrer me" className="hover:text-white underline decoration-[#44403c] underline-offset-4">
                  Facebook
                </a>
              </div>
            </div>
          </div>

          {/* Photo Tools */}
          <div className="lg:col-span-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white mb-4">Photo Tools</h3>
            <ul className="space-y-2.5 text-[13.5px] text-[#b3aca0]">
              <li><Link href="/image-compressor" className="hover:text-white transition-colors">Compress Image</Link></li>
              <li><Link href="/compress-image-to-50kb" className="hover:text-white transition-colors">Compress to 50 KB</Link></li>
              <li><Link href="/image-resizer" className="hover:text-white transition-colors">Resize Image</Link></li>
              <li><Link href="/crop-image" className="hover:text-white transition-colors">Crop &amp; Straighten</Link></li>
              <li><Link href="/blur-face" className="hover:text-white transition-colors">Blur &amp; Blackout Redact</Link></li>
              <li><Link href="/auto-id-redactor" className="hover:text-white transition-colors">Auto ID Redactor (OCR)</Link></li>
              <li><Link href="/compress-gif" className="hover:text-white transition-colors">GIF Compressor</Link></li>
              <li><Link href="/bg-remover" className="hover:text-white transition-colors">Remove Background</Link></li>
              <li><Link href="/image-converter" className="hover:text-white transition-colors">Convert Formats</Link></li>
              <li><Link href="/heic-to-jpg" className="hover:text-white transition-colors">HEIC to JPG</Link></li>
              <li><Link href="/png-to-ico" className="hover:text-white transition-colors">PNG to ICO</Link></li>
              <li><Link href="/rename-image" className="hover:text-white transition-colors">Bulk Rename Images</Link></li>
              <li><Link href="/batch-watermark-images" className="hover:text-white transition-colors">Batch Watermark</Link></li>
            </ul>
          </div>

          {/* Exam, ID & PDF */}
          <div className="lg:col-span-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white mb-4">Exam, ID &amp; PDF</h3>
            <ul className="space-y-2.5 text-[13.5px] text-[#b3aca0]">
              <li><Link href="/passport-size-photo" className="hover:text-white transition-colors">Passport Photo Sheet</Link></li>
              <li><Link href="/pan-card-photo" className="hover:text-white transition-colors">PAN Card Photo &amp; Sign</Link></li>
              <li><Link href="/aadhaar-card-print-setting-a4" className="hover:text-white transition-colors">Aadhaar A4 Print Sheet</Link></li>
              <li><Link href="/government-photo-resizer" className="hover:text-white transition-colors">Govt Exam Photo Resizer</Link></li>
              <li><Link href="/photo-and-signature-joiner" className="hover:text-white transition-colors">Photo &amp; Sign Joiner</Link></li>
              <li><Link href="/handwritten-declaration-resizer" className="hover:text-white transition-colors">IBPS Declaration &amp; Thumb</Link></li>
              <li><Link href="/exam-file-checker" className="hover:text-white transition-colors">Exam File Checker</Link></li>
              <li><Link href="/increase-image-size-in-kb" className="hover:text-white transition-colors">Increase Image Size (KB)</Link></li>
              <li><Link href="/signature-to-transparent-png" className="hover:text-white transition-colors">Signature Cleaner</Link></li>
              <li><Link href="/image-dpi-converter" className="hover:text-white transition-colors">300 DPI Header Tool</Link></li>
              <li><Link href="/sign-pdf" className="hover:text-white transition-colors">Sign PDF Locally</Link></li>
              <li><Link href="/merge-pdf" className="hover:text-white transition-colors">Merge PDF</Link></li>
              <li><Link href="/split-pdf" className="hover:text-white transition-colors">Split PDF</Link></li>
              <li><Link href="/compress-pdf" className="hover:text-white transition-colors">Compress PDF</Link></li>
              <li><Link href="/pdf-to-excel" className="hover:text-white transition-colors">PDF to Excel / CSV</Link></li>
              <li><Link href="/jpg-to-pdf" className="hover:text-white transition-colors">Images to PDF</Link></li>
            </ul>
          </div>

          {/* Reading & Legal */}
          <div className="lg:col-span-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white mb-4">Site &amp; Trust</h3>
            <ul className="space-y-2.5 text-[13.5px] text-[#b3aca0]">
              <li><Link href="/all-image-converters" className="hover:text-white transition-colors">All {TOOLS_REGISTRY.length} Tools</Link></li>
              <li><Link href="/hi" hrefLang="hi" className="hover:text-white transition-colors">हिंदी गाइड (Hindi Hub)</Link></li>
              <li><Link href="/hi/aadhaar-card-print-size-a4" hrefLang="hi" className="hover:text-white transition-colors">आधार A4 साइज गाइड</Link></li>
              <li><Link href="/qr-code-reader" className="hover:text-white transition-colors">QR Code Scanner</Link></li>
              <li><Link href="/blog" className="hover:text-white transition-colors">Blog &amp; Guides</Link></li>
              <li><Link href="/about" className="hover:text-white transition-colors">About</Link></li>
              <li><Link href="/author/sandeep-singh" className="hover:text-white transition-colors">Author: {SITE.founder}</Link></li>
              <li><Link href="/editorial-policy" className="hover:text-white transition-colors">Editorial Policy</Link></li>
              <li><Link href="/contact" className="hover:text-white transition-colors">Contact</Link></li>
              <li><Link href="/privacy-policy" className="hover:text-white transition-colors">Privacy Policy</Link></li>
              <li><Link href="/terms" className="hover:text-white transition-colors">Terms of Service</Link></li>
              <li><Link href="/disclaimer" className="hover:text-white transition-colors">Disclaimer</Link></li>
              <li><Link href="/sitemap.xml" className="hover:text-white transition-colors">XML Sitemap</Link></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-[#2f2c27] mt-12 pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-[12.5px] text-[#9e968b]">
          <p>
            © {SITE.copyrightYear} {SITE.domain} · Published by {SITE.founder} · Replies {SITE.replyWindow.toLowerCase()}.
          </p>
          <p>
            All image and PDF processing executes locally inside your browser tab.
          </p>
        </div>
      </div>
    </footer>
  );
}
