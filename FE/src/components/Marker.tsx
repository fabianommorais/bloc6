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