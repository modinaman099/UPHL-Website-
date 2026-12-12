interface SectionLabelProps {
  number?: string;
  label: string;
  light?: boolean;
}

export default function SectionLabel({ number, label, light = false }: SectionLabelProps) {
  return (
    <div className="flex items-center gap-4 mb-6">
      {number && (
        <span className={`text-xs font-sans font-light tracking-[0.3em] ${light ? "text-[#8C857C]" : "text-[#B58A60]"}`}>
          {number}
        </span>
      )}
      <div className={`h-px w-12 ${light ? "bg-[#8C857C]/40" : "bg-[#B58A60]"}`} />
      <span className={`text-xs font-sans font-light tracking-[0.3em] uppercase ${light ? "text-[#8C857C]" : "text-[#B58A60]"}`}>
        {label}
      </span>
    </div>
  );
}
