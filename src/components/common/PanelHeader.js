import { IconButton, Stack, Typography } from "@mui/material";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import { useTranslation } from "react-i18next";

export default function PanelHeader({ title, titleId, onClose }) {
  const { t } = useTranslation();
  return (
    <Stack
      direction="row"
      alignItems="center"
      justifyContent="space-between"
      sx={{
        minHeight: 60,
        px: 2,
        flexShrink: 0,
        borderBottom: title ? "1px solid" : 0,
        borderColor: "divider",
      }}
    >
      {title && (
        <Typography
          component="h2"
          id={titleId}
          sx={{ fontSize: 20, lineHeight: 1.3, fontWeight: 700 }}
        >
          {title}
        </Typography>
      )}
      <IconButton
        aria-label={t("Close")}
        onClick={onClose}
        sx={{ ml: "auto", width: 44, height: 44, color: "text.primary" }}
      >
        <CloseRoundedIcon />
      </IconButton>
    </Stack>
  );
}
