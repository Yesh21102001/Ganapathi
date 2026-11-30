/** Slow, endless scrolling ticker. Pauses on hover; static (and still readable) when motion is reduced. */
export default function MarqueeStrip({ messages }: { messages: string[] }) {
  if (messages.length === 0) return null;
  const row = (hidden: boolean) => (
    <ul aria-hidden={hidden} className="flex shrink-0 items-center">
      {messages.map((m) => (
        <li key={m} className="flex items-center whitespace-nowrap px-5 text-[11px] font-medium uppercase tracking-[0.2em] sm:px-8 sm:text-xs">
          {m}
          <span aria-hidden="true" className="ml-5 text-[8px] text-[#F2D9A0] sm:ml-8">&#10022;</span>
        </li>
      ))}
    </ul>
  );

  return (
    <section aria-label="Highlights" className="marquee-section group overflow-hidden bg-[#7B1E2B] py-2.5 text-[#FBF7F1] sm:py-3">
      <div className="marquee-track flex w-max group-hover:[animation-play-state:paused]">
        {/* Even number of copies: the track slides by exactly half, so each half must be wider than the viewport. */}
        {row(false)}
        {row(true)}
        {row(true)}
        {row(true)}
        {row(true)}
        {row(true)}
      </div>
    </section>
  );
}
