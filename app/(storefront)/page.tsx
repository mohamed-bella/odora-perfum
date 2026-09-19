import Image from "next/image";
import Link from "next/link";
import { CreditCard, Headphones, ShieldCheck, Truck } from "lucide-react";

import { Hero } from "@/components/storefront/hero";
import { ProductSlider } from "@/components/storefront/product-slider";
import { getCategories } from "@/lib/db/categories";
import { getProducts } from "@/lib/db/products";

export const dynamic = "force-dynamic";

const bottle = "/images/odora-bottle-real.png";

const CATEGORY_TONES = [
  "bg-[#dff2f8]",
  "bg-[#f7dce7]",
  "bg-[#eee0c7]",
  "bg-[#dedaf1]",
  "bg-[#e0eed9]",
  "bg-[#f6d9d4]",
  "bg-[#fcf0dc]",
  "bg-[#e5effb]",
];

export default async function HomePage() {
  const [products, categories] = await Promise.all([
    getProducts(),
    getCategories({ includeInactive: false }),
  ]);

  return (
    <>
      <Hero />

      <section className="bg-[#f1edf6]">
        <div className="page-shell grid divide-y divide-black/10 py-2 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          <Benefit icon={CreditCard} title="Buy now, pay later" detail="Flexible payment options" />
          <Benefit icon={Truck} title="Free delivery" detail="On orders over 700 MAD" />
          <Benefit icon={ShieldCheck} title="Authentic fragrances" detail="Quality guaranteed" />
        </div>
      </section>

      {/* Categories Visual Badges */}
      {categories.length > 0 && (
        <section className="page-shell py-12 sm:py-16">
          <div className="grid grid-cols-3 gap-5 sm:grid-cols-4 md:grid-cols-6 lg:flex lg:flex-wrap lg:justify-center sm:gap-7">
            {categories.map((category, index) => {
              const tone = CATEGORY_TONES[index % CATEGORY_TONES.length];
              const hasCustomImage = Boolean(category.image);

              return (
                <Link
                  href={`/store?category=${category.slug}`}
                  key={category.id}
                  className="group text-center lg:w-36"
                >
                  <div
                    className={`relative mx-auto aspect-square w-full max-w-36 overflow-hidden rounded-full border border-black/5 shadow-xs transition-all duration-300 group-hover:scale-105 group-hover:shadow-md ${
                      hasCustomImage ? "bg-[#f4f1ea]" : tone
                    }`}
                  >
                    {hasCustomImage ? (
                      <Image
                        src={category.image!}
                        alt={category.name}
                        fill
                        sizes="(max-width: 640px) 33vw, 150px"
                        className="object-cover transition-transform duration-300 group-hover:scale-110"
                      />
                    ) : (
                      <div className={`absolute inset-[12%] ${index % 2 ? "rotate-[8deg]" : "-rotate-[7deg]"}`}>
                        <Image
                          src={bottle}
                          alt={category.name}
                          fill
                          sizes="(max-width: 640px) 33vw, 150px"
                          className="object-contain transition-transform duration-300 group-hover:scale-110"
                        />
                      </div>
                    )}
                  </div>
                  <p className="mt-3 text-[11px] font-bold uppercase tracking-[0.12em] text-black/85 transition-colors group-hover:text-[#d71920]">
                    {category.name}
                  </p>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* 1. First Section: Slider containing ALL perfumes + View All button */}
      <ProductSlider
        title="All Perfumes"
        eyebrow="Complete Fragrance Collection"
        products={products}
        viewAllHref="/store"
        viewAllLabel="View All Perfumes"
        sectionTone="white"
      />

      {/* 2. Category Sections: A slider for EACH category + View All button for that category */}
      {categories.map((category, index) => {
        const categoryProducts = products.filter(
          (p) =>
            p.categoryId === category.id ||
            (p.categoryName && p.categoryName.toLowerCase() === category.name.toLowerCase())
        );

        if (categoryProducts.length === 0) return null;

        return (
          <ProductSlider
            key={category.id}
            title={category.name}
            eyebrow="Category Selection"
            products={categoryProducts}
            viewAllHref={`/store?category=${category.slug}`}
            viewAllLabel={`View All ${category.name}`}
            sectionTone={index % 2 === 0 ? "light" : "white"}
          />
        );
      })}

      {/* Prestige Arabic Edit Banner */}
      <section className="page-shell py-8 sm:py-12">
        <div className="relative min-h-[400px] overflow-hidden bg-[radial-gradient(circle_at_65%_40%,#fff8e9_0%,#ead9bb_50%,#d1b88c_100%)] px-8 py-12 sm:px-14">
          <div className="relative z-20 max-w-md py-8">
            <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#9a6b25]">The prestige edit</p>
            <h2 className="mt-4 text-4xl font-extrabold uppercase leading-[0.95] tracking-[-0.035em] sm:text-6xl">Luxurious<br />Arabic collection</h2>
            <p className="mt-5 max-w-sm text-sm leading-6 text-black/55">Opulent oud, glowing amber and precious spice in contemporary compositions.</p>
            <ShopButton label="Explore" />
          </div>
          <div className="absolute bottom-[-38%] right-[-2%] h-[125%] w-[42%] rotate-[12deg]"><Image src={bottle} alt="ODORA Arabic collection perfume" fill sizes="42vw" className="object-contain drop-shadow-2xl" /></div>
          <div className="absolute bottom-[-48%] right-[27%] hidden h-[105%] w-[33%] -rotate-[9deg] sm:block"><Image src={bottle} alt="" fill sizes="32vw" className="object-contain drop-shadow-xl" /></div>
        </div>
      </section>

      {/* Curated Gift sets */}
      <section id="gifts" className="page-shell grid gap-8 py-16 lg:grid-cols-[0.72fr_1.28fr] lg:items-center">
        <div className="max-w-sm"><p className="eyebrow">Curated together</p><h2 className="mt-3 text-4xl font-extrabold uppercase leading-none">Bundled<br />gift sets</h2><p className="mt-5 text-sm leading-7 text-black/50">Pair signature scents for celebrations, thoughtful gifts, or your own fragrance wardrobe.</p><ShopButton label="Shop gifts" /></div>
        <div className="grid grid-cols-3 gap-4">
          {products.slice(0, 3).map((product) => (
            <Link
              href={`/store/${product.slug}`}
              key={product.id}
              className="group relative aspect-[4/5] overflow-hidden rounded-xl border border-black/10 bg-white"
            >
              <div className="absolute inset-[10%]">
                <Image
                  src={product.image || bottle}
                  alt={product.name}
                  fill
                  sizes="25vw"
                  className="object-contain transition-transform group-hover:scale-105"
                />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Guarantees & Services */}
      <section className="bg-[#f2f2f2] py-12">
        <div className="page-shell grid gap-5 text-center sm:grid-cols-4">
          <Service icon={Truck} title="Quick delivery" />
          <Service icon={ShieldCheck} title="Secure checkout" />
          <Service icon={Headphones} title="Personal support" />
          <Service icon={CreditCard} title="Flexible payment" />
        </div>
      </section>
    </>
  );
}

function Benefit({ icon: Icon, title, detail }: { icon: typeof CreditCard; title: string; detail: string }) {
  return (
    <div className="flex items-center justify-center gap-3 px-5 py-5">
      <Icon className="size-5 text-[#d71920]" />
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.08em]">{title}</p>
        <p className="mt-0.5 text-[10px] text-black/45">{detail}</p>
      </div>
    </div>
  );
}

function ShopButton({ label }: { label: string }) {
  return (
    <Link
      href="/store"
      className="mt-7 inline-flex border border-black px-6 py-3 text-[9px] font-bold uppercase tracking-[0.2em] transition-colors hover:bg-black hover:text-white"
    >
      {label}
    </Link>
  );
}

function Service({ icon: Icon, title }: { icon: typeof Truck; title: string }) {
  return (
    <div className="flex items-center justify-center gap-3">
      <Icon className="size-5 text-[#d71920]" />
      <span className="text-[10px] font-bold uppercase tracking-[0.12em]">{title}</span>
    </div>
  );
}
