"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X } from "lucide-react";

const navLinks = [
  { label: "Services", href: "/#capabilities" }, // the execution workflow section
  { label: "Projects", href: "/#projects" },
  { label: "About Us", href: "/#about" },
  { label: "Customers", href: "/#customers" },
];

export default function Navigation() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 60);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Logo: already on the homepage -> smooth-scroll to top instead of a no-op navigation.
  const handleLogoClick = (event: React.MouseEvent) => {
    setMenuOpen(false);
    if (pathname === "/") {
      event.preventDefault();
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <>
      <motion.nav
        aria-label="Primary"
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
          scrolled
            ? "bg-[#2A2520]/95 backdrop-blur-sm border-b border-[#a87348]/20"
            : "bg-transparent"
        }`}
      >
        <div className="u-gutter h-20 flex items-center justify-between gap-8">
          {/* Logo + nav, grouped on the left */}
          <div className="flex items-center gap-10 lg:gap-14">
            <Link href="/" aria-label="UP Handloom home" className="block shrink-0" onClick={handleLogoClick}>
              <Image
                src="/images/brand/up-handloom-logo-nav.png"
                alt="UP Handloom — weave a better space"
                width={945}
                height={549}
                priority
                className="h-14 w-auto"
              />
            </Link>

            {/* Desktop Nav */}
            <div className="hidden md:flex items-center gap-8 lg:gap-10">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={pathname === link.href ? "page" : undefined}
                  className="text-[#9a938a] hover:text-[#F1E9DD] text-[0.7rem] tracking-[0.12em] uppercase font-sans font-medium transition-colors duration-300 relative group"
                >
                  {link.label}
                  <span className="absolute -bottom-1 left-0 w-0 h-px bg-[#a87348] group-hover:w-full transition-all duration-300" />
                </Link>
              ))}
            </div>
          </div>

          {/* Mobile menu */}
          <div className="flex items-center gap-6">
            <Link href="/#contact" className="hidden md:inline-block text-[#F1E9DD] hover:text-[#a87348] text-[0.7rem] tracking-[0.12em] uppercase font-sans font-medium transition-colors duration-300">Get a Quote</Link>
            <button
              className="md:hidden text-[#F1E9DD]"
              onClick={() => setMenuOpen(!menuOpen)}
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
            >
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </motion.nav>

      {/* Mobile Menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            id="mobile-menu"
            initial={{ opacity: 0, x: "100%" }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: "100%" }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-0 z-40 bg-[#11100E] flex flex-col items-start justify-center u-gutter"
          >
            <div className="flex flex-col gap-10">
              {navLinks.map((link, i) => (
                <motion.div
                  key={link.href}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.1 }}
                >
                  <Link
                    href={link.href}
                    onClick={() => setMenuOpen(false)}
                    aria-current={pathname === link.href ? "page" : undefined}
                    className="text-[#F1E9DD] text-4xl font-serif font-normal hover:text-[#a87348] transition-colors duration-300 text-left"
                  >
                    {link.label}
                  </Link>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
