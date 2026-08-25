interface LogoProps {
  size?: "sm" | "lg";
  className?: string;
}

/**
 * Marca IRÁ: ícone minimalista de moto + wordmark "IRÁ" (azul) com
 * "DELIVERY" em caixa alta espaçada (verde), conforme o manual de marca.
 */
export function Logo({ size = "sm", className = "" }: LogoProps) {
  const iconBox = size === "lg" ? "w-16 h-16 rounded-2xl" : "w-9 h-9 rounded-lg";
  const iconSvg = size === "lg" ? 30 : 18;
  const wordmark = size === "lg" ? "text-3xl" : "text-xl";

  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      <div className={`${iconBox} bg-azul flex items-center justify-center shrink-0`}>
        <svg
          width={iconSvg}
          height={iconSvg}
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <circle cx="5.5" cy="18" r="2.75" stroke="white" strokeWidth="1.6" />
          <circle cx="18" cy="18" r="2.75" stroke="white" strokeWidth="1.6" />
          <path
            d="M8 18h6.5l-2-6.5H9l-1.2 3.3M12.5 11.5l3-4.3h3.2"
            stroke="white"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M3.2 9.6l2.1-.6M2.4 12l2.2-.3"
            stroke="#3FA34D"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      </div>
      <div className="leading-none">
        <p className={`font-display font-extrabold ${wordmark} text-azul tracking-tight`}>
          IRÁ
        </p>
        <p className="font-display font-bold text-[9px] text-verde tracking-[0.2em] -mt-0.5">
          DELIVERY
        </p>
      </div>
    </div>
  );
}
