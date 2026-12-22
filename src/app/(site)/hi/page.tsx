import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CheckCircle2, FileCheck2, Lock, ScanText, ShieldCheck, Scissors, Sparkles, UploadCloud } from "lucide-react";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "imgtool.in हिंदी — फ्री फोटो, आधार, पासपोर्ट और PDF टूल्स (बिना अपलोड)",
  description:
    "अपने ब्राउज़र में ही फोटो 50 KB करें, 20 KB से बढ़ाएँ, आधार कार्ड मास्क व A4 प्रिंट सेटिंग बनाएँ, Meesho/Flipkart 4×6 शिपिंग लेबल क्रॉप करें और सिग्नेचर साफ़ करें — बिना किसी सर्वर अपलोड के।",
  alternates: {
    canonical: `${SITE.url}/hi`,
    languages: {
      en: `${SITE.url}/`,
      hi: `${SITE.url}/hi`,
      "x-default": `${SITE.url}/`,
    },
  },
  openGraph: {
    title: "imgtool.in हिंदी — प्राइवेट फोटो, सरकारी फॉर्म और PDF टूल्स",
    description:
      "आधार, पैन, SSC/IBPS फोटो 20–50 KB, ऑटो ID रिडैक्टर और 4×6 थर्मल लेबल क्रॉप — 100% आपके ब्राउज़र में, बिना फाइल अपलोड किए।",
    url: `${SITE.url}/hi`,
    locale: "hi_IN",
    type: "website",
  },
};

const CORE_WORKFLOWS = [
  {
    href: "/auto-id-redactor",
    title: "ऑटो आधार व ID रिडैक्टर (लोकल OCR)",
    desc: "ब्राउज़र के अंदर ही आधार नंबर, पैन, मोबाइल, ईमेल, कार्ड नंबर और UPI ID पहचानकर पक्के काले बॉक्स (Solid Blackout) से छिपाएँ। आधार KYC के लिए सिर्फ शुरुआती 8 अंक छिपाने का विकल्प भी मौजूद है।",
    cta: "आधार सुरक्षित मास्क करें",
    icon: ScanText,
    tag: "प्राइवेसी",
  },
  {
    href: "/increase-image-size-in-kb",
    title: "फोटो या सिग्नेचर का साइज KB में बढ़ाएँ",
    desc: "अगर आपका साफ सिग्नेचर या फोटो 8–13 KB का है और SSC, IBPS या PAN फॉर्म कम से कम 20 KB माँग रहा है, तो फोटो को धुँधला किए बिना सही KB सीमा और 200/300 DPI हेडर सेट करें।",
    cta: "साइज 20–50 KB करें",
    icon: UploadCloud,
    tag: "सरकारी फॉर्म",
  },
  {
    href: "/compress-image-to-50kb",
    title: "फोटो 50 KB से नीचे कंप्रेस करें",
    desc: "मोबाइल से खींची गई 4 MB फोटो को चेहरे की स्पष्टता बचाते हुए 50 KB से कम में लाएँ। दशमलव KB बफर के कारण पोर्टल पर 'File too large' एरर नहीं आता।",
    cta: "50 KB कंप्रेसर खोलें",
    icon: Sparkles,
    tag: "लोकप्रिय",
  },
  {
    href: "/aadhaar-card-print-setting-a4",
    title: "ई-आधार PDF से A4 प्रिंट सेटिंग (CR80)",
    desc: "पासवर्ड वाली e-Aadhaar PDF को सीधे ब्राउज़र में अनलॉक करें, फ्रंट-बैक अपने-आप काटें और असली कार्ड साइज (85.6 × 54 mm) पर A4 शीट में 1, 2 या 4 सेट तैयार करें।",
    cta: "A4 कार्ड लेआउट बनाएँ",
    icon: FileCheck2,
    tag: "प्रिंट डेस्क",
  },
  {
    href: "/pdf-crop",
    title: "Meesho / Flipkart / Amazon 4×6 लेबल क्रॉप",
    desc: "माउस से बॉक्स खींचकर या Auto-Trim Whitespace से A4 शिपिंग लेबल PDF को सीधे 4×6 इंच थर्मल स्टिकर में काटें। वेक्टर बारकोड एकदम तेज़ रहते हैं।",
    cta: "PDF लेबल क्रॉप करें",
    icon: Scissors,
    tag: "सेलर टूल्स",
  },
  {
    href: "/signature-to-transparent-png",
    title: "सिग्नेचर साफ़ करें (PNG व 20 KB JPG)",
    desc: "कागज़ की परछाई और पीलेपन को हटाकर हस्ताक्षर को पारदर्शी PNG (PDF अनुबंध के लिए) या शुद्ध सफ़ेद JPG (IBPS, SSC व PAN फॉर्म के लिए) में बदलें।",
    cta: "सिग्नेचर क्लीन करें",
    icon: CheckCircle2,
    tag: "एग्ज़ाम रेडी",
  },
];

