"use client";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface ButtonProps {
  children: React.ReactNode;
  variant?: "primary" | "secondary" | "ghost";
  size?: "sm" | "md" | "lg";
  onClick?: () => void;
  href?: string;
  className?: string;
}

export default function Button({
  children,
  variant = "primary",
  size = "md",
  onClick,
  className,
}: ButtonProps) {
  const base =
    "inline-flex items-center justify-center font-sans font-medium tracking-widest uppercase transition-all duration-300";

  const variants = {
    primary:
      "bg-[#B58A60] text-[#11100E] hover:bg-[#F1E9DD] hover:text-[#11100E]",
    secondary:
      "border border-[#B58A60] text-[#F1E9DD] hover:bg-[#B58A60] hover:text-[#11100E]",
    ghost:
      "text-[#F1E9DD] hover:text-[#B58A60] border-b border-transparent hover:border-[#B58A60]",
  };

  const sizes = {
    sm: "px-6 py-2 text-xs",
    md: "px-8 py-3 text-xs",
    lg: "px-12 py-4 text-sm",
  };

  return (
    <motion.button
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className={cn(base, variants[variant], sizes[size], className)}
    >
      {children}
    </motion.button>
  );
}
