// Kipu: personaje original con chullo andino; los cordones del chullo tienen nudos de quipu.
export function KipuFigura({ className = "", quieto = false }: { className?: string; quieto?: boolean }) {
  const anim = (clase: string) => (quieto ? undefined : clase);
  return (
    <svg viewBox="0 0 100 120" className={className} aria-hidden="true">
      <g className={anim("kipu-cuerpo")}>
        {/* Cordones con nudos de quipu */}
        <g className={anim("kipu-cordon")}>
          <path d="M24 83 L21 110" stroke="#112d42" strokeWidth="2.4" strokeLinecap="round" />
          <ellipse cx="23" cy="93" rx="3" ry="2.3" fill="#112d42" />
          <ellipse cx="22.2" cy="100" rx="3" ry="2.3" fill="#112d42" />
          <ellipse cx="21.4" cy="107" rx="2.4" ry="1.9" fill="#087f78" />
        </g>
        <g className={anim("kipu-cordon")}>
          <path d="M76 83 L79 110" stroke="#112d42" strokeWidth="2.4" strokeLinecap="round" />
          <ellipse cx="77" cy="93" rx="3" ry="2.3" fill="#112d42" />
          <ellipse cx="77.8" cy="100" rx="3" ry="2.3" fill="#112d42" />
          <ellipse cx="78.6" cy="107" rx="2.4" ry="1.9" fill="#087f78" />
        </g>

        {/* Cara */}
        <circle cx="50" cy="64" r="30" fill="#f6c343" />

        {/* Chullo con franjas */}
        <path d="M18 62C18 37 32 26 50 26s32 11 32 36Z" fill="#c8432b" />
        <path d="M19.2 50H80.8L82 62H18Z" fill="#112d42" />
        <path
          d="M21 59l4-5 5 5 5-5 5 5 5-5 5 5 5-5 5 5 5-5 5 5 5-5 4 5"
          fill="none"
          stroke="#ffffff"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <g fill="#f6c343">
          <circle cx="30" cy="44" r="1.6" />
          <circle cx="40" cy="44" r="1.6" />
          <circle cx="50" cy="44" r="1.6" />
          <circle cx="60" cy="44" r="1.6" />
          <circle cx="70" cy="44" r="1.6" />
        </g>
        {/* Orejeras */}
        <path d="M18 58v14c0 6 2 10 6 11 4-3 6-9 6-21Z" fill="#c8432b" />
        <path d="M82 58v14c0 6-2 10-6 11-4-3-6-9-6-21Z" fill="#c8432b" />
        {/* Pompón */}
        <circle cx="50" cy="24" r="6" fill="#087f78" />

        {/* Ojos */}
        <g className={anim("kipu-ojo")}>
          <ellipse cx="40" cy="69" rx="3.6" ry="4.6" fill="#15232f" />
          <circle cx="41.3" cy="67.3" r="1.2" fill="#ffffff" />
        </g>
        <g className={anim("kipu-ojo")}>
          <ellipse cx="60" cy="69" rx="3.6" ry="4.6" fill="#15232f" />
          <circle cx="61.3" cy="67.3" r="1.2" fill="#ffffff" />
        </g>
        {/* Mejillas y sonrisa */}
        <ellipse cx="33" cy="78" rx="4.4" ry="2.8" fill="#ef8a6a" opacity="0.55" />
        <ellipse cx="67" cy="78" rx="4.4" ry="2.8" fill="#ef8a6a" opacity="0.55" />
        <path d="M44 78q6 6 12 0" fill="none" stroke="#15232f" strokeWidth="2.4" strokeLinecap="round" />
      </g>
    </svg>
  );
}
