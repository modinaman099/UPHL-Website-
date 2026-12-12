import type { Metadata } from "next";
import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import EnquiryForm from "@/components/contact/EnquiryForm";
import { company, offices } from "@/data/company";

export const metadata: Metadata = {
  title: "Contact Us",
  description: "Start a project with UP Handloom: interior design, turnkey execution and furnishing from Noida, Uttar Pradesh.",
};

const item = "flex gap-4 border-t border-[#211e1a]/15 py-6";
const kicker = "text-[0.6rem] uppercase tracking-[0.18em] text-[#9a6437]";

export default function ContactPage() {
  const mapped = offices.filter((office) => office.mapQuery);
  return (
    <main className="bg-[#e7e1d8] text-[#211e1a]">
      {/* Intro */}
      <section className="bg-[#11100e] px-6 pb-20 pt-40 text-[#f1e9dd] md:px-[max(2rem,calc((100vw-1440px)/2+4rem))] md:pb-28 md:pt-48">
        <p className="eyebrow">Contact us</p>
        <div className="grid items-end gap-10 lg:grid-cols-[1.2fr_0.8fr]">
          <h1 className="font-serif text-[clamp(3rem,6.8vw,7.5rem)] font-normal leading-[0.9] tracking-[-0.055em]">Bring us the<br /><em className="text-[#b58a60]">brief.</em></h1>
          <p className="max-w-md text-[0.95rem] leading-relaxed text-[#8c857c]">Tell us about the space you are planning. Our team will respond to discuss scope, timeline and next steps.</p>
        </div>
      </section>

      {/* Form + details */}
      <section className="grid gap-16 px-6 py-20 md:px-[max(2rem,calc((100vw-1440px)/2+4rem))] md:py-28 lg:grid-cols-[1.25fr_0.75fr] lg:gap-24">
        <div>
          <p className="eyebrow !text-[#9a6437]">Enquiry</p>
          <h2 className="mb-12 !text-[clamp(2rem,3.4vw,3.2rem)]">Start a project.</h2>
          <EnquiryForm />
        </div>

        <aside aria-label="Contact details" className="lg:pt-2">
          <div className={item}>
            <Phone size={18} className="mt-1 shrink-0 text-[#9a6437]" />
            <div><p className={kicker}>Phone</p><a href={`tel:${company.phone.replace(/\s/g, "")}`} className="mt-2 block font-serif text-xl hover:text-[#9a6437]">{company.phone}</a></div>
          </div>
          <div className={item}>
            <Mail size={18} className="mt-1 shrink-0 text-[#9a6437]" />
            <div><p className={kicker}>Email</p><a href={`mailto:${company.email}`} className="mt-2 block break-all font-serif text-xl hover:text-[#9a6437]">{company.email}</a></div>
          </div>
          {company.whatsapp && (
            <div className={item}>
              <MessageCircle size={18} className="mt-1 shrink-0 text-[#9a6437]" />
              <div>
                <p className={kicker}>WhatsApp</p>
                <a href={`https://wa.me/${company.whatsapp}?text=${encodeURIComponent("Hello UP Handloom, I would like to discuss a project.")}`} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-2 bg-[#25d366] px-5 py-3 text-[0.65rem] uppercase tracking-[0.16em] text-[#0b2e17] hover:opacity-90">
                  Chat on WhatsApp
                </a>
              </div>
            </div>
          )}
          {offices.map((office) => (
            <div key={office.name} className={item}>
              <MapPin size={18} className="mt-1 shrink-0 text-[#9a6437]" />
              <div><p className={kicker}>Office · {office.name}</p><p className="mt-2 font-serif text-xl">{office.address}</p></div>
            </div>
          ))}
        </aside>
      </section>

      {/* Map: only for offices with a verified street address */}
      {mapped.length > 0 && (
        <section aria-label="Office locations" className={`grid gap-px bg-[#211e1a]/15 ${mapped.length > 1 ? "md:grid-cols-2" : ""}`}>
          {mapped.map((office) => (
            <iframe
              key={office.name}
              title={`Map: UP Handloom ${office.name} office`}
              src={`https://www.google.com/maps?q=${encodeURIComponent(office.mapQuery!)}&output=embed`}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="h-[420px] w-full border-0 grayscale-[0.4]"
            />
          ))}
        </section>
      )}
    </main>
  );
}
