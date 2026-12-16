// interface Targets {
//   title: number;
//   libertadores: number;
//   pre: number;
// }

// export default function Marker({ points, played, targets }: { points: number; played: number; targets: Targets }) {
//   const maximum = targets.title >= 12 ? 18 : 6;
//   const angle = played === 0 ? null : -90 + (points / maximum) * 180;
//   const redEnd = Math.max(0, targets.pre - 1);
//   const preEnd = targets.libertadores - 1;
//   const libEnd = targets.title - 1;
//   const segment = (start: number, end: number) => ({
//     start: Math.max(0, (start / maximum) * 100),
//     length: Math.max(0, ((Math.min(maximum, end) - Math.min(maximum, start)) / maximum) * 100),
//   });
//   const red = segment(0, redEnd);
//   const pre = segment(redEnd, preEnd);
//   const lib = segment(preEnd, libEnd);
//   const title = segment(libEnd, maximum);
//   const arc = (segmentValue: { start: number; length: number }, color: string) => (
//     <path
//       d="M20 100 A80 80 0 0 1 180 100"
//       fill="none"
//       stroke={color}
//       strokeWidth="20"
//       pathLength="100"
//       strokeDasharray={`${segmentValue.length} ${100 - segmentValue.length}`}
//       strokeDashoffset={-segmentValue.start}
//     />
//   );
//   const zone = !played
//     ? "Sem jogos"
//     : points >= targets.title
//       ? "Título"
//       : points >= targets.libertadores
//         ? "Libertadores"
//         : points >= targets.pre
//           ? "Pré-Libertadores"
//           : "Abaixo da Pré";

//   return (
//     <div className="marker" aria-label={played ? `${points} pontos no bloco, faixa ${zone}` : "Sem jogos no bloco"}>
//       <svg viewBox="0 0 200 110" role="img">
//         {arc(red, "#ef4444")}
//         {arc(pre, "#86efac")}
//         {arc(lib, "#166534")}
//         {arc(title, "#2563eb")}
//         {angle !== null && (
//           <line
//             x1="100"
//             y1="100"
//             x2={100 + 70 * Math.cos((angle * Math.PI) / 180)}
//             y2={100 + 70 * Math.sin((angle * Math.PI) / 180)}
//             stroke="currentColor"
//             strokeWidth="4"
//           />
//         )}
//       </svg>
//       <strong>{played ? points : "-"}</strong>
//       {played > 0 && <small>{zone}</small>}
//     </div>
//   );
// }

interface Targets {
  title: number;
  libertadores: number;
  pre: number;
}

const CX = 100;
const CY = 100;
const RADIUS = 80;
const NEEDLE_LENGTH = 80;

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

// ratio 0 -> left end of the arc, 0.5 -> top, 1 -> right end (angle goes from 180° to 360°).
const pointAt = (ratio: number, radius: number) => {
  const angle = Math.PI * (1 + ratio);
  return {
    x: CX + radius * Math.cos(angle),
    y: CY + radius * Math.sin(angle),
  };
};

const arcPath = (fromRatio: number, toRatio: number) => {
  const start = pointAt(fromRatio, RADIUS);
  const end = pointAt(toRatio, RADIUS);
  return `M${start.x} ${start.y} A${RADIUS} ${RADIUS} 0 0 1 ${end.x} ${end.y}`;
};

export default function Marker({ points, played, targets }: { points: number; played: number; targets: Targets }) {
  const maximum = targets.title >= 12 ? 18 : 6;
  const toRatio = (value: number) => clamp(value, 0, maximum) / maximum;

  // Zone boundaries are the targets themselves: [0, pre) [pre, lib) [lib, title) [title, max]
  const zones = [
    { from: 0, to: targets.pre, color: "#ef4444" },
    { from: targets.pre, to: targets.libertadores, color: "#86efac" },
    { from: targets.libertadores, to: targets.title, color: "#166534" },
    { from: targets.title, to: maximum, color: "#2563eb" },
  ];

  const needle = played > 0 ? pointAt(toRatio(points), NEEDLE_LENGTH) : null;

  const zone = !played
    ? "Sem jogos"
    : points >= targets.title
      ? "Título"
      : points >= targets.libertadores
        ? "Libertadores"
        : points >= targets.pre
          ? "Pré-Libertadores"
          : "Abaixo da Pré";

  return (
    <div className="marker" aria-label={played ? `${points} pontos no bloco, faixa ${zone}` : "Sem jogos no bloco"}>
      <svg viewBox="0 0 200 110" role="img">
        {zones.map(({ from, to, color }) =>
          to > from ? (
            <path
              key={color}
              d={arcPath(toRatio(from), toRatio(to))}
              fill="none"
              stroke={color}
              strokeWidth="20"
            />
          ) : null,
        )}
        {needle && (
          <>
            <line x1={CX} y1={CY} x2={needle.x} y2={needle.y} stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
            <circle cx={CX} cy={CY} r="6" fill="currentColor" />
            <circle cx={needle.x} cy={needle.y} r="12" fill="#fff" stroke="#111" strokeWidth="2" />
            <text
              x={needle.x}
              y={needle.y}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize="12"
              fontWeight="700"
              fill="#111"
            >
              {points}
            </text>
          </>
        )}
      </svg>
      {played > 0 && <small>{zone}</small>}
    </div>
  );
}