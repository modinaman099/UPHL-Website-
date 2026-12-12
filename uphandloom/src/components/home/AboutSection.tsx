import { company } from "@/data/company";

// Key points and milestones as supplied in the company material.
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

// The layout rules in globals.css expect a single text block as the section's direct child.
export default function AboutSection() {
  return (
    <section id="about" className="about-section">
      <div>
        <h2>Built around the<br /><em>whole experience.</em></h2>
        <p>{company.description} We bring design, execution and furnishing together under one project conversation—so spaces feel as considered in use as they do on day one.</p>
      </div>

      <article className="mt-20 grid gap-14 text-[#171411] lg:grid-cols-2">
        <div>
          <p className="max-w-xl text-[1.05rem] font-light leading-[1.85] text-[#4a433a]">
            Established in 1990 by Mr. M. M. Modi, we at UP Handloom deliver products and services that suffice all the needs of our customers at an affordable price. We ensure that none of the aspirations of the customer is compromised. The information shared about the product is unbiased and is to the best of industry knowledge.
          </p>
          <p className="mt-6 max-w-xl text-[1.05rem] font-light leading-[1.85] text-[#4a433a]">
            We have been serving people for more than 25 years and achieving the highest level of customer satisfaction. With over millions of contented clients and association with India&apos;s finest manufacturers, we have topped the market chart in terms of sales and customer satisfaction.
          </p>

          <p className="mb-6 mt-12 text-[0.68rem] uppercase tracking-[0.18em] text-[#a87348] font-medium">Key points</p>
          <ul className="grid gap-x-8 gap-y-3 sm:grid-cols-2">
            {keyPoints.map((point) => (
              <li key={point} className="border-t border-[#171411]/15 pt-4 text-[0.92rem]">{point}</li>
            ))}
          </ul>
        </div>

        <div>
          <p className="mb-6 text-[0.68rem] uppercase tracking-[0.18em] text-[#a87348] font-medium">Milestones</p>
          <ol className="space-y-4">
            {milestones.map((item, i) => (
              <li key={item} className="flex gap-5 border-t border-[#171411]/15 pt-5">
                <span className="w-8 shrink-0 text-[0.68rem] tracking-[0.12em] text-[#a87348] font-medium">{String(i + 1).padStart(2, "0")}</span>
                <span>{item}</span>
              </li>
            ))}
          </ol>
        </div>
      </article>
    </section>
  );
}
