import React from 'react';
import { CombatSceneId } from '../types';
import { CombatSkyPalette } from './CombatScenery';

interface Combat2DBackdropProps {
  sceneId: CombatSceneId;
  palette: CombatSkyPalette;
  cameraX?: number;
  cameraY?: number;
}

const renderClouds = (fill = '#ffffff', opacity = 0.85) => (
  <g fill={fill} opacity={opacity}>
    <path d="M90,95 C75,95 66,85 72,74 C76,62 93,56 108,63 C118,48 144,48 154,65 C170,63 182,76 177,90 C174,95 164,95 152,95 Z" />
    <path d="M510,72 C496,72 488,63 494,53 C499,42 515,38 528,45 C538,32 562,33 570,48 C584,48 594,59 589,70 C586,72 576,72 565,72 Z" />
    <path d="M895,108 C876,108 866,96 874,83 C880,69 902,64 918,72 C930,54 962,55 974,74 C992,73 1004,88 998,103 C993,108 980,108 966,108 Z" />
    <path d="M1110,64 C1100,64 1094,57 1098,49 C1102,41 1115,38 1125,44 C1132,34 1150,35 1156,46 C1166,46 1173,55 1169,62 C1166,64 1159,64 1151,64 Z" />
  </g>
);

const renderSceneSvg = (sceneId: CombatSceneId, palette: CombatSkyPalette) => {
  switch (sceneId) {
    case 'grass_plain':
      return (
        <svg viewBox="0 0 1200 720" preserveAspectRatio="xMidYMid slice" className="w-full h-full">
          <defs>
            <linearGradient id="sky_grass" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={palette.zenith} />
              <stop offset="52%" stopColor={palette.midSky} />
              <stop offset="100%" stopColor={palette.horizon} />
            </linearGradient>
            <linearGradient id="meadow_ground" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#3f9b3a" />
              <stop offset="45%" stopColor="#266e26" />
              <stop offset="100%" stopColor="#123d16" />
            </linearGradient>
          </defs>
          <rect width="1200" height="430" fill="url(#sky_grass)" />
          <circle cx="965" cy="96" r="46" fill="#fef08a" opacity="0.92" />
          <circle cx="965" cy="96" r="78" fill="#fef9c3" opacity="0.28" />
          {renderClouds('#ffffff', 0.88)}
          {/* Distant green hills */}
          <path d="M0,410 Q180,315 390,375 T780,355 T1200,385 L1200,450 L0,450 Z" fill="#65a30d" opacity="0.52" />
          <path d="M0,425 Q260,340 520,395 T960,368 T1200,405 L1200,460 L0,460 Z" fill="#4d7c0f" opacity="0.72" />
          {/* Lush flat grass plain */}
          <rect x="0" y="395" width="1200" height="325" fill="url(#meadow_ground)" />
          {/* Subtle grass horizon stripes & meadow patches */}
          <path d="M0,435 Q350,418 720,438 T1200,428 L1200,475 L0,475 Z" fill="#4ade80" opacity="0.18" />
          <path d="M0,515 Q420,492 840,518 T1200,505 L1200,565 L0,565 Z" fill="#15803d" opacity="0.35" />
          {/* Distant meadow trees at far edges */}
          {[75, 145, 1060, 1135].map((tx, idx) => (
            <g key={`meadow-tree-${idx}`} transform={`translate(${tx}, ${idx % 2 === 0 ? 335 : 352})`}>
              <rect x="-5" y="42" width="10" height="22" fill="#78350f" />
              <polygon points="0,0 -26,32 -12,32 -32,50 32,50 12,32 26,32" fill="#15803d" stroke="#14532d" strokeWidth="2" />
            </g>
          ))}
          {/* Grass tufts & wildflowers */}
          {[95, 220, 340, 480, 740, 885, 1020, 1120].map((gx, i) => {
            const gy = 450 + ((i * 53) % 190);
            return (
              <g key={`tuft-${i}`} transform={`translate(${gx}, ${gy})`}>
                <path d="M-8,8 L-3,0 L0,8 L5,-2 L8,8" fill="none" stroke="#86efac" strokeWidth="2.5" strokeLinecap="round" />
                {i % 2 === 0 && <circle cx="12" cy="4" r="3" fill={i % 4 === 0 ? '#fde047' : '#f8fafc'} />}
              </g>
            );
          })}
        </svg>
      );

    case 'dense_forest':
      return (
        <svg viewBox="0 0 1200 720" preserveAspectRatio="xMidYMid slice" className="w-full h-full">
          <defs>
            <linearGradient id="sky_forest" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#052e16" />
              <stop offset="50%" stopColor="#0f5132" />
              <stop offset="100%" stopColor="#22c55e" stopOpacity="0.45" />
            </linearGradient>
            <linearGradient id="forest_floor" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#14532d" />
              <stop offset="55%" stopColor="#0a361d" />
              <stop offset="100%" stopColor="#041a0d" />
            </linearGradient>
          </defs>
          <rect width="1200" height="720" fill="url(#sky_forest)" />
          {/* Diagonal forest canopy sunbeams */}
          <g opacity="0.16" fill="#bef264">
            <polygon points="180,0 280,0 480,520 340,520" />
            <polygon points="520,0 640,0 820,560 660,560" />
            <polygon points="860,0 950,0 1090,500 960,500" />
          </g>
          {/* Far silhouetted woodland ridge */}
          {Array.from({ length: 19 }).map((_, i) => {
            const x = i * 66 - 10;
            const h = 190 + (i % 3) * 45;
            return (
              <g key={`far-pine-${i}`} transform={`translate(${x}, ${370 - h})`}>
                <polygon points={`36,0 0,${h} 72,${h}`} fill="#064e3b" opacity="0.72" />
              </g>
            );
          })}
          {/* Dense forest mid-ground towering trunks & foliage wall */}
          {Array.from({ length: 14 }).map((_, i) => {
            const x = i * 92 - 20;
            const trunkW = 24 + (i % 3) * 8;
            return (
              <g key={`mid-tree-${i}`}>
                <rect x={x + 28} y="90" width={trunkW} height="360" fill={i % 2 === 0 ? '#2c1810' : '#3f2212'} />
                <ellipse cx={x + 40} cy="135" rx="76" ry="58" fill={i % 2 === 0 ? '#065f46' : '#14532d'} />
                <ellipse cx={x + 15} cy="175" rx="64" ry="48" fill="#15803d" opacity="0.75" />
                <ellipse cx={x + 68} cy="165" rx="58" ry="44" fill="#047857" opacity="0.8" />
              </g>
            );
          })}
          {/* Canopy overhang top */}
          <path d="M0,0 L1200,0 L1200,95 Q1060,145 920,90 T600,115 T280,85 T0,110 Z" fill="#022c22" opacity="0.88" />
          {/* Mossy forest floor */}
          <rect x="0" y="410" width="1200" height="310" fill="url(#forest_floor)" />
          {/* Foreground dark framing pines on far left & right */}
          {[22, 105, 1085, 1165].map((fx, i) => (
            <g key={`fg-tree-${i}`} transform={`translate(${fx}, 150)`}>
              <rect x="-16" y="130" width="32" height="320" fill="#1c0f08" />
              <polygon points="0,-60 -78,105 -32,105 -92,215 92,215 32,105 78,105" fill="#052e16" stroke="#022c22" strokeWidth="3" />
            </g>
          ))}
          {/* Ferns & glowing woodland motes */}
          {[180, 310, 460, 740, 890, 1010].map((mx, i) => (
            <circle key={`forest-orb-${i}`} cx={mx} cy={250 + (i % 3) * 65} r="4" fill="#bef264" opacity="0.55" />
          ))}
        </svg>
      );

    case 'desert_sand':
      return (
        <svg viewBox="0 0 1200 720" preserveAspectRatio="xMidYMid slice" className="w-full h-full">
          <defs>
            <linearGradient id="sky_desert" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={palette.zenith} />
              <stop offset="56%" stopColor={palette.midSky} />
              <stop offset="100%" stopColor={palette.horizon} />
            </linearGradient>
            <linearGradient id="dune_far" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#b45309" />
            </linearGradient>
            <linearGradient id="dune_near" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#fbbf24" />
              <stop offset="45%" stopColor="#d97706" />
              <stop offset="100%" stopColor="#92400e" />
            </linearGradient>
          </defs>
          <rect width="1200" height="430" fill="url(#sky_desert)" />
          <circle cx="940" cy="108" r="52" fill="#fef08a" opacity="0.95" />
          <circle cx="940" cy="108" r="95" fill="#fde047" opacity="0.22" />
          {renderClouds('#ffffff', 0.72)}
          {/* Distant pyramid / mesa mirage silhouettes */}
          <polygon points="210,395 295,290 380,395" fill="#d97706" opacity="0.55" />
          <polygon points="295,290 380,395 318,395" fill="#92400e" opacity="0.45" />
          <polygon points="820,395 865,330 960,330 1005,395" fill="#b45309" opacity="0.45" />
          {/* Rolling golden dunes */}
          <path d="M0,405 Q220,335 460,390 T910,362 T1200,395 L1200,480 L0,480 Z" fill="url(#dune_far)" />
          <path d="M0,445 Q310,382 640,445 T1200,420 L1200,720 L0,720 Z" fill="url(#dune_near)" />
          {/* Crisp sand ripple ridges */}
          <path d="M0,490 Q340,468 690,498 T1200,482" fill="none" stroke="#fef3c7" strokeWidth="3" opacity="0.35" />
          <path d="M0,565 Q380,545 780,572 T1200,555" fill="none" stroke="#fde68a" strokeWidth="2.5" opacity="0.28" />
          {/* Desert cacti & sandstone rocks */}
          {[115, 1085].map((cx, i) => (
            <g key={`des-cac-${i}`} transform={`translate(${cx}, ${i === 0 ? 395 : 410})`}>
              <rect x="-8" y="0" width="16" height="62" rx="8" fill="#15803d" stroke="#052e16" strokeWidth="2" />
              <path d="M-8,28 L-22,28 C-26,28 -28,24 -28,20 L-28,10 C-28,6 -24,4 -20,4 C-16,4 -14,6 -14,10 L-14,18 L-8,18 Z" fill="#16a34a" stroke="#052e16" strokeWidth="2" />
              <path d="M8,22 L22,22 C26,22 28,18 28,14 L28,4 C28,0 24,-2 20,-2 C16,-2 14,0 14,4 L14,12 L8,12 Z" fill="#16a34a" stroke="#052e16" strokeWidth="2" />
            </g>
          ))}
        </svg>
      );

    case 'rocky_plain':
      return (
        <svg viewBox="0 0 1200 720" preserveAspectRatio="xMidYMid slice" className="w-full h-full">
          <defs>
            <linearGradient id="sky_rock" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={palette.zenith} />
              <stop offset="56%" stopColor={palette.midSky} />
              <stop offset="100%" stopColor={palette.horizon} />
            </linearGradient>
            <linearGradient id="stone_plain" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#78716c" />
              <stop offset="48%" stopColor="#57534e" />
              <stop offset="100%" stopColor="#292524" />
            </linearGradient>
          </defs>
          <rect width="1200" height="440" fill="url(#sky_rock)" />
          {renderClouds('#f1f5f9', 0.8)}
          {/* Jagged distant mountain ranges */}
          <polygon points="0,415 110,255 240,360 390,220 560,375 720,240 885,355 1040,210 1200,365 1200,450 0,450" fill="#64748b" opacity="0.72" />
          <polygon points="0,425 170,295 320,395 495,280 680,400 845,285 1015,390 1160,295 1200,365 1200,460 0,460" fill="#475569" opacity="0.88" />
          {/* Rocky stone plain */}
          <rect x="0" y="405" width="1200" height="315" fill="url(#stone_plain)" />
          {/* Cracked stone strata & rock boulders */}
          <path d="M0,455 L280,445 L580,468 L910,448 L1200,465" fill="none" stroke="#a8a29e" strokeWidth="2.5" opacity="0.35" />
          <path d="M0,535 L340,518 L710,542 L1200,520" fill="none" stroke="#1c1917" strokeWidth="3" opacity="0.4" />
          {[
            { x: 95, y: 395, s: 1.2 },
            { x: 255, y: 425, s: 0.85 },
            { x: 945, y: 418, s: 0.95 },
            { x: 1100, y: 390, s: 1.3 },
          ].map((b, i) => (
            <g key={`boulder-bg-${i}`} transform={`translate(${b.x}, ${b.y}) scale(${b.s})`}>
              <polygon points="-45,48 -52,18 -24,-8 18,-14 48,12 42,48" fill="#57534e" stroke="#1c1917" strokeWidth="2.5" />
              <polygon points="-24,-8 18,-14 14,18 -14,34 -45,48 -52,18" fill="#78716c" opacity="0.7" />
            </g>
          ))}
        </svg>
      );

    case 'bridge_coast':
      return (
        <svg viewBox="0 0 1200 720" preserveAspectRatio="xMidYMid slice" className="w-full h-full">
          <defs>
            <linearGradient id="sky_coast" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={palette.zenith} />
              <stop offset="56%" stopColor={palette.midSky} />
              <stop offset="100%" stopColor={palette.horizon} />
            </linearGradient>
            <linearGradient id="sea_water" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0284c7" />
              <stop offset="50%" stopColor="#0369a1" />
              <stop offset="100%" stopColor="#0c4a6e" />
            </linearGradient>
          </defs>
          <rect width="1200" height="410" fill="url(#sky_coast)" />
          <circle cx="980" cy="96" r="44" fill="#fef08a" opacity="0.92" />
          {renderClouds('#ffffff', 0.85)}
          {/* Distant coastal cliffs */}
          <path d="M0,390 L130,305 L270,350 L360,390 Z" fill="#64748b" opacity="0.7" />
          <path d="M880,390 L980,315 L1120,290 L1200,355 L1200,390 Z" fill="#475569" opacity="0.75" />
          {/* Sparkling ocean horizon */}
          <rect x="0" y="385" width="1200" height="335" fill="url(#sea_water)" />
          {[415, 455, 510, 585, 650].map((wy, idx) => (
            <line key={`wave-${idx}`} x1={(idx * 90) % 240} y1={wy} x2="1200" y2={wy} stroke="#7dd3fc" strokeWidth="3" strokeDasharray="36 48" opacity="0.35" />
          ))}
        </svg>
      );

    case 'dungeon_fogo':
      return (
        <svg viewBox="0 0 1200 720" preserveAspectRatio="xMidYMid slice" className="w-full h-full">
          <defs>
            <linearGradient id="sky_fogo" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#140403" />
              <stop offset="55%" stopColor="#5c130a" />
              <stop offset="100%" stopColor="#dc2626" />
            </linearGradient>
          </defs>
          <rect width="1200" height="720" fill="url(#sky_fogo)" />
          {/* Volcanic mountain caldera silhouettes & lava rivers */}
          <polygon points="0,460 180,190 360,410 560,150 760,395 980,180 1200,440 1200,720 0,720" fill="#1c0806" />
          <path d="M555,155 L575,260 L540,350 L565,450" fill="none" stroke="#f97316" strokeWidth="14" opacity="0.85" />
          <path d="M555,155 L575,260 L540,350 L565,450" fill="none" stroke="#fef08a" strokeWidth="5" opacity="0.9" />
          <path d="M180,195 L195,295 L170,395" fill="none" stroke="#ea580c" strokeWidth="9" opacity="0.8" />
          {/* Molten caldera floor glow */}
          <ellipse cx="600" cy="640" rx="680" ry="180" fill="#9a3412" opacity="0.55" />
          <ellipse cx="600" cy="680" rx="560" ry="120" fill="#ea580c" opacity="0.45" />
        </svg>
      );

    case 'dungeon_agua':
      return (
        <svg viewBox="0 0 1200 720" preserveAspectRatio="xMidYMid slice" className="w-full h-full">
          <defs>
            <linearGradient id="sky_agua" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#075985" />
              <stop offset="48%" stopColor="#0e7490" />
              <stop offset="100%" stopColor="#021627" />
            </linearGradient>
          </defs>
          <rect width="1200" height="720" fill="url(#sky_agua)" />
          {/* Underwater sunbeams */}
          <g opacity="0.16" fill="#bae6fd">
            <polygon points="140,0 240,0 420,720 260,720" />
            <polygon points="500,0 640,0 820,720 620,720" />
            <polygon points="880,0 990,0 1120,720 960,720" />
          </g>
          {/* Sunken shrine arches & coral reefs */}
          <path d="M0,490 Q240,390 480,460 T960,420 T1200,480 L1200,720 L0,720 Z" fill="#06354d" />
          {[95, 195, 1020, 1125].map((rx, i) => (
            <path key={`coral-${i}`} d={`M${rx},600 L${rx},470 L${rx - 28},425 L${rx - 14},412 L${rx + 6},458 L${rx + 8},395 L${rx + 24},395 L${rx + 24},458 L${rx + 46},418 L${rx + 58},432 L${rx + 28},482 L${rx + 28},600 Z`} fill={i % 2 === 0 ? '#fb7185' : '#2dd4bf'} opacity="0.6" />
          ))}
        </svg>
      );

    case 'dungeon_ar':
      return (
        <svg viewBox="0 0 1200 720" preserveAspectRatio="xMidYMid slice" className="w-full h-full">
          <defs>
            <linearGradient id="sky_ar" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0284c7" />
              <stop offset="55%" stopColor="#38bdf8" />
              <stop offset="100%" stopColor="#e0f2fe" />
            </linearGradient>
          </defs>
          <rect width="1200" height="720" fill="url(#sky_ar)" />
          <circle cx="600" cy="140" r="68" fill="#fef08a" opacity="0.72" />
          {/* Sea of clouds below & sky temple pillars */}
          <g fill="#ffffff" opacity="0.92">
            <ellipse cx="180" cy="540" rx="220" ry="78" />
            <ellipse cx="520" cy="575" rx="280" ry="92" />
            <ellipse cx="890" cy="535" rx="250" ry="84" />
            <ellipse cx="1120" cy="585" rx="190" ry="70" />
          </g>
          {[110, 1060].map((px, i) => (
            <g key={`sky-col-${i}`}>
              <rect x={px} y="90" width="44" height="460" fill="#e2e8f0" stroke="#64748b" strokeWidth="3" />
              <rect x={px - 10} y="74" width="64" height="22" fill="#f8fafc" stroke="#475569" strokeWidth="2" />
              <rect x={px + 6} y="82" width="32" height="6" fill="#facc15" />
            </g>
          ))}
        </svg>
      );

    case 'dungeon_terra':
    case 'dungeon_preludio': {
      const isTerra = sceneId === 'dungeon_terra';
      return (
        <svg viewBox="0 0 1200 720" preserveAspectRatio="xMidYMid slice" className="w-full h-full">
          <defs>
            <linearGradient id="sky_cavern" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={palette.zenith} />
              <stop offset="50%" stopColor={palette.midSky} />
              <stop offset="100%" stopColor={palette.groundFar} />
            </linearGradient>
          </defs>
          <rect width="1200" height="720" fill="url(#sky_cavern)" />
          {/* Stalactites hanging from cavern ceiling */}
          <polygon points="0,0 1200,0 1200,110 1090,45 980,145 860,60 740,130 610,55 480,155 340,70 210,140 90,65 0,120" fill="#0c0a09" opacity="0.88" />
          {/* Distant cavern pillars / stalagmites */}
          <polygon points="80,680 140,290 210,680" fill="#292524" />
          <polygon points="980,680 1055,270 1130,680" fill="#292524" />
          {isTerra ? (
            <g>
              <polygon points="160,520 190,400 225,520" fill="#10b981" opacity="0.72" />
              <polygon points="990,510 1030,375 1065,510" fill="#34d399" opacity="0.72" />
            </g>
          ) : (
            <g>
              <circle cx="170" cy="360" r="34" fill="#f59e0b" opacity="0.28" />
              <circle cx="1030" cy="350" r="34" fill="#f59e0b" opacity="0.28" />
            </g>
          )}
        </svg>
      );
    }

    case 'dungeon_desafio':
      return (
        <svg viewBox="0 0 1200 720" preserveAspectRatio="xMidYMid slice" className="w-full h-full">
          <defs>
            <linearGradient id="sky_desafio" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#07091c" />
              <stop offset="55%" stopColor="#1e1b4b" />
              <stop offset="100%" stopColor="#312e81" />
            </linearGradient>
          </defs>
          <rect width="1200" height="720" fill="url(#sky_desafio)" />
          <circle cx="950" cy="115" r="46" fill="#e0e7ff" opacity="0.85" />
          {[140, 260, 410, 560, 720, 860, 1080].map((sx, i) => (
            <circle key={`star-${i}`} cx={sx} cy={55 + (i % 4) * 42} r="2.5" fill="#fde047" opacity="0.75" />
          ))}
          {[110, 1045].map((px, i) => (
            <rect key={`col-des-${i}`} x={px} y="140" width="46" height="440" fill="#334155" stroke="#818cf8" strokeWidth="2" opacity="0.78" />
          ))}
          <rect x="0" y="470" width="1200" height="250" fill="#0f172a" opacity="0.82" />
        </svg>
      );

    case 'dungeon_final':
    case 'secret_rift': {
      const isRift = sceneId === 'secret_rift';
      return (
        <svg viewBox="0 0 1200 720" preserveAspectRatio="xMidYMid slice" className="w-full h-full">
          <defs>
            <radialGradient id="nebula_chaos" cx="50%" cy="38%" r="60%">
              <stop offset="0%" stopColor={isRift ? '#d946ef' : '#9333ea'} stopOpacity="0.52" />
              <stop offset="48%" stopColor={isRift ? '#4c1d95' : '#3b0764'} stopOpacity="0.8" />
              <stop offset="100%" stopColor="#05010c" />
            </radialGradient>
          </defs>
          <rect width="1200" height="720" fill="url(#nebula_chaos)" />
          {/* Fractured astral void monoliths */}
          {[
            { x: 115, y: 175, h: 270 },
            { x: 255, y: 230, h: 190 },
            { x: 935, y: 215, h: 210 },
            { x: 1065, y: 165, h: 280 },
          ].map((m, i) => (
            <g key={`monolith-${i}`}>
              <polygon points={`${m.x},${m.y} ${m.x + 42},${m.y + 38} ${m.x + 32},${m.y + m.h} ${m.x - 32},${m.y + m.h} ${m.x - 42},${m.y + 38}`} fill="#110524" stroke={isRift ? '#22d3ee' : '#c084fc'} strokeWidth="2" />
              <polygon points={`${m.x},${m.y + 52} ${m.x + 12},${m.y + 92} ${m.x},${m.y + 132} ${m.x - 12},${m.y + 92}`} fill={isRift ? '#f0abfc' : '#f43f5e'} opacity="0.8" />
            </g>
          ))}
          <rect x="0" y="485" width="1200" height="235" fill="#090314" opacity="0.88" />
        </svg>
      );
    }

    case 'castle_interior':
      return (
        <svg viewBox="0 0 1200 720" preserveAspectRatio="xMidYMid slice" className="w-full h-full">
          <rect width="1200" height="720" fill="#29170b" />
          {/* Warm stone hall arches & stained glass windows */}
          {[140, 520, 900].map((wx, i) => (
            <g key={`arch-${i}`}>
              <path d={`M${wx},420 L${wx},180 C${wx},110 ${wx + 160},110 ${wx + 160},180 L${wx + 160},420 Z`} fill="#1c1917" stroke="#78350f" strokeWidth="6" />
              <path d={`M${wx + 24},370 L${wx + 24},195 C${wx + 24},140 ${wx + 136},140 ${wx + 136},195 L${wx + 136},370 Z`} fill="#fbbf24" opacity="0.2" />
            </g>
          ))}
          <rect x="0" y="450" width="1200" height="270" fill="#451a03" />
        </svg>
      );

    case 'town_courtyard':
    default:
      return (
        <svg viewBox="0 0 1200 720" preserveAspectRatio="xMidYMid slice" className="w-full h-full">
          <defs>
            <linearGradient id="sky_town" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={palette.zenith} />
              <stop offset="56%" stopColor={palette.midSky} />
              <stop offset="100%" stopColor={palette.horizon} />
            </linearGradient>
          </defs>
          <rect width="1200" height="430" fill="url(#sky_town)" />
          {renderClouds('#ffffff', 0.82)}
          {/* Medieval rooftops & stone battlements */}
          <rect x="0" y="340" width="1200" height="90" fill="#475569" />
          <polygon points="80,340 165,245 250,340" fill="#b91c1c" />
          <polygon points="930,340 1020,235 1110,340" fill="#991b1b" />
          <rect x="0" y="430" width="1200" height="290" fill="#334155" />
        </svg>
      );
  }
};

export const Combat2DBackdrop: React.FC<Combat2DBackdropProps> = React.memo(({
  sceneId,
  palette,
  cameraX = 0,
  cameraY = 0,
}) => {
  const offsetX = Math.max(-36, Math.min(36, cameraX * 0.08));
  const offsetY = Math.max(-24, Math.min(24, cameraY * 0.08));

  return (
    <div
      className="absolute inset-0 z-0 pointer-events-none overflow-hidden"
      aria-hidden="true"
    >
      <div
        className="absolute -inset-10 transition-transform duration-500 ease-out"
        style={{
          transform: `translate3d(${offsetX}px, ${offsetY}px, 0) scale(1.06)`,
        }}
      >
        {renderSceneSvg(sceneId, palette)}
      </div>
      {/* Gentle edge vignette for clean tactical grid readability */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 50% 52%, rgba(0,0,0,0) 46%, rgba(0,0,0,0.42) 100%)',
        }}
      />
    </div>
  );
});

Combat2DBackdrop.displayName = 'Combat2DBackdrop';
