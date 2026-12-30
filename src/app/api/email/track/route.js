import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

export async function POST(request) {
    try {
        const { type, email, firstName = "", consent = false, cartItems = [], cartTotal = 0, product = null } = await request.json();
        const normalized = String(email || "").trim().toLowerCase();

        if (!normalized || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) {
            return Response.json({ ok: false, reason: "invalid_email" }, { status: 400 });
        }

        const now = new Date();

        // Cancel pending abandoned-cart emails once an order completes
        if (type === "order_completed") {
            await supabase
                .from("email_automations")
                .update({ status: "cancelled", updated_at: now.toISOString() })
                .eq("email", normalized)
                .eq("event_type", "abandoned_cart")
                .eq("status", "pending");
            return Response.json({ ok: true, cancelled: true });
        }

        // Check existing consent in Supabase
        const { data: sub } = await supabase
            .from("email_subscribers")
            .select("consent_marketing, unsubscribed_at, first_name")
            .eq("email", normalized)
            .maybeSingle();

        const hasConsent = Boolean((sub?.consent_marketing && !sub?.unsubscribed_at) || consent);

        // Save explicit consent if newly granted (e.g. from Checkout or Restock form)
        if (consent && !sub?.consent_marketing) {
            await supabase.from("email_subscribers").upsert(
                {
                    email: normalized,
                    first_name: firstName.trim() || sub?.first_name || null,
                    consent_marketing: true,
                    consent_source: type,
                    consent_at: now.toISOString(),
                    unsubscribed_at: null,
                    updated_at: now.toISOString(),
                },
                { onConflict: "email" }
            );
        }

        if (type === "abandoned_cart") {
            if (!cartItems || cartItems.length === 0) {
                return Response.json({ ok: false, reason: "empty_cart" });
            }
            // Cancel prior pending cart reminder so we only keep the latest cart snapshot
            await supabase
                .from("email_automations")
                .update({ status: "cancelled", updated_at: now.toISOString() })
                .eq("email", normalized)
                .eq("event_type", "abandoned_cart")
                .eq("status", "pending");

            const scheduledFor = new Date(now.getTime() + 60 * 60 * 1000).toISOString(); // +1 hour
            await supabase.from("email_automations").insert({
                email: normalized,
                event_type: "abandoned_cart",
                status: "pending",
                scheduled_for: scheduledFor,
                payload: {
                    firstName: firstName.trim() || sub?.first_name || "There",
                    cartItems,
                    cartTotal,
                    hasConsent,
                },
            });

            return Response.json({ ok: true, scheduledFor });
        }

        if (type === "browse_abandonment") {
            // Strictly enforce: only when visitor's email is known AND required consent exists
            if (!hasConsent || !product?.name) {
                return Response.json({ ok: false, skipped: "consent_required" });
            }

            // Avoid duplicate pending browse emails for the same user
            await supabase
                .from("email_automations")
                .update({ status: "cancelled", updated_at: now.toISOString() })
                .eq("email", normalized)
                .eq("event_type", "browse_abandonment")
                .eq("status", "pending");

            const scheduledFor = new Date(now.getTime() + 4 * 60 * 60 * 1000).toISOString(); // +4 hours
            await supabase.from("email_automations").insert({
                email: normalized,
                event_type: "browse_abandonment",
                status: "pending",
                scheduled_for: scheduledFor,
                payload: {
                    firstName: firstName.trim() || sub?.first_name || "There",
                    product,
                },
            });

            return Response.json({ ok: true, scheduledFor });
        }

        if (type === "restock_request") {
            if (!product?.name) {
                return Response.json({ error: "Product details required" }, { status: 400 });
            }
            await supabase.from("email_automations").insert({
                email: normalized,
                event_type: "restock_request",
                status: "pending",
                scheduled_for: now.toISOString(),
                payload: {
                    firstName: firstName.trim() || sub?.first_name || "There",
                    product,
                },
            });
            return Response.json({ ok: true, queued: true });
        }

        return Response.json({ error: "Unknown event type" }, { status: 400 });
    } catch (err) {
        console.error("[email/track]", err.message);
        return Response.json({ error: "Failed to track email event" }, { status: 500 });
    }
}
