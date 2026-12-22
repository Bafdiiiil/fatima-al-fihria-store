// Elegant neutral editorial illustrations crafted in the official logo palette
// (#F96938, #B04803, #76401A, #EEA36A, #FCCF8D, #FAE5D3).
// Used intentionally instead of invented storefronts or fictional product photos.

export function DeskCompositionIllustration() {
  return (
    <svg viewBox="0 0 420 300" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Editorial illustration of library, printing and digital services">
      <rect x="10" y="10" width="400" height="280" rx="24" fill="#FAE5D3" fillOpacity="0.6" />
      {/* Subtle geometric paper stack */}
      <rect x="44" y="64" width="166" height="196" rx="14" fill="#FFFFFF" stroke="#EEA36A" strokeOpacity="0.45" strokeWidth="1.5" />
      <rect x="56" y="54" width="166" height="196" rx="14" fill="#FFFBF7" stroke="#B04803" strokeOpacity="0.18" strokeWidth="1.5" />
      {/* Document lines / CV mock */}
      <rect x="78" y="82" width="42" height="42" rx="10" fill="#FDE8DF" />
      <circle cx="99" cy="98" r="8" fill="#F96938" />
      <path d="M85 116c2-6 26-6 28 0" fill="#B04803" />
      <rect x="132" y="86" width="66" height="10" rx="5" fill="#76401A" />
      <rect x="132" y="104" width="46" height="7" rx="3.5" fill="#EEA36A" />
      <rect x="78" y="142" width="120" height="7" rx="3.5" fill="#E8D1BE" />
      <rect x="78" y="159" width="104" height="7" rx="3.5" fill="#E8D1BE" />
      <rect x="78" y="176" width="114" height="7" rx="3.5" fill="#E8D1BE" />
      <rect x="78" y="200" width="76" height="24" rx="12" fill="#F96938" />
      <rect x="92" y="209" width="48" height="6" rx="3" fill="#FFFBF7" />

      {/* Laptop / digital service element */}
      <rect x="196" y="86" width="176" height="114" rx="14" fill="#3B1C0A" />
      <rect x="208" y="98" width="152" height="90" rx="8" fill="#FFFBF7" />
      <rect x="224" y="114" width="58" height="58" rx="10" fill="#FAE5D3" />
      <path d="M242 143l8 8 16-18" stroke="#B04803" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="294" y="118" width="50" height="8" rx="4" fill="#76401A" />
      <rect x="294" y="134" width="42" height="6" rx="3" fill="#EEA36A" />
      <rect x="294" y="148" width="48" height="6" rx="3" fill="#E8D1BE" />
      <rect x="294" y="162" width="36" height="10" rx="5" fill="#FCCF8D" />
      <path d="M180 206h208a4 4 0 0 1-4 10H184a4 4 0 0 1-4-10Z" fill="#B04803" />

      {/* Decorative book & pencil */}
      <rect x="256" y="228" width="110" height="28" rx="6" fill="#EEA36A" />
      <rect x="266" y="228" width="12" height="28" fill="#76401A" />
      <rect x="290" y="238" width="60" height="6" rx="3" fill="#FFFBF7" fillOpacity="0.8" />
      <circle cx="348" cy="54" r="18" fill="#FCCF8D" />
      <circle cx="378" cy="68" r="9" fill="#F96938" />
    </svg>
  );
}

export function CategoryIllustration({ slug = 'books' }) {
  if (slug === 'notebooks') {
    return (
      <svg viewBox="0 0 280 150" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" style={{ width: '100%', maxWidth: 250, height: 'auto' }}>
        <rect x="52" y="22" width="84" height="108" rx="10" transform="rotate(-6 52 22)" fill="#EEA36A" />
        <rect x="64" y="34" width="54" height="18" rx="4" transform="rotate(-6 64 34)" fill="#FFFBF7" />
        <rect x="118" y="20" width="94" height="112" rx="10" fill="#FFFFFF" stroke="#B04803" strokeOpacity="0.22" strokeWidth="1.5" />
        <path d="M114 38h10M114 54h10M114 70h10M114 86h10M114 102h10M114 118h10" stroke="#76401A" strokeWidth="3" strokeLinecap="round" />
        <rect x="138" y="42" width="58" height="6" rx="3" fill="#FAE5D3" />
        <rect x="138" y="58" width="52" height="6" rx="3" fill="#FAE5D3" />
        <rect x="138" y="74" width="56" height="6" rx="3" fill="#FAE5D3" />
        <rect x="138" y="90" width="38" height="6" rx="3" fill="#FCCF8D" />
      </svg>
    );
  }
  if (slug === 'stationery') {
    return (
      <svg viewBox="0 0 280 150" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" style={{ width: '100%', maxWidth: 250, height: 'auto' }}>
        <rect x="74" y="38" width="132" height="84" rx="16" fill="#FFFFFF" stroke="#EEA36A" strokeOpacity="0.4" strokeWidth="1.5" />
        {/* Pencil */}
        <g transform="rotate(-24 108 78)">
          <rect x="98" y="26" width="20" height="82" rx="4" fill="#EEA36A" />
          <rect x="105" y="26" width="6" height="82" fill="#76401A" />
          <polygon points="98,26 118,26 108,8" fill="#FCCF8D" />
          <polygon points="105,14 111,14 108,8" fill="#3B1C0A" />
        </g>
        {/* Highlighter */}
        <rect x="150" y="34" width="28" height="72" rx="6" fill="#F96938" />
        <rect x="154" y="52" width="20" height="24" rx="3" fill="#FFFBF7" fillOpacity="0.85" />
        <path d="M154 34l10-16 10 16H154Z" fill="#FFF5C2" />
        {/* Ruler */}
        <rect x="92" y="102" width="96" height="20" rx="4" fill="#FCCF8D" />
        <path d="M104 102v7M116 102v5M128 102v7M140 102v5M152 102v7M164 102v5M176 102v7" stroke="#76401A" strokeWidth="2" />
      </svg>
    );
  }
  if (slug === 'educational-supplies') {
    return (
      <svg viewBox="0 0 280 150" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" style={{ width: '100%', maxWidth: 250, height: 'auto' }}>
        <polygon points="140,22 222,60 140,98 58,60" fill="#F96938" />
        <polygon points="140,48 222,84 140,120 58,84" fill="#EEA36A" />
        <polygon points="140,72 222,106 140,136 58,106" fill="#76401A" />
        <circle cx="206" cy="40" r="10" fill="#FCCF8D" />
        <circle cx="72" cy="44" r="6" fill="#B04803" />
      </svg>
    );
  }
  // Books default
  return (
    <svg viewBox="0 0 280 150" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" style={{ width: '100%', maxWidth: 250, height: 'auto' }}>
      <rect x="64" y="96" width="152" height="30" rx="6" fill="#76401A" />
      <rect x="74" y="96" width="14" height="30" fill="#5C2B0E" />
      <rect x="100" y="108" width="90" height="5" rx="2.5" fill="#FCCF8D" />
      <rect x="78" y="62" width="132" height="32" rx="6" fill="#F96938" />
      <rect x="92" y="62" width="12" height="32" fill="#B04803" />
      <rect x="118" y="75" width="72" height="5" rx="2.5" fill="#FFFBF7" />
      <rect x="92" y="30" width="110" height="30" rx="6" fill="#EEA36A" />
      <rect x="104" y="30" width="12" height="30" fill="#C97E46" />
      <rect x="128" y="42" width="54" height="5" rx="2.5" fill="#FFFBF7" />
      <circle cx="62" cy="48" r="10" fill="#FCCF8D" />
    </svg>
  );
}
