import { Box } from "@mui/material";

// Fluid cards fill their cells; carousel cards keep their own fixed widths.
export default function ProductGrid({ children, ...props }) {
  return (
    <Box
      {...props}
      sx={{
        display: "grid",
        gridTemplateColumns: {
          xs: "repeat(2, minmax(0, 1fr))",
          sm: "repeat(3, minmax(0, 1fr))",
          md: "repeat(4, minmax(0, 1fr))",
          lg: "repeat(5, minmax(0, 1fr))",
        },
        columnGap: 2,
        rowGap: 3,
        ...props.sx,
      }}
    >
      {children}
    </Box>
  );
}
