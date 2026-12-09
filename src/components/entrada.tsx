import type { ReactNode } from "react";

/**
 * Faz os filhos diretos surgirem em cascata (sobem e aparecem).
 * Só CSS (classe `entrada` em globals.css): a animação começa na primeira
 * pintura, sem esperar o JavaScript carregar. Com "reduzir movimento",
 * o conteúdo aparece direto.
 */
export function Entrada({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div data-entrada className={className}>
      {children}
    </div>
  );
}
