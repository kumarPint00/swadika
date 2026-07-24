import { Box, Typography } from "@mui/material";

export default function AdminPageHeader({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 2, mb: 4 }}>
      <Box>
        <Typography variant="h3" fontWeight={900}>{title}</Typography>
        <Typography color="text.secondary" mt={0.5}>{description}</Typography>
      </Box>
      {action}
    </Box>
  );
}

