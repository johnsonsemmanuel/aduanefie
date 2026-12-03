import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { GoogleMap, useJsApiLoader } from "@react-google-maps/api";
import {
  alpha,
  CircularProgress,
  IconButton,
  Modal,
  Stack,
  Typography,
  useMediaQuery,
} from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { isValidLocation } from "helper-functions/validLocation";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import { useTranslation } from "react-i18next";
import AddIcon from "@mui/icons-material/Add";
import RemoveIcon from "@mui/icons-material/Remove";
import { darkStyles, grayMapStyle } from "../mapColor.js";
import ModalExtendShrink from "./ModalExtendShrink";

const GoogleMapComponent = ({
  setDisablePickButton,
  setLocationEnabled,
  setLocation,
  locationLoading,
  location,
  setPlaceDetailsEnabled,
  placeDetailsEnabled,
  setPlaceDescription,
  height,
  isModalExpand,
  setIsModalExpand,
  t = (text) => text,
  left,
  bottom,
  polygonPaths,
  fromVendor,
  mapmodal,
  zoomToLocationToken,
}) => {
  const theme = useTheme();
  const isSmall = useMediaQuery(theme.breakpoints.down("sm"));
  const [localExpanded, setLocalExpanded] = useState(false);
  const expanded =
    typeof isModalExpand === "boolean" ? isModalExpand : localExpanded;
  const setExpanded =
    typeof setIsModalExpand === "function"
      ? setIsModalExpand
      : setLocalExpanded;
  const containerStyle = {
    width: expanded ? "100vw" : "100%",
    maxHeight: expanded ? "100dvh" : "50dvh",
    height: expanded ? "100dvh" : height ? height : isSmall ? "350px" : "350px",
    paddingBottom: "0px",
  };
  const mapRef = useRef(GoogleMap);
  // Never turn an unset/invalid pin into NaN and hand it to Google Maps as a
  // "current" centre. The config default is a business map centre, not a
  // customer location, so callers must pass a validated pin or nothing.
  const hasValidLocation = isValidLocation(location);
  const center = useMemo(
    () =>
      hasValidLocation
        ? { lat: Number(location.lat), lng: Number(location.lng) }
        : null,
    [hasValidLocation, location?.lat, location?.lng]
  );

  const options = useMemo(
    () => ({
      zoomControl: false,
      streetViewControl: false,
      mapTypeControl: false,
      fullscreenControl: false,
      disableDefaultUI: true,
      styles: theme.palette.mode === "dark" ? darkStyles : grayMapStyle,
    }),
    [theme.palette.mode]
  );

  const { isLoaded } = useJsApiLoader({
    id: "google-map-script",
    googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAP_KEY,
  });

  const [isMounted, setIsMounted] = useState(false);
  const [mapSetup, setMapSetup] = useState(false);
  const [map, setMap] = useState(null);
  const [zoom, setZoom] = useState(polygonPaths ? 9 : 17);
  const [centerPosition, setCenterPosition] = useState(center);
  const [polygonInstance, setPolygonInstance] = useState(null);

  const onLoad = useCallback(function callback(map) {
    setMap(map);
  }, []);

  useEffect(() => setIsMounted(true), []);

  useEffect(() => {
    if (hasValidLocation && placeDetailsEnabled) {
      setCenterPosition(location);
    }
    if (map?.center && mapSetup) {
      setCenterPosition({
        lat: map.center?.lat(),
        lng: map.center?.lng(),
      });
    }
    setIsMounted(true);
  }, [map, mapSetup, placeDetailsEnabled, location, hasValidLocation]);

  const onUnmount = useCallback(function callback(map) {
    setMap(null);
  }, []);

  const handleZoomIn = () => {
    if (zoom <= 21) {
      setZoom((prevZoom) => Math.min(prevZoom + 1));
    }
  };

  const handleZoomOut = () => {
    if (map && zoom >= 1) {
      setZoom((prevZoom) => Math.max(prevZoom - 1));
    }
  };

  // Effect to update polygon instance and adjust map bounds when polygonPaths change
  useEffect(() => {
    if (polygonInstance) {
      polygonInstance.setMap(null); // Remove the old polygon
    }
    if (polygonPaths?.length > 0 && map) {
      const newPolygon = new window.google.maps.Polygon({
        paths: polygonPaths,
        fillColor: "blue",
        fillOpacity: 0.3,
        strokeColor: theme.palette.error.main,
        strokeOpacity: 0.8,
        strokeWeight: 2,
        map,
      });
      setPolygonInstance(newPolygon);

      newPolygon.addListener("click", (e) => {
        if (fromVendor) {
          setMapSetup(false);
          setDisablePickButton?.(false);
          setLocationEnabled?.(true);
          setLocation({
            lat: e.latLng.lat(),
            lng: e.latLng.lng(),
          });
          setCenterPosition({
            lat: e.latLng.lat(),
            lng: e.latLng.lng(),
          });
          setPlaceDetailsEnabled(false);
          setPlaceDescription?.(undefined);
        }
      });

      // Create a LatLngBounds object to fit the polygon
      const bounds = new window.google.maps.LatLngBounds();
      polygonPaths.forEach((path) => {
        bounds.extend(new window.google.maps.LatLng(path.lat, path.lng));
      });

      // Fit the map to the new polygon bounds. In the vendor flow, skip the fit

      const markerInsideNewZone =
        hasValidLocation &&
        bounds.contains(
          new window.google.maps.LatLng(
            Number(location.lat),
            Number(location.lng)
          )
        );
      if (!fromVendor || !markerInsideNewZone) {
        map.fitBounds(bounds);
      }
    }
  }, [polygonPaths, map, fromVendor, location, hasValidLocation]);

  useEffect(() => {
    if (map && hasValidLocation) {
      const lat = Number(location.lat);
      const lng = Number(location.lng);
      const mapCenter = map.getCenter?.();
      const isDragSync =
        mapCenter &&
        Math.abs(mapCenter.lat() - lat) < 0.0001 &&
        Math.abs(mapCenter.lng() - lng) < 0.0001;
      map.panTo({ lat, lng });
      const targetZoom = polygonPaths ? 9 : 17;
      const currentZoom = map.getZoom?.() ?? zoom;
      if (!isDragSync && currentZoom < targetZoom) {
        map.setZoom(targetZoom);
        setZoom(targetZoom);
      }
    }
  }, [map, location, hasValidLocation]);

  useEffect(() => {
    if (!map || !zoomToLocationToken) return;
    const targetZoom = polygonPaths ? 9 : 17;
    if (hasValidLocation) {
      map.panTo({ lat: Number(location.lat), lng: Number(location.lng) });
    }
    map.setZoom(targetZoom);
    setZoom(targetZoom);
  }, [zoomToLocationToken, map, location, hasValidLocation]);

  // Expanding/shrinking resizes the map container; Google Maps leaves the
  // newly exposed area blank until a "resize" event fires. Trigger it after
  // the CSS resize settles and restore the center (resize keeps the old
  // top-left corner otherwise).
  useEffect(() => {
    if (!map) return;
    const id = setTimeout(() => {
      const prevCenter = map.getCenter?.();
      window.google?.maps?.event?.trigger(map, "resize");
      if (prevCenter) map.setCenter(prevCenter);
    }, 200);
    return () => clearTimeout(id);
  }, [expanded, map]);

  // Fail closed: without a validated pin there is no honest centre to show.
  // Render an explicit empty state instead of a NaN centre, a world view, or
  // the old config default. Search / current-location controls live in the
  // parents and remain available so the user can choose a real location.
  if (!hasValidLocation) {
    return (
      <Stack
        alignItems="center"
        justifyContent="center"
        spacing={1}
        sx={{
          width: "100%",
          minHeight: expanded ? "100dvh" : height || "300px",
          px: 2,
          py: 4,
          textAlign: "center",
          borderRadius: "10px",
          backgroundColor: theme.palette.background.default,
        }}
      >
        <Typography variant="body2" color="text.secondary">
          {t(
            "No location selected yet. Search for a place or use your current location to choose one."
          )}
        </Typography>
      </Stack>
    );
  }

  const MapContent = (
    <Stack
      padding="0px"
      sx={{
        boxShadow: expanded ? "none" : "inset 0px 4px 4px rgba(0, 0, 0, 0.1)",
        p: "4px",
        position: "relative",
        width: expanded ? "100vw" : "100%",
        height: expanded ? "100dvh" : "auto",
      }}
    >
      <Stack
        position="absolute"
        zIndex={1}
        left={left ? left : "15px"}
        bottom={bottom ? bottom : "6%"}
        direction="column"
        spacing={1}
      >
        <IconButton
          sx={{
            background: (theme) => theme.palette.neutral[100],
            "&:hover": {
              background: (theme) => alpha(theme.palette.neutral[100], 0.8),
            },
          }}
          padding={{ xs: "3px", sm: "5px" }}
          onClick={handleZoomIn}
          disabled={zoom > 21}
        >
          <AddIcon color="primary" />
        </IconButton>
        <IconButton
          sx={{
            background: (theme) => theme.palette.neutral[100],
            "&:hover": {
              background: (theme) => alpha(theme.palette.neutral[100], 0.8),
            },
          }}
          padding={{ xs: "3px", sm: "5px" }}
          onClick={handleZoomOut}
          disabled={zoom < 1}
        >
          <RemoveIcon color="primary" />
        </IconButton>
      </Stack>
      {/* In mapmodal mode the expand/shrink control lives in MapModal's
          bottom-right control stack (also available in inline fullscreen), so
          the in-map copy is only for standalone consumers. */}
      {!mapmodal && (
        <Stack
          position="absolute"
          zIndex={2}
          sx={{
            right: { xs: "10px", sm: "12px" },
            top: expanded ? { xs: "10px", sm: "12px" } : undefined,
            bottom: expanded
              ? undefined
              : { xs: "20px", sm: "80px", md: "70px" },
          }}
        >
          <ModalExtendShrink
            isModalExpand={expanded}
            setIsModalExpand={setExpanded}
            t={t}
          />
        </Stack>
      )}
      <GoogleMap
        mapContainerStyle={containerStyle}
        center={map ? undefined : center ?? centerPosition}
        onLoad={onLoad}
        zoom={zoom}
        onUnmount={onUnmount}
        onMouseDown={() => {
          setMapSetup(true);
          setDisablePickButton?.(true);
        }}
        onMouseUp={() => {
          setMapSetup(false);
          setDisablePickButton?.(false);
          setLocationEnabled?.(true);
          setLocation({
            lat: map.center?.lat(),
            lng: map.center?.lng(),
          });
          setCenterPosition({
            lat: map.center?.lat(),
            lng: map.center?.lng(),
          });
          setPlaceDetailsEnabled(false);
          setPlaceDescription?.(undefined);
        }}
        onZoomChanged={() => {
          if (map) {
            setLocationEnabled?.(true);
            setLocation({
              lat: map.center?.lat(),
              lng: map.center?.lng(),
            });
            setCenterPosition({
              lat: map.center?.lat(),
              lng: map.center?.lng(),
            });
          }
        }}
        onDragEnd={() => {
          if (map) {
            setMapSetup(false);
            setDisablePickButton?.(false);
            setLocationEnabled?.(true);
            setLocation({
              lat: map.center?.lat(),
              lng: map.center?.lng(),
            });
            setCenterPosition({
              lat: map.center?.lat(),
              lng: map.center?.lng(),
            });
            setPlaceDetailsEnabled(false);
            setPlaceDescription?.(undefined);
          }
        }}
        onClick={(e) => {
          if (fromVendor) {
            setMapSetup(false);
            setDisablePickButton?.(false);
            setLocationEnabled?.(true);
            setLocation({
              lat: e.latLng.lat(),
              lng: e.latLng.lng(),
            });
            setCenterPosition({
              lat: e.latLng.lat(),
              lng: e.latLng.lng(),
            });
            setPlaceDetailsEnabled(false);
            setPlaceDescription?.(undefined);
          }
        }}
        options={options}
      >
        {!locationLoading ? (
          <LocationOnIcon
            aria-hidden="true"
            sx={{
              position: "absolute",
              left: "50%",
              top: "50%",
              transform: "translate(-50%, -100%)",
              fontSize: 52,
              color: "primary.main",
              filter: "drop-shadow(0 2px 2px rgba(0,0,0,.25))",
              pointerEvents: "none",
              zIndex: 3,
            }}
          />
        ) : (
          <Stack
            alignItems="center"
            style={{
              zIndex: 3,
              position: "absolute",
              marginTop: -37,
              marginLeft: -11,
              left: "50%",
              top: "50%",
              minHeight: "300px",
            }}
          >
            <CircularProgress />
          </Stack>
        )}
      </GoogleMap>
    </Stack>
  );

  // In MapModal (`mapmodal`) the parent wrapper itself goes fullscreen when
  // expanded, so render the map INLINE - its search bar and close button float
  // above the map. The old nested <Modal> here sat at MUI's default z-index
  // (1300), *below* MapModal's 1600, so the fullscreen map was hidden behind a
  // white wrapper. Inline also keeps the map instance mounted (no remount →
  // no blank tiles). Other consumers keep the nested-Modal fullscreen.
  return isLoaded ? (
    expanded && !mapmodal ? (
      <Modal open={expanded} onClose={() => setExpanded(false)}>
        <Stack
          sx={{
            width: "100vw",
            height: "100dvh",
            backgroundColor: theme.palette.background.paper,
            outline: "none",
          }}
        >
          {MapContent}
        </Stack>
      </Modal>
    ) : (
      MapContent
    )
  ) : (
    <></>
  );
};

export default function LocationMap(props) {
  const { t } = useTranslation();
  if (!process.env.NEXT_PUBLIC_GOOGLE_MAP_KEY) {
    return (
      <Stack
        role="status"
        alignItems="center"
        justifyContent="center"
        spacing={1.5}
        sx={{
          minHeight: 240,
          p: 3,
          border: "1px solid",
          borderColor: "divider",
          borderRadius: 2,
          bgcolor: "background.default",
          textAlign: "center",
        }}
      >
        <LocationOnIcon sx={{ color: "primary.main", fontSize: 44 }} />
        <Typography fontWeight={600}>{t("Map preview unavailable")}</Typography>
        <Typography color="text.secondary" sx={{ fontSize: 15, maxWidth: 400 }}>
          {t(
            "You can still search for an address above and confirm your location. Pin adjustment is temporarily unavailable."
          )}
        </Typography>
      </Stack>
    );
  }
  return <GoogleMapComponent {...props} />;
}
