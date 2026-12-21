/**
 * GET /api/wardrobe/weather?lat=...&lon=...&city=...
 * Real-time server-side weather fetch using Open-Meteo (no stale cache).
 * Supports neighborhoods/suburbs (e.g. "Stittsville", "Stittsville Ottawa") via
 * Open-Meteo Geocoding + OpenStreetMap Nominatim fallback.
 * Never silently returns wrong-city weather when a search fails.
 */

async function geocodeCity(rawQuery) {
    const cleaned = rawQuery.trim().replace(/\s+/g, " ");
    const candidates = [cleaned];

    // Also try comma-separated or first word if multi-word (e.g., "stittville ottawa" -> "stittville")
    const parts = cleaned.split(/[\s,]+/).filter(Boolean);
    if (parts.length > 1) {
        candidates.push(parts.join(", "));
        candidates.push(parts[0]);
    }

    // 1. Try Open-Meteo Geocoding
    for (const q of candidates) {
        try {
            const geoRes = await fetch(
                `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=5&language=en&format=json`,
                { cache: "no-store" }
            );
            if (!geoRes.ok) continue;
            const geoData = await geoRes.json();
            if (geoData.results && geoData.results.length > 0) {
                geoData.results.sort((a, b) => (b.population || 0) - (a.population || 0));
                const hit = geoData.results[0];
                const labelParts = [hit.name, hit.admin1, hit.country].filter(Boolean);
                return {
                    lat: String(hit.latitude),
                    lon: String(hit.longitude),
                    cityName: labelParts.slice(0, 2).join(", "),
                };
            }
        } catch {
            // Try next candidate
        }
    }

    // 2. Fallback to OpenStreetMap Nominatim (handles neighborhoods like "Stittsville, Ottawa" & minor typos)
    try {
        const nomRes = await fetch(
            `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(cleaned)}&format=json&addressdetails=1&limit=1`,
            {
                cache: "no-store",
                headers: { "User-Agent": "RoyalHavenStyling/1.0 (https://royalhaven.bezaleelgroup.ca)" },
            }
        );
        if (nomRes.ok) {
            const nomData = await nomRes.json();
            if (Array.isArray(nomData) && nomData.length > 0) {
                const hit = nomData[0];
                const addr = hit.address || {};
                const localName =
                    addr.suburb || addr.town || addr.village || addr.city || hit.display_name?.split(",")[0];
                const region = addr.city && addr.city !== localName ? addr.city : (addr.state || addr.country);
                return {
                    lat: String(hit.lat),
                    lon: String(hit.lon),
                    cityName: [localName, region].filter(Boolean).join(", "),
                };
            }
        }
    } catch {
        // Fall through
    }

    return null;
}

export async function GET(request) {
    const { searchParams } = new URL(request.url);
    let lat = searchParams.get("lat");
    let lon = searchParams.get("lon");
    const requestedCity = searchParams.get("city");
    let cityName = requestedCity || null;
    let cityNotFound = false;

    if (requestedCity && (!lat || !lon)) {
        if (requestedCity.trim().toLowerCase() === "nunavut") {
            lat = "64.2823";
            lon = "-65.5522";
            cityName = "Iqaluit, Nunavut";
        } else {
            const resolved = await geocodeCity(requestedCity);
            if (resolved) {
                lat = resolved.lat;
                lon = resolved.lon;
                cityName = resolved.cityName;
            } else {
                // Do NOT silently label London weather with the user's city name
                cityNotFound = true;
                lat = "45.4215";
                lon = "-75.6972";
                cityName = "Ottawa, Canada";
            }
        }
    }

    // Default to Ottawa, Canada (Royal Haven home base)
    lat = lat || "45.4215";
    lon = lon || "-75.6972";
    if (!cityName) cityName = "Ottawa, Canada";

    try {
        const res = await fetch(
            `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m&hourly=temperature_2m&daily=temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=2`,
            { cache: "no-store" }
        );
        if (!res.ok) throw new Error("Open-Meteo fetch failed");
        const data = await res.json();

        const code = data.current.weather_code;
        const temp = Math.round(data.current.temperature_2m);
        const feels_like = Math.round(data.current.apparent_temperature);
        const windspeed = Math.round(data.current.wind_speed_10m);
        const humidity = data.current.relative_humidity_2m ?? null;
        const temp_max = data.daily?.temperature_2m_max?.[0] != null ? Math.round(data.daily.temperature_2m_max[0]) : null;
        const temp_min = data.daily?.temperature_2m_min?.[0] != null ? Math.round(data.daily.temperature_2m_min[0]) : null;

        const hourlyForecast = data.hourly?.temperature_2m?.slice(0, 24).map((t) => Math.round(t)) || [];

        let condition = "clear";
        let conditionLabel = "Sunny";
        let emoji = "☀️";

        if (code === 0) { condition = "clear"; conditionLabel = "Sunny"; emoji = "☀️"; }
        else if (code <= 3) { condition = "cloudy"; conditionLabel = "Partly Cloudy"; emoji = "⛅"; }
        else if (code <= 48) { condition = "cloudy"; conditionLabel = "Cloudy / Foggy"; emoji = "☁️"; }
        else if (code <= 67) { condition = "rain"; conditionLabel = "Rainy"; emoji = "🌧️"; }
        else if (code <= 77) { condition = "snow"; conditionLabel = "Snowy"; emoji = "❄️"; }
        else if (code <= 82) { condition = "rain"; conditionLabel = "Showers"; emoji = "⛈️"; }
        else { condition = "rain"; conditionLabel = "Stormy"; emoji = "🌩️"; }

        return Response.json({
            temp,
            feels_like,
            temp_max,
            temp_min,
            condition,
            conditionLabel,
            emoji,
            humidity,
            windspeed,
            cityName,
            cityNotFound,
            weathercode: code,
            hourly: hourlyForecast,
        });
    } catch (err) {
        console.error("[weather route]", err.message);
        return Response.json(
            {
                temp: 2,
                feels_like: -1,
                temp_max: 3,
                temp_min: -3,
                condition: "cloudy",
                conditionLabel: "Cloudy",
                emoji: "☁️",
                humidity: 70,
                windspeed: 14,
                cityName: "Ottawa, Canada",
                cityNotFound,
                weathercode: 3,
                fallback: true,
            },
            { status: 200 }
        );
    }
}
