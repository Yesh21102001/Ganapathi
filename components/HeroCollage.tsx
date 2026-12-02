"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Sparkles } from "lucide-react";
import WhatsAppIcon from "@/components/WhatsAppIcon";
import { site } from "@/lib/site";

type Stat = { value: string; label: string };
export type HeroSlide = {
  eyebrow: string;
  title: string; // "\n" splits it into lines; the last line is shown in the accent colour
  text: string;
  buttonLabel: string;
  href: string;
  image: { src: string; alt: string };
};

/** Hero that rotates through one slide per department. Pauses on hover/focus; static when motion is reduced. */
export default function HeroCollage({
  slides,
  stats = [],
  intervalMs = 3000,
}: {
  slides: HeroSlide[];
  stats?: Stat[];
  intervalMs?: number;
}) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const delay = (ms: number) => ({ "--hero-delay": `${ms}ms` }) as React.CSSProperties;

  // Slide motion. The active slide glides in from the right while the previous one glides out to the left.
  // A slide waiting on the right is repositioned instantly (no transition) so it is never seen moving.
  const EASE = "cubic-bezier(0.65, 0, 0.35, 1)";
  const MS = 1200;
  const stateOf = (i: number): "active" | "prev" | "next" => {
    const rel = (i - index + slides.length) % slides.length;
    return rel === 0 ? "active" : rel === slides.length - 1 ? "prev" : "next";
  };
  const motion = (i: number, distance: string, enterDelayMs: number): React.CSSProperties => {
    const st = stateOf(i);
    const x = st === "active" ? "0px" : st === "prev" ? `calc(-1 * ${distance})` : distance;
    return {
      transform: `translate3d(${x}, 0, 0)`,
      opacity: st === "active" ? 1 : 0,
      visibility: st === "active" ? "visible" : "hidden",
      transition:
        st === "next"
          ? "none"
          : `transform ${MS}ms ${EASE} ${st === "active" ? enterDelayMs : 0}ms, opacity ${MS}ms ${EASE} ${st === "active" ? enterDelayMs : 0}ms, visibility 0s linear ${st === "active" ? 0 : MS}ms`,
      willChange: "transform, opacity",
    };
  };

  useEffect(() => {
    if (slides.length < 2 || paused) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Restarts whenever `index` changes, so clicking a dot gives that slide a full interval.
    const id = window.setTimeout(() => setIndex((i) => (i + 1) % slides.length), intervalMs);
    return () => window.clearTimeout(id);
  }, [index, paused, slides.length, intervalMs]);

  if (slides.length === 0) return null;

  return (
    <section
      className="overflow-hidden bg-[#FCF8F3]"
      aria-roledescription="carousel"
      aria-label="Featured departments"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-10 sm:px-6 md:py-14 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-10 lg:px-8 lg:py-16">
        {/* Left: content. All slides share one grid cell so the block keeps the height of the tallest. */}
        <div className="text-center lg:text-left">
          <div style={delay(0)} className="hero-in grid">
            {slides.map((s, i) => {
              const active = i === index;
              const lines = s.title.split("\n");
              const Heading = i === 0 ? "h1" : "p";
              return (
                <div
                  key={s.href}
                  aria-hidden={!active}
                  style={motion(i, "64px", 160)}
                  className={`col-start-1 row-start-1 motion-reduce:!transition-none ${active ? "" : "pointer-events-none"}`}
                >
                  <p className="inline-flex items-center gap-2 rounded-full border border-[#2A1A14]/15 bg-white/60 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#6B4F43]">
                    <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[#7B1E2B]" />
                    {s.eyebrow}
                  </p>

                  <Heading className="mt-5 font-serif text-3xl leading-[1.12] text-[#2A1A14] sm:text-4xl lg:text-[2.6rem] xl:text-5xl">
                    {lines.map((line, li) => (
                      <span key={li} className={`block ${li === lines.length - 1 && lines.length > 1 ? "text-[#7B1E2B]" : ""}`}>
                        {line}
                      </span>
                    ))}
                  </Heading>

                  <p className="mx-auto mt-5 max-w-md text-sm leading-relaxed text-[#6B4F43] sm:text-base lg:mx-0">{s.text}</p>

                  <div className="mt-7 flex flex-wrap items-center justify-center gap-3 lg:justify-start">
                    <Link
                      href={s.href}
                      tabIndex={active ? 0 : -1}
                      className="inline-flex items-center gap-2 rounded-full bg-[#7B1E2B] px-6 py-3 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-[#611722] hover:shadow-md active:translate-y-0"
                    >
                      {s.buttonLabel}
                      <ArrowRight size={16} aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              );
            })}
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
          <div className="w-full max-w-[340px] sm:max-w-[400px] lg:max-w-[440px]">
          <div className="group relative">
            <div className="relative aspect-[4/5] overflow-hidden rounded-b-3xl rounded-t-full bg-[#EADBC8] shadow-xl shadow-[#2A1A14]/10">
              {slides.map((s, i) => (
                <Image
                  key={s.image.src}
                  src={s.image.src}
                  alt={s.image.alt}
                  fill
                  priority={i === 0}
                  aria-hidden={i !== index}
                  sizes="(min-width: 1024px) 440px, 80vw"
                  style={motion(i, "100%", 0)}
                  className="object-cover object-top motion-reduce:!transition-none"
                />
              ))}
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

          {slides.length > 1 && (
            <div className="mt-6 flex items-center justify-center gap-2.5" role="tablist" aria-label="Choose department">
              {slides.map((s, i) => (
                <button
                  key={s.href}
                  type="button"
                  role="tab"
                  aria-selected={i === index}
                  aria-label={`Show ${s.eyebrow}`}
                  onClick={() => setIndex(i)}
                  className={`h-2 rounded-full transition-all duration-300 ${
                    i === index ? "w-7 bg-[#7B1E2B]" : "w-2 bg-[#2A1A14]/25 hover:bg-[#2A1A14]/45"
                  }`}
                />
              ))}
            </div>
          )}
          </div>
        </div>
      </div>
    </section>
  );
}
