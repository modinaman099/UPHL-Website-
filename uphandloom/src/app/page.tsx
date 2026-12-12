import Hero from "@/components/home/Hero";
import AboutSection from "@/components/home/AboutSection";
import ServicesOverview from "@/components/home/ServicesOverview";
import SectorCarousel from "@/components/home/SectorCarousel";
// EXPERIMENT (branch experiment/floating-workflow): the six-stage floating model stands in for
// the original 16-stage <Workflow />, which is kept untouched in components/home/Workflow.tsx.
import FloatingWorkflow from "@/components/home/FloatingWorkflow";
import TrustRail from "@/components/home/TrustRail";
import Proof from "@/components/home/Proof";
import ContactSection from "@/components/home/ContactSection";
import Testimonials from "@/components/home/Testimonials";

// Section order is fixed by the design; each section owns its own state.
export default function Home() {
  return (
    <main>
      <Hero />
      <TrustRail />
      <Proof />
      <FloatingWorkflow />
      <ServicesOverview />
      <SectorCarousel />
      <AboutSection />
      <Testimonials />
      <ContactSection />
    </main>
  );
}
