import { cn } from "@/lib/utils";

export function BrandLogo({ className, labelClassName }: { className?: string; labelClassName?: string }) {
  return (
    <div className={cn("flex items-center gap-2.5", className)} aria-label="CryptoCoinFX">
      <div className="relative grid size-8 place-items-center rounded-lg bg-emerald-400 text-[#07110d] shadow-[0_0_24px_rgba(0,192,135,.25)]">
        <svg viewBox="0 0 32 32" className="size-5" fill="none" aria-hidden="true">
          <path d="M7 20.5 12.2 15l3.7 3.6L25 9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M20 9h5v5" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
      <span className={cn("text-[17px] font-black tracking-[.02em] text-white", labelClassName)}>
        CRYPTOCOIN<span className="text-emerald-400">FX</span>
      </span>
    </div>
  );
}
