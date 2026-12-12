import type { Metadata } from "next";
import PageIntro from "@/components/layout/PageIntro";

export const metadata: Metadata = { title: "Projects" };

export default function ProjectsPage() {
  return <PageIntro title="Projects" />;
}
