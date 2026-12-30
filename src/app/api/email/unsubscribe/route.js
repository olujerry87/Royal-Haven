import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

export async function GET(request) {
    const { searchParams } = new URL(request.url);
    const email = String(searchParams.get("email") || "").trim().toLowerCase();

    if (email) {
        const now = new Date().toISOString();
        await supabase
            .from("email_subscribers")
            .update({ consent_marketing: false, unsubscribed_at: now, updated_at: now })
            .eq("email", email);

        await supabase
            .from("email_automations")
            .update({ status: "cancelled", updated_at: now })
            .eq("email", email)
            .eq("status", "pending");
    }

    const html = `<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8" /><meta name="viewport" content="width=device-width,initial-scale=1.0" /><title>Unsubscribed | Royal Haven</title></head>
<body style="margin:0;padding:40px 20px;background:#FAF8F5;font-family:Arial,sans-serif;text-align:center;color:#0B0B0B;">
  <div style="max-width:480px;margin:0 auto;background:#FFFFFF;padding:36px 28px;border-radius:18px;border:1px solid #EAE5DC;">
    <h1 style="font-family:Georgia,serif;font-weight:400;margin:0 0 12px;">You’re Unsubscribed</h1>
    <p style="font-size:15px;line-height:1.6;color:#555555;margin:0 0 24px;">
      ${email ? `<strong>${email.replace(/</g, "&lt;")}</strong> has been removed from Royal Haven marketing emails.` : "You have been removed from Royal Haven marketing emails."}
    </p>
    <a href="https://royalhaven.bezaleelgroup.ca" style="display:inline-block;padding:12px 24px;background:#0B0B0B;color:#D4AF37;text-decoration:none;border-radius:8px;font-size:13px;font-weight:700;letter-spacing:1px;text-transform:uppercase;">Return to Royal Haven</a>
  </div>
</body>
</html>`;

    return new Response(html, {
        status: 200,
        headers: { "Content-Type": "text/html; charset=utf-8" },
    });
}
