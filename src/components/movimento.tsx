"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import type Lenis from "lenis";

/**
 * Rolagem suave com Lenis, só em computador com mouse ou trackpad.
 * No celular a rolagem nativa do toque já é suave, então o Lenis nem é
 * baixado (import dinâmico): menos JavaScript no carregamento.
 * Desligada quando o sistema pede "reduzir movimento".
 */
export function Movimento() {
  const lenis = useRef<Lenis | null>(null);
  const caminho = usePathname();

  useEffect(() => {
    const comMouse = window.matchMedia("(pointer: fine)").matches;
    const reduzir = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!comMouse || reduzir) return;
    let ativo = true;
    import("lenis").then(({ default: Lenis }) => {
      if (!ativo) return;
      lenis.current = new Lenis({ autoRaf: true, lerp: 0.11 });
    });
    return () => {
      ativo = false;
      lenis.current?.destroy();
      lenis.current = null;
    };
  }, []);

  useEffect(() => {
    lenis.current?.scrollTo(0, { immediate: true });
  }, [caminho]);

  return null;
}
