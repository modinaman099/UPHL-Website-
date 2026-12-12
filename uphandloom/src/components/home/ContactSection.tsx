import Link from "next/link";
import { ArrowUpRight, Mail, MapPin, Phone } from "lucide-react";
import { company } from "@/data/company";

export default function ContactSection() {
  return (
    <section id="contact" className="contact-section">
      <div className="contact-intro">
        <h2>Bring us the<br /><em>brief.</em></h2>
        <Link href="/contact" className="contact-enquiry">Start your enquiry <ArrowUpRight size={20} /></Link>
      </div>

      <address className="contact-details" aria-label="UP Handloom contact details">
        <a href={`tel:${company.phone.replace(/\s/g, "")}`}><Phone aria-hidden="true" /><span>{company.phone}</span></a>
        <a href={`mailto:${company.email}`}><Mail aria-hidden="true" /><span>{company.email}</span></a>
        <p><MapPin aria-hidden="true" /><span>{company.location}</span></p>
      </address>
    </section>
  );
}
