import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Lock, Printer, ShieldCheck } from "lucide-react";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "आधार कार्ड प्रिंट साइज A4 पेपर पर (सटीक 85.6 × 54 mm, 300 DPI) | imgtool.in",
  description:
    "A4 पेपर पर आधार कार्ड का असली प्रिंट साइज (चौड़ाई × ऊँचाई mm, cm, इंच व पिक्सेल), e-Aadhaar PDF पासवर्ड अनलॉक करके फ्रंट-बैक सेट करने का सुरक्षित तरीका और KYC मास्क गाइड।",
  alternates: {
    canonical: `${SITE.url}/hi/aadhaar-card-print-size-a4`,
    languages: {
      en: `${SITE.url}/blog/aadhaar-pan-document-printing-a4-layout-guide`,
      hi: `${SITE.url}/hi/aadhaar-card-print-size-a4`,
    },
  },
};

export default function HindiAadhaarPrintGuidePage() {
  return (
    <div lang="hi" className="max-w-4xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-10">
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "हिंदी हब", href: "/hi" },
          { label: "आधार कार्ड A4 प्रिंट साइज" },
        ]}
      />

      <header className="space-y-4 border-b border-[#e5e0d7] dark:border-[#2f2c27] pb-6">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#ebf4f1] dark:bg-[#132922] px-3 py-1 text-xs font-semibold text-[#0f6b56] dark:text-[#34d399]">
          <Printer className="w-3.5 h-3.5" /> प्रिंट डेस्क · हिंदी गाइड
        </span>
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#171614] dark:text-[#f5f3ef] leading-tight">
          A4 पेपर पर आधार कार्ड का सटीक प्रिंट साइज (85.6 × 54 mm) और सुरक्षित सेटिंग
        </h1>
        <p className="text-[15.5px] sm:text-[17px] leading-relaxed text-[#4a4640] dark:text-[#cfc9bf]">
          अक्सर MS Word या Paint में आधार कार्ड की फोटो चिपकाने पर कार्ड आधा पन्ना बड़ा प्रिंट हो जाता है और लेमिनेशन पाउच में
          फ़िट नहीं बैठता। नीचे दिया गया सटीक CR80 माप और 3-स्टेप तरीका पहली ही शीट में बिल्कुल असली PVC कार्ड जैसा साइज देगा — बिना कोई फाइल इंटरनेट पर अपलोड किए।
        </p>
        <div className="pt-1 flex flex-wrap gap-3">
          <Link
            href="/aadhaar-card-print-setting-a4"
            className="inline-flex items-center gap-2 rounded-lg bg-[#0f6b56] hover:bg-[#0b5342] text-white px-5 py-2.5 text-sm font-semibold"
          >
            आधार A4 प्रिंट टूल खोलें <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            href="/auto-id-redactor"
            className="inline-flex items-center gap-2 rounded-lg border border-[#d8d3ca] dark:border-[#2f2c27] px-4 py-2.5 text-sm font-semibold hover:border-[#0f6b56]"
          >
            ऑटो आधार मास्क टूल
          </Link>
        </div>
      </header>

      <section className="space-y-3">
        <h2 className="font-serif text-2xl font-semibold text-[#171614] dark:text-[#f5f3ef]">
          आधार, पैन और वोटर ID का असली प्रिंट साइज (तालिका)
        </h2>
        <div className="overflow-x-auto rounded-2xl border border-[#e5e0d7] dark:border-[#2f2c27] bg-white dark:bg-[#1b1a18]">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#f2efe9] dark:bg-[#23211e]">
              <tr>
                <th className="py-3 px-4 font-semibold">इकाई (Unit)</th>
                <th className="py-3 px-4 font-semibold">कार्ड की चौड़ाई × ऊँचाई</th>
                <th className="py-3 px-4 font-semibold">पूरा A4 पेपर साइज</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e5e0d7] dark:divide-[#2f2c27] text-[#4a4640] dark:text-[#cfc9bf]">
              <tr>
                <td className="py-3 px-4 font-semibold text-[#171614] dark:text-[#f5f3ef]">मिलीमीटर (mm)</td>
                <td className="py-3 px-4">85.6 × 54.0 mm (CR80)</td>
                <td className="py-3 px-4">210 × 297 mm</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-semibold text-[#171614] dark:text-[#f5f3ef]">सेंटीमीटर (cm)</td>
                <td className="py-3 px-4">8.56 × 5.40 cm</td>
                <td className="py-3 px-4">21.0 × 29.7 cm</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-semibold text-[#171614] dark:text-[#f5f3ef]">इंच (inch)</td>
                <td className="py-3 px-4">3.37 × 2.13 in</td>
                <td className="py-3 px-4">8.27 × 11.69 in</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-semibold text-[#171614] dark:text-[#f5f3ef]">300 DPI पिक्सेल</td>
                <td className="py-3 px-4">1011 × 638 px (प्रत्येक साइड)</td>
                <td className="py-3 px-4">2480 × 3508 px</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="font-serif text-2xl font-semibold text-[#171614] dark:text-[#f5f3ef]">
          A4 पेपर पर 1 मिनट में सही प्रिंट निकालने के 3 चरण
        </h2>
        <ol className="space-y-3 text-sm sm:text-[15px] leading-relaxed text-[#4a4640] dark:text-[#cfc9bf]">
          <li className="flex gap-3">
            <CheckCircle2 className="w-5 h-5 text-[#0f6b56] dark:text-[#34d399] shrink-0 mt-0.5" />
            <span>
              <strong>स्टेप 1 — सीधे e-Aadhaar PDF डालें:</strong>{" "}
              <Link href="/aadhaar-card-print-setting-a4" className="text-[#0f6b56] dark:text-[#34d399] underline underline-offset-4">
                आधार A4 प्रिंट टूल
              </Link>{" "}
              में अपनी डाउनलोड की हुई पासवर्ड वाली PDF डालें (पासवर्ड = नाम के पहले 4 बड़े अक्षर + जन्म वर्ष)। टूल अपने-आप
              ब्राउज़र के अंदर ही अनलॉक करके फ्रंट और बैक दोनों हिस्से काट देगा।
            </span>
          </li>
          <li className="flex gap-3">
            <CheckCircle2 className="w-5 h-5 text-[#0f6b56] dark:text-[#34d399] shrink-0 mt-0.5" />
            <span>
              <strong>स्टेप 2 — ज़रूरत हो तो मास्क व KYC वॉटरमार्क लगाएँ:</strong> होटल, सिम कार्ड या ब्रोकर के लिए कॉपी
              बना रहे हैं तो <strong>Mask First 8 Digits</strong> चालू करें और हल्का वॉटरमार्क लिख दें (जैसे <em>For Hotel Check-in Only</em>)।
              अगर सोशल मीडिया या ईमेल पर भेजना है तो <strong>QR कोड भी</strong> काले बॉक्स से ढँकें।
            </span>
          </li>
          <li className="flex gap-3">
            <CheckCircle2 className="w-5 h-5 text-[#0f6b56] dark:text-[#34d399] shrink-0 mt-0.5" />
            <span>
              <strong>स्टेप 3 — प्रिंटर में Scale = 100% (Actual Size) रखें:</strong> प्रिंट डायलॉग में कभी <em>Fit to Page</em> न चुनें,
              वरना कार्ड 3–5% छोटा हो जाता है। A4 पेपर और <strong>100% / Actual Size</strong> सेट करके प्रिंट लें।
            </span>
          </li>
        </ol>
      </section>

      <section className="rounded-2xl border border-[#b9dfd3] dark:border-[#1f4d3f] bg-[#ebf4f1] dark:bg-[#132922]/70 p-6 space-y-2.5 text-sm leading-relaxed text-[#0b4638] dark:text-[#d1fae5]">
        <h2 className="flex items-center gap-2 font-semibold text-base">
          <Lock className="w-4.5 h-4.5" />
          सुरक्षा नोट (ज़ीरो अपलोड गारंटी)
        </h2>
        <p>
          आपकी e-Aadhaar PDF, पासवर्ड और प्रिंट इमेज कभी भी imgtool.in के सर्वर पर अपलोड नहीं होते — सारा काम आपके ब्राउज़र की लोकल मेमोरी (RAM) में होता है।
          पेज खुलने के बाद आप Wi-Fi बंद करके भी जाँच सकते हैं।
        </p>
        <p className="pt-1 flex items-center gap-1.5 text-xs font-medium">
          <ShieldCheck className="w-4 h-4" />
          अधिक जानकारी के लिए देखें:{" "}
          <Link href="/hi" className="underline underline-offset-4">
            हिंदी टूल्स हब
          </Link>{" "}
          ·{" "}
          <Link href="/protect-image" className="underline underline-offset-4">
            AES-256 फोटो लॉकर
          </Link>
        </p>
      </section>
    </div>
  );
}
