import { AdSenseScript } from "@/components/AdSenseScript";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <AdSenseScript />
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
    </>
  );
}
