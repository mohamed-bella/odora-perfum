import { Footer } from "@/components/storefront/footer";
import { Header } from "@/components/storefront/header";

export default function StorefrontLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="storefront-shell flex min-h-screen flex-col overflow-x-hidden bg-[#74161c] text-white">
      <Header />
      <main className="storefront-main flex-1 w-full overflow-x-hidden">{children}</main>
      <Footer />
    </div>
  );
}
