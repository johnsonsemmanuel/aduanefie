import { Typography } from "@mui/material";

const ModuleSectionTitle = ({ children, sx = {} }) => (
  <Typography
    component="h2"
    sx={{
      fontSize: { xs: "18px", md: "24px" },
      fontWeight: 700,
      color: "neutral.1050",
      letterSpacing: "-1.2px",
      lineHeight: 1.1,
      ...sx,
    }}
  >
    {children}
  </Typography>
);

export default ModuleSectionTitle;
