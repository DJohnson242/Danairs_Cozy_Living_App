import { createClient } from "npm:@supabase/supabase-js@2.57.0";

const cors = { "Content-Type": "application/json" };

function reply(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: cors });
}
function env(name: string): string {
  const value = Deno.env.get(name);
  if (!value) throw new Error(`Missing server secret: ${name}`);
  return value;
}
function b64(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary);
}
function fromB64(value: string): Uint8Array {
  return Uint8Array.from(atob(value), (c) => c.charCodeAt(0));
}
async function sha256(value: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
async function encryptPayload(value: string, keyText: string): Promise<string> {
  const keyBytes = fromB64(keyText);
  if (keyBytes.length !== 32) throw new Error("GIFT_CARD_ENCRYPTION_KEY must be a base64-encoded 32-byte key.");
  const key = await crypto.subtle.importKey("raw", keyBytes, "AES-GCM", false, ["encrypt"]);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const encrypted = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, new TextEncoder().encode(value));
  return `${b64(iv)}.${b64(new Uint8Array(encrypted))}`;
}
async function decryptPayload(value: string, keyText: string): Promise<string> {
  const [ivText, cipherText] = value.split(".");
  const keyBytes = fromB64(keyText);
  const key = await crypto.subtle.importKey("raw", keyBytes, "AES-GCM", false, ["decrypt"]);
  const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: fromB64(ivText) }, key, fromB64(cipherText));
  return new TextDecoder().decode(plain);
}
async function paypalToken(baseUrl: string): Promise<string> {
  const credentials = btoa(`${env("PAYPAL_CLIENT_ID")}:${env("PAYPAL_CLIENT_SECRET")}`);
  const response = await fetch(`${baseUrl}/v1/oauth2/token`, {
    method: "POST",
    headers: { Authorization: `Basic ${credentials}`, "Content-Type": "application/x-www-form-urlencoded" },
    body: "grant_type=client_credentials",
  });
  if (!response.ok) throw new Error("PayPal authentication failed.");
  return (await response.json()).access_token;
}
function escapeHtml(value: string): string { return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll("\\\"", "&quot;").replaceAll("\\'", "&#39;"); }\nasync function sendRecipientEmail(to: string, name: string | null, amount: number, message: string | null, token: string, captureId: string) {
  const appUrl = (Deno.env.get("PUBLIC_APP_URL") || "https://djohnson242.github.io/Danairs_Cozy_Living_App").replace(/\/$/, "");
  const claimUrl = `${appUrl}/gift-card-redeem.html?token=${encodeURIComponent(token)}`;
  const greeting = name ? `Hello ${escapeHtml(name)},` : "Hello,";
  const personal = message ? `<p style="white-space:pre-wrap">${message.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;")}</p>` : "";
  const html = `<div style="font-family:Georgia,serif;color:#174A70;max-width:560px;margin:auto"><h1 style="color:#0B4F50">A little coastal kindness for you</h1><p>${greeting}</p><p>You’ve received a $ ${amount.toFixed(2)} Danair’s Cozy Living e-gift card.</p>${personal}<p><a href="${claimUrl}" style="display:inline-block;background:#f5e8a6;color:#174A70;padding:13px 22px;border-radius:24px;text-decoration:none;font-weight:bold">View your e-gift card</a></p><p>This private link is for you. Keep it safe and do not forward it.</p><p>With warmth,<br>Danair’s Cozy Living</p></div>`;
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env("RESEND_API_KEY")}`,
      "Content-Type": "application/json",
      "Idempotency-Key": `egift-delivery-${captureId}`,
    },
    body: JSON.stringify({ from: env("RESEND_FROM_EMAIL"), to: [to], subject: "You’ve received a Danair’s Cozy Living e-gift card", html }),
  });
  if (!response.ok) throw new Error("Recipient email delivery failed.");
}

Deno.serve(async (req: Request) => {
  if (req.method !== "POST") return reply({ error: "Method not allowed." }, 405);
  try {
    const rawBody = await req.text();
    const event = JSON.parse(rawBody);
    const eventId = String(event.id || "");
    const eventType = String(event.event_type || "");
    if (!eventId) return reply({ error: "Missing event ID." }, 400);

    const baseUrl = (Deno.env.get("PAYPAL_BASE_URL") || "https://api-m.sandbox.paypal.com").replace(/\/$/, "");
    const accessToken = await paypalToken(baseUrl);
    const headers = req.headers;
    const verification = await fetch(`${baseUrl}/v1/notifications/verify-webhook-signature`, {
      method: "POST",
      headers: { Authorization: `Bearer ${accessToken}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        auth_algo: headers.get("paypal-auth-algo"),
        cert_url: headers.get("paypal-cert-url"),
        transmission_id: headers.get("paypal-transmission-id"),
        transmission_sig: headers.get("paypal-transmission-sig"),
        transmission_time: headers.get("paypal-transmission-time"),
        webhook_id: env("PAYPAL_WEBHOOK_ID"),
        webhook_event: event,
      }),
    });
    const verificationResult = await verification.json();
    if (!verification.ok || verificationResult.verification_status !== "SUCCESS") {
      return reply({ error: "PayPal webhook signature could not be verified." }, 401);
    }

    if (eventType !== "PAYMENT.CAPTURE.COMPLETED") return reply({ received: true, ignored: true });
    const resource = event.resource || {};
    if (resource.status !== "COMPLETED") return reply({ error: "Capture is not completed." }, 400);
    const paypalOrderId = resource.supplementary_data?.related_ids?.order_id;
    const captureId = resource.id;
    const amount = Number(resource.amount?.value);
    const currency = String(resource.amount?.currency_code || "");
    if (!paypalOrderId || !captureId || !Number.isFinite(amount) || currency !== "USD") {
      return reply({ error: "Capture details are incomplete." }, 400);
    }

    const projectUrl = env("SUPABASE_URL");
    const secretKeys = JSON.parse(env("SUPABASE_SECRET_KEYS"));
    const admin = createClient(projectUrl, secretKeys.default, { auth: { persistSession: false, autoRefreshToken: false } });
    const { data: checkout, error: checkoutError } = await admin
      .from("gift_card_checkout_details")
      .select("order_id,recipient_email,recipient_name,gift_message,paypal_order_id")
      .eq("paypal_order_id", paypalOrderId).maybeSingle();
    if (checkoutError || !checkout) return reply({ error: "Matching checkout was not found." }, 404);

    const code = `DCL-${crypto.randomUUID().replaceAll("-", "").slice(0, 20).toUpperCase()}`;
    const tokenBytes = crypto.getRandomValues(new Uint8Array(32));
    const token = b64(tokenBytes).replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "");
    const codeHash = await sha256(code);
    const tokenHash = await sha256(token);
    const encryptedPayload = await encryptPayload(JSON.stringify({ code, token }), env("GIFT_CARD_ENCRYPTION_KEY"));
    const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();

    const { data: finalized, error: finalizeError } = await admin.rpc("finalize_egift_paypal_capture", {
      p_event_id: eventId,
      p_event_type: eventType,
      p_paypal_order_id: paypalOrderId,
      p_paypal_capture_id: captureId,
      p_amount: amount,
      p_currency: currency,
      p_code_hash: codeHash,
      p_redemption_token_hash: tokenHash,
      p_token_expires_at: expiresAt,
      p_delivery_payload_encrypted: encryptedPayload,
    });
    if (finalizeError || !finalized) {
      console.error("Capture finalization failed:", finalizeError);
      return reply({ error: "Payment was verified but could not yet be finalized." }, 500);
    }

    const payload = JSON.parse(await decryptPayload(finalized.delivery_payload_encrypted, env("GIFT_CARD_ENCRYPTION_KEY")));
    await sendRecipientEmail(finalized.recipient_email, finalized.recipient_name, Number(finalized.amount), finalized.gift_message, payload.token, captureId);
    await admin.from("gift_card_checkout_details").update({ delivery_status: "sent", updated_at: new Date().toISOString() }).eq("order_id", checkout.order_id);
    return reply({ received: true, paymentVerified: true, delivery: "sent" });
  } catch (error) {
    console.error("PayPal webhook processing failed:", error);
    return reply({ error: "Webhook processing failed; PayPal may retry delivery." }, 500);
  }
});
