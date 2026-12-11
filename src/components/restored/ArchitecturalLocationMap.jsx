import { useLanguage } from "@/context/LanguageContext";

/**
 * Restored Architectural Map Illustration matching EN 11 · Location@1x.png.
 * Crisp editorial schematic using exclusively Nine Architectural Neutrals
 * (#F7F2EA, #EFE7DC, #D8D0C5, #C4AD8A, #A49386, #81736A, #625D58, #4A3B34).
 */
export default function ArchitecturalLocationMap() {
  const { lang } = useLanguage();
  const isThai = lang === "th";

  return (
    <figure className="w-full" data-testid="architectural-location-map">
      <div className="relative overflow-hidden border border-[#D8D0C5] bg-[#F7F2EA]">
        <svg
          viewBox="0 0 640 480"
          role="img"
          aria-label={
            isThai
              ? "แผนที่แสดงตำแหน่งโดยประมาณของเดอะ เครสตัน ฮิลล์ หมูสี ปากช่อง และอุทยานแห่งชาติเขาใหญ่"
              : "Architectural orientation map showing The Creston Hill in Mu Si, Pak Chong near Khao Yai National Park"
          }
          className="h-auto w-full select-none"
        >
          <defs>
            <pattern id="creston-dot-grid" width="8" height="8" patternUnits="userSpaceOnUse">
              <circle cx="2" cy="2" r="0.85" fill="#D8D0C5" opacity="0.65" />
            </pattern>
          </defs>

          {/* Architectural Pearl Ivory Canvas with subtle dot matrix */}
          <rect width="640" height="480" fill="#F7F2EA" />
          <rect width="640" height="480" fill="url(#creston-dot-grid)" />

          {/* Subtle Topographic Contours */}
          <path
            d="M 270 480 C 285 385, 345 315, 435 280 C 510 250, 580 245, 640 238 L 640 480 Z"
            fill="#EFE7DC"
          />
          <path
            d="M 270 480 C 285 385, 345 315, 435 280 C 510 250, 580 245, 640 238"
            fill="none"
            stroke="#81736A"
            strokeWidth="1.2"
            strokeDasharray="3 4"
          />
          <path
            d="M 355 480 C 378 415, 435 372, 515 348 C 565 332, 608 326, 640 322"
            fill="none"
            stroke="#D8D0C5"
            strokeWidth="1"
          />
          <path
            d="M 435 480 C 462 435, 518 405, 640 390"
            fill="none"
            stroke="#D8D0C5"
            strokeWidth="1"
          />

          {/* Lam Takhong Reservoir */}
          <path
            d="M 480 185 C 505 168, 548 164, 578 175 C 598 182, 608 202, 585 210 C 556 218, 502 214, 480 198 Z"
            fill="#D8D0C5"
            opacity="0.72"
          />
          <text
            x="542"
            y="196"
            textAnchor="middle"
            fill="#625D58"
            fontSize="8.5"
            fontFamily="Inter, Noto Sans Thai, sans-serif"
            letterSpacing={isThai ? "0" : "1.4"}
          >
            {isThai ? "เขื่อนลำตะคอง" : "LAM TAKHONG RESERVOIR"}
          </text>

          {/* Secondary Contour & Road Lines */}
          <path
            d="M 420 480 Q 495 392 640 336"
            fill="none"
            stroke="#D8D0C5"
            strokeWidth="1"
          />

          {/* Mittraphap Road — Highway 2 (Diagonal SW to NE) */}
          <path
            d="M -10 462 C 110 382, 198 310, 268 232 C 335 162, 435 112, 648 64"
            fill="none"
            stroke="#4A3B34"
            strokeWidth="1.6"
          />
          <path
            d="M -10 466 C 112 386, 200 314, 270 236 C 337 166, 437 116, 648 68"
            fill="none"
            stroke="#A49386"
            strokeWidth="0.75"
          />

          {/* Route 2090 — Thanarat Road (Branching SE from Pak Chong to Park Checkpoint) */}
          <path
            d="M 248 254 L 352 346 L 392 384"
            fill="none"
            stroke="#5D4B43"
            strokeWidth="1.5"
          />
          <path
            d="M 245 257 L 349 349 L 389 387"
            fill="none"
            stroke="#A49386"
            strokeWidth="0.65"
          />

          {/* Highway 2 Shield Badge */}
          <g transform="translate(142, 344)">
            <polygon points="0,-10 10,0 0,10 -10,0" fill="#4A3B34" />
            <text
              x="0"
              y="3.5"
              textAnchor="middle"
              fill="#F7F2EA"
              fontSize="9"
              fontWeight="600"
              fontFamily="Inter, sans-serif"
            >
              2
            </text>
          </g>

          {/* Route 2090 Badge */}
          <g transform="translate(292, 294)">
            <rect x="-18" y="-8" width="36" height="16" fill="#F7F2EA" stroke="#81736A" strokeWidth="0.85" />
            <text
              x="0"
              y="3.5"
              textAnchor="middle"
              fill="#4A3B34"
              fontSize="8.5"
              fontWeight="500"
              fontFamily="Inter, sans-serif"
            >
              2090
            </text>
          </g>

          {/* Pak Chong Town Node */}
          <circle cx="248" cy="254" r="5" fill="#F7F2EA" stroke="#4A3B34" strokeWidth="1.4" />
          <circle cx="248" cy="254" r="1.8" fill="#4A3B34" />
          <text
            x="234"
            y="246"
            textAnchor="end"
            fill="#4A3B34"
            fontSize="13.5"
            fontFamily="Cormorant Garamond, Noto Sans Thai, serif"
          >
            {isThai ? "ปากช่อง" : "Pak Chong"}
          </text>
          <text
            x="234"
            y="259"
            textAnchor="end"
            fill="#625D58"
            fontSize="7.5"
            fontFamily="Inter, Noto Sans Thai, sans-serif"
            letterSpacing={isThai ? "0" : "1.1"}
          >
            {isThai ? "ตัวเมือง · สิ่งอำนวยความสะดวก" : "TOWN · DAILY SERVICES"}
          </text>

          {/* Road Labels */}
          <text
            x="212"
            y="328"
            fill="#625D58"
            fontSize="8"
            fontFamily="Inter, Noto Sans Thai, sans-serif"
            letterSpacing={isThai ? "0" : "1.2"}
          >
            {isThai ? "ถนนธนะรัชต์" : "THANARAT ROAD"}
          </text>
          <text
            x="166"
            y="366"
            fill="#625D58"
            fontSize="8"
            fontFamily="Inter, Noto Sans Thai, sans-serif"
            letterSpacing={isThai ? "0" : "1.2"}
          >
            {isThai ? "ถนนมิตรภาพ · ทางหลวงหมายเลข 2" : "MITTRAPHAP ROAD · HIGHWAY 2"}
          </text>
          <text
            x="56"
            y="430"
            fill="#625D58"
            fontSize="8.5"
            fontFamily="Inter, Noto Sans Thai, sans-serif"
            letterSpacing={isThai ? "0" : "1.2"}
          >
            {isThai ? "← ไปกรุงเทพฯ" : "← TO BANGKOK"}
          </text>
          <text
            x="536"
            y="112"
            textAnchor="middle"
            fill="#625D58"
            fontSize="8.5"
            fontFamily="Inter, Noto Sans Thai, sans-serif"
            letterSpacing={isThai ? "0" : "1.2"}
          >
            {isThai ? "ไปนครราชสีมา →" : "TO NAKHON RATCHASIMA"}
          </text>

          {/* Mu Si / The Creston Hill Pin + Dark Walnut Callout Card */}
          <circle cx="352" cy="346" r="8" fill="#C4AD8A" opacity="0.4" />
          <circle cx="352" cy="346" r="3.5" fill="#4A3B34" />
          <line x1="352" y1="342" x2="352" y2="274" stroke="#4A3B34" strokeWidth="1" />
          <text
            x="366"
            y="350"
            fill="#625D58"
            fontSize="8.5"
            fontFamily="Inter, Noto Sans Thai, sans-serif"
            letterSpacing={isThai ? "0" : "1.3"}
          >
            {isThai ? "เขาใหญ่ · ปากช่อง" : "KHAO YAI · PAK CHONG"}
          </text>

          {/* Dark Walnut Brand Callout Box */}
          <g transform="translate(295, 200)">
            <rect x="0" y="0" width="114" height="74" fill="#4A3B34" />
            {/* Minimal Mountain Emblem */}
            <path d="M 43 22 L 54 13 L 61 18 L 65 15 L 72 22 Z" fill="#F7F2EA" />
            <text
              x="57"
              y="37"
              textAnchor="middle"
              fill="#F7F2EA"
              fontSize="7.5"
              fontFamily="Cormorant Garamond, serif"
              letterSpacing="1.8"
            >
              THE
            </text>
            <text
              x="57"
              y="50"
              textAnchor="middle"
              fill="#F7F2EA"
              fontSize="12"
              fontFamily="Cormorant Garamond, serif"
              letterSpacing="1.6"
            >
              CRESTON
            </text>
            <text
              x="57"
              y="62"
              textAnchor="middle"
              fill="#F7F2EA"
              fontSize="10"
              fontFamily="Cormorant Garamond, serif"
              letterSpacing="1.8"
            >
              HILL
            </text>
          </g>

          {/* Park Checkpoint */}
          <circle cx="392" cy="384" r="3.2" fill="#625D58" />
          <text
            x="382"
            y="396"
            textAnchor="end"
            fill="#625D58"
            fontSize="8"
            fontFamily="Inter, Noto Sans Thai, sans-serif"
            letterSpacing={isThai ? "0" : "1.1"}
          >
            {isThai ? "ด่านทางขึ้นอุทยานฯ" : "PARK CHECKPOINT"}
          </text>

          {/* Khao Yai National Park Title */}
          <text
            x="534"
            y="392"
            textAnchor="middle"
            fill="#4A3B34"
            fontSize="14"
            fontFamily="Cormorant Garamond, Noto Sans Thai, serif"
            letterSpacing={isThai ? "0" : "2.2"}
          >
            {isThai ? "อุทยานแห่งชาติ" : "KHAO YAI"}
          </text>
          <text
            x="534"
            y="410"
            textAnchor="middle"
            fill="#4A3B34"
            fontSize="13.5"
            fontFamily="Cormorant Garamond, Noto Sans Thai, serif"
            letterSpacing={isThai ? "0" : "2.2"}
          >
            {isThai ? "เขาใหญ่" : "NATIONAL PARK"}
          </text>
          <text
            x="534"
            y="427"
            textAnchor="middle"
            fill="#625D58"
            fontSize="8"
            fontFamily="Inter, Noto Sans Thai, sans-serif"
            letterSpacing={isThai ? "0" : "1.4"}
          >
            {isThai ? "มรดกโลกทางธรรมชาติ ยูเนสโก · 2548" : "UNESCO WORLD HERITAGE · 2005"}
          </text>

          {/* Top-Left Thailand Inset Map */}
          <g transform="translate(20, 20)">
            <rect width="92" height="122" fill="#F7F2EA" stroke="#D8D0C5" strokeWidth="1" />
            <path
              d="M 38 16 C 46 14, 54 20, 58 28 C 66 32, 74 34, 72 44 C 66 52, 56 54, 50 62 C 45 70, 44 82, 46 92 C 48 98, 43 102, 39 98 C 36 92, 37 82, 36 72 C 34 64, 28 58, 30 48 C 32 38, 28 24, 38 16 Z"
              fill="#D8D0C5"
              stroke="#81736A"
              strokeWidth="0.9"
            />
            <circle cx="48" cy="48" r="5" fill="#C4AD8A" opacity="0.55" />
            <circle cx="48" cy="48" r="2.5" fill="#4A3B34" />
            <text
              x="46"
              y="112"
              textAnchor="middle"
              fill="#625D58"
              fontSize="8"
              fontFamily="Inter, Noto Sans Thai, sans-serif"
              letterSpacing={isThai ? "0" : "1.6"}
            >
              {isThai ? "ประเทศไทย" : "THAILAND"}
            </text>
          </g>

          {/* Legend Box */}
          <g transform="translate(128, 20)">
            <rect width="182" height="68" fill="#F7F2EA" stroke="#D8D0C5" strokeWidth="1" />
            <line x1="12" y1="18" x2="36" y2="18" stroke="#4A3B34" strokeWidth="1.5" />
            <text x="44" y="21" fill="#625D58" fontSize="8.5" fontFamily="Inter, Noto Sans Thai, sans-serif">
              {isThai ? "ถนนสายหลัก" : "Main road"}
            </text>
            <rect x="12" y="30" width="24" height="10" fill="#EFE7DC" stroke="#81736A" strokeWidth="0.9" strokeDasharray="2 2" />
            <text x="44" y="38" fill="#625D58" fontSize="8.5" fontFamily="Inter, Noto Sans Thai, sans-serif">
              {isThai ? "อุทยานแห่งชาติ (โดยประมาณ)" : "National park (indicative)"}
            </text>
            <text
              x="12"
              y="57"
              fill="#81736A"
              fontSize="7.2"
              fontFamily="Inter, Noto Sans Thai, sans-serif"
              letterSpacing={isThai ? "0" : "1.1"}
            >
              {isThai ? "แผนผังโดยประมาณ · ไม่ตรงตามมาตราส่วน" : "INDICATIVE ONLY · NOT TO SCALE"}
            </text>
          </g>

          {/* North Compass Rose */}
          <g transform="translate(442, 46)">
            <text
              x="0"
              y="-18"
              textAnchor="middle"
              fill="#625D58"
              fontSize="9"
              fontFamily="Cormorant Garamond, serif"
              letterSpacing="1"
            >
              N
            </text>
            <circle cx="0" cy="0" r="13" fill="#F7F2EA" stroke="#D8D0C5" strokeWidth="1" />
            <polygon points="0,-9 4.5,6 0,2.5 -4.5,6" fill="#4A3B34" />
          </g>
        </svg>
      </div>
    </figure>
  );
}
