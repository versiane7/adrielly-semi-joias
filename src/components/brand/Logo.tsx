interface LogoProps {
  className?: string;
  /** "stack" = assinatura + SEMIJOIAS embaixo (padrão); "inline" = só a assinatura */
  variant?: "stack" | "inline";
}

/**
 * Logo da Adrielly redesenhado em vetor/tipo a partir do perfil do Instagram:
 * assinatura caligráfica em rosé gold, o pequeno brilhante no alto e a
 * linha "SEMIJOIAS" espaçada — exatamente como na caixa da loja.
 */
export function Logo({ className, variant = "stack" }: LogoProps) {
  return (
    <span className={`logo${variant === "inline" ? " logo--inline" : ""}${className ? ` ${className}` : ""}`} aria-label="Adrielly Semijoias" role="img">
      <span className="logo__script metal" aria-hidden>
        Adrielly
        <svg className="logo__gem" viewBox="0 0 24 20" aria-hidden>
          <path d="M5 1h14l4 5-11 13L1 6l4-5Z" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
          <path d="M1 6h22M9 1 7.5 6 12 19l4.5-13L15 1" fill="none" stroke="currentColor" strokeWidth="1" strokeLinejoin="round" />
        </svg>
      </span>
      {variant === "stack" && (
        <span className="logo__sub" aria-hidden>
          Semijoias
        </span>
      )}
    </span>
  );
}
