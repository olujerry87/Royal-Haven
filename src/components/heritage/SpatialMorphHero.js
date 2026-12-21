"use client";

import { useEffect, useState, useRef, useCallback, useMemo } from "react";
import Link from "next/link";
import { ArrowDown, ChevronDown } from "lucide-react";
import styles from "./SpatialMorphHero.module.css";
import { getHeritageMorphData } from "@/lib/heritageSupabase";
import { SITE_MEDIA } from "@/config/media";

// Curated Royal Haven visual tiles for the Square-style 4–5–5–4 staggered mosaic
// (18 total grid positions: Row 3, center slot [index 10] is reserved for the morphing hero)
const DEFAULT_MOSAIC_TILES = [
  { id: "m1",  title: "Wura Couture",         subtitle: "Indigenous Fashion",  image: SITE_MEDIA.heritage.duality_wura,        href: "/shop" },
  { id: "m2",  title: "Ewa Artistry",         subtitle: "Bridal & Couture",    image: SITE_MEDIA.heritage.duality_ewa,         href: "/services" },
  { id: "m3",  title: "Gele Tying",           subtitle: "Regal Sculpting",     image: SITE_MEDIA.services.gele_banner,         href: "/services/details#gele" },
  { id: "m4",  title: "Hair Artistry",        subtitle: "Sculpted Crowns",     image: SITE_MEDIA.services.hair_banner,         href: "/services/details#hair" },
  { id: "m5",  title: "Makeup & Glam",        subtitle: "Luminous Finish",     image: SITE_MEDIA.services.makeup_banner,       href: "/services/details#makeup" },
  { id: "m6",  title: "Bridal Glamour",       subtitle: "Timeless Poise",      image: SITE_MEDIA.services.portfolio[0].image,  href: "/services" },
  { id: "m7",  title: "Editorial Campaign",   subtitle: "2026 Lookbook",       image: SITE_MEDIA.services.portfolio[1].image,  href: "/lookbook" },
  { id: "m8",  title: "Traditional Elegance", subtitle: "Rich Heritage",       image: SITE_MEDIA.services.portfolio[2].image,  href: "/services" },
  { id: "m9",  title: "Studio Portraits",     subtitle: "Artistic Direction",  image: SITE_MEDIA.services.portfolio[3].image,  href: "/lookbook" },
  { id: "m10", title: "Living Heritage",      subtitle: "Wura & Ewa Story",    image: SITE_MEDIA.heritage.center_model,        href: "#duality" },
  { id: "m11", title: "Effortless Intentions",subtitle: "Heritage Capsule",    image: SITE_MEDIA.home.spotlight_1,             href: "/shop" },
  { id: "m12", title: "AI Stylist",           subtitle: "Personal Curation",   image: SITE_MEDIA.home.spotlight_ai_mobile,     href: "#styling" },
  { id: "m13", title: "Royal Ensemble",       subtitle: "Ottawa Atelier",      image: SITE_MEDIA.home.spotlight_2_mobile,      href: "/lookbook" },
  { id: "m14", title: "Wura Collection",      subtitle: "Handcrafted Pieces",  image: SITE_MEDIA.shop.hero,                    href: "/shop" },
  { id: "m15", title: "Ewa Studio",           subtitle: "Bespoke Artistry",    image: SITE_MEDIA.services.hero,                href: "/services/book" },
  { id: "m16", title: "Signature Look",       subtitle: "Modern Silhouette",   image: SITE_MEDIA.home.spotlight_2,             href: "/lookbook" },
  { id: "m17", title: "Cultural Craft",       subtitle: "Est. 2017",           image: SITE_MEDIA.services.hero_mobile,         href: "#duality" },
];

