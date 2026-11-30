import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Sparkles } from "lucide-react";
import WhatsAppIcon from "@/components/WhatsAppIcon";
import { site } from "@/lib/site";

type Img = { src: string; alt: string };
type Stat = { value: string; label: string };

export default function HeroCollage({
  title,
  image,
  eyebrow,
  stats = [],
}: {
  title: string; // "\n" splits it into lines; the last line is shown in the accent colour
  image: Img;
  eyebrow?: string;
  stats?: Stat[];
}) {
  const lines = title.split("\n");
  const delay = (ms: number) => ({ "--hero-delay": `${ms}ms` }) as React.CSSProperties;

  return (
    <section className="overflow-hidden bg-[#FCF8F3]">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-10 sm:px-6 md:py-14 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-10 lg:px-8 lg:py-16">
        {/* Left: content */}
        <div className="text-center lg:text-left">
          {eyebrow && (
            <p style={delay(0)} className="hero-in inline-flex items-center gap-2 rounded-full border border-[#2A1A14]/15 bg-white/60 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#6B4F43]">
              <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[#7B1E2B]" />
              {eyebrow}
            </p>
          )}

          <h1 style={delay(100)} className="hero-in mt-5 font-serif text-3xl leading-[1.12] text-[#2A1A14] sm:text-4xl lg:text-[2.6rem] xl:text-5xl">
            {lines.map((line, i) => (
              <span key={i} className={`block ${i === lines.length - 1 && lines.length > 1 ? "text-[#7B1E2B]" : ""}`}>
                {line}
              </span>
            ))}
          </h1>

          <p style={delay(250)} className="hero-in mx-auto mt-5 max-w-md text-sm leading-relaxed text-[#6B4F43] sm:text-base lg:mx-0">
            Sarees, ethnic wear, kids wear, bedsheets and bath towels, chosen for every member of your family.
          </p>

          <div style={delay(350)} className="hero-in mt-7 flex flex-wrap items-center justify-center gap-3 lg:justify-start">
            <Link
              href="/products"
              className="inline-flex items-center gap-2 rounded-full bg-[#7B1E2B] px-6 py-3 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-[#611722] hover:shadow-md active:translate-y-0"
            >
              Shop Collection
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>

          {stats.length > 0 && (
            <dl style={delay(480)} className="hero-in mt-9 flex justify-center gap-8 border-t border-[#2A1A14]/10 pt-6 sm:gap-12 lg:justify-start">
              {stats.map((s) => (
                <div key={s.label}>
                  <dt className="font-serif text-2xl text-[#2A1A14] sm:text-3xl">{s.value}</dt>
                  <dd className="mt-1 text-xs text-[#6B4F43]">{s.label}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>

        {/* Right: arch image with floating cards */}
        <div style={delay(600)} className="hero-in flex justify-center lg:justify-end">
          <div className="group relative w-full max-w-[340px] sm:max-w-[400px] lg:max-w-[440px]">
            <div className="relative aspect-[4/5] overflow-hidden rounded-b-3xl rounded-t-full bg-[#EADBC8] shadow-xl shadow-[#2A1A14]/10">
              <Image
                src={image.src}
                alt={image.alt}
                fill
                priority
                sizes="(min-width: 1024px) 440px, 80vw"
                className="object-cover object-top transition duration-[1400ms] group-hover:scale-105"
              />
            </div>

            {/* Top-left floating badge */}
            <Link
              href="/collections/new-arrivals"
              className="absolute left-0 top-[18%] flex -translate-x-4 items-center gap-2.5 rounded-xl bg-white px-3.5 py-2.5 shadow-lg shadow-[#2A1A14]/10 transition hover:-translate-y-0.5 sm:-translate-x-10"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#7B1E2B]/10 text-[#7B1E2B]">
                <Sparkles size={16} aria-hidden="true" />
              </span>
              <span className="text-xs font-semibold text-[#2A1A14]">New Arrivals</span>
            </Link>

            {/* Bottom-left floating card */}
            <a
              href={`https://wa.me/${site.whatsapp}`}
              className="absolute bottom-6 left-0 flex -translate-x-4 items-center gap-3 rounded-xl bg-[#7B1E2B] px-4 py-3 text-white shadow-lg shadow-[#7B1E2B]/25 hover:bg-[#611722] transition hover:-translate-y-0.5 sm:-translate-x-8"
            >
              <WhatsAppIcon className="h-6 w-6 shrink-0 text-white" />
              <span className="text-left">
                <span className="block text-xs font-semibold">Order on WhatsApp</span>
                <span className="block text-[11px] text-white/70">{site.phone}</span>
              </span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
