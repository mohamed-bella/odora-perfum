import Link from "next/link";

export default function NotFound() {
  return (
    <main className="grid min-h-screen place-items-center bg-[#171611] px-5 text-[#f5f2eb]">
      <div className="text-center"><p className="eyebrow">404</p><h1 className="display-title mt-4 text-7xl">Lost in the notes.</h1><p className="mt-4 text-sm text-white/45">The page you requested has disappeared into the air.</p><Link href="/" className="mt-8 inline-flex h-10 items-center bg-[#ebe6db] px-5 text-sm font-medium text-[#171611] hover:bg-white">Return home</Link></div>
    </main>
  );
}