// Row layout maps (indices into the 17-tile array; "HERO" marks the live center video anchor)
const DESKTOP_ROWS = [
  { key: "r1", items: [0, 1, 2, 3], offset: true, ring: [2, 1, 1, 2] },
  { key: "r2", items: [4, 5, 6, 7, 8], offset: false, ring: [2, 1, 0, 1, 2] },
  { key: "r3", items: [9, 10, "HERO", 11, 12], offset: false, ring: [2, 1, 0, 1, 2] },
  { key: "r4", items: [13, 14, 15, 16], offset: true, ring: [2, 1, 1, 2] },
];

const MOBILE_ROWS = [
  { key: "mr1", items: [0, 1, 2], offset: false, ring: [2, 1, 2] },
  { key: "mr2", items: [3, 4, 5], offset: false, ring: [1, 0, 1] },
  { key: "mr3", items: [6, "HERO", 7], offset: false, ring: [1, 0, 1] },
  { key: "mr4", items: [8, 9, 10], offset: false, ring: [2, 1, 2] },
];

// Easing helpers
function clamp01(v) {
  return Math.max(0, Math.min(1, v));
}
function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}
function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3);
}
function easeOutQuad(t) {
  return 1 - (1 - t) * (1 - t);
}

// Sanitize video URL so blocked WordPress mp4 falls back to working Supabase video
function resolveVideoUrl(url) {
  if (!url) return SITE_MEDIA.lookbook.video;
  if (url.includes("bezaleelgroup.ca/wp-content/uploads/2026/02/wura-ewa-hero-loop.mp4")) {
    return SITE_MEDIA.lookbook.video;
  }
  return url;
}