const EXAM_SPECS = [
  { exam: "SSC (CGL / CHSL / MTS)", photo: "20 KB – 50 KB (JPG)", sign: "10 KB – 20 KB (JPG)", tip: "नोटिफिकेशन में नाम/तारीख की शर्त पहले पढ़ें" },
  { exam: "IBPS / SBI बैंकिंग", photo: "200 × 230 px · 20–50 KB", sign: "140 × 60 px · 10–20 KB", tip: "काले पेन से बिना लाइन वाले कागज़ पर साइन करें" },
  { exam: "PAN (Protean / NSDL)", photo: "213 × 213 px · 300 DPI · <30 KB", sign: "2 × 4.5 cm · 200 DPI · <60 KB", tip: "DPI हेडर रीसेट न होने दें" },
  { exam: "PAN (UTIITSL)", photo: "213 × 213 px · 300 DPI · <30 KB", sign: "4.5 × 2 cm B&W · 600 DPI", tip: "सिग्नेचर स्पष्ट ब्लैक-एंड-व्हाइट स्कैन होना चाहिए" },
  { exam: "UPSC / राज्य सेवाएँ", photo: "20 KB – 300 KB (JPG)", sign: "20 KB – 300 KB (JPG)", tip: "दोनों कान साफ दिखें, फ्लैश की परछाई न हो" },
  { exam: "पासपोर्ट / शेंगेन वीज़ा", photo: "35 × 45 mm · 300 DPI", sign: "अलग फॉर्म निर्देश अनुसार", tip: "4×6 शीट पर 8 कॉपी ₹10 में प्रिंट हो जाती हैं" },
];

const HI_FAQS = [
  {
    q: "क्या आधार कार्ड या फोटो इस वेबसाइट के सर्वर पर अपलोड होते हैं?",
    a: "बिल्कुल नहीं। imgtool.in के सभी मुख्य फोटो, ID और PDF टूल्स सीधे आपके ब्राउज़र की मेमोरी (RAM) में चलते हैं। आप खुद भी पेज लोड होने के बाद मोबाइल का इंटरनेट/Wi-Fi बंद करके इन्हें चलाकर जाँच सकते हैं।",
  },
  {
    q: "आधार कार्ड मास्क करते समय QR कोड छिपाना क्यों ज़रूरी है?",
    a: "अक्सर लोग सिर्फ प्रिंट किए हुए 12 अंक काले करते हैं और QR कोड खुला छोड़ देते हैं। आधार के QR कोड में आपका पूरा नाम, पता, जन्मतिथि और फोटो बिना मास्क किए स्टोर रहता है। Auto ID Redactor में QR कोड पर भी माउस से काला बॉक्स ज़रूर खींचें।",
  },
  {
    q: "फोटो का साइज 9 KB से बढ़ाकर 25 KB करने पर क्या क्वालिटी साफ़ हो जाती है?",
    a: "साफ़ शब्दों में — नहीं। KB बढ़ाने से धुँधली फोटो तेज़ नहीं होती; यह सिर्फ उन सरकारी पोर्टल की न्यूनतम साइज शर्त पूरी करने में मदद करता है जो साफ़ छोटे स्कैन को 'File too small' कहकर रिजेक्ट कर देते हैं।",
  },
  {
    q: "ब्लर (Blur) या फ़ोन के काले मार्कर से नंबर छिपाना सुरक्षित क्यों नहीं है?",
    a: "फ़ोन के सामान्य मार्कर पेन अक्सर थोड़े पारदर्शी (translucent) होते हैं और फोटो की ब्राइटनेस बढ़ाने पर नीचे लिखे अंक वापस दिख जाते हैं। इसी तरह छोटे 4-अंकों वाले ब्लर किए नंबरों का भी अंदाज़ा लगाया जा सकता है। पहचान-पत्रों के लिए हमेशा पक्का Solid Blackout (#000000) चुनें।",
  },
  {
    q: "Meesho या Flipkart के A4 लेबल को थर्मल प्रिंटर पर छापते समय बारकोड क्यों कटते हैं?",
    a: "A4 साइज को सीधे 4×6 इंच स्टिकर पर छापने से 'Fit to Page' पूरी इमेज को सिकोड़ देता है। पहले PDF Crop टूल से लेबल का सटीक हिस्सा काटें और प्रिंट करते समय Scale को हमेशा 'Actual Size (100%)' रखें।",
  },
];

