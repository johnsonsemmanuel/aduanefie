import Link from "next/link";
import { Box, Button, Drawer, Stack, Typography } from "@mui/material";
import { t } from "i18next";
import useGetGroupedCart from "../../api-manage/hooks/react-query/add-cart/useGetGroupedCart";
import AccountMenuPanel from "./second-navbar/account-popover/AccountMenuPanel";
import PanelHeader from "components/common/PanelHeader";

export default function ProfileDrawer({ open, onClose, onSignInClick }) {
  const { refetch: cartListRefetch } = useGetGroupedCart();
  const token =
    typeof window !== "undefined" ? localStorage.getItem("token") : null;
  return (
    <Drawer
      anchor="bottom"
      open={open}
      onClose={onClose}
      sx={{ zIndex: 1400 }}
      PaperProps={{
        role: "dialog",
        "aria-modal": true,
        "aria-labelledby": "profile-panel-title",
        sx: {
          width: "100%",
          maxWidth: 560,
          mx: "auto",
          maxHeight: "90dvh",
          borderRadius: "20px 20px 0 0",
          bgcolor: "background.paper",
          overflow: "hidden",
          pb: "env(safe-area-inset-bottom, 0px)",
        },
      }}
    >
      <PanelHeader
        title={t("Profile")}
        titleId="profile-panel-title"
        onClose={onClose}
      />
      <Box
        sx={{
          overflowY: "auto",
          overscrollBehavior: "contain",
          p: 2,
          display: "flex",
          flexDirection: "column",
          gap: 2,
        }}
      >
        {!token && (
          <Stack
            spacing={1.5}
            sx={{ p: 2, bgcolor: "background.secondary", borderRadius: 2 }}
          >
            <Typography component="h3" sx={{ fontSize: 18, fontWeight: 700 }}>
              {t("Welcome to Aduanefie")}
            </Typography>
            <Typography
              sx={{ fontSize: 15, lineHeight: 1.6, color: "text.secondary" }}
            >
              {t("Sign in to manage your orders, saved addresses and account.")}
            </Typography>
            <Button
              variant="contained"
              onClick={() => {
                onClose?.();
                onSignInClick?.();
              }}
              sx={{ minHeight: 44, alignSelf: "flex-start", boxShadow: "none" }}
            >
              {t("Login/Signup")}
            </Button>
          </Stack>
        )}
        <AccountMenuPanel
          bg="gray"
          token={token}
          onClose={onClose}
          onSignInClick={onSignInClick}
          cartListRefetch={cartListRefetch}
          hideLoginButton
        />
        <Box
          component="nav"
          aria-label={t("Help and marketplace links")}
          sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 1 }}
        >
          {[
            { label: "Home", href: "/" },
            { label: "Track Order", href: "/track-order" },
            { label: "Getting started", href: "/welcome" },
            { label: "Help & Support", href: "/help-and-support" },
          ].map((item) => (
            <Button
              key={item.href}
              component={Link}
              href={item.href}
              onClick={onClose}
              variant="outlined"
              sx={{ minHeight: 44, fontSize: 14 }}
            >
              {t(item.label)}
            </Button>
          ))}
        </Box>
      </Box>
    </Drawer>
  );
}
