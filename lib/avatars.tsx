import React from "react";

export interface AvatarOption {
  id: string;
  name: string;
  color: string;
  bgGradient: string;
  borderColor: string;
}

export const AVATAR_OPTIONS: AvatarOption[] = [
  {
    id: "knight",
    name: "Epic Knight",
    color: "from-amber-400 to-orange-500",
    bgGradient: "bg-radial from-slate-700 to-slate-900",
    borderColor: "border-amber-500/50",
  },
  {
    id: "mage",
    name: "Mystic Mage",
    color: "from-purple-400 to-indigo-600",
    bgGradient: "bg-radial from-purple-950/40 to-slate-950",
    borderColor: "border-purple-500/50",
  },
  {
    id: "ninja",
    name: "Shadow Ninja",
    color: "from-rose-500 to-red-700",
    bgGradient: "bg-radial from-rose-950/30 to-slate-950",
    borderColor: "border-rose-500/50",
  },
  {
    id: "robot",
    name: "Pixel Robot",
    color: "from-cyan-400 to-blue-600",
    bgGradient: "bg-radial from-cyan-950/30 to-slate-950",
    borderColor: "border-cyan-500/50",
  },
  {
    id: "alien",
    name: "Cosmic Alien",
    color: "from-emerald-400 to-teal-600",
    bgGradient: "bg-radial from-emerald-950/30 to-slate-950",
    borderColor: "border-emerald-500/50",
  },
  {
    id: "slime",
    name: "Cute Slime",
    color: "from-pink-400 to-rose-600",
    bgGradient: "bg-radial from-pink-950/30 to-slate-950",
    borderColor: "border-pink-500/50",
  },
];

interface AvatarProps {
  id: string;
  className?: string;
}

