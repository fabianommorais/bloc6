import { FormControl, InputLabel, NativeSelect } from "@mui/material";
import type { ChangeEvent } from "react";
import type { Team } from "../../../shared/src/types";

interface Props {
  teams: Record<string, Team>;
  selected: string;
  onChange: (team: string) => void;
}

export default function TeamSelect({ teams, selected, onChange }: Props) {
  const handleChange = (event: ChangeEvent<HTMLSelectElement>) => onChange(event.target.value);
  return (
    <FormControl size="small">
      <InputLabel id="team-select-label" htmlFor="team-select">Selecione o time</InputLabel>
      <NativeSelect
        id="team-select"
        value={selected}
        onChange={handleChange}
      >
        {Object.entries(teams).map(([tla, team]) => (
          <option key={tla} value={tla}>{team.name}</option>
        ))}
      </NativeSelect>
    </FormControl>
  );
}
