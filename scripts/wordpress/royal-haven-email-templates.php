<?php
/**
 * Plugin Name: Royal Haven Branded Emails & Free Relay
 * Description: Upgrades WooCommerce transactional emails with Royal Haven's rounded luxury UI, emojis, 5-star testimonial, and Google Review button, plus a free wp_mail() relay for Next.js automations.
 * Version: 1.0.0
 */

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

define( 'RH_SITE_URL', 'https://royalhaven.bezaleelgroup.ca' );
define( 'RH_LOGO_URL', 'https://royalhaven.bezaleelgroup.ca/logos/header-logo.png' );
define( 'RH_REVIEW_URL', 'https://g.page/r/Cf9MSVgFjWJqECE/review' );

/**
 * 1. Keep emojis in WooCommerce subject lines & headings
 */
add_filter( 'woocommerce_email_subject_customer_processing_order', function( $subject, $order ) {
    return '🎉 We’re preparing your Royal Haven order #' . $order->get_order_number() . ' ✨';
}, 10, 2 );

add_filter( 'woocommerce_email_heading_customer_processing_order', function( $heading, $order ) {
    return '🥳 Your order is being prepared! ✨';
}, 10, 2 );

add_filter( 'woocommerce_email_subject_customer_completed_order', function( $subject, $order ) {
    return '👑 Your Royal Haven order #' . $order->get_order_number() . ' has arrived! ⭐';
}, 10, 2 );

add_filter( 'woocommerce_email_heading_customer_completed_order', function( $heading, $order ) {
    return '🥳 Thank you for wearing Royal Haven! ✨';
}, 10, 2 );

/**
 * 2. Branded Royal Haven WooCommerce Email Styles
 */
