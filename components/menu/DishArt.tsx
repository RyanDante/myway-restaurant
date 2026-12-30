import type { ReactNode } from "react";
import type { MenuItem } from "@/lib/constants";
import { dishArtKind, type DishArtKind } from "@/lib/dish-art";

/** One gold, from lit to shaded. The light comes from the upper left. */
const C = { shine: "#f6ebc4", light: "#dfc970", gold: "#c5a837", shade: "#8c7424", deep: "#51420f", dark: "#1d1709" };

const Steam = ({ y = 78 }: { y?: number }) => (
  <g fill="none" stroke={C.shine} strokeWidth="4" strokeLinecap="round" opacity=".45">
    {[172, 200, 228].map((x, index) => (
      <path key={x} d={`M${x} ${y - (index % 2) * 8}c-10-11 10-19 0-32`} />
    ))}
  </g>
);

const Bottle = ({ x, foil }: { x: number; foil?: boolean }) => (
  <g transform={`translate(${x} 0)`}>
    <path d="M-12 40h24v52c0 18 22 22 22 46v88q0 8-8 8h-52q-8 0-8-8v-88c0-24 22-28 22-46z" fill={C.deep} />
    <path d="M2 40h10v52c0 18 22 22 22 46v88q0 8-8 8H8z" fill={C.dark} />
    <path d="M-26 142c1-10 7-15 12-21v105h-8q-4 0-4-6z" fill={C.shade} />
    <path d={foil ? "M-14 36h28v50l7 14h-42l7-14z" : "M-13 36h26v34h-26z"} fill={C.gold} />
    <path d={foil ? "M-14 36h9v50l-5 14h-11l7-14z" : "M-13 36h8v34h-8z"} fill={C.shine} />
    <path d="M-34 156h68v46h-68z" fill={C.light} />
    <path d="M12 156h22v46H12z" fill={C.gold} />
    <path d="M-16 170h32M-10 180h20" stroke={C.deep} strokeWidth="3" />
    <path d="M0 186l5 5-5 5-5-5z" fill={C.deep} />
  </g>
);

const Bun = ({ double }: { double: boolean }) => {
  const patties = double ? [150, 184] : [172];
  const top = double ? 132 : 154;
  return (
    <>
      <path d="M98 204h204v8c0 14-10 22-26 22H124c-16 0-26-8-26-22z" fill={C.gold} />
      <path d="M240 204h62v8c0 14-10 22-26 22h-50q14-10 14-30z" fill={C.shade} />
      {patties.map((y) => (
        <g key={y}>
          <rect x="92" y={y} width="216" height="24" rx="12" fill={C.deep} />
          <rect x="100" y={y + 4} width="90" height="5" rx="2.5" fill={C.shade} />
          <path d={`M100 ${y}h200l-34 8-26 14-28-14-52-2-26 10-18-10z`} fill={C.light} />
        </g>
      ))}
      <path
        d={`M88 ${top + 8}q9-14 20 0t20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 24 0v10H88z`}
        fill={C.shade}
      />
      <path d={`M98 ${top}c0-52 44-80 102-80s102 28 102 80q0 6-6 6H104q-6 0-6-6z`} fill={C.gold} />
      <path d={`M232 ${top - 76}c42 10 70 36 70 76q0 6-6 6h-46c12-26 8-58-18-82z`} fill={C.shade} />
      <path d={`M116 ${top - 16}c4-26 22-42 48-50`} fill="none" stroke={C.shine} strokeWidth="7" strokeLinecap="round" />
      {[[182, 50], [212, 58], [158, 36], [196, 30], [236, 38], [220, 18]].map(([x, up]) => (
        <ellipse key={x} cx={x} cy={top - up} rx="6" ry="3.5" fill={C.shine} transform={`rotate(-20 ${x} ${top - up})`} />
      ))}
    </>
  );
};

