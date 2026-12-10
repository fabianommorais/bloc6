import { Box, Button, Stack } from "@mui/material";
import { useEffect, useRef } from "react";
import type { DerivedBlock, Team } from "../../../shared/src/types";
import Block from "./Block";

export default function BlockRange({ blocks, teamCode, teams }: { blocks: DerivedBlock[]; teamCode: string; teams: Record<string, Team> }) {
  const ref = useRef<HTMLDivElement>(null);
  const scroll = (direction: number) => ref.current?.scrollBy({ left: direction * 520, behavior: "smooth" });
  useEffect(() => {
    if (ref.current) ref.current.scrollLeft = 0;
  }, [teamCode]);

  return (
    <div>
      <Stack direction="row" spacing={1} justifyContent="flex-end">
        <Button onClick={() => scroll(-1)}>Anterior</Button>
        <Button onClick={() => scroll(1)}>Próximo</Button>
      </Stack>
      <Box
        ref={ref}
        className="block-range"
        tabIndex={0}
        onKeyDown={(event) => {
          if (event.key === "ArrowLeft") scroll(-1);
          if (event.key === "ArrowRight") scroll(1);
        }}
      >
        {blocks.map((block) => <Block key={block.index} block={block} teamCode={teamCode} teams={teams} />)}
      </Box>
    </div>
  );
}