export default function HindiHubPage() {
  return (
    <div lang="hi" className="max-w-5xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-14">
      <div>
        <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "हिंदी गाइड व टूल्स" }]} />

        <div className="mt-6 max-w-3xl space-y-4">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#ebf4f1] dark:bg-[#132922] px-3 py-1 text-xs font-semibold text-[#0f6b56] dark:text-[#34d399]">
            <ShieldCheck className="w-3.5 h-3.5" />
            100% ब्राउज़र-आधारित · बिना किसी अपलोड के
          </span>
          <h1 className="font-serif text-3xl sm:text-5xl font-semibold tracking-tight text-[#171614] dark:text-[#f5f3ef] leading-tight">
            सरकारी फॉर्म, आधार, पासपोर्ट और PDF के लिए भरोसेमंद हिंदी डेस्क
          </h1>
          <p className="text-[15.5px] sm:text-lg leading-relaxed text-[#4a4640] dark:text-[#cfc9bf]">
            हर रोज़ के ज़रूरी काम — जैसे फोटो को 50 KB में लाना, 10 KB सिग्नेचर को 20 KB करना, आधार कार्ड सुरक्षित मास्क करके
            A4 पर सही कार्ड साइज में प्रिंट करना, और Meesho/Flipkart के 4×6 थर्मल लेबल काटना — अब सीधे आपके फ़ोन या लैपटॉप
            के ब्राउज़र में ही पूरे होते हैं। आपकी कोई भी निजी फाइल कहीं बाहर नहीं भेजी जाती।
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link
              href="/government-photo-resizer"
              className="inline-flex items-center gap-2 rounded-lg bg-[#0f6b56] hover:bg-[#0b5342] text-white px-5 py-2.5 text-sm font-semibold transition-colors"
            >
              एग्ज़ाम फोटो रीसाइज़र खोलें <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/all-image-converters"
              className="inline-flex items-center gap-2 rounded-lg border border-[#d8d3ca] dark:border-[#2f2c27] px-5 py-2.5 text-sm font-semibold hover:border-[#0f6b56] transition-colors"
            >
              सभी टूल्स देखें (English UI)
            </Link>
          </div>
        </div>
      </div>

      {/* Main Hindi Workflow Cards */}
      <section className="space-y-5">
        <div className="border-b border-[#e5e0d7] dark:border-[#2f2c27] pb-3">
          <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#171614] dark:text-[#f5f3ef]">
            सबसे ज़्यादा काम आने वाले 6 टूल्स
          </h2>
          <p className="text-sm text-[#6f6960] dark:text-[#9e968b] mt-1">
            टूल इंटरफ़ेस तेज़ और सरल अंग्रेजी में हैं ताकि हर ब्राउज़र और कंप्यूटर पर आसानी से समझ आएँ — हर उपयोग का तरीका नीचे हिंदी में साफ़ लिखा है।
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {CORE_WORKFLOWS.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="group rounded-2xl border border-[#e5e0d7] dark:border-[#2f2c27] bg-white dark:bg-[#1b1a18] p-6 hover:border-[#0f6b56] transition-colors flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="w-9 h-9 rounded-lg bg-[#ebf4f1] dark:bg-[#132922] text-[#0f6b56] dark:text-[#34d399] flex items-center justify-center">
                      <Icon className="w-4.5 h-4.5" />
                    </span>
                    <span className="text-[11px] font-semibold uppercase tracking-wide text-[#6f6960] dark:text-[#9e968b]">
                      {item.tag}
                    </span>
                  </div>
                  <h3 className="text-lg font-semibold text-[#171614] dark:text-[#f5f3ef] group-hover:text-[#0f6b56] dark:group-hover:text-[#34d399] transition-colors">
                    {item.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-[#4a4640] dark:text-[#cfc9bf]">{item.desc}</p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0f6b56] dark:text-[#34d399]">
                  {item.cta} <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Quick Indian Exam Specs Table */}
      <section className="space-y-4">
        <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#171614] dark:text-[#f5f3ef]">
          प्रमुख भारतीय परीक्षाओं और कार्ड के सामान्य फोटो नियम
        </h2>
        <p className="text-sm text-[#6f6960] dark:text-[#9e968b]">
          आवेदन सबमिट करने से पहले संबंधित भर्ती या पोर्टल की ताज़ा आधिकारिक अधिसूचना ज़रूर जांचें। नीचे दी गई तालिका सामान्य तैयारी के लिए है:
        </p>

        <div className="overflow-x-auto rounded-2xl border border-[#e5e0d7] dark:border-[#2f2c27] bg-white dark:bg-[#1b1a18]">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#f2efe9] dark:bg-[#23211e] text-[#171614] dark:text-[#f5f3ef]">
              <tr>
                <th className="py-3 px-4 font-semibold">परीक्षा / पोर्टल</th>
                <th className="py-3 px-4 font-semibold">फोटो साइज</th>
                <th className="py-3 px-4 font-semibold">सिग्नेचर</th>
                <th className="py-3 px-4 font-semibold">ज़रूरी सावधानी</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e5e0d7] dark:divide-[#2f2c27] text-[#4a4640] dark:text-[#cfc9bf]">
              {EXAM_SPECS.map((row) => (
                <tr key={row.exam}>
                  <td className="py-3 px-4 font-semibold text-[#171614] dark:text-[#f5f3ef] whitespace-nowrap">{row.exam}</td>
                  <td className="py-3 px-4">{row.photo}</td>
                  <td className="py-3 px-4">{row.sign}</td>
                  <td className="py-3 px-4">{row.tip}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Honest Offline Verification */}
      <section className="rounded-2xl border border-[#b9dfd3] dark:border-[#1f4d3f] bg-[#ebf4f1] dark:bg-[#132922]/70 p-6 sm:p-8 space-y-3">
        <h2 className="flex items-center gap-2 font-serif text-xl sm:text-2xl font-semibold text-[#0b4638] dark:text-[#ccfbf1]">
          <Lock className="w-5 h-5" />
          अपनी आँखों से जाँचें कि फाइल बाहर नहीं जा रही
        </h2>
        <p className="text-sm sm:text-[15px] leading-relaxed text-[#0b4638]/90 dark:text-[#d1fae5]">
          केवल किसी वेबसाइट के दावे पर भरोसा न करें। Chrome या Edge में कोई भी टूल पेज खोलें, उसके पूरा लोड होने के बाद
          कंप्यूटर का Wi-Fi या मोबाइल डेटा बंद कर दें — फिर फोटो कंप्रेस, PDF मर्ज या सिग्नेचर क्लीन करके देखें। imgtool.in के
          साधारण फोटो और PDF टूल्स बिना इंटरनेट के भी डाउनलोड फाइल तैयार कर देते हैं। (सिर्फ पहली बार Auto ID Redactor या
          AI Background Remover चलाने पर ब्राउज़र एक बार सार्वजनिक मॉडल फाइल कैश करता है; आपकी निजी फोटो तब भी सर्वर पर अपलोड नहीं होती।)
        </p>
        <p className="text-sm pt-1">
          <Link
            href="/blog/privacy-audit-online-image-pdf-tools-how-to-check"
            className="font-semibold text-[#0f6b56] dark:text-[#5eead4] underline underline-offset-4"
          >
            पूरी तकनीकी प्राइवेसी ऑडिट गाइड पढ़ें (English) →
          </Link>
        </p>
      </section>

      {/* Hindi FAQ */}
      <section className="space-y-4">
        <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#171614] dark:text-[#f5f3ef]">
          अक्सर पूछे जाने वाले सवाल
        </h2>
        <div className="divide-y divide-[#e5e0d7] dark:divide-[#2f2c27] rounded-2xl border border-[#e5e0d7] dark:border-[#2f2c27] bg-white dark:bg-[#1b1a18]">
          {HI_FAQS.map((item) => (
            <details key={item.q} className="group p-5">
              <summary className="cursor-pointer list-none font-semibold text-[15px] text-[#171614] dark:text-[#f5f3ef] flex items-center justify-between gap-4">
                <span>{item.q}</span>
                <span className="text-[#0f6b56] dark:text-[#34d399] text-lg font-normal group-open:rotate-45 transition-transform">+</span>
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-[#4a4640] dark:text-[#cfc9bf]">{item.a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* Useful Extra Links */}
      <section className="flex flex-wrap gap-3 pt-2 border-t border-[#e5e0d7] dark:border-[#2f2c27] text-sm">
        <Link href="/hi/aadhaar-card-print-size-a4" className="rounded-lg border border-[#b9dfd3] dark:border-[#1f4d3f] bg-[#ebf4f1] dark:bg-[#132922] px-3.5 py-2 font-semibold text-[#0f6b56] dark:text-[#34d399]">
          आधार A4 प्रिंट साइज गाइड
        </Link>
        <Link href="/photo-and-signature-joiner" className="rounded-lg border border-[#d8d3ca] dark:border-[#2f2c27] px-3.5 py-2 hover:border-[#0f6b56]">
          फोटो + सिग्नेचर जॉइनर
        </Link>
        <Link href="/handwritten-declaration-resizer" className="rounded-lg border border-[#d8d3ca] dark:border-[#2f2c27] px-3.5 py-2 hover:border-[#0f6b56]">
          IBPS डिक्लेरेशन व थंब
        </Link>
        <Link href="/exam-file-checker" className="rounded-lg border border-[#d8d3ca] dark:border-[#2f2c27] px-3.5 py-2 hover:border-[#0f6b56]">
          फ़ाइल पास/फ़ेल चेकर
        </Link>
        <Link href="/sign-pdf" className="rounded-lg border border-[#d8d3ca] dark:border-[#2f2c27] px-3.5 py-2 hover:border-[#0f6b56]">
          PDF साइन करें
        </Link>
        <Link href="/compress-gif" className="rounded-lg border border-[#d8d3ca] dark:border-[#2f2c27] px-3.5 py-2 hover:border-[#0f6b56]">
          GIF कंप्रेसर
        </Link>
        <Link href="/compress-pdf" className="rounded-lg border border-[#d8d3ca] dark:border-[#2f2c27] px-3.5 py-2 hover:border-[#0f6b56]">
          PDF साइज कम करें
        </Link>
        <Link href="/merge-pdf" className="rounded-lg border border-[#d8d3ca] dark:border-[#2f2c27] px-3.5 py-2 hover:border-[#0f6b56]">
          PDF मर्ज करें
        </Link>
        <Link href="/passport-size-photo" className="rounded-lg border border-[#d8d3ca] dark:border-[#2f2c27] px-3.5 py-2 hover:border-[#0f6b56]">
          पासपोर्ट फोटो शीट
        </Link>
        <Link href="/image-metadata-viewer" className="rounded-lg border border-[#d8d3ca] dark:border-[#2f2c27] px-3.5 py-2 hover:border-[#0f6b56]">
          EXIF / GPS हटाएँ
        </Link>
        <Link href="/blog" className="rounded-lg border border-[#d8d3ca] dark:border-[#2f2c27] px-3.5 py-2 hover:border-[#0f6b56]">
          सभी गाइड्स और बेंचमार्क
        </Link>
      </section>
    </div>
  );
}