/** Sized and topped like its name: "Shrimp Pizza SMALL" is a small one with shrimps. */
const Pizza = ({ name }: { name: string }) => {
  const size = /small/i.test(name) ? 0.74 : /medium/i.test(name) ? 0.87 : 1;
  const spots = [[-62, -52], [6, -78], [66, -46], [-84, 14], [-18, -8], [44, 16], [88, 30], [-46, 66], [16, 74]];
  const topping = /shrimp|prawn|seafood/i.test(name) ? (
    <path d="M-12 12a15 17 0 1 1 25-4" fill="none" stroke={C.shine} strokeWidth="13" strokeLinecap="round" />
  ) : /ham|jambon/i.test(name) ? (
    <path d="M-14-12h26l4 24h-28z" fill={C.shine} />
  ) : /chicken/i.test(name) ? (
    <path d="M-17 4c0-14 12-16 20-12s18 2 14 12-34 14-34 0z" fill={C.shine} />
  ) : (
    <circle r="15" fill={C.deep} />
  );
  return (
    <g transform={`translate(200 ${222 - 76 * size}) scale(${size} ${size * 0.56})`}>
      <circle r="142" cy="24" fill={C.deep} />
      <circle r="142" fill={C.shade} />
      <path d="M-142 0a142 142 0 0 1 220-119L-96 104A142 142 0 0 1-142 0z" fill={C.light} />
      <circle r="118" fill={C.gold} />
      <path d="M0-118V118M-102-59 102 59M-102 59 102-59" stroke={C.shade} strokeWidth="4" />
      {spots.map(([x, y], index) => (
        <g key={index} transform={`translate(${x} ${y}) rotate(${index * 47})`}>
          {topping}
        </g>
      ))}
      {[[-36, -40], [34, -26], [-60, 42], [60, 60], [-4, 36]].map(([x, y]) => (
        <ellipse key={x} cx={x} cy={y} rx="9" ry="5" fill={C.dark} />
      ))}
    </g>
  );
};

const Glass = ({ children }: { children?: ReactNode }) => (
  <>
    <path d="M150 74h100l-12 150q-1 10-11 10h-54q-10 0-11-10z" fill={C.shine} opacity=".2" />
    <path d="M154 104h92l-9 112q-1 8-9 8h-56q-8 0-9-8z" fill={C.gold} />
    <path d="M214 104h32l-9 112q-1 8-9 8h-22z" fill={C.shade} />
    <path d="M165 114l6 92" stroke={C.shine} strokeWidth="6" strokeLinecap="round" />
    {children}
    <path d="M150 74h100l-12 150q-1 10-11 10h-54q-10 0-11-10z" fill="none" stroke={C.light} strokeWidth="3" />
  </>
);

const Citrus = ({ x, y }: { x: number; y: number }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r="27" fill={C.light} />
    <circle r="21" fill={C.gold} />
    <path d="M0-20V20M-17-10 17 10M-17 10 17-10" stroke={C.shine} strokeWidth="3" />
  </g>
);

const Cake = ({ double }: { double: boolean }) => {
  const tier = (x: number, y: number, width: number, height: number) => (
    <g key={y}>
      <rect x={x} y={y} width={width} height={height} rx="8" fill={C.gold} />
      <path d={`M${x + width * 0.68} ${y}h${width * 0.32 - 8}q8 0 8 8v${height - 16}q0 8-8 8h-${width * 0.32 - 8}z`} fill={C.shade} />
      <path
        d={`M${x - 4} ${y + 8}q0-12 12-12h${width - 16}q12 0 12 12v12q-${width / 16} 18-${width / 8} 0t-${width / 8} 0-${width / 8} 0-${width / 8} 0-${width / 8} 0-${width / 8} 0-${width / 8} 0-${width / 8} 0z`}
        fill={C.shine}
      />
    </g>
  );
  const top = double ? 104 : 144;
  return (
    <>
      <path d="M84 222h232v6q0 6-8 6H92q-8 0-8-6z" fill={C.deep} />
      {tier(110, double ? 162 : 144, 180, double ? 60 : 78)}
      {double && tier(144, 104, 112, 60)}
      {[180, 200, 220].map((x) => (
        <g key={x}>
          <path d={`M${x} ${top - 4}v-30`} stroke={C.gold} strokeWidth="6" />
          <path d={`M${x} ${top - 56}q9 12 0 20q-9-8 0-20z`} fill={C.shine} />
        </g>
      ))}
    </>
  );
};

