import { createTheme } from "@mui/material/styles";

export function appTheme(mode: "light" | "dark") {
  return createTheme({
    palette: { mode },
  });
}
