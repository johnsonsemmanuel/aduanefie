import { useEffect, useMemo, useState } from "react";
import { Alert, Box, Skeleton, Typography } from "@mui/material";
import { GoogleMap, InfoWindow, Marker, useJsApiLoader } from "@react-google-maps/api";
import { useTheme } from "@mui/material/styles";
import { useTranslation } from "react-i18next";
import { darkStyles, grayMapStyle } from "../../mapColor.js";

const NearbyGoogleMap = ({ points, center }) => {
  const { t } = useTranslation();
  const theme = useTheme();
  const mapApiKey = process.env.NEXT_PUBLIC_GOOGLE_MAP_KEY;
  const [selectedId, setSelectedId] = useState(null);
  const [map, setMap] = useState(null);
  const { isLoaded, loadError } = useJsApiLoader({
    id: "google-map-script",
    googleMapsApiKey: mapApiKey || "",
  });
  const mapOptions = useMemo(
    () => ({
      zoomControl: true,
      streetViewControl: false,
      mapTypeControl: false,
      fullscreenControl: false,
      styles: theme.palette.mode === "dark" ? darkStyles : grayMapStyle,
    }),
    [theme.palette.mode],
  );

  const selected = useMemo(
    () => points.find((point) => point.id === selectedId) ?? null,
    [points, selectedId],
  );

  useEffect(() => {
    if (!map || !points.length || !window.google?.maps) return;

    if (points.length === 1) {
      map.setCenter({ lat: points[0].lat, lng: points[0].lng });
      map.setZoom(14);
      return;
    }

    const bounds = new window.google.maps.LatLngBounds();
    points.forEach((point) => bounds.extend({ lat: point.lat, lng: point.lng }));
    map.fitBounds(bounds, 48);
  }, [map, points]);

  if (!mapApiKey?.trim()) {
    return (
      <Alert severity="warning" icon={false}>
        {t("Map view is unavailable right now. Use List view instead.")}
      </Alert>
    );
  }

  if (loadError) {
    return (
      <Alert severity="warning" icon={false}>
        {t("The map could not load. Use List view instead.")}
      </Alert>
    );
  }

  if (!isLoaded) {
    return (
      <Skeleton
        variant="rounded"
        sx={{ width: "100%", height: "clamp(280px, 48dvh, 480px)" }}
      />
    );
  }

  return (
    <GoogleMap
      mapContainerStyle={{
        width: "100%",
        height: "clamp(280px, 48dvh, 480px)",
        borderRadius: "16px",
        overflow: "hidden",
      }}
      center={center}
      zoom={13}
      onLoad={setMap}
      onUnmount={() => setMap(null)}
      options={mapOptions}
    >
      {points.map((point) => (
        <Marker
          key={point.id}
          position={{ lat: point.lat, lng: point.lng }}
          title={point.label}
          onClick={() => setSelectedId(point.id)}
        />
      ))}

      {selected && (
        <InfoWindow
          position={{ lat: selected.lat, lng: selected.lng }}
          onCloseClick={() => setSelectedId(null)}
        >
          <Box sx={{ maxWidth: 220 }}>
            <Typography sx={{ fontSize: "13px", fontWeight: 700 }}>
              {selected.label}
            </Typography>
            {selected.detail && (
              <Typography sx={{ fontSize: "12px", color: "text.secondary" }}>
                {selected.detail}
              </Typography>
            )}
          </Box>
        </InfoWindow>
      )}
    </GoogleMap>
  );
};

export default NearbyGoogleMap;
