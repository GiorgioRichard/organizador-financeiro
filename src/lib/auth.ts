import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type Usuario = {
  id: string;
  email?: string;
  user_metadata: Record<string, unknown>;
};

/**
 * Cliente Supabase e usuário atual para telas e ações privadas.
 * A proxy já protege as rotas; esta é a segunda barreira. Sem sessão,
 * manda para o login. `cache` faz o layout e a página dividirem a mesma
 * verificação dentro de uma requisição.
 *
 * Usa getClaims: confere a assinatura do token localmente, sem uma ida ao
 * Supabase por tela. O acesso aos dados continua protegido pelo RLS, que
 * valida o mesmo token no banco.
 */
export const exigirUsuario = cache(async () => {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;
  if (!claims?.sub) redirect("/login");
  const user: Usuario = {
    id: claims.sub,
    email: typeof claims.email === "string" ? claims.email : undefined,
    user_metadata: (claims.user_metadata as Record<string, unknown> | undefined) ?? {},
  };
  return { supabase, user };
});
