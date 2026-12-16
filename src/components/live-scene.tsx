/**
 * Le moment signature du site : un prénom gravé en direct sur un porte-clés en tilleul.
 * Une seule animation au chargement (désactivée si l'utilisateur limite les animations).
 */
export function LiveScene({ name = "Chloé" }: { name?: string }) {
  return (
    <figure className="relative m-0">
      <style>{`
        .ls-name{stroke:#3b2a1c;stroke-width:.8;fill:#3b2a1c;fill-opacity:0;stroke-dasharray:900;stroke-dashoffset:900;animation:ls-draw 3.2s .6s ease-in-out forwards}
        .ls-head{animation:ls-move 3.2s .6s ease-in-out forwards}
        .ls-beam{animation:ls-off .3s 3.8s forwards}
        @keyframes ls-draw{80%{fill-opacity:0}to{stroke-dashoffset:0;fill-opacity:1}}
        @keyframes ls-move{from{transform:translateX(-150px)}to{transform:translateX(150px)}}
        @keyframes ls-off{to{opacity:0}}
        @media (prefers-reduced-motion:reduce){.ls-name{stroke-dashoffset:0;fill-opacity:1}.ls-beam{opacity:0}}
      `}</style>
      <svg viewBox="0 0 600 560" className="h-auto w-full" role="img" aria-label={`Un porte-clés en tilleul sur lequel le laser grave le prénom ${name}`}>
        <defs>
          <linearGradient id="ls-wood" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#e2cfb2" /><stop offset="1" stopColor="#c9ae88" /></linearGradient>
          <filter id="ls-gl" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
        </defs>
        {/* plateau de la machine */}
        <rect x="20" y="90" width="560" height="420" rx="6" fill="#141414" stroke="#414141" />
        {Array.from({ length: 13 }, (_, i) => <line key={i} x1="20" x2="580" y1={120 + i * 30} y2={120 + i * 30} stroke="#1d1d1d" />)}
        {/* rail du portique */}
        <rect x="20" y="150" width="560" height="14" fill="#252525" />
        {/* porte-clés */}
        <g transform="translate(300 330) rotate(-4)">
          <rect x="-200" y="-70" width="400" height="140" rx="70" fill="url(#ls-wood)" />
          {Array.from({ length: 7 }, (_, i) => <path key={i} d={`M-180 ${-50 + i * 17} q 180 ${i % 2 ? 8 : -8} 360 0`} stroke="#b8996f" strokeOpacity=".35" fill="none" />)}
          <circle cx="-150" cy="0" r="14" fill="#141414" />
          <text className="ls-name" x="30" y="24" textAnchor="middle" fontFamily="var(--font-vibes), cursive" fontSize="78">{name}</text>
        </g>
        {/* tête laser */}
        <g className="ls-head" style={{ transformBox: "view-box" }}>
          <rect x="278" y="140" width="44" height="54" rx="4" fill="#2c2c2c" stroke="#5a5a5a" />
          <g className="ls-beam">
            <line x1="300" y1="194" x2="300" y2="334" stroke="#E5F0FF" strokeWidth="2" filter="url(#ls-gl)" />
            <circle cx="300" cy="336" r="5" fill="#fff" filter="url(#ls-gl)" />
          </g>
        </g>
      </svg>
    </figure>
  );
}
