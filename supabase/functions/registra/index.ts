// Cyclonic Trade: crea un account. Serve il codice di un amico (o un invito), così durante la prova entra solo chi è invitato.
// Va pubblicata senza verifica del JWT: chi si registra non ha ancora un accesso.
import { createClient } from "npm:@supabase/supabase-js@2";

const testate = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Content-Type": "application/json",
};
const rispondi = (corpo: unknown, status = 200) => new Response(JSON.stringify(corpo), { status, headers: testate });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: testate });
  if (req.method !== "POST") return rispondi({ errore: "METODO" }, 405);
  let c: Record<string, unknown>;
  try { c = await req.json(); } catch { return rispondi({ errore: "DATI" }, 400); }
  const email = String(c.email ?? "").trim().toLowerCase(), password = String(c.password ?? ""),
    nick = String(c.nick ?? "").trim(), codice = String(c.codice ?? "").trim().toUpperCase();
  if (!/^[A-Z0-9]{8}$/.test(codice)) return rispondi({ errore: "INVITO" }, 400);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return rispondi({ errore: "EMAIL" }, 400);
  if (password.length < 8 || password.length > 72) return rispondi({ errore: "PASSWORD" }, 400);
  if (nick.length < 2 || nick.length > 30) return rispondi({ errore: "NICK" }, 400);

  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
  const invito = await db.rpc("invito_valido", { p_codice: codice });
  if (invito.error) return rispondi({ errore: "SERVER" }, 500);
  if (!invito.data) return rispondi({ errore: "INVITO" }, 403);
  const libero = await db.rpc("nick_libero", { p_nick: nick });
  if (libero.error) return rispondi({ errore: "SERVER" }, 500);
  if (!libero.data) return rispondi({ errore: "NICK_PRESO" }, 409);

  const nuovo = await db.auth.admin.createUser({ email, password, email_confirm: true });
  if (nuovo.error || !nuovo.data.user) {
    const esiste = nuovo.error?.code === "email_exists" || /already/i.test(nuovo.error?.message ?? "");
    const debole = nuovo.error?.code === "weak_password";
    return rispondi({ errore: esiste ? "EMAIL_PRESA" : debole ? "PASSWORD" : "SERVER" }, esiste ? 409 : debole ? 400 : 500);
  }
  const profilo = await db.rpc("crea_profilo", { p_id: nuovo.data.user.id, p_nick: nick, p_codice: codice });
  if (profilo.error) {
    await db.auth.admin.deleteUser(nuovo.data.user.id);
    return rispondi({ errore: /INVITO/.test(profilo.error.message) ? "INVITO" : /profili/.test(profilo.error.message) ? "NICK_PRESO" : "SERVER" }, 409);
  }
  return rispondi({ ok: true });
});
