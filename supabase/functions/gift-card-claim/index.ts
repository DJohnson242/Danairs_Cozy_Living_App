import { createClient } from "npm:@supabase/supabase-js@2.57.0";

const headers = { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", "Access-Control-Allow-Methods": "POST, OPTIONS" };
function json(body: unknown, status = 200) { return new Response(JSON.stringify(body), { status, headers }); }
function env(name: string) { const value = Deno.env.get(name); if (!value) throw new Error(`Missing server secret: ${name}`); return value; }
function fromB64(value: string): Uint8Array { return Uint8Array.from(atob(value), (c) => c.charCodeAt(0)); }
async function sha256(value: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
async function decrypt(value: string, keyText: string): Promise<string> {
  const [ivText, cipherText] = value.split(".");
  const keyBytes = fromB64(keyText);
  if (keyBytes.length !== 32) throw new Error("Invalid encryption key configuration.");
  const key = await crypto.subtle.importKey("raw", keyBytes, "AES-GCM", false, ["decrypt"]);
  const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: fromB64(ivText) }, key, fromB64(cipherText));
  return new TextDecoder().decode(plain);
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers });
  if (req.method !== "POST") return json({ error: "Method not allowed." }, 405);
  try {
    const body = await req.json();
    const token = String(body.token || "");
    if (token.length < 40 || token.length > 100) return json({ error: "This gift-card link is invalid or expired." }, 400);
    const projectUrl = env("SUPABASE_URL");
    const secretKeys = JSON.parse(env("SUPABASE_SECRET_KEYS"));
    const admin = createClient(projectUrl, secretKeys.default, { auth: { persistSession: false, autoRefreshToken: false } });
    const { data: encryptedPayload, error } = await admin.rpc("claim_egift_redemption", { p_token_hash: await sha256(token) });
    if (error || !encryptedPayload) return json({ error: "This gift-card link is invalid, expired, or has already been used." }, 410);
    const payload = JSON.parse(await decrypt(encryptedPayload, env("GIFT_CARD_ENCRYPTION_KEY")));
    return json({ code: payload.code });
  } catch (error) {
    console.error("E-gift claim failed:", error);
    return json({ error: "We could not open this gift card. Please contact support." }, 500);
  }
});
