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

  // Folio — Portfolio
  folioWork1: svgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 280 180">
      <rect width="280" height="180" rx="10" fill="#0f172a"/>
      <rect x="20" y="20" width="240" height="140" rx="8" fill="#1e293b"/>
      <rect x="36" y="38" width="90" height="14" rx="4" fill="#f8fafc"/>
      <rect x="36" y="62" width="130" height="8" rx="4" fill="#64748b"/>
      <rect x="36" y="88" width="96" height="54" rx="6" fill="#38bdf8" opacity="0.9"/>
      <rect x="148" y="88" width="96" height="54" rx="6" fill="#818cf8" opacity="0.9"/>
    </svg>
  `),
  folioWork2: svgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 280 180">
      <rect width="280" height="180" rx="10" fill="#ecfdf5"/>
      <circle cx="95" cy="90" r="46" fill="#10b981" opacity="0.2"/>
      <circle cx="95" cy="90" r="28" fill="#059669"/>
      <rect x="160" y="56" width="88" height="16" rx="4" fill="#064e3b"/>
      <rect x="160" y="84" width="72" height="10" rx="4" fill="#34d399"/>
      <rect x="160" y="106" width="60" height="10" rx="4" fill="#6ee7b7"/>
    </svg>
  `),
  folioWork3: svgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 280 180">
      <rect width="280" height="180" rx="10" fill="#fef3c7"/>
      <rect x="34" y="34" width="212" height="112" rx="10" fill="#ffffff"/>
      <rect x="52" y="54" width="74" height="72" rx="8" fill="#f59e0b"/>
      <rect x="144" y="58" width="84" height="12" rx="4" fill="#1e293b"/>
      <rect x="144" y="80" width="68" height="8" rx="4" fill="#94a3b8"/>
      <rect x="144" y="98" width="54" height="8" rx="4" fill="#cbd5e1"/>
      <rect x="144" y="114" width="64" height="12" rx="4" fill="#fbbf24"/>
    </svg>
  `),

  // PulseOps — Admin Dashboard
  opsChart: svgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 680 220">
      <rect width="680" height="220" rx="10" fill="#0f172a"/>
      <line x1="40" y1="44" x2="640" y2="44" stroke="#1e293b" stroke-width="1"/>
      <line x1="40" y1="90" x2="640" y2="90" stroke="#1e293b" stroke-width="1"/>
      <line x1="40" y1="136" x2="640" y2="136" stroke="#1e293b" stroke-width="1"/>
      <line x1="40" y1="182" x2="640" y2="182" stroke="#334155" stroke-width="1"/>
      <path d="M40 162 L120 138 L200 148 L280 104 L360 116 L440 72 L520 86 L640 48 L640 182 L40 182 Z" fill="#3b82f6" opacity="0.22"/>
      <path d="M40 162 L120 138 L200 148 L280 104 L360 116 L440 72 L520 86 L640 48" fill="none" stroke="#60a5fa" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="280" cy="104" r="5" fill="#93c5fd"/>
      <circle cx="440" cy="72" r="5" fill="#93c5fd"/>
      <circle cx="640" cy="48" r="5" fill="#34d399"/>
    </svg>
  `),

  // Chronicle — Blog & Editorial
  blogHero: svgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 440 280">
      <defs>
        <linearGradient id="bh" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#1c1917"/>
          <stop offset="100%" stop-color="#57534e"/>
        </linearGradient>
      </defs>
      <rect width="440" height="280" rx="12" fill="url(#bh)"/>
      <circle cx="340" cy="84" r="52" fill="#f59e0b" opacity="0.85"/>
      <polygon points="0,230 120,110 230,200 320,136 440,230 440,280 0,280" fill="#0c0a09" opacity="0.75"/>
      <rect x="30" y="34" width="90" height="8" rx="4" fill="#d6d3d1" opacity="0.6"/>
      <rect x="30" y="52" width="140" height="6" rx="3" fill="#a8a29e" opacity="0.5"/>
    </svg>
  `),
  blogCard1: svgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 280 160">
      <rect width="280" height="160" fill="#f5f5f4"/>
      <rect x="28" y="28" width="224" height="104" rx="8" fill="#d6d3d1"/>
      <rect x="52" y="52" width="110" height="12" rx="4" fill="#292524"/>
      <rect x="52" y="74" width="176" height="8" rx="4" fill="#78716c"/>
      <rect x="52" y="92" width="136" height="8" rx="4" fill="#a8a29e"/>
    </svg>
  `),
  blogCard2: svgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 280 160">
      <rect width="280" height="160" fill="#eff6ff"/>
      <circle cx="140" cy="80" r="46" fill="#1d4ed8" opacity="0.18"/>
      <rect x="96" y="46" width="88" height="68" rx="8" fill="#1e3a8a"/>
      <rect x="112" y="64" width="56" height="8" rx="4" fill="#93c5fd"/>
      <rect x="112" y="82" width="40" height="8" rx="4" fill="#60a5fa"/>
    </svg>
  `),
  blogCard3: svgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 280 160">
      <rect width="280" height="160" fill="#fef2f2"/>
      <path d="M56 120 L108 54 L164 104 L224 44" fill="none" stroke="#b91c1c" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="108" cy="54" r="7" fill="#ef4444"/>
      <circle cx="224" cy="44" r="7" fill="#ef4444"/>
    </svg>
  `),

  // Bistro & Co. — Restaurant
  bistroHero: svgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 280">
      <defs>
        <linearGradient id="br" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#451a03"/>
          <stop offset="100%" stop-color="#92400e"/>
        </linearGradient>
      </defs>
      <rect width="420" height="280" rx="14" fill="url(#br)"/>
      <circle cx="210" cy="144" r="88" fill="#fef3c7"/>
      <circle cx="210" cy="144" r="68" fill="#fde68a"/>
      <circle cx="192" cy="134" r="24" fill="#b45309" opacity="0.8"/>
      <circle cx="232" cy="154" r="20" fill="#15803d" opacity="0.85"/>
      <circle cx="204" cy="168" r="12" fill="#dc2626" opacity="0.85"/>
    </svg>
  `),
  dishPasta: svgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 280 170">
      <rect width="280" height="170" fill="#fffbeb"/>
      <ellipse cx="140" cy="92" rx="76" ry="52" fill="#f59e0b" opacity="0.22"/>
      <ellipse cx="140" cy="88" rx="58" ry="38" fill="#fbbf24"/>
      <path d="M104 88q18-18 36 0t36 0" fill="none" stroke="#b45309" stroke-width="6" stroke-linecap="round"/>
      <circle cx="140" cy="72" r="8" fill="#16a34a"/>
    </svg>
  `),
  dishSteak: svgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 280 170">
      <rect width="280" height="170" fill="#fef2f2"/>
      <ellipse cx="140" cy="90" rx="74" ry="48" fill="#ffffff" stroke="#e5e7eb" stroke-width="4"/>
      <rect x="96" y="64" width="88" height="50" rx="22" fill="#7c2d12"/>
      <line x1="114" y1="68" x2="122" y2="110" stroke="#451a03" stroke-width="4"/>
      <line x1="138" y1="66" x2="146" y2="112" stroke="#451a03" stroke-width="4"/>
      <line x1="162" y1="68" x2="170" y2="110" stroke="#451a03" stroke-width="4"/>
    </svg>
  `),
  dishTart: svgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 280 170">
      <rect width="280" height="170" fill="#fdf2f8"/>
      <ellipse cx="140" cy="94" rx="68" ry="42" fill="#d97706"/>
      <ellipse cx="140" cy="86" rx="58" ry="34" fill="#fef3c7"/>
      <circle cx="122" cy="82" r="10" fill="#dc2626"/>
      <circle cx="146" cy="74" r="10" fill="#9f1239"/>
      <circle cx="160" cy="92" r="9" fill="#be123c"/>
    </svg>
  `),
};
