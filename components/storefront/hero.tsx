"use client";

import Image from "next/image";
import Link from "next/link";

export const DESKTOP_HERO_IMAGE =
  "https://res.cloudinary.com/dxg2nsnkj/image/upload/v1789945342/odora-parfumhero_gorvci.webp";

export const MOBILE_HERO_IMAGE =
  "https://res.cloudinary.com/dxg2nsnkj/image/upload/v1789945576/odora-parfum-odora-mobile_ga3ezx.webp";

export function Hero() {
  return (
    <section className="relative w-full overflow-hidden bg-[#0d0d0d]">
      <Link
        href="/store"
        className="group relative block w-full cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
        aria-label="Découvrir la collection ODORA Parfums"
      >
        {/* Desktop Hero Banner (screens >= 768px - Aspect Ratio 1672:941) */}
        <div className="hidden md:block relative w-full aspect-[1672/941] overflow-hidden">
          <Image
            src={DESKTOP_HERO_IMAGE}
            alt="ODORA Parfums - Collection Haute Parfumerie"
            fill
            priority
            sizes="100vw"
            quality={95}
            className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.01]"
          />
        </div>

        {/* Mobile Hero Banner (screens < 768px - Aspect Ratio 1792:2400) */}
        <div className="block md:hidden relative w-full aspect-[1792/2400] overflow-hidden">
          <Image
            src={MOBILE_HERO_IMAGE}
            alt="ODORA Parfums - Collection Haute Parfumerie"
            fill
            priority
            sizes="100vw"
            quality={95}
            className="object-cover object-center"
          />
        </div>
      </Link>
    </section>
  );
}
