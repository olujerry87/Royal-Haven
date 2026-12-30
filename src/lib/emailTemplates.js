/**
 * Royal Haven — Responsive Luxury HTML Email Templates
 * ---------------------------------------------------
 * Mobile-friendly table-based layouts inspired by editorial wellness/luxury cards:
 * - Centered logo + quick navigation bar
 * - Emojis in subject lines and headings
 * - Rounded cards, product blocks, 5-star testimonials, and clear CTA buttons
 * - Royal Haven palette: Obsidian (#0B0B0B), Royal Purple (#4B0082), Gold (#D4AF37),
 *   Burgundy CTA (#6B1D3A), Warm Cream (#FAF8F5)
 */

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://royalhaven.bezaleelgroup.ca";
const LOGO_URL = `${SITE_URL}/logos/header-logo.png`;
const GOOGLE_REVIEW_URL = "https://g.page/r/Cf9MSVgFjWJqECE/review";

const DEFAULT_TESTIMONIALS = [
    {
        quote: "The craftsmanship and fabric quality exceeded my expectations. Every detail feels intentional and regal.",
        author: "Amara O.",
    },
    {
        quote: "I wore my Wura piece to a wedding and received compliments all evening. Truly timeless luxury.",
        author: "Chioma K.",
    },
    {
        quote: "Effortless elegance and fast delivery in Canada. Royal Haven never misses!",
        author: "Danielle M.",
    },
];

function escapeHtml(str = "") {
    return String(str)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
}

function renderTestimonialCard(t) {
    return `
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin: 22px 0;">
      <tr>
        <td style="background-color: #FFFFFF; border-radius: 18px; padding: 26px 24px; text-align: center; border: 1px solid #EAE5DC; box-shadow: 0 4px 14px rgba(11,11,11,0.04);">
          <div style="color: #C98A5B; font-size: 18px; letter-spacing: 3px; margin-bottom: 12px;">&#9733;&#9733;&#9733;&#9733;&#9733;</div>
          <p style="margin: 0 0 12px; font-family: Georgia, 'Times New Roman', serif; font-style: italic; font-size: 15px; line-height: 1.65; color: #2B2B2B;">
            &ldquo;${escapeHtml(t.quote)}&rdquo;
          </p>
          <p style="margin: 0; font-family: Arial, Helvetica, sans-serif; font-size: 13px; font-weight: bold; color: #0B0B0B;">
            ${escapeHtml(t.author)}
          </p>
        </td>
      </tr>
    </table>`;
}

function renderProductBlock({ title, bullets = [], imageUrl, ctaText = "SHOP NOW", ctaUrl = `${SITE_URL}/shop`, promoCode = null }) {
    const imgSrc = imageUrl || `${SITE_URL}/images/spotlight-effortless-wide.jpg`;
    const bulletHtml = bullets
        .map((b) => `<li style="margin: 0 0 6px; font-size: 14px; line-height: 1.5; color: #333333;">${escapeHtml(b)}</li>`)
        .join("");

    return `
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color: #FFFFFF; border-radius: 18px; margin: 20px 0; border: 1px solid #EAE5DC; overflow: hidden;">
      <tr>
        <td style="padding: 22px;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
            <tr>
              <td class="stack-col" width="46%" valign="middle" style="padding-right: 16px;">
                <a href="${escapeHtml(ctaUrl)}" style="display: block; text-decoration: none;">
                  <img src="${escapeHtml(imgSrc)}" alt="${escapeHtml(title)}" width="230" style="width: 100%; max-width: 230px; height: auto; border-radius: 16px; display: block; object-fit: cover;" />
                </a>
              </td>
              <td class="stack-col" width="54%" valign="middle">
                <h3 style="margin: 0 0 10px; font-family: Arial, Helvetica, sans-serif; font-size: 15px; font-weight: 700; letter-spacing: 0.8px; text-transform: uppercase; color: #0B0B0B;">
                  ${escapeHtml(title)}
                </h3>
                ${bulletHtml ? `<ul style="margin: 0 0 16px; padding-left: 18px; font-family: Arial, Helvetica, sans-serif;">${bulletHtml}</ul>` : ""}
                <table role="presentation" cellspacing="0" cellpadding="0" border="0">
                  <tr>
                    <td style="background-color: #6B1D3A; border-radius: 8px;">
                      <a href="${escapeHtml(ctaUrl)}" style="display: inline-block; padding: 12px 26px; font-family: Arial, Helvetica, sans-serif; font-size: 13px; font-weight: 700; letter-spacing: 1px; color: #FFFFFF; text-decoration: none; text-transform: uppercase;">
                        ${escapeHtml(ctaText)}
                      </a>
                    </td>
                  </tr>
                </table>
                ${promoCode ? `<p style="margin: 10px 0 0; font-family: Arial, Helvetica, sans-serif; font-size: 11px; letter-spacing: 1px; color: #333333; text-transform: uppercase;">USE CODE: <strong style="color: #6B1D3A;">${escapeHtml(promoCode)}</strong></p>` : ""}
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>`;
}

