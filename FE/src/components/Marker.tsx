interface Targets {
  title: number;
  libertadores: number;
  pre: number;
}

export default function Marker({ points, played, targets }: { points: number; played: number; targets: Targets }) {
  const maximum = targets.title >= 12 ? 18 : 6;
  const angle = played === 0 ? null : -90 + (points / maximum) * 180;
  const redEnd = Math.max(0, targets.pre - 1);
  const preEnd = targets.libertadores - 1;
  const libEnd = targets.title - 1;
  const segment = (start: number, end: number) => ({
    start: Math.max(0, (start / maximum) * 100),
    length: Math.max(0, ((Math.min(maximum, end) - Math.min(maximum, start)) / maximum) * 100),
  });
  const red = segment(0, redEnd);
  const pre = segment(redEnd, preEnd);
  const lib = segment(preEnd, libEnd);
  const title = segment(libEnd, maximum);
  const arc = (segmentValue: { start: number; length: number }, color: string) => (
    <path
      d="M20 100 A80 80 0 0 1 180 100"
      fill="none"
      stroke={color}
      strokeWidth="20"
      pathLength="100"
      strokeDasharray={`${segmentValue.length} ${100 - segmentValue.length}`}
      strokeDashoffset={-segmentValue.start}
    />
  );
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
        {arc(red, "#ef4444")}
        {arc(pre, "#86efac")}
        {arc(lib, "#166534")}
        {arc(title, "#2563eb")}
        {angle !== null && (
          <line
            x1="100"
            y1="100"
            x2={100 + 70 * Math.cos((angle * Math.PI) / 180)}
            y2={100 + 70 * Math.sin((angle * Math.PI) / 180)}
            stroke="currentColor"
            strokeWidth="4"
          />
        )}
      </svg>
      <strong>{played ? points : "-"}</strong>
      {played > 0 && <small>{zone}</small>}
    </div>
  );
}
