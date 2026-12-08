export function TopBunSvg({ className = 'w-full h-auto' }) {
  return (
    <svg viewBox="0 0 360 115" className={className} fill="none">
      <defs>
        <linearGradient id="bunTopGrad" x1="180" y1="5" x2="180" y2="108" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F5B864" />
          <stop offset="55%" stopColor="#E89A3C" />
          <stop offset="100%" stopColor="#B8661A" />
        </linearGradient>
        <radialGradient id="bunShine" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(140 35) rotate(12) scale(110 30)">
          <stop offset="0%" stopColor="#FFF4DC" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#FFF4DC" stopOpacity="0" />
        </radialGradient>
      </defs>
      <path
        d="M28 96C28 42 92 8 180 8C268 8 332 42 332 96C332 104 322 108 308 108H52C38 108 28 104 28 96Z"
        fill="url(#bunTopGrad)"
      />
      <path
        d="M28 96C28 42 92 8 180 8C268 8 332 42 332 96C332 104 322 108 308 108H52C38 108 28 104 28 96Z"
        fill="url(#bunShine)"
      />
      <path d="M34 98H326" stroke="#8F490E" strokeOpacity="0.45" strokeWidth="4" strokeLinecap="round" />
      {/* Sesame Seeds */}
      {[
        [105, 42, -18], [138, 28, 12], [176, 22, -8], [218, 29, 22], [254, 44, -15],
        [86, 62, 16], [125, 55, -24], [164, 46, 8], [202, 48, -14], [242, 58, 18], [276, 66, -10],
        [148, 72, 20], [190, 68, -22], [228, 74, 10],
      ].map(([x, y, rot], idx) => (
        <ellipse
          key={idx}
          cx={x}
          cy={y}
          rx="6.5"
          ry="3.2"
          transform={`rotate(${rot} ${x} ${y})`}
          fill="#FFF3D6"
          fillOpacity="0.92"
        />
      ))}
    </svg>
  );
}

export function OnionRingsSvg({ className = 'w-full h-auto' }) {
  return (
    <svg viewBox="0 0 360 58" className={className} fill="none">
      <g>
        <ellipse cx="115" cy="30" rx="64" ry="18" stroke="#C97322" strokeWidth="13" fill="none" />
        <ellipse cx="115" cy="28" rx="64" ry="18" stroke="#F4B254" strokeWidth="7" fill="none" />
        <ellipse cx="242" cy="32" rx="66" ry="17" stroke="#B85D16" strokeWidth="13" fill="none" />
        <ellipse cx="242" cy="30" rx="66" ry="17" stroke="#EEAA48" strokeWidth="7" fill="none" />
        <ellipse cx="180" cy="24" rx="58" ry="15" stroke="#A84F12" strokeWidth="12" fill="none" />
        <ellipse cx="180" cy="22" rx="58" ry="15" stroke="#F8C36B" strokeWidth="6" fill="none" />
      </g>
    </svg>
  );
}

