import { useState } from "react";
import type { Team } from "../../../shared/src/types";

export default function Crest({ team, tla }: { team: Team; tla: string }) {
  const [failed, setFailed] = useState(false);
  if (!failed) {
    return (
      <img
        className="crest"
        src={team.crest}
        alt={team.name}
        onError={() => setFailed(true)}
      />
    );
  }
  return (
    <span
      className="crest-fallback"
      style={{ backgroundColor: team.color, color: team.textColor }}
      role="img"
      aria-label={team.name}
    >
      {tla}
    </span>
  );
}