export const AvatarImage: React.FC<AvatarProps> = ({ id, className = "w-12 h-12" }) => {
  switch (id) {
    case "knight":
      return (
        <svg className={className} viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
          {/* Background circle */}
          <circle cx="50" cy="50" r="46" fill="url(#knight-bg)" stroke="#F59E0B" strokeWidth="2" />
          {/* Helmet base */}
          <path d="M30 45 C30 25, 70 25, 70 45 L70 65 C70 75, 60 80, 50 82 C40 80, 30 75, 30 65 Z" fill="#475569" stroke="#94A3B8" strokeWidth="2" />
          {/* Visor shield */}
          <path d="M32 45 H68 V55 C68 62, 60 65, 50 67 C40 65, 32 62, 32 55 Z" fill="#1E293B" stroke="#F59E0B" strokeWidth="2" />
          {/* Glowing Eyes */}
          <ellipse cx="42" cy="51" rx="4" ry="2" fill="#60A5FA" />
          <ellipse cx="58" cy="51" rx="4" ry="2" fill="#60A5FA" />
          <path d="M42 51 L44 51" stroke="#3B82F6" strokeWidth="1" strokeLinecap="round" />
          {/* Visor slits */}
          <line x1="40" y1="58" x2="40" y2="62" stroke="#475569" strokeWidth="2" strokeLinecap="round" />
          <line x1="45" y1="58" x2="45" y2="63" stroke="#475569" strokeWidth="2" strokeLinecap="round" />
          <line x1="50" y1="58" x2="50" y2="64" stroke="#475569" strokeWidth="2" strokeLinecap="round" />
          <line x1="55" y1="58" x2="55" y2="63" stroke="#475569" strokeWidth="2" strokeLinecap="round" />
          <line x1="60" y1="58" x2="60" y2="62" stroke="#475569" strokeWidth="2" strokeLinecap="round" />
          {/* Helmet Crest (Plume) */}
          <path d="M50 25 C50 12, 35 15, 32 8 C38 12, 45 18, 50 22 C55 18, 62 12, 68 8 C65 15, 50 12, 50 25" fill="#EF4444" />
          {/* Gradients */}
          <defs>
            <radialGradient id="knight-bg" cx="50" cy="50" r="46" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#1E293B" />
              <stop offset="100%" stopColor="#0F172A" />
            </radialGradient>
          </defs>
        </svg>
      );

    case "mage":
      return (
        <svg className={className} viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="50" cy="50" r="46" fill="url(#mage-bg)" stroke="#8B5CF6" strokeWidth="2" />
          {/* Wizard Hat Brim */}
          <ellipse cx="50" cy="46" rx="35" ry="8" fill="#581C87" stroke="#8B5CF6" strokeWidth="2" />
          {/* Wizard Hat Cone */}
          <path d="M22 44 C25 44, 45 10, 52 5 C56 12, 72 40, 78 44 Z" fill="#3B0764" stroke="#8B5CF6" strokeWidth="2" strokeLinejoin="round" />
          {/* Wizard Hat Star */}
          <path d="M52 18 L54 22 L59 22 L55 25 L57 29 L52 27 L47 29 L49 25 L45 22 L50 22 Z" fill="#FBBF24" />
          {/* Glowing Eyes inside darkness */}
          <path d="M36 58 C36 58, 41 54, 45 56" stroke="#A78BFA" strokeWidth="3" strokeLinecap="round" />
          <path d="M64 58 C64 58, 59 54, 55 56" stroke="#A78BFA" strokeWidth="3" strokeLinecap="round" />
          <circle cx="43" cy="62" r="3" fill="#C084FC" />
          <circle cx="57" cy="62" r="3" fill="#C084FC" />
          {/* Mage Robe Collar */}
          <path d="M35 75 L50 65 L65 75 L60 88 H40 Z" fill="#581C87" stroke="#A78BFA" strokeWidth="1.5" />
          {/* Magic Orb floating */}
          <circle cx="50" cy="80" r="8" fill="url(#magic-orb)" stroke="#C084FC" strokeWidth="1" />
          <circle cx="48" cy="78" r="3" fill="#FFF" fillOpacity="0.6" />
          <defs>
            <radialGradient id="mage-bg" cx="50" cy="50" r="46" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#1E1B4B" />
              <stop offset="100%" stopColor="#090514" />
            </radialGradient>
            <radialGradient id="magic-orb" cx="50" cy="80" r="8" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#E9D5FF" />
              <stop offset="70%" stopColor="#A855F7" />
              <stop offset="100%" stopColor="#6B21A8" />
            </radialGradient>
          </defs>
        </svg>
      );

    case "ninja":
      return (
        <svg className={className} viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="50" cy="50" r="46" fill="url(#ninja-bg)" stroke="#F43F5E" strokeWidth="2" />
          {/* Ninja Hood */}
          <path d="M26 38 C26 22, 74 22, 74 38 L76 65 C76 78, 68 85, 50 85 C32 85, 24 78, 24 65 Z" fill="#111827" stroke="#374151" strokeWidth="2" />
          {/* Mask opening */}
          <path d="M34 46 C34 46, 50 40, 66 46 C66 46, 68 58, 66 60 C60 62, 40 62, 34 60 Z" fill="#374151" />
          {/* Intense Glowing Eyes */}
          <path d="M38 52 C41 50, 46 51, 47 53" stroke="#F43F5E" strokeWidth="3" strokeLinecap="round" />
          <path d="M62 52 C59 50, 54 51, 53 53" stroke="#F43F5E" strokeWidth="3" strokeLinecap="round" />
          <polygon points="41,55 45,55 43,57" fill="#FFF" />
          <polygon points="59,55 55,55 57,57" fill="#FFF" />
          {/* Forehead Band / Ribbon */}
          <path d="M25 40 H75 L74 45 H26 Z" fill="#E11D48" />
          <path d="M72 43 L85 41 L82 48 Z" fill="#9F1239" />
          <path d="M73 44 L80 52 L76 54 Z" fill="#9F1239" />
          {/* Gradients */}
          <defs>
            <radialGradient id="ninja-bg" cx="50" cy="50" r="46" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#1F2937" />
              <stop offset="100%" stopColor="#030712" />
            </radialGradient>
          </defs>
        </svg>
      );

    case "robot":
      return (
        <svg className={className} viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="50" cy="50" r="46" fill="url(#robot-bg)" stroke="#06B6D4" strokeWidth="2" />
          {/* Antenna */}
          <rect x="48" y="12" width="4" height="12" fill="#64748B" />
          <circle cx="50" cy="10" r="4" fill="#22D3EE" />
          {/* Robot Head Body */}
          <rect x="26" y="26" width="48" height="48" rx="8" fill="#475569" stroke="#94A3B8" strokeWidth="3" />
          {/* Side Bolts */}
          <rect x="20" y="44" width="6" height="12" rx="2" fill="#64748B" />
          <rect x="74" y="44" width="6" height="12" rx="2" fill="#64748B" />
          {/* Screen / Visor */}
          <rect x="32" y="34" width="36" height="18" rx="4" fill="#0F172A" stroke="#0891B2" strokeWidth="2" />
          {/* Digital Eyes */}
          <rect x="38" y="40" width="8" height="6" rx="1" fill="#22D3EE" />
          <rect x="54" y="40" width="8" height="6" rx="1" fill="#22D3EE" />
          {/* Mouth Grille */}
          <rect x="38" y="60" width="24" height="6" rx="2" fill="#1E293B" />
          <line x1="43" y1="60" x2="43" y2="66" stroke="#475569" strokeWidth="1.5" />
          <line x1="50" y1="60" x2="50" y2="66" stroke="#475569" strokeWidth="1.5" />
          <line x1="57" y1="60" x2="57" y2="66" stroke="#475569" strokeWidth="1.5" />
          <defs>
            <radialGradient id="robot-bg" cx="50" cy="50" r="46" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#0F172A" />
              <stop offset="100%" stopColor="#020617" />
            </radialGradient>
          </defs>
        </svg>
      );

    case "alien":
      return (
        <svg className={className} viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="50" cy="50" r="46" fill="url(#alien-bg)" stroke="#10B981" strokeWidth="2" />
          {/* Alien Head */}
          <path d="M50 20 C28 20, 24 45, 30 65 C34 78, 42 82, 50 82 C58 82, 66 78, 70 65 C76 45, 72 20, 50 20 Z" fill="#34D399" stroke="#059669" strokeWidth="2" />
          {/* Glossy Black Eyes */}
          <path d="M34 45 C30 45, 30 60, 42 62 C46 62, 44 48, 34 45 Z" fill="#061F14" />
          <path d="M66 45 C70 45, 70 60, 58 62 C54 62, 56 48, 66 45 Z" fill="#061F14" />
          {/* Eyegloss highlights */}
          <ellipse cx="36" cy="51" rx="3" ry="5" fill="#FFF" fillOpacity="0.8" transform="rotate(-15 36 51)" />
          <ellipse cx="64" cy="51" rx="3" ry="5" fill="#FFF" fillOpacity="0.8" transform="rotate(15 64 51)" />
          {/* Cute antenna */}
          <path d="M50 20 L50 8" stroke="#059669" strokeWidth="3" />
          <circle cx="50" cy="6" r="3.5" fill="#34D399" stroke="#059669" strokeWidth="1" />
          {/* Tiny smile */}
          <path d="M47 70 C47 70, 50 72, 53 70" stroke="#059669" strokeWidth="2.5" strokeLinecap="round" />
          <defs>
            <radialGradient id="alien-bg" cx="50" cy="50" r="46" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#064E3B" />
              <stop offset="100%" stopColor="#022C22" />
            </radialGradient>
          </defs>
        </svg>
      );

    case "slime":
      return (
        <svg className={className} viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="50" cy="50" r="46" fill="url(#slime-bg)" stroke="#EC4899" strokeWidth="2" />
          {/* Slime body */}
          <path d="M20 68 C15 58, 25 35, 50 35 C75 35, 85 58, 80 68 C76 75, 68 84, 50 84 C32 84, 24 75, 20 68 Z" fill="#F472B6" stroke="#DB2777" strokeWidth="2" />
          {/* Slime Bounce Highlight */}
          <path d="M30 45 C40 38, 60 38, 70 45" stroke="#FFF" strokeWidth="2.5" strokeLinecap="round" strokeOpacity="0.5" />
          {/* Face */}
          <circle cx="40" cy="58" r="3.5" fill="#500724" />
          <circle cx="60" cy="58" r="3.5" fill="#500724" />
          <path d="M46 64 C46 64, 50 68, 54 64" stroke="#500724" strokeWidth="2.5" strokeLinecap="round" />
          {/* Rosy Cheeks */}
          <ellipse cx="34" cy="62" rx="4" ry="2.5" fill="#F43F5E" fillOpacity="0.6" />
          <ellipse cx="66" cy="62" rx="4" ry="2.5" fill="#F43F5E" fillOpacity="0.6" />
          {/* Shiny Gold Crown */}
          <path d="M42 35 L40 25 L46 29 L50 22 L54 29 L60 25 L58 35 Z" fill="#FBBF24" stroke="#D97706" strokeWidth="1" />
          <circle cx="40" cy="24" r="1" fill="#EF4444" />
          <circle cx="50" cy="21" r="1.5" fill="#3B82F6" />
          <circle cx="60" cy="24" r="1" fill="#EF4444" />
          <defs>
            <radialGradient id="slime-bg" cx="50" cy="50" r="46" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#4D072B" />
              <stop offset="100%" stopColor="#2D0014" />
            </radialGradient>
          </defs>
        </svg>
      );

    default:
      return null;
  }
};
