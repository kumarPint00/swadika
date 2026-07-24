"use client";

import {
  Box,
  Button,
  Chip,
  Drawer,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Stack,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import {
  Assessment,
  Dashboard,
  DeliveryDining,
  EventAvailable,
  Groups,
  LocalOffer,
  RestaurantMenu,
  ShoppingBag,
  Subscriptions,
} from "@mui/icons-material";
import Link from "next/link";
import { usePathname } from "next/navigation";

const items = [
  { label: "Overview", href: "/admin", icon: <Dashboard /> },
  { label: "Kitchen orders", href: "/admin/orders", icon: <ShoppingBag /> },
  { label: "Menu & stock", href: "/admin/menu", icon: <RestaurantMenu /> },
  { label: "Capacity & areas", href: "/admin/capacity", icon: <EventAvailable /> },
  { label: "Promotions", href: "/admin/discounts", icon: <LocalOffer /> },
  { label: "Customers", href: "/admin/customers", icon: <Groups /> },
  { label: "Analytics", href: "/admin/analytics", icon: <Assessment /> },
  { label: "Subscriptions", href: "/admin/subscriptions", icon: <Subscriptions /> },
  { label: "Leads", href: "/admin/leads", icon: <DeliveryDining /> },
];

export default function AdminSidebar() {
  const pathname = usePathname();
  const theme = useTheme();
  const desktop = useMediaQuery(theme.breakpoints.up("md"));

  const content = (
    <Box sx={{ width: desktop ? 260 : "100%", p: 2 }}>
      <Stack direction="row" alignItems="center" justifyContent="space-between" mb={2}>
        <Box>
          <Typography variant="h6" fontWeight={900}>Swadika Ops</Typography>
          <Typography variant="caption" color="text.secondary">Kitchen control centre</Typography>
        </Box>
        <Chip size="small" label="Live" color="success" />
      </Stack>
      <List dense={!desktop} sx={{ display: desktop ? "block" : "flex", overflowX: "auto", gap: 0.5 }}>
        {items.map((item) => (
          <ListItemButton
            key={item.href}
            component={Link}
            href={item.href}
            selected={pathname === item.href}
            sx={{ borderRadius: 2, mb: desktop ? 0.5 : 0, minWidth: desktop ? undefined : 150 }}
          >
            <ListItemIcon sx={{ minWidth: 36 }}>{item.icon}</ListItemIcon>
            <ListItemText primary={item.label} />
          </ListItemButton>
        ))}
      </List>
      {desktop && (
        <Button component={Link} href="/" fullWidth sx={{ mt: 2 }}>Return to storefront</Button>
      )}
    </Box>
  );

  if (!desktop) return <Box component="nav" sx={{ borderBottom: 1, borderColor: "divider" }}>{content}</Box>;
  return (
    <Drawer
      variant="permanent"
      sx={{ width: 260, flexShrink: 0, "& .MuiDrawer-paper": { width: 260, boxSizing: "border-box" } }}
    >
      {content}
    </Drawer>
  );
}
