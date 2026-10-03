import { useLanguage } from "@/context/LanguageContext";
import { LogoMark } from "@/components/Logo";
import { Reveal } from "@/components/motion";

export default function EstatePlan() {
  const { t } = useLanguage();
  const p = t.masterplan.schematic;

  return (
    <Reveal>
      <figure
        className="overflow-hidden rounded-3xl border border-ink/8 bg-parch p-4 shadow-soft md:p-8"
        data-testid="estate-plan-schematic"
      >
        <svg viewBox="0 0 800 620" className="h-auto w-full" role="img" aria-label={p.title}>
          <rect x="0" y="0" width="800" height="620" rx="18" fill="#F2F2EC" />

          {/* Khao Yai National Park — outside, top */}
          <g opacity="0.85">
            <path d="M330 58 L360 30 L378 46 L392 34 L420 58" stroke="#6B705C" strokeWidth="1.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            <text x="400" y="82" textAnchor="middle" fontSize="13" fontWeight="600" letterSpacing="2" fill="#6B705C">
              {p.nationalPark}
            </text>
          </g>

          {/* Estate boundary */}
          <path
            d="M170 150 C 260 100, 420 92, 520 128 C 642 172, 700 250, 690 336 C 680 432, 560 474, 430 478 C 300 482, 170 452, 130 354 C 95 266, 100 196, 170 150 Z"
            fill="#FAFAF8"
            stroke="#6B705C"
            strokeWidth="1.6"
          />

          {/* Internal lanes */}
          <path d="M195 230 C 300 258, 420 276, 545 262" stroke="#C9C4B4" strokeWidth="1.4" fill="none" strokeDasharray="1 7" strokeLinecap="round" />
          <path d="M235 408 C 330 356, 435 346, 528 368" stroke="#C9C4B4" strokeWidth="1.4" fill="none" strokeDasharray="1 7" strokeLinecap="round" />
          <text x="212" y="216" fontSize="10.5" letterSpacing="1.5" fill="#8A8A85">{p.internalLanes}</text>

          {/* Banyan Tree dashed zone */}
          <ellipse cx="548" cy="212" rx="138" ry="92" fill="#FFFFFF" fillOpacity="0.75" stroke="#B08D3E" strokeWidth="1.6" strokeDasharray="9 7" />
          <text x="548" y="200" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="#B08D3E">
            Banyan Tree Residences
          </text>
          <text x="548" y="218" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="#B08D3E">
            Creston Hill
          </text>
          <text x="548" y="238" textAnchor="middle" fontSize="9.5" letterSpacing="1" fill="#8A8A85">
            {p.legendDashed}
          </text>

          {/* Full logo over overall estate */}
          <g transform="translate(310, 300)">
            <rect x="-18" y="-46" width="196" height="118" rx="12" fill="#FAFAF8" fillOpacity="0.88" />
            <g transform="translate(52, -34)">
              <LogoMarkSvg />
            </g>
            <text x="80" y="42" textAnchor="middle" fontSize="17" fontWeight="600" letterSpacing="3" fill="#1A1A1A">
              THE CRESTON HILL
            </text>
            <text x="80" y="60" textAnchor="middle" fontSize="8.5" letterSpacing="4" fill="#6B705C">
              KHAO YAI · MU SI
            </text>
          </g>

          {/* Estate boundary label */}
          <text x="186" y="470" fontSize="10.5" letterSpacing="1.5" fill="#6B705C">{p.estateBoundary}</text>

          {/* M6 motorway — external route */}
          <path d="M36 546 C 240 524, 560 524, 766 550" stroke="#8A8A85" strokeWidth="6" fill="none" strokeDasharray="20 12" strokeLinecap="round" />
          <text x="400" y="512" textAnchor="middle" fontSize="12" fontWeight="700" letterSpacing="2" fill="#5C5C5C">
            {p.motorway}
          </text>
          <text x="60" y="578" fontSize="10.5" letterSpacing="1" fill="#8A8A85">← {p.toBangkok}</text>
          <text x="740" y="578" textAnchor="end" fontSize="10.5" letterSpacing="1" fill="#8A8A85">{p.toPakChong} →</text>

          {/* Legend */}
          <g transform="translate(36, 596)">
            <line x1="0" y1="0" x2="26" y2="0" stroke="#6B705C" strokeWidth="1.6" />
            <text x="32" y="4" fontSize="9.5" fill="#5C5C5C">{p.legendSolid}</text>
            <line x1="170" y1="0" x2="196" y2="0" stroke="#B08D3E" strokeWidth="1.6" strokeDasharray="5 4" />
            <text x="202" y="4" fontSize="9.5" fill="#5C5C5C">{p.legendDashed}</text>
            <line x1="330" y1="0" x2="356" y2="0" stroke="#8A8A85" strokeWidth="4" strokeDasharray="8 5" />
            <text x="362" y="4" fontSize="9.5" fill="#5C5C5C">{p.legendM6}</text>
          </g>
        </svg>
        <figcaption className="mt-4 text-center text-[11px] uppercase tracking-[0.22em] text-stone" data-testid="estate-plan-caption">
          {t.common.notToScale}
        </figcaption>
      </figure>
    </Reveal>
  );
}

function LogoMarkSvg() {
  return (
    <g stroke="#1A1A1A" fill="none" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="45" cy="6" r="4.5" strokeWidth="1.4" />
      <path d="M0 38 L22 8 L34 26 L42 16 L62 38" strokeWidth="1.6" />
      <path d="M10 38 L26 19 L42 38" strokeWidth="1" opacity="0.55" />
    </g>
  );
}