export default function SpatialMorphHero({ initialConfig, initialCards }) {
  const trackRef           = useRef(null);
  const stickyBoxRef       = useRef(null);
  const heroFrameRef       = useRef(null);
  const heroOverlayRef     = useRef(null);
  const heroSlotRef        = useRef(null);
  const midHeadlineRef     = useRef(null);
  const scrollIndicatorRef = useRef(null);
  const videoRef           = useRef(null);
  const tileRefs           = useRef({});
  const metricsRef         = useRef(null);
  const reducedMotionRef   = useRef(false);

  const [config, setConfig] = useState(initialConfig || null);
  const [remoteCards, setRemoteCards] = useState(initialCards || null);
  const [isMobile, setIsMobile] = useState(false);
  const [videoError, setVideoError] = useState(false);

  // Detect mobile viewport for clean 3x4 mosaic on small screens
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const sync = () => setIsMobile(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  // Track reduced-motion preference
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => { reducedMotionRef.current = mq.matches; };
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  // Optional Supabase config/cards override
  useEffect(() => {
    let isMounted = true;
    async function loadData() {
      if (!config || !remoteCards) {
        const res = await getHeritageMorphData();
        if (!isMounted) return;
        if (!config && res?.config) setConfig(res.config);
        if (!remoteCards && Array.isArray(res?.cards) && res.cards.length > 0) {
          setRemoteCards(res.cards);
        }
      }
    }
    loadData();
    return () => { isMounted = false; };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Merge any valid Supabase cards (skipping unconfigured external hosts) with curated defaults
  const mosaicTiles = useMemo(() => {
    return DEFAULT_MOSAIC_TILES.map((fallback, idx) => {
      const remote = remoteCards?.[idx];
      if (!remote || !remote.image_url) return fallback;
      // Guard against broken/unconfigured Builder URLs or empty strings
      if (remote.image_url.includes("cdn.builder.io")) return fallback;
      return {
        id: remote.id || fallback.id,
        title: remote.title || fallback.title,
        subtitle: remote.subtitle || fallback.subtitle,
        image: remote.image_url,
        href: remote.link_url || fallback.href,
      };
    });
  }, [remoteCards]);

  const activeRows = isMobile ? MOBILE_ROWS : DESKTOP_ROWS;

  // Measure the exact anchor slot rectangle relative to stickyBox (called on mount/resize)
  const measureMetrics = useCallback(() => {
    if (!stickyBoxRef.current || !heroSlotRef.current) return null;
    const stickyRect = stickyBoxRef.current.getBoundingClientRect();
    const slotRect = heroSlotRef.current.getBoundingClientRect();
    if (!stickyRect.width || !stickyRect.height || !slotRect.width) return null;

    const metrics = {
      stickyW: stickyRect.width,
      stickyH: stickyRect.height,
      slotCX: slotRect.left - stickyRect.left + slotRect.width / 2,
      slotCY: slotRect.top - stickyRect.top + slotRect.height / 2,
      slotSize: Math.min(slotRect.width, slotRect.height),
    };
    metricsRef.current = metrics;
    return metrics;
  }, []);

  // Scroll-linked Square morph engine (100% GPU-composited: transform, clip-path, opacity)
  const updateScrollState = useCallback(() => {
    const track = trackRef.current;
    const heroFrame = heroFrameRef.current;
    if (!track || !heroFrame) return;

    const trackRect = track.getBoundingClientRect();
    const wh = window.innerHeight;
    const totalDist = trackRect.height - wh;
    if (totalDist <= 0) return;

    const P = clamp01(-trackRect.top / totalDist);
    const metrics = metricsRef.current || measureMetrics();
    if (!metrics) return;

    const { stickyW, stickyH, slotCX, slotCY, slotSize } = metrics;

    // Respect reduced motion: keep hero clean and fade tiles subtly
    if (reducedMotionRef.current) {
      heroFrame.style.transform = "translate3d(0, 0, 0) scale(1)";
      heroFrame.style.clipPath = "inset(0% 0% 0% 0% round 0px)";
      if (heroOverlayRef.current) {
        heroOverlayRef.current.style.opacity = "1";
        heroOverlayRef.current.style.pointerEvents = "auto";
      }
      heroFrame.style.pointerEvents = "auto";
      if (midHeadlineRef.current) {
        midHeadlineRef.current.style.opacity = "0";
      }
      return;
    }

    // ── Phase 1: Hero overlay stays readable early, then fades out cleanly (P: 0.06 → 0.34)
    if (heroOverlayRef.current) {
      const oT = clamp01((P - 0.06) / 0.28);
      const oOpacity = 1 - easeOutQuad(oT);
      heroOverlayRef.current.style.opacity = oOpacity.toFixed(3);
      heroOverlayRef.current.style.transform = `translate3d(0, ${(-28 * oT).toFixed(1)}px, 0)`;
      heroOverlayRef.current.style.pointerEvents = oOpacity > 0.2 ? "auto" : "none";
    }

    // ── Phase 2: Uniform scale + symmetric clip-path morph into the center mosaic tile (P: 0.00 → 0.78)
    const rawMorph = clamp01(P / 0.78);
    const morphT = easeInOutCubic(rawMorph);

    // Uniform scale keeps the video aspect ratio 100% undistorted at every scroll frame
    const isLandscape = stickyW >= stickyH;
    const baseSide = isLandscape ? stickyH : stickyW;
    const targetScale = slotSize / baseSide;
    const currentScale = 1 + (targetScale - 1) * morphT;

    // Symmetric clip-path trims the longer side so the frame morphs into a true square tile
    const finalClipX = isLandscape ? ((stickyW - stickyH) / (2 * stickyW)) * 100 : 0;
    const finalClipY = !isLandscape ? ((stickyH - stickyW) / (2 * stickyH)) * 100 : 0;
    const clipX = finalClipX * morphT;
    const clipY = finalClipY * morphT;

    // Translate from viewport center to the Row 3 center anchor slot
    const dx = (slotCX - stickyW / 2) * morphT;
    const dy = (slotCY - stickyH / 2) * morphT;

    // Compensate corner radius for scale() so corners stay crisp & circular throughout
    const targetVisualRadius = isMobile ? 16 : 20;
    const visualRadius = targetVisualRadius * easeOutQuad(clamp01(rawMorph * 1.45));
    const unscaledRadius = visualRadius / Math.max(currentScale, 0.05);

    heroFrame.style.transform = `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0) scale(${currentScale.toFixed(4)})`;
    heroFrame.style.clipPath = `inset(${clipY.toFixed(2)}% ${clipX.toFixed(2)}% ${clipY.toFixed(2)}% ${clipX.toFixed(2)}% round ${unscaledRadius.toFixed(1)}px)`;
    heroFrame.style.pointerEvents = P < 0.35 ? "auto" : "none";

    // ── Phase 3: Surrounding mosaic tiles bloom around the shrinking hero card
    const centerX = stickyW / 2;
    const centerY = stickyH / 2;

    activeRows.forEach((row) => {
      row.items.forEach((item, colIdx) => {
        if (item === "HERO") return;
        const el = tileRefs.current[item];
        if (!el) return;

        const ring = row.ring[colIdx] ?? 1;
        const delay = 0.08 + ring * 0.07;
        const localT = clamp01((P - delay) / 0.56);
        const eased = easeOutCubic(localT);

        // Gently pull tiles slightly inward when hidden so they fan outward as the hero shrinks
        const pullFactor = (1 - eased) * 0.14;
        const tileRect = el.dataset.cx ? { cx: Number(el.dataset.cx), cy: Number(el.dataset.cy) } : null;
        const tx = tileRect ? (centerX - tileRect.cx) * pullFactor : 0;
        const ty = tileRect ? (centerY - tileRect.cy) * pullFactor : 0;
        const tileScale = 0.38 + 0.62 * eased;

        el.style.opacity = eased.toFixed(3);
        el.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) scale(${tileScale.toFixed(3)})`;
        el.style.pointerEvents = eased > 0.65 ? "auto" : "none";
      });
    });

    // ── Phase 4: Mid-canvas dark serif headline fades in between Row 2 & Row 3 (P: 0.42 → 0.74)
    if (midHeadlineRef.current) {
      const hT = easeOutCubic(clamp01((P - 0.42) / 0.32));
      midHeadlineRef.current.style.opacity = hT.toFixed(3);
      midHeadlineRef.current.style.transform = `translate3d(0, ${((1 - hT) * 20).toFixed(1)}px, 0)`;
    }

    // ── Scroll cue fades away right away
    if (scrollIndicatorRef.current) {
      scrollIndicatorRef.current.style.opacity = clamp01(1 - P / 0.10).toFixed(3);
    }
  }, [activeRows, isMobile, measureMetrics]);

  // Cache tile center positions once per layout/resize for smooth zero-reflow scroll frames
  const cacheTileCenters = useCallback(() => {
    if (!stickyBoxRef.current) return;
    const stickyRect = stickyBoxRef.current.getBoundingClientRect();
    Object.values(tileRefs.current).forEach((el) => {
      if (!el) return;
      // Clear transform temporarily to read resting center accurately
      const prev = el.style.transform;
      el.style.transform = "none";
      const r = el.getBoundingClientRect();
      el.dataset.cx = String(r.left - stickyRect.left + r.width / 2);
      el.dataset.cy = String(r.top - stickyRect.top + r.height / 2);
      el.style.transform = prev;
    });
  }, []);

  useEffect(() => {
    let raf = 0;

    const recalc = () => {
      measureMetrics();
      cacheTileCenters();
      updateScrollState();
    };

    const onScroll = () => {
      if (raf) cancelAnimationFrame(raf);
      raf = requestAnimationFrame(updateScrollState);
    };

    const onResize = () => {
      if (raf) cancelAnimationFrame(raf);
      raf = requestAnimationFrame(recalc);
    };

    // Wait one tick so layout paints cleanly before measuring
    raf = requestAnimationFrame(recalc);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [measureMetrics, cacheTileCenters, updateScrollState]);

  const rawVideoUrl = config?.video_url || SITE_MEDIA.lookbook.video;
  const videoSrc = resolveVideoUrl(rawVideoUrl);

  useEffect(() => {
    setVideoError(false);
    videoRef.current?.play().catch(() => {});
  }, [videoSrc]);

  const cfg = {
    hero_title: config?.hero_title || "Our Heritage",
    hero_subtitle: config?.hero_subtitle || "The Convergence of Indigenous Fashion & Modern Artistry",
    badge_text: config?.badge_text || "ROYAL HAVEN ARCHIVES — EST. 2017",
    poster_image: config?.poster_image || SITE_MEDIA.heritage.hero,
    cta_text: config?.cta_text || "Explore Living Heritage",
    cta_link: config?.cta_link || "#duality",
  };

  return (
    <section ref={trackRef} className={styles.trackContainer} aria-label="Our Heritage Showcase">
      <div ref={stickyBoxRef} className={styles.stickyBox}>

        {/* Staggered Square-Style Photo Mosaic Stage (light gallery canvas) */}
        <div className={styles.mosaicStage}>
          {activeRows.map((row, rowIdx) => (
            <div key={row.key} className={styles.rowGroup}>
              {/* Centered editorial headline nestled between Row 2 and Row 3 */}
              {rowIdx === 2 && (
                <div ref={midHeadlineRef} className={styles.midHeadline}>
                  <span className={styles.midKicker}>Wura &amp; Ewa</span>
                  <h2 className={styles.midTitle}>
                    Indigenous craft and modern artistry, woven as one.
                  </h2>
                </div>
              )}

              <div className={`${styles.mosaicRow} ${row.offset ? styles.mosaicRowOffset : ""}`}>
                {row.items.map((item) => {
                  if (item === "HERO") {
                    // Invisible layout anchor matching exact tile size for the morphing hero video
                    return (
                      <div
                        key="hero-slot"
                        ref={heroSlotRef}
                        className={styles.heroSlotAnchor}
                        aria-hidden="true"
                      />
                    );
                  }

                  const tile = mosaicTiles[item];
                  if (!tile) return null;

                  return (
                    <Link
                      key={tile.id}
                      href={tile.href}
                      ref={(el) => { tileRefs.current[item] = el; }}
                      className={styles.mosaicTile}
                      style={{ opacity: 0 }}
                    >
                      <img
                        src={tile.image}
                        alt={tile.title}
                        className={styles.mosaicTileImg}
                        loading="lazy"
                      />
                      <span className={styles.tileCaption}>
                        <strong>{tile.title}</strong>
                      </span>
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Full-Bleed Hero Layer that shrinks cleanly into Row 3, Center Slot */}
        <div ref={heroFrameRef} className={styles.heroFrame}>
          {/* Always keep poster image behind video so slow/blocked streams never flash black */}
          <img
            src={cfg.poster_image}
            alt=""
            className={styles.heroMedia}
            aria-hidden="true"
          />
          {!videoError && (
            <video
              ref={videoRef}
              className={styles.heroMedia}
              src={videoSrc}
              autoPlay
              loop
              muted
              playsInline
              poster={cfg.poster_image}
              onError={() => setVideoError(true)}
            />
          )}

          {/* Phase 1 overlay — stays crisp as scroll begins, fades cleanly before tile size */}
          <div ref={heroOverlayRef} className={styles.heroOverlay}>
            <span className={styles.badge}>{cfg.badge_text}</span>
            <h1 className={styles.heroTitle}>{cfg.hero_title}</h1>
            <p className={styles.heroSubtitle}>{cfg.hero_subtitle}</p>
            <a href={cfg.cta_link} className={styles.heroCtaBtn}>
              {cfg.cta_text} <ArrowDown size={14} />
            </a>
          </div>
        </div>

        {/* Scroll Cue */}
        <div ref={scrollIndicatorRef} className={styles.scrollIndicator}>
          <span>Scroll</span>
          <ChevronDown size={15} />
          <div className={styles.scrollLine} />
        </div>

      </div>
    </section>
  );
}
