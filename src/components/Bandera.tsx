/** Bandera de Colombia dibujada (el emoji no se ve en todos los equipos). */
export function Bandera({ className = "h-4 w-6" }: { className?: string }) {
  return (
    <span className={`inline-flex shrink-0 -skew-x-12 flex-col overflow-hidden ${className}`} aria-hidden>
      <span className="flex-[2] bg-[#fcd116]" />
      <span className="flex-1 bg-[#003893]" />
      <span className="flex-1 bg-[#ce1126]" />
    </span>
  );
}
