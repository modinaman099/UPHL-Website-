"use client";

import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { company } from "@/data/company";

// There is no form backend in this project yet, so a valid enquiry is handed to the visitor's
// email app (mailto) addressed to the company inbox. Nothing is claimed to be "sent" by the site.
// shortcut: mailto hand-off, replace with a server action + mail provider when one is available.
const field = "w-full border-0 border-b border-[#211e1a]/25 bg-transparent px-0 py-3 text-[0.95rem] text-[#211e1a] outline-none transition-colors placeholder:text-[#9b948a] focus:border-[#9a6437]";
const label = "text-[0.62rem] uppercase tracking-[0.16em] text-[#645d54]";

export default function EnquiryForm() {
  const [opened, setOpened] = useState(false);

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const get = (k: string) => String(data.get(k) ?? "").trim();
    const subject = `Project enquiry${get("company") ? ` — ${get("company")}` : ""}`;
    const body = [`Name: ${get("name")}`, `Company: ${get("company") || "—"}`, `Phone: ${get("phone") || "—"}`, `Email: ${get("email")}`, "", get("message")].join("\n");
    window.location.href = `mailto:${company.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setOpened(true);
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-x-8 gap-y-7 sm:grid-cols-2">
      <label className="grid gap-1">
        <span className={label}>Name *</span>
        <input name="name" required autoComplete="name" maxLength={100} className={field} />
      </label>
      <label className="grid gap-1">
        <span className={label}>Company</span>
        <input name="company" autoComplete="organization" maxLength={120} className={field} />
      </label>
      <label className="grid gap-1">
        <span className={label}>Phone</span>
        <input name="phone" type="tel" autoComplete="tel" pattern="[+0-9 ()\-]{7,20}" title="Digits, spaces, +, ( ) and - only" className={field} />
      </label>
      <label className="grid gap-1">
        <span className={label}>Email *</span>
        <input name="email" type="email" required autoComplete="email" maxLength={160} className={field} />
      </label>
      <label className="grid gap-1 sm:col-span-2">
        <span className={label}>Message *</span>
        <textarea name="message" required rows={5} maxLength={4000} placeholder="Tell us about the space, location, scope and timeline." className={`${field} resize-y`} />
      </label>
      <div className="flex flex-col gap-4 sm:col-span-2 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-sm text-[0.75rem] leading-relaxed text-[#7a7167]" aria-live="polite">
          {opened
            ? `Your email app should now be open with the enquiry addressed to ${company.email}. Press send there to submit it.`
            : `Submitting opens your email app with this enquiry addressed to ${company.email}.`}
        </p>
        <button type="submit" className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-3 bg-[#211e1a] px-8 py-4 text-[0.65rem] uppercase tracking-[0.2em] text-[#f1e9dd] transition-colors hover:bg-[#9a6437]">
          Send enquiry <ArrowUpRight size={14} />
        </button>
      </div>
    </form>
  );
}
