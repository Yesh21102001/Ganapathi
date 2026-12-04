import Link from "next/link";
import Image from "next/image";
import { getCollections, getProducts, safe } from "@/lib/shopify";
import CategoryCard from "@/components/CategoryCard";
import ProductCard from "@/components/ProductCard";
import KidsSection from "@/components/KidsSection";
import Reviews from "@/components/Reviews";
import HelpBand from "@/components/HelpBand";
import HeroCollage from "@/components/HeroCollage";
import MarqueeStrip from "@/components/MarqueeStrip";
import { collectionImages, homeCollections, marqueeMessages, priorityHandles, shopByCollection } from "@/lib/site";
import type { ShopifyProduct } from "@/types/shopify";

function Section({
  title,
  href,
  products,
}: {
  title: string;
  href: string;
  products: ShopifyProduct[];
}) {
  if (products.length === 0) return null;
  return (
    <section>
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
        <div data-reveal="fade" className="mb-8 flex items-end justify-between gap-4">
          <h2 className="font-serif text-3xl font-medium text-[#2A1A14] sm:text-4xl">{title}</h2>
          <Link href={href} className="shrink-0 text-sm font-medium text-[#7B1E2B] hover:underline">
            View all
          </Link>
        </div>
        {/* Phones and tablets: swipeable slider showing 1.5 cards on phones, 3.3 on tablets. Desktop: 4-up grid. */}
        <div className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-pl-4 px-4 pb-2 [scrollbar-width:none] sm:-mx-6 sm:scroll-pl-6 sm:px-6 lg:mx-0 lg:grid lg:grid-cols-4 lg:gap-x-5 lg:gap-y-8 lg:overflow-visible lg:px-0 lg:pb-0 [&::-webkit-scrollbar]:hidden">
          {products.slice(0, 8).map((product, i) => (
            <div
              key={product.id}
              data-reveal="zoom"
              className={`w-[calc((100%-1rem)/1.5)] shrink-0 snap-start sm:w-[calc((100%-2rem)/3.3)] lg:w-auto ${
                i >= 4 ? "lg:hidden" : ""
              }`}
            >
              <ProductCard product={product} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function heroImage(p?: ShopifyProduct) {
  return p?.featuredImage?.url ? { src: p.featuredImage.url, alt: p.featuredImage.altText || p.title } : null;
}

export default async function Home() {
  const [collections, newest, bestSelling] = await Promise.all([
    safe(getCollections(), []),
    safe(getProducts(8, "CREATED_AT"), []),
    safe(getProducts(8, "BEST_SELLING"), []),
  ]);

  const rank = (h: string) => {
    const i = priorityHandles.indexOf(h);
    return i === -1 ? priorityHandles.length : i;
  };
  const shopCollections = collections
    .filter((c) => priorityHandles.includes(c.handle))
    .sort((a, b) => rank(a.handle) - rank(b.handle));
  const shopHandles = new Set(collections.map((c) => c.handle));
  const homeChips = homeCollections.filter((c) => shopHandles.has(c.handle));
  const nothingLoaded = collections.length === 0 && newest.length === 0;

  return (
    <>
      {/* HERO */}
      <HeroCollage
        slides={[
          {
            eyebrow: "Women's Wear",
            title: "Sarees and Ethnic Wear\nfor Every Occasion",
            text: "Sarees, lehengas, kurtis and festive wear, chosen with care for every woman.",
            buttonLabel: "Shop Women",
            href: "/collections/women",
            image: { src: "/images/Elegant Purple Saree Portrait.png", alt: "Woman wearing an elegant purple saree" },
          },
          {
            eyebrow: "Uniforms",
            title: "Uniforms for Schools,\nColleges and Workplaces",
            text: "School, college, medical and corporate uniforms, made to last and supplied in bulk.",
            buttonLabel: "Shop Uniforms",
            href: "/collections/school-uniform",
            image: { src: "/images/hero-uniforms-2.png", alt: "Young man and woman in college uniforms with backpacks" },
          },
          {
            eyebrow: "Home Essentials",
            title: "Bedsheets, Towels and\nHome Textiles",
            text: "Bedsheets, bath towels, covers and more to make every home feel comfortable.",
            buttonLabel: "Shop Home Essentials",
            href: "/collections/home-essentials",
            image: { src: "/images/hero-home-essentials.png", alt: "Grey quilted bedding set on a bed against a terracotta wall" },
          },
        ]}
        stats={[
          { value: String(shopCollections.length), label: "Shop departments" },
          { value: String(collections.length), label: "Collections" },
          { value: "WhatsApp", label: "Order support" },
        ]}
      />

      <MarqueeStrip messages={marqueeMessages} />

      {nothingLoaded && (
        <div className="mx-auto max-w-3xl px-4 py-16 text-center">
          <h2 className="font-serif text-3xl font-medium text-[#2A1A14]">We could not load the catalogue</h2>
          <p className="mt-3 text-[#6B4F43]">
            The store is not responding right now. Please try again in a moment.
          </p>
        </div>
      )}

      {/* COLLECTIONS, straight from Shopify */}
      {shopCollections.length > 0 && (
        <section className="bg-[#F3EADF]">
          <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
            <div data-reveal="fade" className="mb-8 flex items-end justify-between gap-4">
              <h2 className="font-serif text-3xl font-medium text-[#2A1A14] sm:text-4xl">
                Shop by collection
              </h2>
              <Link href="/collections" className="shrink-0 text-sm font-medium text-[#7B1E2B] hover:underline">
                All collections
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 max-sm:[&>:first-child:nth-last-child(3)]:col-span-2 max-sm:[&>:first-child:nth-last-child(3)>div:first-child]:aspect-[4/3] max-sm:[&>:first-child:nth-last-child(3)_img]:object-top">
              {shopByCollection.flatMap((entry, index) => {
                const collection = shopCollections.find((c) => c.handle === entry.handle);
                return collection ? [{ collection, title: entry.title, index }] : [];
              }).map(({ collection, title, index }) => (
                <CategoryCard
                  key={collection.id}
                  index={index}
                  title={title}
                  href={`/collections/${collection.handle}`}
                  imageUrl={collectionImages[collection.handle] ?? collection.image?.url ?? null}
                />
              ))}
            </div>
          </div>
        </section>
      )}

      <Section title="New arrivals" href="/collections/new-arrivals" products={newest} />

      {/* FEATURE BANNER */}
      <section className="bg-[#7B1E2B]">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 lg:px-8">
          <div data-reveal="zoom" className="relative aspect-[4/3] overflow-hidden rounded-sm bg-[#A24B54]">
            <Image
              src="/images/Elegant Taupe Striped Bedroom Retreat.png"
              alt="Stacked terry towels in rust and brown tones"
              fill
              sizes="(min-width: 768px) 50vw, 100vw"
              className="object-cover"
            />
          </div>
          <div data-reveal="slide">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#F2D9A0]">
              Home · Textiles
            </p>
            <h2 className="mt-3 font-serif text-3xl font-medium text-[#FBF7F1] sm:text-4xl">
              Home Essentials
            </h2>
            {homeChips.length > 0 && (
              <div className="mt-5 flex flex-wrap gap-2">
                {homeChips.map((c) => (
                  <Link
                    key={c.handle}
                    href={`/collections/${c.handle}`}
                    className="rounded-sm border border-[#FBF7F1]/40 px-3.5 py-1.5 text-xs text-[#FBF7F1] transition hover:bg-[#FBF7F1]/10"
                  >
                    {c.label}
                  </Link>
                ))}
              </div>
            )}
            <Link
              href="/collections/home-essentials"
              className="mt-8 inline-block rounded-sm bg-[#FBF7F1] px-6 py-3.5 text-sm font-semibold text-[#2A1A14] transition hover:-translate-y-0.5 hover:bg-white hover:shadow-md"
            >
              Shop home essentials
            </Link>
          </div>
        </div>
      </section>

      <Section title="Best sellers" href="/collections/best-sellers" products={bestSelling} />

      <Reviews />
      <KidsSection collections={collections} />
      <HelpBand />
      
    </>
  );
}
