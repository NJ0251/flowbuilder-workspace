// UTF-8 safe base64 encoder that works in both browsers and Node.js unit tests
function toBase64(svg) {
  if (typeof globalThis.btoa === "function") {
    const bytes = new TextEncoder().encode(svg);
    let binary = "";
    for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
    return globalThis.btoa(binary);
  }
  return globalThis.Buffer.from(svg, "utf8").toString("base64");
}

export function svgDataUri(svg) {
  return `data:image/svg+xml;base64,${toBase64(svg.trim())}`;
}

export const ARTWORK = {
  // ShopFlow — E-Commerce
  shopHero: svgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 380 260">
      <defs>
        <linearGradient id="sh" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#1e3a8a"/>
          <stop offset="100%" stop-color="#3b82f6"/>
        </linearGradient>
      </defs>
      <rect width="380" height="260" rx="16" fill="url(#sh)"/>
      <circle cx="300" cy="60" r="90" fill="#60a5fa" opacity="0.22"/>
      <circle cx="90" cy="220" r="70" fill="#93c5fd" opacity="0.16"/>
      <rect x="115" y="62" width="150" height="122" rx="14" fill="#ffffff" opacity="0.96"/>
      <rect x="135" y="84" width="110" height="58" rx="8" fill="#dbeafe"/>
      <circle cx="190" cy="113" r="20" fill="#2563eb"/>
      <rect x="148" y="154" width="84" height="10" rx="5" fill="#cbd5e1"/>
      <rect x="166" y="170" width="48" height="7" rx="3.5" fill="#93c5fd"/>
    </svg>
  `),
  productHeadphones: svgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 160">
      <rect width="240" height="160" fill="#eff6ff"/>
      <path d="M72 98V80a48 48 0 0 1 96 0v18" fill="none" stroke="#1e293b" stroke-width="10" stroke-linecap="round"/>
      <rect x="62" y="86" width="22" height="44" rx="10" fill="#2563eb"/>
      <rect x="156" y="86" width="22" height="44" rx="10" fill="#2563eb"/>
      <circle cx="120" cy="134" r="3" fill="#94a3b8"/>
    </svg>
  `),
  productWatch: svgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 160">
      <rect width="240" height="160" fill="#f0fdf4"/>
      <rect x="102" y="18" width="36" height="32" rx="6" fill="#334155"/>
      <rect x="102" y="110" width="36" height="32" rx="6" fill="#334155"/>
      <rect x="88" y="42" width="64" height="76" rx="16" fill="#0f172a"/>
      <rect x="96" y="50" width="48" height="60" rx="10" fill="#1e293b"/>
      <path d="M120 66v16l10 8" fill="none" stroke="#34d399" stroke-width="4" stroke-linecap="round"/>
    </svg>
  `),
  productKeyboard: svgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 160">
      <rect width="240" height="160" fill="#fefce8"/>
      <rect x="34" y="48" width="172" height="64" rx="10" fill="#1e293b"/>
      <rect x="46" y="60" width="20" height="16" rx="3" fill="#e2e8f0"/>
      <rect x="72" y="60" width="20" height="16" rx="3" fill="#e2e8f0"/>
      <rect x="98" y="60" width="20" height="16" rx="3" fill="#e2e8f0"/>
      <rect x="124" y="60" width="20" height="16" rx="3" fill="#e2e8f0"/>
      <rect x="150" y="60" width="20" height="16" rx="3" fill="#e2e8f0"/>
      <rect x="176" y="60" width="18" height="16" rx="3" fill="#f59e0b"/>
      <rect x="46" y="84" width="32" height="16" rx="3" fill="#cbd5e1"/>
      <rect x="84" y="84" width="76" height="16" rx="3" fill="#94a3b8"/>
      <rect x="166" y="84" width="28" height="16" rx="3" fill="#38bdf8"/>
    </svg>
  `),
  productLamp: svgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 160">
      <rect width="240" height="160" fill="#fdf2f8"/>
      <ellipse cx="120" cy="128" rx="42" ry="8" fill="#cbd5e1"/>
      <rect x="116" y="74" width="8" height="54" fill="#334155"/>
      <path d="M84 74l16-40h40l16 40z" fill="#db2777"/>
      <ellipse cx="120" cy="74" rx="36" ry="7" fill="#fbcfe8"/>
    </svg>
  `),

  // Pulse — Music App
  albumSynth: svgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">
      <defs>
        <linearGradient id="as" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#4c1d95"/>
          <stop offset="55%" stop-color="#ec4899"/>
          <stop offset="100%" stop-color="#f97316"/>
        </linearGradient>
      </defs>
      <rect width="200" height="200" rx="8" fill="url(#as)"/>
      <circle cx="100" cy="96" r="46" fill="#fde047" opacity="0.9"/>
      <rect y="110" width="200" height="90" fill="#18181b" opacity="0.45"/>
      <line x1="20" y1="128" x2="180" y2="128" stroke="#f472b6" stroke-width="3"/>
      <line x1="10" y1="150" x2="190" y2="150" stroke="#c084fc" stroke-width="3"/>
      <line x1="0" y1="174" x2="200" y2="174" stroke="#818cf8" stroke-width="3"/>
    </svg>
  `),
  albumLofi: svgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">
      <defs>
        <linearGradient id="al" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#0f766e"/>
          <stop offset="100%" stop-color="#134e4a"/>
        </linearGradient>
      </defs>
      <rect width="200" height="200" rx="8" fill="url(#al)"/>
      <circle cx="145" cy="52" r="24" fill="#99f6e4" opacity="0.8"/>
      <rect x="44" y="96" width="112" height="72" rx="10" fill="#042f2e" opacity="0.7"/>
      <rect x="64" y="114" width="72" height="8" rx="4" fill="#5eead4"/>
      <rect x="64" y="132" width="48" height="8" rx="4" fill="#2dd4bf" opacity="0.7"/>
    </svg>
  `),
  albumIndie: svgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">
      <defs>
        <linearGradient id="ai" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#ea580c"/>
          <stop offset="100%" stop-color="#7c2d12"/>
        </linearGradient>
      </defs>
      <rect width="200" height="200" rx="8" fill="url(#ai)"/>
      <polygon points="0,160 72,72 136,136 168,100 200,160 200,200 0,200" fill="#431407" opacity="0.75"/>
      <circle cx="152" cy="48" r="20" fill="#fed7aa"/>
    </svg>
  `),
  albumAcoustic: svgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">
      <defs>
        <linearGradient id="aa" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#1d4ed8"/>
          <stop offset="100%" stop-color="#0f172a"/>
        </linearGradient>
      </defs>
      <rect width="200" height="200" rx="8" fill="url(#aa)"/>
      <circle cx="100" cy="100" r="56" fill="none" stroke="#93c5fd" stroke-width="6" opacity="0.7"/>
      <circle cx="100" cy="100" r="26" fill="#60a5fa" opacity="0.85"/>
    </svg>
  `),

  // LaunchPad — SaaS
  saasPreview: svgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 280">
      <rect width="420" height="280" rx="14" fill="#0f172a"/>
      <rect x="16" y="16" width="388" height="248" rx="10" fill="#1e293b"/>
      <circle cx="34" cy="34" r="5" fill="#f87171"/>
      <circle cx="50" cy="34" r="5" fill="#fbbf24"/>
      <circle cx="66" cy="34" r="5" fill="#34d399"/>
      <rect x="30" y="56" width="84" height="190" rx="6" fill="#0f172a"/>
      <rect x="42" y="72" width="60" height="8" rx="4" fill="#3b82f6"/>
      <rect x="42" y="92" width="48" height="7" rx="3.5" fill="#475569"/>
      <rect x="42" y="110" width="54" height="7" rx="3.5" fill="#475569"/>
      <rect x="42" y="128" width="40" height="7" rx="3.5" fill="#475569"/>
      <rect x="128" y="56" width="124" height="68" rx="8" fill="#0f172a"/>
      <rect x="142" y="72" width="52" height="8" rx="4" fill="#64748b"/>
      <rect x="142" y="90" width="76" height="18" rx="4" fill="#38bdf8"/>
      <rect x="266" y="56" width="124" height="68" rx="8" fill="#0f172a"/>
      <rect x="280" y="72" width="52" height="8" rx="4" fill="#64748b"/>
      <rect x="280" y="90" width="64" height="18" rx="4" fill="#34d399"/>
      <rect x="128" y="138" width="262" height="108" rx="8" fill="#0f172a"/>
      <rect x="148" y="204" width="26" height="26" rx="4" fill="#3b82f6"/>
      <rect x="188" y="182" width="26" height="48" rx="4" fill="#60a5fa"/>
      <rect x="228" y="194" width="26" height="36" rx="4" fill="#3b82f6"/>
      <rect x="268" y="164" width="26" height="66" rx="4" fill="#34d399"/>
      <rect x="308" y="176" width="26" height="54" rx="4" fill="#60a5fa"/>
      <rect x="348" y="156" width="26" height="74" rx="4" fill="#818cf8"/>
    </svg>
  `),
};
