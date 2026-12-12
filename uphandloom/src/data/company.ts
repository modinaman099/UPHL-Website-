// UP Handloom content source. Replace only this file (and public assets) when
// approved company material arrives; presentation components consume these exports.
export type ProjectCategory = "Corporate" | "Hospitality" | "Healthcare" | "Educational" | "Residential" | "Institutional" | "Retail";
export type Project = { id: string; title: string; category: ProjectCategory; location: string; year: string; area: string; image: string; beforeImage: string; afterImage: string; synopsis: string; isDemo: true; caseStudy: { original: string; concept: string; materials: string[]; execution: string } };

export const company = {
  name: "UP Handloom",
  tagline: "We don't just design spaces. We engineer experiences.",
  subTagline: "Bringing together design, technology and precision execution to create exceptional spaces.",
  description: "UP Handloom is a full-service interior design, furnishing and turnkey execution company based in Noida, Uttar Pradesh.",
  location: "Noida, Uttar Pradesh, India",
  email: "info@uphandloom.co.in",
  phone: "+91 120 425 2216", // as published in the footer of uphandloom.co.in
  // WhatsApp number (digits with country code, e.g. "919876543210"). Leave empty until confirmed:
  // the Contact page only shows the WhatsApp option when this is set.
  whatsapp: "",
  website: "https://uphandloom.co.in",
};

// Offices shown on the Contact page. Add `mapQuery` (a full, verified street address) to show a map;
// offices without one are listed without a map so no location is guessed.
export const offices: { name: string; address: string; mapQuery?: string }[] = [
  { name: "Noida", address: "Noida, Uttar Pradesh, India" },
];

export const navigation = [
  { label: "Our Work", href: "#portfolio" },
  { label: "Capabilities", href: "#capabilities" },
  { label: "Our Approach", href: "#approach" },
  { label: "About Us", href: "#about" },
];

export const projects: Project[] = [
  { id: "horizon-house", title: "Horizon House", category: "Corporate", location: "NCR, India", year: "2026", area: "18,000 sq ft", image: "https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=1800&q=85", beforeImage: "https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1800&q=85", afterImage: "https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=1800&q=85", synopsis: "A hospitality-led workplace calibrated for focus, gathering and quiet confidence.", isDemo: true, caseStudy: { original: "An open shell with uneven daylight and no spatial hierarchy.", concept: "A central arrival sequence establishes a calm rhythm before opening into flexible work neighbourhoods.", materials: ["Fluted oak", "Honed stone", "Antique bronze", "Wool acoustic felt"], execution: "Phased coordination of civil, MEP, bespoke joinery and final styling." } },
  { id: "courtyard-table", title: "Courtyard Table", category: "Hospitality", location: "NCR, India", year: "2026", area: "6,400 sq ft", image: "https://images.unsplash.com/photo-1515003197210-e0cd71810b5f?auto=format&fit=crop&w=1800&q=85", beforeImage: "https://images.unsplash.com/photo-1519710164239-da123dc03ef4?auto=format&fit=crop&w=1800&q=85", afterImage: "https://images.unsplash.com/photo-1515003197210-e0cd71810b5f?auto=format&fit=crop&w=1800&q=85", synopsis: "An intimate dining room where texture, shadow and circulation create the atmosphere.", isDemo: true, caseStudy: { original: "A generic fit-out with fragmented circulation and little acoustic control.", concept: "A layered perimeter frames a social centre, creating degrees of privacy without closing the room.", materials: ["Lime plaster", "Smoked timber", "Leather", "Hand-finished metal"], execution: "Custom fabrication, lighting focus and operational commissioning in a live-neighbourhood setting." } },
  { id: "quiet-ward", title: "Quiet Ward", category: "Healthcare", location: "NCR, India", year: "2026", area: "9,200 sq ft", image: "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=1800&q=85", beforeImage: "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=1800&q=85", afterImage: "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=1800&q=85", synopsis: "A patient-first environment that brings clarity to complex care journeys.", isDemo: true, caseStudy: { original: "A circulation-heavy plan with limited intuitive wayfinding.", concept: "Warm, legible touchpoints turn a clinical brief into an environment of reassurance.", materials: ["Antimicrobial laminate", "Solid surface", "Acoustic ceiling", "Low-VOC paint"], execution: "Detail-led coordination around infection-control, accessibility and staged access windows." } },
];