add_filter( 'woocommerce_email_styles', function( $css ) {
    $custom = '
        body, #wrapper { background-color: #F4F1EA !important; font-family: Arial, Helvetica, sans-serif !important; }
        #template_container { background-color: #FAF8F5 !important; border: 1px solid #EAE5DC !important; border-radius: 22px !important; overflow: hidden !important; box-shadow: 0 10px 30px rgba(11,11,11,0.08) !important; }
        #template_header { background-color: #4B0082 !important; color: #FAF9F6 !important; border-bottom: 2px solid #D4AF37 !important; }
        #template_header h1 { color: #FAF9F6 !important; font-family: Georgia, serif !important; font-size: 26px !important; font-weight: 400 !important; text-align: center !important; }
        #body_content { background-color: #FAF8F5 !important; }
        #body_content_inner { color: #2B2B2B !important; font-size: 15px !important; line-height: 1.65 !important; }
        #template_footer { background-color: #0B0B0B !important; color: #E5E0D8 !important; border-top: 2px solid #D4AF37 !important; padding: 24px !important; }
        #template_footer td, #template_footer a { color: #D4AF37 !important; }
        .td { border-color: #EAE5DC !important; border-radius: 10px !important; }
    ';
    return $css . $custom;
} );

/**
 * 3. Add Navigation Strip above WooCommerce Email Header
 */
add_action( 'woocommerce_email_header', function( $email_heading, $email ) {
    ?>
    <div style="background:#FFFFFF;padding:18px 16px 12px;text-align:center;">
        <a href="<?php echo esc_url( RH_SITE_URL ); ?>" style="text-decoration:none;">
            <img src="<?php echo esc_url( RH_LOGO_URL ); ?>" alt="Royal Haven" width="160" style="max-width:160px;height:auto;display:inline-block;" />
        </a>
        <p style="margin:10px 0 0;font-size:11px;letter-spacing:1.4px;text-transform:uppercase;">
            <a href="<?php echo esc_url( RH_SITE_URL . '/shop' ); ?>" style="color:#333333;text-decoration:none;margin:0 8px;">WURA CLOTHING</a>
            <a href="<?php echo esc_url( RH_SITE_URL . '/services' ); ?>" style="color:#333333;text-decoration:none;margin:0 8px;">EWA ARTISTRY</a>
            <a href="<?php echo esc_url( RH_SITE_URL . '/heritage' ); ?>" style="color:#333333;text-decoration:none;margin:0 8px;">HERITAGE</a>
        </p>
    </div>
    <?php
}, 5, 2 );

/**
 * 4. Post-Purchase Google Review Button & Testimonial Card
 */
add_action( 'woocommerce_email_after_order_table', function( $order, $sent_to_admin, $plain_text, $email ) {
    if ( $sent_to_admin || $plain_text ) {
        return;
    }

    // Show prominent Google Review CTA on Completed / Post-Purchase & Processing emails
    $show_review = in_array( $email->id, array( 'customer_completed_order', 'customer_processing_order' ), true );
    if ( $show_review ) : ?>
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background:#FFFFFF;border-radius:18px;border:2px solid #D4AF37;margin:22px 0;">
            <tr>
                <td style="padding:26px 22px;text-align:center;">
                    <div style="color:#D4AF37;font-size:20px;letter-spacing:3px;margin-bottom:8px;">&#9733;&#9733;&#9733;&#9733;&#9733;</div>
                    <h2 style="margin:0 0 8px;font-family:Georgia,serif;font-size:22px;font-weight:400;color:#0B0B0B;">
                        Loved Your Royal Haven Experience?
                    </h2>
                    <p style="margin:0 0 18px;font-size:14px;line-height:1.6;color:#555555;">
                        Share a quick review on Google — it helps others discover indigenous luxury fashion &amp; artistry!
                    </p>
                    <a href="<?php echo esc_url( RH_REVIEW_URL ); ?>" style="display:inline-block;padding:14px 28px;background:#4B0082;color:#FFFFFF !important;text-decoration:none;border-radius:10px;font-size:13px;font-weight:700;letter-spacing:1px;text-transform:uppercase;">
                        &#11088; Leave a Royal Haven Review
                    </a>
                </td>
            </tr>
        </table>
    <?php endif; ?>

    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background:#FFFFFF;border-radius:18px;border:1px solid #EAE5DC;margin:16px 0;">
        <tr>
            <td style="padding:22px;text-align:center;">
                <div style="color:#C98A5B;font-size:16px;letter-spacing:2px;margin-bottom:8px;">&#9733;&#9733;&#9733;&#9733;&#9733;</div>
                <p style="margin:0 0 8px;font-family:Georgia,serif;font-style:italic;font-size:14px;line-height:1.6;color:#2B2B2B;">
                    &ldquo;The craftsmanship and fabric quality exceeded my expectations. Every detail feels intentional and regal.&rdquo;
                </p>
                <p style="margin:0;font-size:12px;font-weight:700;color:#0B0B0B;">Amara O.</p>
            </td>
        </tr>
    </table>
    <?php
}, 10, 4 );

/**
 * 5. Free-Forever wp_mail() REST Relay for Next.js Automations
 * POST /wp-json/royalhaven/v1/send-email
 */
add_action( 'rest_api_init', function() {
    register_rest_route( 'royalhaven/v1', '/send-email', array(
        'methods'             => 'POST',
        'permission_callback' => function( $request ) {
            $expected = defined( 'RH_EMAIL_SECRET' ) ? RH_EMAIL_SECRET : get_option( 'rh_email_secret', '' );
            $provided = $request->get_header( 'x-rh-secret' );
            return ! empty( $expected ) && hash_equals( $expected, (string) $provided );
        },
        'callback'            => function( $request ) {
            $params  = $request->get_json_params();
            $to      = sanitize_email( $params['to'] ?? '' );
            $subject = sanitize_text_field( $params['subject'] ?? '' );
            $html    = $params['html'] ?? '';
            $replyTo = sanitize_email( $params['replyTo'] ?? 'royalhaven@bezaleelgroup.ca' );

            if ( ! $to || ! $subject || ! $html ) {
                return new WP_Error( 'invalid_payload', 'Missing to, subject, or html', array( 'status' => 400 ) );
            }

            $headers = array(
                'Content-Type: text/html; charset=UTF-8',
                'From: Royal Haven <royalhaven@bezaleelgroup.ca>',
                'Reply-To: Royal Haven <' . $replyTo . '>',
            );

            $sent = wp_mail( $to, $subject, $html, $headers );
            if ( ! $sent ) {
                return new WP_Error( 'mail_failed', 'wp_mail failed', array( 'status' => 500 ) );
            }

            return array( 'ok' => true, 'provider' => 'wp_mail' );
        },
    ) );
} );
