import { Box, CircularProgress } from "@mui/material";

export default function Loading() {
  return <Box minHeight="50vh" display="grid" sx={{ placeItems: "center" }}><CircularProgress /></Box>;
}