const ART: Record<DishArtKind, (name: string) => ReactNode> = {
  cloche: () => (
    <>
      <path d="M92 208c0-66 46-110 108-110s108 44 108 110z" fill={C.gold} />
      <path d="M230 102c46 12 78 52 78 106h-52c6-44-2-80-26-106z" fill={C.shade} />
      <path d="M116 190c4-34 22-56 50-66" fill="none" stroke={C.shine} strokeWidth="8" strokeLinecap="round" />
      <circle cx="200" cy="86" r="13" fill={C.light} />
      <path d="M70 208h260q-6 26-36 26H106q-30 0-36-26z" fill={C.deep} />
      <path d="M70 208h260l-2 7H72z" fill={C.light} />
    </>
  ),
  burger: (name) => <Bun double={/double/i.test(name)} />,
  pizza: (name) => <Pizza name={name} />,
  bowl: () => (
    <>
      <Steam />
      <path d="M106 152c10-42 48-62 94-62s84 20 94 62z" fill={C.light} />
      <path d="M222 92c42 6 66 28 72 60h-50c2-24-4-44-22-60z" fill={C.gold} />
      <path d="M150 124q14-18 34-8-4 18-34 8zM206 112q20-10 32 8-20 12-32-8zM174 146q16-14 34-2l-4 8h-26zM244 146q8-12 24-8l4 14h-26z" fill={C.deep} />
      {[[138, 140], [194, 104], [226, 138], [170, 108], [262, 124]].map(([x, y]) => (
        <path key={x} d={`M${x} ${y}l9-4`} stroke={C.shine} strokeWidth="5" strokeLinecap="round" />
      ))}
      <path d="M86 150h228c-3 50-36 84-84 84h-60c-48 0-81-34-84-84z" fill={C.gold} />
      <path d="M246 150h68c-3 50-36 84-84 84h-26c32-18 46-46 42-84z" fill={C.shade} />
      <path d="M86 150h228l-1 9H87z" fill={C.shine} />
      <path d="M108 176c5 16 14 28 28 36" fill="none" stroke={C.shine} strokeWidth="6" strokeLinecap="round" />
    </>
  ),
  pot: () => (
    <>
      <Steam y={84} />
      <path d="M112 134q14-26 38-14 12-24 40-10 24-16 40 6 32-10 58 18z" fill={C.gold} />
      <path d="M150 122q16-8 26 6M214 116q14-6 22 8" fill="none" stroke={C.shine} strokeWidth="5" strokeLinecap="round" />
      <path d="M96 158H74q-8 0-8 10t8 10h24M304 158h22q8 0 8 10t-8 10h-24" fill="none" stroke={C.shade} strokeWidth="9" />
      <path d="M96 140h208v48c0 30-20 46-48 46H144c-28 0-48-16-48-46z" fill={C.deep} />
      <path d="M244 140h60v48c0 30-20 46-48 46h-30q22-30 18-94z" fill={C.dark} />
      <rect x="86" y="130" width="228" height="16" rx="8" fill={C.light} />
      <path d="M114 164v24q0 14 10 22" fill="none" stroke={C.gold} strokeWidth="7" strokeLinecap="round" />
    </>
  ),
  salad: () => (
    <>
      <path d="M108 156c-18-40 14-62 40-42 4-40 48-46 60-14 26-24 62-2 52 26 30-4 42 14 30 30z" fill={C.shade} />
      <path d="M128 156c-4-30 24-44 44-24 10-28 50-24 54 2 22-12 44 2 40 22z" fill={C.light} />
      <path d="M150 152c4-10 10-14 20-16M198 152c0-12 4-20 12-26M240 152c2-8 6-10 12-12" fill="none" stroke={C.shade} strokeWidth="4" strokeLinecap="round" />
      <circle cx="184" cy="138" r="15" fill={C.gold} />
      <circle cx="179" cy="133" r="4" fill={C.shine} />
      <path d="M86 154h228c-3 48-36 80-84 80h-60c-48 0-81-32-84-80z" fill={C.gold} />
      <path d="M246 154h68c-3 48-36 80-84 80h-26c32-18 46-44 42-80z" fill={C.shade} />
      <path d="M86 154h228l-1 9H87z" fill={C.shine} />
    </>
  ),
  chicken: () => (
    <>
      <path d="M58 212h284q-8 22-40 22H98q-32 0-40-22z" fill={C.deep} />
      <path d="M58 212h284l-3 7H61z" fill={C.light} />
      <path d="M102 212c-14-62 32-108 96-108 66 0 112 44 100 108z" fill={C.gold} />
      <path d="M232 110c50 14 76 52 66 102h-58c18-34 14-72-8-102z" fill={C.shade} />
      <path d="M122 176c6-28 24-44 50-50" fill="none" stroke={C.shine} strokeWidth="8" strokeLinecap="round" />
      <path d="M306 128l20-16q-4-14 8-16 10 0 8 10 12 0 10 10-4 10-16 6l-20 18z" fill={C.shine} />
      <path d="M182 196c-8-32 22-54 56-54 34-2 56-18 72-22 10 8 10 16 4 26-14 20-24 30-34 46-18 28-88 36-98 4z" fill={C.light} />
      <path d="M314 146c-14 20-24 30-34 46-18 28-88 36-98 4 38 16 78-4 132-50z" fill={C.shade} />
    </>
  ),
  steak: () => (
    <>
      <path d="M62 208h276v12q0 14-14 14H76q-14 0-14-14z" fill={C.deep} />
      <path d="M62 208h276v7H62z" fill={C.shade} />
      <path d="M84 178c-8-52 44-84 104-76 34 4 50-10 82-2 44 12 60 56 30 84-24 22-62 14-100 18-54 6-108 16-116-24z" fill={C.shine} />
      <path d="M84 178c8 40 62 30 116 24 38-4 76 4 100-18 6-6 10-12 12-18 2 20-4 42-32 44H118c-22 0-34-10-34-32z" fill={C.shade} />
      <path d="M98 172c-4-38 40-62 88-56 36 4 52-10 80-4 34 8 46 42 24 62-20 16-56 10-92 14-48 4-94 14-100-16z" fill={C.deep} />
      <path d="M128 124l24 58M158 116l28 64M252 114l22 58M278 120l12 32" stroke={C.dark} strokeWidth="8" strokeLinecap="round" />
      <path d="M188 104h44q-14 12-14 30l6 44h-18l2-44q0-18-20-30z" fill={C.shine} />
    </>
  ),
  fish: () => (
    <>
      <path d="M50 210h300q-10 24-44 24H94q-34 0-44-24z" fill={C.deep} />
      <path d="M50 210h300l-3 7H53z" fill={C.light} />
      <path d="M262 168l72-44c-10 26-10 52 4 76z" fill={C.shade} />
      <path d="M160 126q34-36 78-20l-8 28z" fill={C.shade} />
      <path d="M64 176c34-50 84-62 126-58 44 4 66 26 92 50-26 26-56 42-96 42-48 0-90-10-122-34z" fill={C.gold} />
      <path d="M64 176c70 18 144 16 218-8-26 26-56 42-96 42-48 0-90-10-122-34z" fill={C.light} />
      <path d="M134 128c18 24 18 50 2 76" fill="none" stroke={C.deep} strokeWidth="5" strokeLinecap="round" />
      <path d="M170 136l22 26M202 136l22 24M232 142l18 18" stroke={C.deep} strokeWidth="6" strokeLinecap="round" />
      <circle cx="104" cy="160" r="8" fill={C.dark} />
      <circle cx="102" cy="158" r="2.5" fill={C.shine} />
    </>
  ),
  cake: (name) => <Cake double={/double|stack/i.test(name)} />,
  donut: () => (
    <>
      <g transform="translate(200 172) scale(1 .56)">
        <circle r="110" cy="20" fill={C.shade} />
        <circle r="110" fill={C.light} />
        <path d="M-100 0c0-60 44-100 100-100s100 42 100 100q-10 22-26 6t-28 14-26 6-28 12-28-10-24 0-22-14-18-14z" fill={C.deep} />
        <ellipse rx="34" ry="32" fill={C.gold} />
        <ellipse rx="28" ry="22" cy="9" fill={C.dark} />
      </g>
      {[[134, 154], [160, 134], [196, 126], [236, 134], [264, 154], [150, 172], [252, 176]].map(([x, y], index) => (
        <path key={x} d={`M${x - 5} ${y}l10 ${index % 2 ? 5 : -5}`} stroke={C.shine} strokeWidth="6" strokeLinecap="round" />
      ))}
    </>
  ),
  waffle: () => (
    <>
      <path d="M58 216h284q-8 18-40 18H98q-32 0-40-18z" fill={C.deep} />
      <path d="M58 216h284l-3 6H61z" fill={C.light} />
      {[190, 164, 138].map((y) => (
        <g key={y}>
          <rect x="100" y={y} width="200" height="26" rx="11" fill={C.gold} />
          <path d={`M246 ${y}h43q11 0 11 11v4q0 11-11 11h-43z`} fill={C.shade} />
          <path d={`M124 ${y + 7}v12M150 ${y + 7}v12M176 ${y + 7}v12M202 ${y + 7}v12M228 ${y + 7}v12M254 ${y + 7}v12M280 ${y + 7}v12`} stroke={C.deep} strokeWidth="7" strokeLinecap="round" />
        </g>
      ))}
      <path d="M116 138q10-22 84-22t84 22v20q-8 12-16 0v-6q-8-8-16 0v34q-9 14-18 0v-30q-8-10-16 0v10q-9 12-18 0v-8q-9-10-18 0v44q-9 12-18 0v-46q-9-8-16 0v10q-9 12-18 0z" fill={C.dark} />
      <path d="M136 134q14-8 44-10" fill="none" stroke={C.gold} strokeWidth="5" strokeLinecap="round" />
      <circle cx="198" cy="104" r="17" fill={C.light} />
      <circle cx="224" cy="110" r="13" fill={C.gold} />
      <circle cx="193" cy="98" r="5" fill={C.shine} />
    </>
  ),
  cone: () => (
    <>
      <path d="M150 126h100l-44 104q-6 8-12 0z" fill={C.gold} />
      <path d="M216 126h34l-44 104q-3 4-6 4z" fill={C.shade} />
      <path d="M160 150l60 46M178 128l54 40M240 150l-60 46M222 128l-54 40" stroke={C.deep} strokeWidth="4" />
      <circle cx="222" cy="100" r="36" fill={C.gold} />
      <circle cx="174" cy="100" r="36" fill={C.light} />
      <circle cx="199" cy="66" r="34" fill={C.shine} />
      <path d="M212 34c28 8 30 52 0 64 10-20 10-42 0-64z" fill={C.light} />
      <path d="M138 116q12 22 26 8 14 18 32 2 16 16 32-2 16 14 32-8z" fill={C.light} />
      <circle cx="202" cy="29" r="11" fill={C.shade} />
    </>
  ),
  juice: () => (
    <Glass>
      <path d="M206 210l28-172 22-8" fill="none" stroke={C.light} strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M176 128h26v26h-26zM202 164h24v24h-24z" fill={C.shine} opacity=".45" />
      <Citrus x={154} y={80} />
    </Glass>
  ),
  cocktail: () => (
    <>
      <path d="M196 150h8v72h-8z" fill={C.light} />
      <path d="M156 234q4-12 44-12t44 12z" fill={C.gold} />
      <path d="M108 66h184l-92 92z" fill={C.shine} opacity=".2" />
      <path d="M128 86h144l-72 72z" fill={C.gold} />
      <path d="M222 86h50l-72 72z" fill={C.shade} />
      <path d="M146 94l28 28" stroke={C.shine} strokeWidth="6" strokeLinecap="round" />
      <path d="M176 130 240 44" stroke={C.shine} strokeWidth="4" strokeLinecap="round" />
      <circle cx="206" cy="90" r="12" fill={C.deep} />
      <path d="M108 66h184l-92 92z" fill="none" stroke={C.light} strokeWidth="4" strokeLinejoin="round" />
      <Citrus x={280} y={66} />
    </>
  ),
  wine: () => (
    <>
      <Bottle x={158} />
      <path d="M218 108h72c6 46-8 70-36 70s-42-24-36-70z" fill={C.shine} opacity=".2" />
      <path d="M217 134h74c-2 28-14 44-37 44s-35-16-37-44z" fill={C.gold} />
      <path d="M262 134h29c-2 28-14 44-37 44 8-10 10-24 8-44z" fill={C.shade} />
      <path d="M254 178v48M228 232q26-12 52 0" fill="none" stroke={C.light} strokeWidth="6" strokeLinecap="round" />
      <path d="M218 108h72c6 46-8 70-36 70s-42-24-36-70z" fill="none" stroke={C.light} strokeWidth="3" />
    </>
  ),
  champagne: () => (
    <>
      <Bottle x={158} foil />
      <path d="M236 88h40c2 60-4 92-20 92s-22-32-20-92z" fill={C.shine} opacity=".2" />
      <path d="M236 108h40c0 48-6 72-20 72s-20-24-20-72z" fill={C.gold} />
      <path d="M262 108h14c0 48-6 72-20 72 6-16 8-40 6-72z" fill={C.shade} />
      {[[250, 156], [256, 138], [248, 122], [260, 98], [252, 78], [262, 60]].map(([x, y]) => (
        <circle key={y} cx={x} cy={y} r="3" fill={C.shine} />
      ))}
      <path d="M256 180v46M232 232q24-12 48 0" fill="none" stroke={C.light} strokeWidth="6" strokeLinecap="round" />
      <path d="M236 88h40c2 60-4 92-20 92s-22-32-20-92z" fill="none" stroke={C.light} strokeWidth="3" />
    </>
  ),
  spirit: () => (
    <>
      <path d="M138 50h36v34q30 6 30 32v108q0 10-10 10h-76q-10 0-10-10V116q0-26 30-32z" fill={C.gold} />
      <path d="M160 50h14v34q30 6 30 32v108q0 10-10 10h-34z" fill={C.shade} />
      <rect x="134" y="34" width="44" height="24" rx="5" fill={C.deep} />
      <path d="M120 122v90" stroke={C.shine} strokeWidth="6" strokeLinecap="round" />
      <path d="M108 140h96v54h-96z" fill={C.dark} />
      <path d="M130 156h52M140 168h32" stroke={C.light} strokeWidth="4" />
      <path d="M156 175l6 6-6 6-6-6z" fill={C.light} />
      <path d="M222 164h76l-6 62q-1 8-9 8h-46q-8 0-9-8z" fill={C.shine} opacity=".2" />
      <path d="M225 192h70l-4 32q-1 6-7 6h-48q-6 0-7-6z" fill={C.gold} />
      <path d="M236 180l24-6 6 24-24 6zM264 186l20 4-4 20-20-4z" fill={C.shine} opacity=".75" />
      <path d="M222 164h76l-6 62q-1 8-9 8h-46q-8 0-9-8z" fill="none" stroke={C.light} strokeWidth="3" />
    </>
  ),
  shot: () => (
    <>
      {[142, 200, 258].map((x, index) => (
        <g key={x} transform={`translate(${x} ${index === 1 ? 0 : -8}) scale(1 ${index === 1 ? 1 : 1.034})`}>
          <path d="M-27 138h54l-8 96h-38z" fill={C.shine} opacity=".25" />
          <path d="M-25 156h50l-5 60h-40z" fill={index === 1 ? C.light : C.gold} />
          <path d="M6 156h19l-5 60H4z" fill={C.shade} />
          <path d="M-17 164l3 40" stroke={C.shine} strokeWidth="5" strokeLinecap="round" />
          <path d="M-27 138h54l-8 96h-38z" fill="none" stroke={C.light} strokeWidth="3" strokeLinejoin="round" />
        </g>
      ))}
      <Citrus x={226} y={134} />
    </>
  ),
  beer: () => (
    <>
      <path d="M252 122h22q26 0 26 28v24q0 28-26 28h-24" fill="none" stroke={C.light} strokeWidth="13" />
      <path d="M130 96h124v126q0 12-12 12H142q-12 0-12-12z" fill={C.gold} />
      <path d="M214 96h40v126q0 12-12 12h-28z" fill={C.shade} />
      <path d="M150 134v76M178 134v76M206 134v76" stroke={C.light} strokeWidth="9" strokeLinecap="round" />
      <path d="M120 106c-14-24 10-42 28-32 6-28 46-30 54-8 22-14 46 0 42 18 24 2 24 28 4 32H168v14q-9 12-18 0v-16z" fill={C.shine} />
      <path d="M220 62c18 0 26 10 24 22 24 2 24 28 4 32h-38c22-12 28-34 10-54z" fill={C.light} />
    </>
  ),
  can: () => (
    <>
      <path d="M148 64h104l10 16v138l-10 16H148l-10-16V80z" fill={C.gold} />
      <path d="M222 64h30l10 16v138l-10 16h-30z" fill={C.shade} />
      <path d="M148 64h104l-4-10h-96z" fill={C.light} />
      <path d="M138 82h124M138 216h124" stroke={C.deep} strokeWidth="4" />
      <path d="M154 96v106" stroke={C.shine} strokeWidth="8" strokeLinecap="round" />
      <path d="M200 106l34 43-34 43-34-43z" fill={C.dark} />
      <path d="M200 124l20 25-20 25-20-25z" fill={C.light} />
    </>
  ),
  tea: () => (
    <>
      <Steam y={104} />
      <path d="M262 142h18q26 0 26 24t-30 26h-22" fill="none" stroke={C.light} strokeWidth="11" />
      <path d="M118 126h152c0 58-14 94-52 94h-48c-38 0-52-36-52-94z" fill={C.gold} />
      <path d="M226 126h44c0 58-14 94-52 94h-18c24-20 32-52 26-94z" fill={C.shade} />
      <ellipse cx="194" cy="126" rx="76" ry="12" fill={C.light} />
      <ellipse cx="194" cy="127" rx="66" ry="8" fill={C.deep} />
      <path d="M136 152c2 20 8 36 18 46" fill="none" stroke={C.shine} strokeWidth="7" strokeLinecap="round" />
      <path d="M88 218h216q-8 16-30 16H118q-22 0-30-16z" fill={C.light} />
    </>
  ),
};

/** A gold drawing of the kind of dish, for dishes without a photo. The dish's name is always beside it. */
export function DishArt({ dish }: { dish: Pick<MenuItem, "nameEn" | "category"> }) {
  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 z-10 flex items-center justify-center overflow-hidden bg-[radial-gradient(circle_at_38%_30%,#4a3b14_0%,#1f190c_48%,#0c0a06_100%)]"
    >
      <svg
        viewBox="40 14 320 254"
        className="h-full w-full overflow-visible transition-transform duration-700 group-hover:scale-105"
      >
        <path d="M-2000 226h4400v2000h-4400z" fill="#090704" />
        <path d="M-2000 226h4400" stroke={C.gold} strokeWidth="1.5" opacity=".45" />
        <ellipse cx="222" cy="236" rx="138" ry="10" fill="#000" />
        {ART[dishArtKind(dish)](dish.nameEn)}
      </svg>
    </div>
  );
}
