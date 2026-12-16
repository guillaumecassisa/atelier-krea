/** Motifs de gravure proposés par défaut (dessins originaux de l'atelier), en traits pleins. */
export const MOTIFS = [
  { id: "aucun", label: "Aucun", svg: null },
  {
    id: "montagne",
    label: "Montagne",
    svg: <path d="M2 58 L30 20 L38 30 L52 8 L70 34 L80 24 L98 58 Z M52 8 L47 18 L52 15 L57 19 Z" fill="currentColor" />,
  },
  {
    id: "bois",
    label: "Bois de cerf",
    svg: (
      <g fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round">
        <path d="M44 56 C30 46 26 30 30 8 M31 22 L20 12 M29 36 L16 30 M36 46 L24 46" />
        <path d="M56 56 C70 46 74 30 70 8 M69 22 L80 12 M71 36 L84 30 M64 46 L76 46" />
      </g>
    ),
  },
  {
    id: "smoking",
    label: "Smoking",
    svg: (
      <g fill="currentColor">
        <path d="M18 58 L34 6 L46 30 L50 58 Z M82 58 L66 6 L54 30 L50 58 Z" />
        <path d="M40 8 L50 13 L60 8 L60 18 L50 13 L40 18 Z" />
        <circle cx="50" cy="34" r="2.6" /><circle cx="50" cy="43" r="2.6" /><circle cx="50" cy="52" r="2.6" />
      </g>
    ),
  },
  {
    id: "alliances",
    label: "Alliances",
    svg: (
      <g fill="none" stroke="currentColor" strokeWidth="4">
        <circle cx="40" cy="34" r="18" /><circle cx="60" cy="34" r="18" />
      </g>
    ),
  },
  {
    id: "coeur",
    label: "Cœur",
    svg: <path d="M50 56 C20 36 14 22 24 12 C33 4 45 8 50 18 C55 8 67 4 76 12 C86 22 80 36 50 56 Z" fill="currentColor" />,
  },
] as const;

export type MotifId = (typeof MOTIFS)[number]["id"];
