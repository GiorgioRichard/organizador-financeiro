import { createClient } from "@supabase/supabase-js";

/**
 * GET /api/manter-ativo: chamado uma vez por dia pelo agendamento da Vercel
 * (vercel.json → crons). Faz uma consulta leve ao banco para o projeto
 * Supabase gratuito nunca ficar 7 dias parado, que é quando ele é pausado.
 * Não lê dados de ninguém: sem sessão, o RLS devolve uma lista vazia.
 * Se CRON_SECRET estiver configurado na Vercel, só aceita chamadas dela.
 */
export async function GET(request: Request) {
  const segredo = process.env.CRON_SECRET;
  if (segredo && request.headers.get("authorization") !== `Bearer ${segredo}`) {
    return new Response("não autorizado", { status: 401 });
  }

  const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    auth: { persistSession: false },
  });
  const inicio = Date.now();
  const { error } = await supabase.from("categories").select("id").limit(1);
  // O acesso anônimo às tabelas é bloqueado de propósito (42501), mas a
  // consulta chegou ao banco: isso já conta como atividade. Falha de verdade
  // é o banco não responder.
  const ativo = !error || error.code === "42501";
  return Response.json(
    { ok: ativo, ms: Date.now() - inicio, erro: ativo ? null : error?.message },
    { status: ativo ? 200 : 502, headers: { "Cache-Control": "no-store" } },
  );
}
