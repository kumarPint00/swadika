"use client";

import { Box, Chip, Typography } from "@mui/material";
import { useAuth } from "@/context/AuthContext";

export default function StampCard() {
  const { user } = useAuth();
  return (
    <Box sx={{ p: 2, border: 1, borderColor: "divider", borderRadius: 3 }}>
      <Typography fontWeight={800}>Swadika Rewards</Typography>
      <Typography variant="body2" color="text.secondary" mb={1}>
        Points are awarded only after a delivered order.
      </Typography>
      <Chip color="secondary" label={`${user?.rewardsBalance ?? 0} points`} />
    </Box>
  );
}
