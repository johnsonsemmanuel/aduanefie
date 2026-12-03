import { useState } from "react";
import { Box, Skeleton } from "@mui/material";
import StorefrontOutlinedIcon from "@mui/icons-material/StorefrontOutlined";
import Inventory2OutlinedIcon from "@mui/icons-material/Inventory2Outlined";
import PublicOutlinedIcon from "@mui/icons-material/PublicOutlined";

export default function MarketIllustration({ market, src, loading }) {
  const [loadedSrc, setLoadedSrc] = useState(null);
  const [failedSrc, setFailedSrc] = useState(null);
  const Icon =
    market === "bulk"
      ? Inventory2OutlinedIcon
      : market === "cross-border"
      ? PublicOutlinedIcon
      : StorefrontOutlinedIcon;
  const hasImage = src && src !== failedSrc;
  return (
    <Box
      aria-hidden="true"
      sx={{
        width: 56,
        height: 56,
        position: "relative",
        flexShrink: 0,
        borderRadius: 2,
        bgcolor: "background.default",
        overflow: "hidden",
        display: "grid",
        placeItems: "center",
      }}
    >
      {hasImage ? (
        <Box
          component="img"
          src={src}
          alt=""
          width={56}
          height={56}
          onLoad={() => setLoadedSrc(src)}
          onError={() => setFailedSrc(src)}
          sx={{ objectFit: "contain", opacity: loadedSrc === src ? 1 : 0 }}
        />
      ) : (
        <Icon sx={{ fontSize: 30, color: "text.primary" }} />
      )}
      {(loading || (hasImage && loadedSrc !== src)) && (
        <Skeleton
          variant="rounded"
          width={56}
          height={56}
          sx={{ position: "absolute", inset: 0 }}
        />
      )}
    </Box>
  );
}
