/* eslint-disable @next/next/no-img-element -- small static brand marks; no optimisation needed */
import { trustedPartners } from "@/data/company";

// "Trusted by": a minimal logo strip that scrolls right-to-left forever. The track holds four identical
// sets and slides by exactly one set (-25%), so the loop restarts invisibly. Pauses on hover.
const COPIES = 4;

export default function TrustRail() {
  return (
    <section aria-label="Trusted by" className="w-full bg-[#ece4d9] py-9 text-[#211d18]">
      <div className="flex w-full items-center">
        <h2 className="shrink-0 pl-6 pr-0 !font-sans !text-[0.7rem] !leading-none !tracking-[0.08em] !text-[#211d18] md:pl-[max(2rem,calc((100vw-1440px)/2+4rem))]">Trusted by</h2>
        <div className="trust-marquee min-w-0 flex-1 overflow-hidden" aria-live="off">
          <div className="trust-track">
            {Array.from({ length: COPIES }, (_, copy) => (
              <ul key={copy} className="trust-set" aria-hidden={copy > 0 || undefined}>
                {trustedPartners.map(({ name, logo, showName, wordmarkClass }) => (
                  <li key={name} className="flex shrink-0 items-center gap-2.5 text-[#635c54]">
                    {logo && <img src={logo} alt={showName ? "" : name} loading="lazy" className={showName ? "trust-logo-mark" : "trust-logo"} />}
                    {(showName || !logo) && <span className={`trust-wordmark ${wordmarkClass ?? ""}`}>{name}</span>}
                  </li>
                ))}
              </ul>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
