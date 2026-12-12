import type { Metadata } from "next";

export const metadata: Metadata = { title: "About Us" };

// Figures and points as supplied in the company material.
const keyPoints = [
  "55+ industry-experienced staff",
  "2 stitching units",
  "Quality control department",
  "Fastest and hassle-free delivery",
  "75% repeated orders",
  "Cost-effective products and materials",
  "Customisation as per client's needs",
  "Onsite visits for detailing",
  "100% customer satisfaction",
  "Automated and advanced stitching technology",
];

const milestones = [
  "Founded in 1990",
  "Association with giants in the field of furnishing industry",
  "Setup of 5 showrooms in NCR",
  "Association with giants in the field of furnitures",
  "Setup of multiple CMT units",
  "In-house professional designing units",
  "In-house professional interior designers",
  "Association with manufacturing units for custom furniture and furnishing products",
  "In-house installation",
];

export default function AboutPage() {
  return (
    <main className="u-gutter pb-32 pt-44">
      <p className="eyebrow">We as a company</p>
      <h1 className="mb-10 font-serif font-normal leading-[.9] tracking-[-.055em] text-[clamp(3rem,6.8vw,7.5rem)] text-ivory">
        Built around the
        <br />
        <em className="text-bronze">whole experience.</em>
      </h1>

      <div className="grid gap-16 lg:grid-cols-2">
        <div>
          <p className="mb-6 text-xs uppercase tracking-[0.2em] text-bronze">Handlooms · We weave a better space</p>
          <p className="max-w-xl text-lg font-light leading-[1.8] text-warm-grey">
            Established in 1990 by Mr. M. M. Modi, we at UP Handloom deliver products and services that suffice all the needs of our customers at an affordable price. We ensure that none of the aspirations of the customer is compromised. The information shared about the product is unbiased and is to the best of industry knowledge.
          </p>
          <p className="mt-6 max-w-xl text-lg font-light leading-[1.8] text-warm-grey">
            We have been serving people for more than 25 years and achieving the highest level of customer satisfaction. With over millions of contented clients and association with India&apos;s finest manufacturers, we have topped the market chart in terms of sales and customer satisfaction.
          </p>

          <p className="mb-6 mt-14 text-xs uppercase tracking-[0.2em] text-bronze">Key points</p>
          <ul className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
            {keyPoints.map((point) => (
              <li key={point} className="border-t border-warm-grey/25 pt-4 font-light text-ivory">{point}</li>
            ))}
          </ul>
        </div>

        <div>
          <p className="mb-6 text-xs uppercase tracking-[0.2em] text-bronze">Milestones</p>
          <ol className="space-y-5">
            {milestones.map((item, i) => (
              <li key={item} className="flex gap-6 border-t border-warm-grey/25 pt-5 font-light text-ivory">
                <span className="w-8 shrink-0 text-xs tracking-[0.15em] text-bronze">{String(i + 1).padStart(2, "0")}</span>
                <span>{item}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </main>
  );
}
