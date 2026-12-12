import type { Metadata } from "next";
import PageIntro from "@/components/layout/PageIntro";

export const metadata: Metadata = { title: "Sectors" };

export default function SectorsPage() {
  return <PageIntro title="Sectors" />;
}