export function CheddarSliceSvg({ className = 'w-full h-auto' }) {
  return (
    <svg viewBox="0 0 360 56" className={className} fill="none">
      <defs>
        <linearGradient id="cheddarGrad" x1="180" y1="4" x2="180" y2="52" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFC83B" />
          <stop offset="100%" stopColor="#E68612" />
        </linearGradient>
      </defs>
      <path
        d="M32 16C45 10 315 10 328 16C336 20 330 28 312 31L272 48C262 52 252 46 242 36L195 34L154 50C144 54 134 48 124 35L62 32C40 30 24 22 32 16Z"
        fill="url(#cheddarGrad)"
      />
      <path
        d="M52 17H308"
        stroke="#FFE58F"
        strokeOpacity="0.65"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function SmashPattySvg({ className = 'w-full h-auto' }) {
  return (
    <svg viewBox="0 0 360 72" className={className} fill="none">
      <defs>
        <linearGradient id="pattyGrad" x1="180" y1="4" x2="180" y2="68" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#6A3320" />
          <stop offset="55%" stopColor="#4A2013" />
          <stop offset="100%" stopColor="#2A1109" />
        </linearGradient>
      </defs>
      {/* Top Smash Patty */}
      <rect x="26" y="8" width="308" height="28" rx="14" fill="url(#pattyGrad)" />
      <path d="M36 22C70 25 120 19 175 23C230 27 285 19 324 22" stroke="#240D06" strokeWidth="3.5" strokeLinecap="round" />
      {/* Bottom Smash Patty */}
      <rect x="24" y="34" width="312" height="30" rx="15" fill="url(#pattyGrad)" />
      <path d="M38 49C82 46 140 53 195 48C250 44 295 52 322 48" stroke="#1E0A04" strokeWidth="3.5" strokeLinecap="round" />
      {/* Charred Crust Dots */}
      {[56, 98, 145, 210, 265, 302].map((cx, i) => (
        <circle key={i} cx={cx} cy={i % 2 === 0 ? 18 : 44} r="2.6" fill="#1C0904" />
      ))}
    </svg>
  );
}

export function TomatoSliceSvg({ className = 'w-full h-auto' }) {
  return (
    <svg viewBox="0 0 360 44" className={className} fill="none">
      <rect x="38" y="8" width="284" height="26" rx="13" fill="#D93829" />
      <rect x="44" y="10" width="272" height="10" rx="5" fill="#F25C4B" fillOpacity="0.6" />
      {[85, 130, 180, 230, 275].map((x, i) => (
        <circle key={i} cx={x} cy="21" r="3" fill="#FFD36E" fillOpacity="0.8" />
      ))}
    </svg>
  );
}

export function LettuceSvg({ className = 'w-full h-auto' }) {
  return (
    <svg viewBox="0 0 360 52" className={className} fill="none">
      <path
        d="M22 26C35 12 62 18 78 12C96 5 118 22 140 12C162 2 185 20 208 10C232 2 254 22 278 12C300 4 326 16 338 26C344 33 328 42 308 38C288 34 270 46 248 40C226 34 202 48 180 40C156 32 134 46 112 38C88 30 68 44 46 38C28 34 16 32 22 26Z"
        fill="#48A842"
      />
      <path
        d="M36 27C66 20 112 30 156 22C200 14 252 30 322 24"
        stroke="#86E06E"
        strokeOpacity="0.65"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function SauceDrizzleSvg({ className = 'w-full h-auto' }) {
  return (
    <svg viewBox="0 0 360 40" className={className} fill="none">
      <path
        d="M42 16C72 8 105 26 138 14C170 4 202 26 236 14C268 4 296 24 318 16C328 13 330 24 316 28C286 36 258 20 226 30C194 38 164 20 132 30C102 38 66 22 44 26C32 28 32 19 42 16Z"
        fill="#D94E28"
      />
      <path
        d="M54 18C90 12 128 24 168 16C208 8 256 24 304 17"
        stroke="#F6A25E"
        strokeOpacity="0.7"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function BottomBunSvg({ className = 'w-full h-auto' }) {
  return (
    <svg viewBox="0 0 360 66" className={className} fill="none">
      <defs>
        <linearGradient id="bunBotGrad" x1="180" y1="4" x2="180" y2="62" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#D68227" />
          <stop offset="100%" stopColor="#9E5111" />
        </linearGradient>
      </defs>
      <path
        d="M32 10H328C332 10 334 22 330 34C324 52 296 60 180 60C64 60 36 52 30 34C26 22 28 10 32 10Z"
        fill="url(#bunBotGrad)"
      />
      <path d="M40 14H320" stroke="#F8C67D" strokeOpacity="0.5" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

export function BaconLayerSvg({ className = 'w-full h-auto' }) {
  return (
    <svg viewBox="0 0 360 38" className={className} fill="none">
      <path d="M34 18C76 8 118 28 160 16C202 6 244 26 286 14C308 8 324 14 330 20C324 28 304 24 282 28C240 36 198 18 156 28C114 36 74 20 38 26C30 27 28 20 34 18Z" fill="#9E2A2B" />
      <path d="M46 21C88 13 130 27 172 19C214 11 258 25 316 19" stroke="#F3A6A6" strokeOpacity="0.65" strokeWidth="3.5" strokeLinecap="round" />
    </svg>
  );
}

export function JalapenoLayerSvg({ className = 'w-full h-auto' }) {
  return (
    <svg viewBox="0 0 360 34" className={className} fill="none">
      {[75, 130, 185, 240, 288].map((x, i) => (
        <g key={i}>
          <ellipse cx={x} cy="17" rx="20" ry="9" stroke="#2D7A36" strokeWidth="5" fill="#7BD158" fillOpacity="0.45" />
          <circle cx={x} cy="17" r="3" fill="#E8F5A6" />
        </g>
      ))}
    </svg>
  );
}