export const capabilities = [
  { number: "01", title: "Space planning & design", text: "Sets the master layout, dimensions and one brief that every trade builds from." },
  { number: "02", title: "Civil & masonry", text: "Structural and wet work, done first on site." },
  { number: "03", title: "MEP services", text: "One team runs all services, so the ceiling closes only after every service is inside." },
  { number: "04", title: "Ceiling & flooring", text: "Installed over the services, on the same levels and surveys." },
  { number: "05", title: "Carpentry & joinery", text: "One workshop, one set of materials and one set of site measurements." },
  { number: "06", title: "Finishes", text: "One crew moves through the walls in order, so nothing is painted twice." },
  { number: "07", title: "Glass & metal fabrication", text: "Made off-site and fitted on site." },
  { number: "08", title: "Furnishing & installation", text: "The final styling stage before sign-off." },
  { number: "09", title: "Inspection & handover", text: "Snagging, quality verification and final client sign-off once every trade clears the site." },
];
export const endToEndServices = [
  "Interior design", "Space planning", "Civil execution", "Electrical & data", "HVAC coordination", "Ceilings & acoustics", "Painting & finishes", "Carpets & blinds", "Furniture fabrication", "Furnishing", "Project management", "Quality assurance", "Handover & warranty support",
];
export const proofPoints = [
  { kicker: "01", title: "Being AI-Native", sub: "Powered by Intelligence, Built for Speed", text: "Our AI-native foundation transforms how we serve you. By automating workflows and learning from real-time insights, we deliver tailored experiences, proactive support, and rapid product updates—giving you faster, smarter results without the wait." },
  { kicker: "02", title: "Craftsmanship & Precision", sub: "Built on Experience, Verified at Every Step", text: "We pair seasoned industry specialists with strict quality assurance at every stage of delivery. By combining deep domain expertise with meticulous review standards, we eliminate guesswork, prevent costly errors, and ensure every deliverable meets the highest bar." },
  { kicker: "03", title: "Reassuring & Reliable", sub: "Built to Last. Backed for the Long Haul.", text: "Our commitment doesn't end at delivery. Every project is protected by a comprehensive warranty and dedicated aftercare support—giving you complete peace of mind, rapid troubleshooting, and a long-term partner invested in your ongoing success." },
];
// "Where we work" carousel. Images are placeholders (not UP Handloom projects): replace `image`
// with approved project photography, and drop `credit` once the photo is yours.
export type Sector = { title: string; image: string; credit?: string };
export const sectors: Sector[] = [
  { title: "HOSPITAL", image: "/images/sectors/hospital.webp" },
  { title: "CONTROL ROOM", image: "/images/sectors/control-room.webp", credit: "Photo: Masdestructive, CC BY-SA 3.0, via Wikimedia Commons" },
  { title: "CORPORATE WORKPLACE", image: "/images/sectors/corporate-workplace.webp" },
  { title: "STUDIO", image: "/images/sectors/studio.webp" },
  { title: "INSTITUTIONS", image: "/images/sectors/institutions.webp" },
  { title: "RAILWAY COACHES", image: "/images/sectors/railway-coaches.webp", credit: "Photo: Sameer2905, CC BY-SA 4.0, via Wikimedia Commons" },
];
export const sectorsFeature = {
  heading: "Better decisions across the lifecycle",
  text: "Handle claims faster, more consistently, and with greater confidence. Review policy documents and coverage positions at scale. Better decisions, made faster, across the full lifecycle.",
};
export const scale = [
  { value: "100+", label: "Projects completed" },
  { value: "25+", label: "Years of experience" },
  { value: "06", label: "Delivery stages, one team" },
];
// Client and institution marks extracted from the supplied UP Handloom client
// board. All entries intentionally live in one rail—there is no sector split.
// Add approved artwork to `logo` as it arrives; logo-only entries stay logo-only.
// Client and institution marks for the homepage trust rail. Names only appear
// where a crest by itself would not clearly identify the institution.
export const trustedPartners: { name: string; logo?: string; showName?: boolean; wordmarkClass?: string }[] = [
  { name: "IIT Kanpur", logo: "/images/logos/iit-kanpur.svg", showName: true, wordmarkClass: "trust-wordmark-iitk" },
  { name: "IIT Delhi", logo: "/images/logos/iit-delhi-transparent.png", showName: true, wordmarkClass: "trust-wordmark-iitd" },
  { name: "IIM Lucknow", logo: "/images/logos/client-board/iim-lucknow.png" },
  { name: "Amity University", logo: "/images/logos/client-board/amity-university.png" },
  { name: "Indian Institute of Tourism & Travel Management, Bhubaneswar", logo: "/images/logos/client-board/iit-tourism.png" },
  { name: "Bank of India", logo: "/images/logos/client-board/bank-of-india.png" },
  { name: "GAIL (India) Limited", logo: "/images/logos/client-board/gail.png" },
  { name: "New Okhla Industrial Development Authority", logo: "/images/logos/client-board/noida.png" },
  { name: "Bureau of Indian Standards", logo: "/images/logos/client-board/bis.png" },
  { name: "Shiv Nadar School", logo: "/images/logos/client-board/shiv-nadar-school.png" },
  { name: "Jaypee Institute of Information Technology", logo: "/images/logos/client-board/jiit.png" },
  { name: "Indian Railways", logo: "/images/logos/client-board/indian-railways.png" },
  { name: "BHEL", logo: "/images/logos/client-board/bhel.png" },
  { name: "Ashoka University", logo: "/images/logos/client-board/ashoka.png" },
  { name: "Department of School Education & Literacy", logo: "/images/logos/client-board/school-education.png" },
  { name: "Lloyd Law College", logo: "/images/logos/client-board/lloyd-law.png" },
  { name: "National Investigation Agency", logo: "/images/logos/client-board/nia.png" },
  { name: "TCI", logo: "/images/logos/client-board/tci.png" },
  { name: "Central Industrial Security Force", logo: "/images/logos/client-board/cisf.png" },
  { name: "Shiv Nadar University", logo: "/images/logos/client-board/shiv-nadar-university.png" },
  { name: "Bank of Baroda", logo: "/images/logos/client-board/bank-of-baroda.png" },
  { name: "KRIBHCO Fertilizers Limited", logo: "/images/logos/client-board/kribhco.png" },
  { name: "NTPC", logo: "/images/logos/client-board/ntpc.png" },
  { name: "Indian Oil", logo: "/images/logos/client-board/indian-oil.png" },
  { name: "Ministry of Home Affairs", logo: "/images/logos/client-board/ministry-home-affairs.png" },
  { name: "Noida Metro Rail Corporation Limited", logo: "/images/logos/client-board/noida-metro.png" },
  { name: "Indian Institute of Information Technology, Sonepat", logo: "/images/logos/client-board/iiit-sonepat.png" },
  { name: "Rashtrapati Bhavan", logo: "/images/logos/client-board/rashtrapati-bhavan.png" },
  { name: "Delhi Public School", logo: "/images/logos/client-board/dps.png" },
  { name: "Supertech", logo: "/images/logos/client-board/supertech.png" },
  { name: "Metro Group of Hospitals", logo: "/images/logos/client-board/metro-group.png" },
  { name: "The Clarks Hotels & Resorts", logo: "/images/logos/client-board/clarks.png" },
  { name: "Wave Infratech", logo: "/images/logos/client-board/wave.png" },
  { name: "Mahagun", logo: "/images/logos/client-board/mahagun.png" },
  { name: "Eye Care", logo: "/images/logos/client-board/eye-care.png" },
  { name: "Vinayak Hospital", logo: "/images/logos/client-board/vinayak.png" },
  { name: "Apollo Hospitals", logo: "/images/logos/client-board/apollo.png" },
  { name: "Kailash Healthcare", logo: "/images/logos/client-board/kailash.png" },
  { name: "Domino's Pizza", logo: "/images/logos/client-board/dominos.png" },
  { name: "Radisson Hotels & Resorts", logo: "/images/logos/client-board/radisson.png" },
  { name: "Beach House", logo: "/images/logos/client-board/beach-house.png" },
  { name: "Haldiram's", logo: "/images/logos/client-board/haldirams.png" },
];
export const testimonials: { quote: string; name: string; role: string }[] = [];
export const aiCapabilities = ["Intelligent project planning", "Material estimation", "Cost tracking", "Work scheduling", "Progress documentation", "Project coordination", "Quality documentation"];
export const inspectionStages = ["Design review", "Material verification", "Pre-execution inspection", "Work-in-progress inspection", "Installation inspection", "Finishing inspection", "Final quality audit", "Handover approval"];
export const industries = ["Corporate", "Hospitality", "Healthcare", "Educational", "Residential", "Institutional", "Retail"];

