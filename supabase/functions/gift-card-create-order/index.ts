import { createClient } from "npm:@supabase/supabase-js@2.57.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

function requiredEnv(name: string): string {
  const value = Deno.env.get(name);
  if (!value) throw new Error(`Missing server secret: ${name}`);
  return value;
}

async function paypalAccessToken(baseUrl: string, clientId: string, clientSecret: string) {
  const credentials = btoa(`${clientId}:${clientSecret}`);
  const response = await fetch(`${baseUrl}/v1/oauth2/token`, {
    method: "POST",
    headers: {
      "Authorization": `Basic ${credentials}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: "grant_type=client_credentials",
  });
  if (!response.ok) throw new Error("Payment provider authentication failed.");
  const payload = await response.json();
  return payload.access_token as string;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed." }, 405);

  try {
    const body = await req.json();
    const amount = Number(body.amount);
    const allowedAmounts = [10, 20, 50, 100];
    if (!allowedAmounts.includes(amount)) return json({ error: "Invalid gift-card amount." }, 400);

    const deliveryChoice = body.deliveryChoice === "someone-else" ? "someone-else" : "self";
    const recipientEmail = String(body.recipientEmail ?? "").trim().toLowerCase();
    const recipientName = String(body.recipientName ?? "").trim();
    const senderEmail = String(body.senderEmail ?? recipientEmail).trim().toLowerCase();
    const giftMessage = String(body.giftMessage ?? "").trim();

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(recipientEmail) || !emailPattern.test(senderEmail)) {
      return json({ error: "Enter a valid email address." }, 400);
    }
    if (deliveryChoice === "someone-else" && !recipientName) {
      return json({ error: "Enter the recipient's name." }, 400);
    }
    if (giftMessage.length > 200) return json({ error: "Message is too long." }, 400);

    const projectUrl = requiredEnv("SUPABASE_URL");
    const secretKeys = JSON.parse(requiredEnv("SUPABASE_SECRET_KEYS"));
    const serviceKey = secretKeys.default;
    if (!serviceKey) throw new Error("Supabase default secret key is not configured.");
    const admin = createClient(projectUrl, serviceKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const baseUrl = (Deno.env.get("PAYPAL_BASE_URL") || "https://api-m.sandbox.paypal.com").replace(/\/$/, "");
    const clientId = requiredEnv("PAYPAL_CLIENT_ID");
    const clientSecret = requiredEnv("PAYPAL_CLIENT_SECRET");
    const accessToken = await paypalAccessToken(baseUrl, clientId, clientSecret);

    const orderNumber = `EGC-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
    const { data: order, error: orderError } = await admin.from("orders").insert({
      order_number: orderNumber,
      status: "pending",
      payment_status: "unpaid",
      currency: "USD",
      subtotal: amount,
      grand_total: amount,
      payment_provider: "paypal",
    }).select("id").single();
    if (orderError || !order) throw new Error("Could not create checkout record.");

    const { error: detailError } = await admin.from("gift_card_checkout_details").insert({
      order_id: order.id,
      sender_email: senderEmail,
      recipient_email: recipientEmail,
      recipient_name: recipientName || null,
      gift_message: giftMessage || null,
      delivery_choice: deliveryChoice,
    });
    if (detailError) throw new Error("Could not save gift-card delivery details.");

    const paypalResponse = await fetch(`${baseUrl}/v2/checkout/orders`, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${accessToken}`,
        "Content-Type": "application/json",
        "PayPal-Request-Id": order.id,
      },
      body: JSON.stringify({
        intent: "CAPTURE",
        purchase_units: [{
          reference_id: order.id,
          custom_id: order.id,
          invoice_id: orderNumber,
          amount: { currency_code: "USD", value: amount.toFixed(2) },
          description: "Danair's Cozy Living E-Gift Card",
        }],
        application_context: {
          brand_name: "Danair's Cozy Living",
          user_action: "PAY_NOW",
          return_url: `${Deno.env.get("PUBLIC_APP_URL") || "https://djohnson242.github.io/Danairs_Cozy_Living_App"}/gift-card-payment-return.html`,
          cancel_url: `${Deno.env.get("PUBLIC_APP_URL") || "https://djohnson242.github.io/Danairs_Cozy_Living_App"}/customize-gift-card.html?amount=${amount}`,
        },
      }),
    });
    const paypalOrder = await paypalResponse.json();
    if (!paypalResponse.ok) {
      await admin.from("orders").update({ status: "cancelled", payment_status: "failed" }).eq("id", order.id);
      throw new Error("PayPal could not create the payment session.");
    }

    const approvalUrl = paypalOrder.links?.find((link: { rel: string }) => link.rel === "approve")?.href;
    if (!approvalUrl || !paypalOrder.id) throw new Error("PayPal did not return an approval link.");

    await admin.from("gift_card_checkout_details")
      .update({ paypal_order_id: paypalOrder.id, updated_at: new Date().toISOString() })
      .eq("order_id", order.id);
    await admin.from("orders")
      .update({ provider_reference: paypalOrder.id, updated_at: new Date().toISOString() })
      .eq("id", order.id);

    return json({ approvalUrl, orderNumber });
  } catch (error) {
    console.error("E-gift checkout creation failed:", error);
    return json({ error: error instanceof Error ? error.message : "Checkout could not be started." }, 500);
  }
});