function wrapEmailLayout({
    preheader = "",
    bannerText = "WELCOME TO ROYAL HAVEN ✨",
    heading = "",
    subHeading = "",
    bodyHtml = "",
    footerCtaTitle = "SHARE THE GIFT OF HERITAGE",
    footerCtaSubtitle = "HANDCRAFTED INDIGENOUS FASHION & ARTISTRY IN CANADA.",
    footerCtaLabel = "EXPLORE ROYAL HAVEN",
    footerCtaUrl = `${SITE_URL}/shop`,
    unsubscribeUrl = `${SITE_URL}/api/email/unsubscribe`,
}) {
    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta http-equiv="X-UA-Compatible" content="IE=edge" />
  <title>${escapeHtml(heading)}</title>
  <style>
    @media only screen and (max-width: 600px) {
      .container { width: 100% !important; }
      .stack-col { display: block !important; width: 100% !important; padding-right: 0 !important; padding-bottom: 16px !important; }
      .nav-link { display: inline-block !important; padding: 4px 8px !important; font-size: 10px !important; }
      .hero-title { font-size: 28px !important; }
    }
  </style>
</head>
<body style="margin: 0; padding: 0; background-color: #F4F1EA; font-family: Arial, Helvetica, sans-serif; -webkit-font-smoothing: antialiased;">
  <div style="display: none; max-height: 0; overflow: hidden; opacity: 0;">${escapeHtml(preheader)}</div>

  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color: #F4F1EA; padding: 20px 10px;">
    <tr>
      <td align="center">
        <table role="presentation" class="container" width="600" cellspacing="0" cellpadding="0" border="0" style="max-width: 600px; width: 100%; background-color: #FAF8F5; border-radius: 22px; overflow: hidden; box-shadow: 0 10px 30px rgba(11,11,11,0.08);">

          <!-- Top Header & Navigation -->
          <tr>
            <td style="background-color: #FFFFFF; padding: 24px 20px 14px; text-align: center;">
              <a href="${SITE_URL}" style="text-decoration: none; display: inline-block;">
                <img src="${LOGO_URL}" alt="Royal Haven — Wura & Ewa" width="170" style="max-width: 170px; height: auto; display: block; margin: 0 auto;" />
              </a>
              <p style="margin: 14px 0 0; font-size: 11px; letter-spacing: 1.4px; text-transform: uppercase; color: #555555;">
                <a href="${SITE_URL}/shop" class="nav-link" style="color: #333333; text-decoration: none; padding: 0 10px;">WURA CLOTHING</a>
                <a href="${SITE_URL}/services" class="nav-link" style="color: #333333; text-decoration: none; padding: 0 10px;">EWA ARTISTRY</a>
                <a href="${SITE_URL}/heritage" class="nav-link" style="color: #333333; text-decoration: none; padding: 0 10px;">HERITAGE</a>
                <a href="${SITE_URL}/lookbook" class="nav-link" style="color: #333333; text-decoration: none; padding: 0 10px;">LOOKBOOK</a>
              </p>
            </td>
          </tr>

          <!-- Branded Ribbon Banner -->
          <tr>
            <td style="background-color: #4B0082; padding: 11px 16px; text-align: center;">
              <p style="margin: 0; font-size: 12px; font-weight: 700; letter-spacing: 1.6px; text-transform: uppercase; color: #FAF9F6;">
                ${escapeHtml(bannerText)}
              </p>
            </td>
          </tr>

          <!-- Editorial Heading -->
          <tr>
            <td style="padding: 32px 26px 8px; text-align: center;">
              <h1 class="hero-title" style="margin: 0 0 10px; font-family: Georgia, 'Times New Roman', serif; font-size: 32px; font-weight: 400; line-height: 1.2; color: #0B0B0B;">
                ${escapeHtml(heading)}
              </h1>
              ${subHeading ? `<p style="margin: 0; font-size: 15px; line-height: 1.6; color: #555555;">${escapeHtml(subHeading)}</p>` : ""}
            </td>
          </tr>

          <!-- Main Dynamic Content -->
          <tr>
            <td style="padding: 12px 24px 28px;">
              ${bodyHtml}
            </td>
          </tr>

          <!-- Branded Dark Feature Band -->
          <tr>
            <td style="background-color: #0B0B0B; padding: 36px 24px; text-align: center; border-top: 2px solid #D4AF37;">
              <h2 style="margin: 0 0 10px; font-family: Georgia, 'Times New Roman', serif; font-size: 22px; font-weight: 400; letter-spacing: 1px; color: #D4AF37; text-transform: uppercase;">
                ${escapeHtml(footerCtaTitle)}
              </h2>
              <p style="margin: 0 0 22px; font-size: 13px; letter-spacing: 0.8px; line-height: 1.5; color: #E5E0D8;">
                ${escapeHtml(footerCtaSubtitle)}
              </p>
              <table role="presentation" cellspacing="0" cellpadding="0" border="0" align="center">
                <tr>
                  <td style="background-color: #FAF9F6; border-radius: 8px;">
                    <a href="${escapeHtml(footerCtaUrl)}" style="display: inline-block; padding: 13px 28px; font-size: 12px; font-weight: 700; letter-spacing: 1.2px; color: #0B0B0B; text-decoration: none; text-transform: uppercase;">
                      ${escapeHtml(footerCtaLabel)}
                    </a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Footer & Unsubscribe -->
          <tr>
            <td style="background-color: #FFFFFF; padding: 24px 20px; text-align: center;">
              <p style="margin: 0 0 10px; font-size: 12px; color: #333333;">
                <a href="https://instagram.com/royalhaven.ca" style="color: #4B0082; text-decoration: none; font-weight: bold; margin: 0 8px;">Instagram</a>
                &middot;
                <a href="${SITE_URL}" style="color: #4B0082; text-decoration: none; font-weight: bold; margin: 0 8px;">Website</a>
                &middot;
                <a href="${GOOGLE_REVIEW_URL}" style="color: #4B0082; text-decoration: none; font-weight: bold; margin: 0 8px;">Google Reviews</a>
              </p>
              <p style="margin: 0 0 10px; font-size: 12px; color: #333333;">
                <strong>Royal Haven (Wura &amp; Ewa)</strong> &mdash; <em>where heritage meets modern luxury.</em>
              </p>
              <p style="margin: 0; font-size: 11px; color: #777777; line-height: 1.5;">
                Ottawa, Ontario, Canada &middot; Subsidiary of Bezaleel Group<br />
                No longer want to receive these emails?
                <a href="${escapeHtml(unsubscribeUrl)}" style="color: #555555; text-decoration: underline;">Unsubscribe</a>
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

// ── 1. Welcome Email ────────────────────────────────────────────────────────
export function buildWelcomeEmail({ firstName = "Beautiful", unsubscribeUrl }) {
    const subject = "✨ Welcome to Royal Haven! Here’s 10% off your first piece 👑";
    const bodyHtml = `
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color: #FFFFFF; border-radius: 18px; border: 1px solid #EAE5DC; margin: 12px 0;">
        <tr>
          <td style="padding: 24px; text-align: center;">
            <p style="margin: 0 0 12px; font-size: 15px; line-height: 1.65; color: #2B2B2B;">
              Hi ${escapeHtml(firstName)},<br /><br />
              Welcome to <strong>Royal Haven</strong> — home of <strong>Wura</strong> (indigenous luxury fashion) and <strong>Ewa</strong> (modern bridal &amp; beauty artistry).
            </p>
            <div style="display: inline-block; background-color: #FAF4E6; border: 1px dashed #D4AF37; border-radius: 12px; padding: 14px 24px; margin: 8px 0 14px;">
              <p style="margin: 0; font-size: 11px; letter-spacing: 1.4px; text-transform: uppercase; color: #6B1D3A; font-weight: 700;">FIRST ORDER GIFT</p>
              <p style="margin: 4px 0 0; font-family: Georgia, serif; font-size: 24px; font-weight: 700; color: #0B0B0B;">10% OFF · CODE: FIRST10</p>
            </div>
          </td>
        </tr>
      </table>
      ${renderProductBlock({
          title: "Explore Wura Signature Pieces ✨",
          bullets: [
              "Handcrafted Àṣọ-Òkè, Ankara & Àdìrẹ silhouettes",
              "Tailored in Regular, Petite & Tall fits",
              "Free shipping across Canada on orders $150+",
          ],
          imageUrl: `${SITE_URL}/images/spotlight-effortless-wide.jpg`,
          ctaText: "SHOP WURA COLLECTION",
          ctaUrl: `${SITE_URL}/shop`,
          promoCode: "FIRST10",
      })}
      ${renderTestimonialCard(DEFAULT_TESTIMONIALS[0])}
    `;

    return {
        subject,
        html: wrapEmailLayout({
            preheader: "Enjoy 10% off your first Royal Haven order with code FIRST10.",
            bannerText: "✨ WELCOME TO ROYAL HAVEN! 👑",
            heading: "Your Wardrobe Sanctuary Awaits",
            subHeading: "Where West African textile heritage meets effortless modern luxury.",
            bodyHtml,
            unsubscribeUrl,
        }),
    };
}

// ── 2. Abandoned Cart Email ─────────────────────────────────────────────────
export function buildAbandonedCartEmail({ firstName = "There", cartItems = [], cartTotal = 0, unsubscribeUrl }) {
    const subject = "🛍️ You left something regal in your Royal Haven bag ✨";
    const firstItem = cartItems[0] || { name: "Signature Wura Piece", price: cartTotal || 80 };
    const bullets = cartItems.slice(0, 4).map(
        (i) => `${i.name}${i.size && i.size !== "Default" ? ` (${i.size})` : ""} × ${i.quantity || 1}`
    );

    const bodyHtml = `
      <p style="margin: 0 0 14px; font-size: 15px; line-height: 1.6; color: #2B2B2B; text-align: center;">
        Hi ${escapeHtml(firstName)}, our handcrafted pieces are made in small batches — your selected items are still waiting for you.
      </p>
      ${renderProductBlock({
          title: firstItem.name || "Your Saved Bag",
          bullets: bullets.length ? bullets : ["Handcrafted limited-batch heritage piece"],
          imageUrl: firstItem.image || `${SITE_URL}/images/spotlight-effortless-wide.jpg`,
          ctaText: "COMPLETE YOUR ORDER",
          ctaUrl: `${SITE_URL}/checkout`,
          promoCode: "FIRST10",
      })}
      ${renderTestimonialCard(DEFAULT_TESTIMONIALS[1])}
    `;

    return {
        subject,
        html: wrapEmailLayout({
            preheader: "Your Royal Haven pieces are saved — complete checkout before they sell out.",
            bannerText: "🛍️ YOUR BAG IS STILL WAITING ✨",
            heading: "Still Thinking About Your Look?",
            subHeading: "Small-batch Wura pieces sell out quickly — finish checking out in one click.",
            bodyHtml,
            footerCtaLabel: "RETURN TO CHECKOUT",
            footerCtaUrl: `${SITE_URL}/checkout`,
            unsubscribeUrl,
        }),
    };
}

// ── 3. Browse Abandonment Email ─────────────────────────────────────────────
export function buildBrowseAbandonmentEmail({ firstName = "There", product = {}, unsubscribeUrl }) {
    const prodName = product.name || "Signature Wura Piece";
    const subject = `👀 Still thinking about ${prodName}? ✨`;
    const bodyHtml = `
      <p style="margin: 0 0 14px; font-size: 15px; line-height: 1.6; color: #2B2B2B; text-align: center;">
        Hi ${escapeHtml(firstName)}, we noticed you admiring <strong>${escapeHtml(prodName)}</strong>. Here’s a closer look before your size is gone.
      </p>
      ${renderProductBlock({
          title: prodName,
          bullets: [
              product.price ? `Price: $${escapeHtml(String(product.price))} CAD` : "Limited-batch artisan release",
              "Available in curated fits & heritage fabrics",
              "Pair with Ewa styling or Gele for a complete look",
          ],
          imageUrl: product.image || `${SITE_URL}/images/spotlight-effortless-wide.jpg`,
          ctaText: "VIEW THIS PIECE",
          ctaUrl: product.slug ? `${SITE_URL}/shop/${product.slug}` : `${SITE_URL}/shop`,
      })}
      ${renderTestimonialCard(DEFAULT_TESTIMONIALS[2])}
    `;

    return {
        subject,
        html: wrapEmailLayout({
            preheader: `${prodName} caught your eye — explore sizing and styling options.`,
            bannerText: "✨ CURATED FOR YOUR STYLE 👑",
            heading: "A Piece Caught Your Eye",
            subHeading: "Hand-loomed textiles & modern tailoring designed to turn heads.",
            bodyHtml,
            unsubscribeUrl,
        }),
    };
}

// ── 4. Post-Purchase + Google Review Email ──────────────────────────────────
export function buildPostPurchaseEmail({ firstName = "Beautiful", orderId = "12345", items = [], unsubscribeUrl }) {
    const subject = `🥳 Thank you for your Royal Haven order #${orderId}! ⭐`;
    const bullets = items.length
        ? items.slice(0, 4).map((i) => `${i.name} × ${i.quantity || 1}`)
        : ["Your handcrafted Royal Haven order is on its way!"];

    const bodyHtml = `
      <p style="margin: 0 0 18px; font-size: 15px; line-height: 1.65; color: #2B2B2B; text-align: center;">
        Hi ${escapeHtml(firstName)}, thank you for supporting <strong>Royal Haven</strong>! We hope your new piece makes you feel radiant and unstoppable.
      </p>

      <!-- Prominent Google Review Card -->
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color: #FFFFFF; border-radius: 18px; border: 2px solid #D4AF37; margin: 16px 0 22px;">
        <tr>
          <td style="padding: 28px 24px; text-align: center;">
            <div style="color: #D4AF37; font-size: 22px; letter-spacing: 4px; margin-bottom: 10px;">&#9733;&#9733;&#9733;&#9733;&#9733;</div>
            <h2 style="margin: 0 0 10px; font-family: Georgia, 'Times New Roman', serif; font-size: 24px; font-weight: 400; color: #0B0B0B;">
              Loved Your Royal Haven Experience?
            </h2>
            <p style="margin: 0 0 20px; font-size: 14px; line-height: 1.6; color: #555555;">
              Your review helps other customers discover indigenous luxury fashion &amp; artistry. It takes 30 seconds and means the world to us!
            </p>
            <table role="presentation" cellspacing="0" cellpadding="0" border="0" align="center">
              <tr>
                <td style="background-color: #4B0082; border-radius: 10px;">
                  <a href="${GOOGLE_REVIEW_URL}" style="display: inline-block; padding: 14px 30px; font-size: 13px; font-weight: 700; letter-spacing: 1px; color: #FFFFFF; text-decoration: none; text-transform: uppercase;">
                    &#11088; Leave a Royal Haven Review
                  </a>
                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>

      ${renderProductBlock({
          title: `Order #${orderId} Summary`,
          bullets,
          imageUrl: items[0]?.image || `${SITE_URL}/images/spotlight-effortless-wide.jpg`,
          ctaText: "BOOK EWA STYLING",
          ctaUrl: `${SITE_URL}/services/book`,
      })}

      ${renderTestimonialCard(DEFAULT_TESTIMONIALS[0])}
    `;

    return {
        subject,
        html: wrapEmailLayout({
            preheader: "We hope you love your Royal Haven piece — share a quick Google review!",
            bannerText: "🥳 THANK YOU FOR WEARING ROYAL HAVEN! ✨",
            heading: "Wear Your Crown With Pride 👑",
            subHeading: "How did we do? Share your experience with the Royal Haven community.",
            bodyHtml,
            footerCtaTitle: "EXPLORE MORE WURA & EWA",
            footerCtaLabel: "VISIT ROYAL HAVEN",
            footerCtaUrl: SITE_URL,
            unsubscribeUrl,
        }),
    };
}

// ── 5. Optional Restock Email ───────────────────────────────────────────────
export function buildRestockEmail({ firstName = "There", product = {}, unsubscribeUrl }) {
    const prodName = product.name || "Your Requested Wura Piece";
    const subject = `🔔 Back in stock! ${prodName} is waiting ✨`;
    const bodyHtml = `
      <p style="margin: 0 0 14px; font-size: 15px; line-height: 1.6; color: #2B2B2B; text-align: center;">
        Hi ${escapeHtml(firstName)}, great news — <strong>${escapeHtml(prodName)}</strong> is officially back in stock! Grab yours before this batch sells out.
      </p>
      ${renderProductBlock({
          title: prodName,
          bullets: [
              "Freshly restocked in limited quantities",
              product.size ? `Requested size: ${product.size}` : "Multiple fits available",
              "Free Canada-wide shipping on orders $150+",
          ],
          imageUrl: product.image || `${SITE_URL}/images/spotlight-effortless-wide.jpg`,
          ctaText: "SHOP RESTOCK NOW",
          ctaUrl: product.slug ? `${SITE_URL}/shop/${product.slug}` : `${SITE_URL}/shop`,
      })}
      ${renderTestimonialCard(DEFAULT_TESTIMONIALS[1])}
    `;

    return {
        subject,
        html: wrapEmailLayout({
            preheader: `${prodName} is back in stock — shop before it sells out again.`,
            bannerText: "🔔 BACK IN STOCK ALERT ✨",
            heading: "It’s Back — Just For You",
            subHeading: "You asked us to let you know when this piece returned.",
            bodyHtml,
            unsubscribeUrl,
        }),
    };
}

// ── 6. Routine Blog Digest: Trends, Featured Posts & Site Offers ─────────────
export function buildBlogDigestEmail({
    firstName = "Beautiful",
    headline = "This Week in Royal Haven ✨",
    subHeading = "Fresh style trends, featured Journal stories, and seasonal site offers.",
    featuredPost = null,
    secondaryPosts = [],
    offerTitle = null,
    offerText = null,
    promoCode = "FIRST10",
    offerUrl = `${SITE_URL}/shop`,
    subject: customSubject = null,
    unsubscribeUrl,
}) {
    const subject = customSubject || `✨ ${headline} — Trends, Stories & Offers 👑`;

    const resolvedImg = (src) => {
        if (!src) return `${SITE_URL}/images/spotlight-effortless-wide.jpg`;
        return src.startsWith("http") ? src : `${SITE_URL}${src}`;
    };

    const offerBlock = offerTitle
        ? `
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color: #FAF4E6; border: 1.5px dashed #D4AF37; border-radius: 18px; margin: 16px 0 22px;">
        <tr>
          <td style="padding: 22px 24px; text-align: center;">
            <p style="margin: 0 0 6px; font-size: 11px; font-weight: 700; letter-spacing: 1.6px; text-transform: uppercase; color: #6B1D3A;">
              🎁 FEATURED SITE OFFER
            </p>
            <h2 style="margin: 0 0 8px; font-family: Georgia, serif; font-size: 22px; font-weight: 400; color: #0B0B0B;">
              ${escapeHtml(offerTitle)}
            </h2>
            ${offerText ? `<p style="margin: 0 0 14px; font-size: 14px; line-height: 1.55; color: #333333;">${escapeHtml(offerText)}</p>` : ""}
            ${promoCode ? `<p style="margin: 0 0 14px; font-size: 12px; letter-spacing: 1px; color: #0B0B0B;">USE CODE: <strong style="color: #6B1D3A;">${escapeHtml(promoCode)}</strong></p>` : ""}
            <table role="presentation" cellspacing="0" cellpadding="0" border="0" align="center">
              <tr>
                <td style="background-color: #6B1D3A; border-radius: 8px;">
                  <a href="${escapeHtml(offerUrl)}" style="display: inline-block; padding: 12px 26px; font-size: 12px; font-weight: 700; letter-spacing: 1px; color: #FFFFFF; text-decoration: none; text-transform: uppercase;">
                    SHOP THE OFFER
                  </a>
                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>`
        : "";

    const featuredBlock = featuredPost
        ? renderProductBlock({
              title: featuredPost.title || "Featured Journal Story",
              bullets: [
                  featuredPost.category ? `Topic: ${featuredPost.category}` : "Royal Haven Journal",
                  featuredPost.excerpt || "Explore the full story on our blog.",
              ],
              imageUrl: resolvedImg(featuredPost.image),
              ctaText: "READ STORY",
              ctaUrl: `${SITE_URL}/blog/${featuredPost.slug}`,
          })
        : "";

    const moreStoriesHtml = secondaryPosts.length
        ? `
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color: #FFFFFF; border-radius: 18px; border: 1px solid #EAE5DC; margin: 18px 0;">
        <tr>
          <td style="padding: 22px 24px;">
            <p style="margin: 0 0 12px; font-size: 11px; font-weight: 700; letter-spacing: 1.4px; text-transform: uppercase; color: #4B0082;">
              🔥 MORE TRENDS &amp; STORIES
            </p>
            ${secondaryPosts
                .slice(0, 3)
                .map(
                    (p) => `
              <div style="padding: 10px 0; border-top: 1px solid #F0ECE4;">
                <a href="${SITE_URL}/blog/${escapeHtml(p.slug)}" style="font-family: Georgia, serif; font-size: 17px; color: #0B0B0B; text-decoration: none; font-weight: 500;">
                  ${escapeHtml(p.title)}
                </a>
                <p style="margin: 4px 0 0; font-size: 13px; line-height: 1.5; color: #555555;">
                  ${escapeHtml(p.excerpt || "")}
                </p>
              </div>`
                )
                .join("")}
          </td>
        </tr>
      </table>`
        : "";

    const bodyHtml = `
      <p style="margin: 0 0 14px; font-size: 15px; line-height: 1.6; color: #2B2B2B; text-align: center;">
        Hi ${escapeHtml(firstName)}, here is your latest curated edit from the <strong>Royal Haven Journal</strong>.
      </p>
      ${offerBlock}
      ${featuredBlock}
      ${moreStoriesHtml}
      ${renderTestimonialCard(DEFAULT_TESTIMONIALS[2])}
    `;

    return {
        subject,
        html: wrapEmailLayout({
            preheader: subHeading,
            bannerText: "📰 ROYAL HAVEN JOURNAL DISPATCH ✨",
            heading: headline,
            subHeading,
            bodyHtml,
            footerCtaTitle: "EXPLORE THE FULL JOURNAL",
            footerCtaSubtitle: "STYLE GUIDES, HERITAGE STORIES & SEASONAL OFFERS.",
            footerCtaLabel: "VISIT THE BLOG",
            footerCtaUrl: `${SITE_URL}/blog`,
            unsubscribeUrl,
        }),
    };
}
