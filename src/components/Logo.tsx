/** Tres rayas inclinadas (como franjas de carreras): blanca, gris y cobre. */
export function Logo({ className = "h-4 w-14" }: { className?: string }) {
  return (
    <span className={`inline-flex gap-1 ${className}`} aria-hidden>
      <span className="flex-1 -skew-x-[35deg] bg-white/90" />
      <span className="flex-1 -skew-x-[35deg] bg-white/55" />
      <span className="flex-1 -skew-x-[35deg] bg-neon" />
    </span>
  );
}

/** Bandera a cuadros (carrera). */
export function BanderaCuadros({
  className = "h-4 w-5",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 20 16"
      className={className}
      aria-hidden
      fill="currentColor"
    >
      <path
        d="M1.5 1v14"
        stroke="currentColor"
        strokeWidth="1.4"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M2.5 2.2c3-1.6 5.5 1 8.5-.4s5-.9 7 .2v8c-2-1.1-4-1.6-7-.2s-5.5-1.2-8.5.4z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.1"
      />
      <path d="M2.5 2.2c1-.5 1.9-.6 2.8-.5v2.7c-.9-.1-1.8 0-2.8.5zM8.1 2.5c1 .3 1.9.3 2.9-.1v2.7c-1 .4-1.9.4-2.9.1zM13.8 1.4c1.4-.3 2.7 0 4.2.6v2.6c-1.5-.6-2.8-.9-4.2-.6zM5.3 4.4c.9.1 1.8.4 2.8.8v2.7c-1-.4-1.9-.7-2.8-.8zM11 5.1c.9-.4 1.9-.7 2.8-.8V7c-.9.1-1.9.4-2.8.8zM2.5 7.1c1-.5 1.9-.6 2.8-.5v2.6c-.9-.1-1.8 0-2.8.5zM8.1 7.9c1 .3 1.9.3 2.9-.1v2.6c-1 .4-1.9.4-2.9.1zM13.8 6.9c1.4-.3 2.7 0 4.2.6v2.7c-1.5-.6-2.8-.9-4.2-.6z" />
    </svg>
  );
}
