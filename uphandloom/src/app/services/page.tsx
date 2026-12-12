import type { Metadata } from "next";
import PageIntro from "@/components/layout/PageIntro";

export const metadata: Metadata = { title: "Services" };

export default function ServicesPage() {
  return <PageIntro title="Services" />;
}
