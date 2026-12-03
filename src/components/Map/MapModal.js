import { normalizePlaceSuggestions } from "utils/normalizePlaceSuggestions";
import React, { memo, useEffect, useState } from "react";
import {
  Alert,
  Autocomplete,
  Backdrop,
  Button,
  IconButton,
  Modal,
  Skeleton,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import {
  CustomBoxWrapper,
  LocationView,
  PrimaryButton,
  WrapperCurrentLocationPick,
} from "./map.style";
import { SearchLocationTextField } from "../landing-page/hero-section/HeroSection.style";
import UseCurrentLocation from "./UseCurrentLocation";
import PanelHeader from "components/common/PanelHeader";
import {
  CustomBoxFullWidth,
  CustomStackFullWidth,
  CustomTypographyGray,
} from "src/styled-components/CustomStyles.style";
import RoomIcon from "@mui/icons-material/Room";
import { useTranslation } from "react-i18next";
import useGetAutocompletePlace from "../../api-manage/hooks/react-query/google-api/usePlaceAutoComplete";
import useGetGeoCode from "../../api-manage/hooks/react-query/google-api/useGetGeoCode";
import useGetZoneId from "../../api-manage/hooks/react-query/google-api/useGetZone";
import useGetPlaceDetails from "../../api-manage/hooks/react-query/google-api/useGetPlaceDetails";
import { useDispatch, useSelector } from "react-redux";
import GoogleMapComponent from "./GoogleMapComponent";
import toast from "react-hot-toast";
import "simplebar-react/dist/simplebar.min.css";
import SimpleBar from "simplebar-react";

import { useRouter } from "next/router";
import { ModuleSelection } from "../landing-page/hero-section/module-selection";
import { useGeolocated } from "react-geolocated";
import { module_select_success } from "src/utils/toasterMessages";
import { setWishList } from "src/redux/slices/wishList";
import { useWishListGet } from "src/api-manage/hooks/react-query/wish-list/useWishListGet";
import { getToken } from "src/helper-functions/getToken";
import ModalExtendShrink from "./ModalExtendShrink";
import { getCurrentModuleType } from "helper-functions/getCurrentModuleType";
import { useGetWishList } from "api-manage/hooks/react-query/rental-wishlist/useGetWishlist";
import { isValidLocation } from "helper-functions/validLocation";

const MapModal = ({
  open,
  handleClose,
  locationLoading,
  toparcel,
  handleLocation,
  disableAutoFocus,
  fromReceiver,
  fromStore,
  selectedLocation,
  fromparcel,
  onLocationSaved,
}) => {
  const router = useRouter();
  const theme = useTheme();

  const isXSmall = useMediaQuery(theme.breakpoints.down("sm"));
  const { t } = useTranslation();
  const [searchKey, setSearchKey] = useState("");
  const [enabled, setEnabled] = useState(false);
  const [geoLocationEnable, setGeoLocationEnable] = useState(true);
  const [predictions, setPredictions] = useState([]);
  const [placeDetailsEnabled, setPlaceDetailsEnabled] = useState(false);
  const [locationEnabled, setLocationEnabled] = useState(false);
  const [placeId, setPlaceId] = useState("");
  const [placeDescription, setPlaceDescription] = useState(undefined);
  // The configured default_location is a business map centre, not a customer
  // pin. Start empty unless the caller supplied a validated location.
  const [location, setLocation] = useState(
    isValidLocation(selectedLocation) ? selectedLocation : null
  );
  const { selectedModule } = useSelector((state) => state.utilsData);
  const [zoneId, setZoneId] = useState(undefined);
  const [isLoadingCurrentLocation, setLoadingCurrentLocation] = useState(false);
  const [currentLocation, setCurrentLocation] = useState({});
  const [rerenderMap, setRerenderMap] = useState(false);
  const [zoomToLocationToken, setZoomToLocationToken] = useState(0);
  const [zoneIdEnabled, setZoneIdEnabled] = useState(true);
  const [loadingAuto, setLoadingAuto] = useState(false);
  const [isDisablePickButton, setDisablePickButton] = useState(false);
  const [isModalExpand, setIsModalExpand] = useState(false);
  const [currentLocationValue, setCurrentLactionValue] = useState({
    description: null,
  });
  const [openModuleSelection, setOpenModuleSelection] = useState(false);
  const { data: places, isLoading: placesIsLoading } = useGetAutocompletePlace(
    searchKey,
    enabled
  );

  const dispatch = useDispatch();
  const {
    coords,
    isGeolocationAvailable,
    isGeolocationEnabled,
    positionError,
    getPosition,
  } = useGeolocated({
    positionOptions: {
      enableHighAccuracy: false,
      maximumAge: 60 * 1000,
      timeout: 10 * 1000,
    },
    userDecisionTimeout: 10 * 1000,
    suppressLocationOnMount: true,
    isOptimisticGeolocationEnabled: false,
  });

  useEffect(() => {
    setPredictions(normalizePlaceSuggestions(places));
  }, [places]);
  const { data: geoCodeResults, refetch: refetchCurrentLocation } =
    useGetGeoCode(location, geoLocationEnable);
  useEffect(() => {
    if (geoCodeResults) {
      setCurrentLactionValue({
        description: geoCodeResults?.results?.[0]?.formatted_address,
      });
    } else {
      setCurrentLactionValue({
        description: "",
      });
    }
  }, [geoCodeResults]);

  // Reflect the resolved address in the search input - fires on initial
  // geocode, after picking a suggestion (which triggers a new geocode),
  // after dragging the pin, and after the "use current location" button.
  useEffect(() => {
    const desc = currentLocationValue?.description;
    if (desc) setSearchKey(desc);
  }, [currentLocationValue?.description]);
  const {
    data: zoneData,
    error: errorLocation,
    isLoading,
  } = useGetZoneId(location, zoneIdEnabled);
  useEffect(() => {
    if (typeof window !== "undefined") {
      if (zoneData) {
        setZoneId(zoneData?.zone_id);
      }
      if (!zoneData) {
        setZoneId(undefined);
      }
    }
  }, [zoneData]);
  const successHandler = () => {
    setLoadingAuto(false);
  };

  const {
    isFetching: isLoading2,
    data: placeDetails,
    isError: placeDetailsError,
  } = useGetPlaceDetails(placeId, placeDetailsEnabled, successHandler);
  //

  useEffect(() => {
    // place-api-details answers 200 with `{ error: { … } }` for a place id
    // Google no longer recognises. That body is truthy but carries no
    // `location`, and writing it here parks `location` as `{lat: undefined}`
    // - which keeps the Pick/Discover button disabled with no way to recover.
    const candidate = {
      lat: placeDetails?.location?.latitude,
      lng: placeDetails?.location?.longitude,
    };
    if (isValidLocation(candidate)) {
      setLocation(candidate);
    }
  }, [placeDetails]);
  useEffect(() => {
    if (placeDescription) {
      setCurrentLocation(placeDescription);
    }
  }, [placeDescription]);
  useEffect(() => {
    if (coords) {
      setCurrentLocation({
        lat: coords.latitude,
        lng: coords.longitude,
      });
    }
  }, []);

  const handleLocationSelection = (value) => {
    setPlaceId(value?.place_id);
    setPlaceDescription(value?.description);
  };
  const handleLocationSet = (values) => {
    setLocation(values);
  };

  // get module from localstorage
  const moduleType = getCurrentModuleType();
  const onSuccessHandler = (response) => {
    dispatch(setWishList(response));
  };
  const { refetch: wishlistRefetch } = useWishListGet(
    {},
    false,
    onSuccessHandler
  );
  const { refetch: rentalWishlistRefetch } = useGetWishList(onSuccessHandler);
  const handlePickLocationOnClick = () => {
    if (zoneId && geoCodeResults && isValidLocation(location)) {
      if (getToken()) {
        if (moduleType === "rental") {
          rentalWishlistRefetch();
        } else {
          wishlistRefetch();
        }
      }
      if (fromReceiver !== "1" && toparcel !== "1") {
        localStorage.setItem("zoneid", zoneId);
      }
      if (fromReceiver !== "1" && toparcel !== "1") {
        localStorage.setItem(
          "location",
          geoCodeResults?.results?.[0]?.formatted_address
        );
        localStorage.setItem("currentLatLng", JSON.stringify(location));
        document.cookie =
          "aduanefie_location_set=1; path=/; max-age=31536000; SameSite=Lax";
      } else {
        toast.success(t("New location has been set."));
      }

      onLocationSaved?.(
        location,
        geoCodeResults?.results?.[0]?.formatted_address
      );
      if (toparcel === "1") {
        handleLocation(
          location,
          geoCodeResults?.results?.[0]?.formatted_address
        );
        handleClose();
      } else {
        if (fromStore) {
          if (fromparcel) {
            localStorage.setItem(
              "location",
              geoCodeResults?.results?.[0]?.formatted_address
            );
            localStorage.setItem("currentLatLng", JSON.stringify(location));
            handleClose();
          } else {
            window.location.reload();
            handleClose();
          }
        } else {
          // Location-first flow: always let the user confirm/choose their module
          // right after picking or changing their delivery/trade location.
          setOpenModuleSelection(true);
        }
      }
    }
  };

  const handleCloseModuleModal = (item) => {
    setOpenModuleSelection(false);
    handleClose?.();
  };

  return (
    <>
      <Modal
        open={open && !openModuleSelection}
        aria-labelledby="location-dialog-title"
        onClose={handleClose}
        disableEnforceFocus={openModuleSelection}
        closeAfterTransition
        slots={{ backdrop: Backdrop }}
        slotProps={{
          backdrop: {
            timeout: 500,
          },
        }}
        // CustomModal (used by GetLocationAlert + others) pins itself at
        // zIndex: 1500. Sit above that so the map isn't covered by the
        // dialog that opened it.
        sx={{ zIndex: 1600 }}
      >
        <CustomBoxWrapper
          role="dialog"
          aria-modal="true"
          aria-labelledby="location-dialog-title"
          expand={isModalExpand ? "true" : "false"}
          sx={{
            display: openModuleSelection ? "none" : "inherit",
            padding: isModalExpand ? 0 : { xs: "15px", md: "1.5rem" },
            borderRadius: isModalExpand ? "0px" : { xs: "8px", md: "20px" },
            minHeight: "400px",
            // Fullscreen when expanded: pin to the viewport so width/height 100%
            // actually fills. A plain `position: relative` box wouldn't expand
            // reliably. Collapsed keeps the centered dialog from map.style.
            ...(isModalExpand
              ? {
                  position: "fixed",
                  inset: 0,
                  width: "100%",
                  height: "100%",
                  maxWidth: "none",
                  transform: "none",
                  m: 0,
                }
              : {}),
            maxHeight: "95dvh",
            overflowY: "auto",
          }}
        >
          <PanelHeader
            title={t("Choose your location")}
            titleId="location-dialog-title"
            onClose={handleClose}
          />
          <CustomStackFullWidth spacing={2}>
            <SimpleBar
              style={{
                maxHeight: isModalExpand ? "70dvh" : "60dvh",
                paddingRight: isModalExpand ? "0px" : "15px",
              }}
            >
              <Typography color="text.secondary" sx={{ fontSize: 15, mb: 1.5 }}>
                {t(
                  "Search for an address, then adjust the pin to check delivery availability."
                )}
              </Typography>
              <CustomStackFullWidth
                sx={{
                  position: "relative",
                  width: "100%",
                  zIndex: 2,
                  mb: 1.5,
                }}
              >
                {loadingAuto ? (
                  <Skeleton width="100%" height="40px" variant="rectangular" />
                ) : (
                  <Autocomplete
                    fullWidth
                    freeSolo
                    id="map-location-search"
                    getOptionLabel={(option) =>
                      typeof option === "string"
                        ? option
                        : option?.description || ""
                    }
                    // Server-side suggestions: skip MUI's client-side
                    // substring filter so backend results render as-is.
                    filterOptions={(x) => x}
                    options={predictions || []}
                    onChange={(event, value) => {
                      if (value) {
                        if (typeof value === "string") {
                          if (!predictions?.[0]) return;
                          setLoadingAuto(true);
                          handleLocationSelection(predictions[0]);
                        } else {
                          handleLocationSelection(value);
                        }
                      }
                      setPlaceDetailsEnabled(true);
                    }}
                    // Controlled input - without this, the input text snaps
                    // back to `currentLocationValue.description` (geocoded
                    // address) whenever it resolves, swallowing the user's
                    // typing. `searchKey` is the source of truth here.
                    inputValue={searchKey}
                    onInputChange={(event, newInputValue, reason) => {
                      if (reason === "reset") return;
                      setSearchKey(newInputValue);
                      setEnabled(!!newInputValue);
                    }}
                    clearOnBlur={false}
                    value={currentLocationValue}
                    loading={placesIsLoading}
                    loadingText={t("Search suggestions are loading...")}
                    // The parent Modal pins itself at zIndex 1600. MUI's
                    // Autocomplete popper defaults to theme.zIndex.modal
                    // (1300), so the suggestion dropdown was rendering
                    // BEHIND the modal - visible in the DOM but hidden
                    // from view. Float it above the modal.
                    slotProps={{ popper: { sx: { zIndex: 1700 } } }}
                    componentsProps={{
                      popper: { sx: { zIndex: 1700 } },
                    }}
                    renderInput={(params) => (
                      <SearchLocationTextField
                        sx={{
                          borderRadius: "4px",
                          border: (theme) =>
                            `1px solid ${theme.palette.neutral[200]}`,
                          "& .MuiOutlinedInput-root": {
                            minHeight: "48px",
                          },
                        }}
                        frommap="true"
                        label={t("Search location")}
                        {...params}
                        placeholder={t("Search location")}
                        onChange={(event) => {
                          setSearchKey(event.target.value);
                          if (event.target.value) {
                            setEnabled(true);
                          } else {
                            setEnabled(false);
                          }
                        }}
                        onKeyPress={(e) => {
                          if (e.key === "Enter") {
                            setSearchKey(e.target.value);
                          }
                        }}
                      />
                    )}
                  />
                )}
              </CustomStackFullWidth>
              {placeDetailsError && (
                <Alert severity="warning" sx={{ mb: 1 }}>
                  {t(
                    "This address could not be located. Please choose another search result."
                  )}
                </Alert>
              )}
              <CustomBoxFullWidth
                sx={{
                  mt: isModalExpand ? 0 : 1,
                  color: (theme) => theme.palette.neutral[1000],
                  p: isModalExpand ? 0 : "5px",
                  position: "relative",
                }}
              >
                {/* Address bar hidden in fullscreen - expanded view keeps only
                    the map, search bar, and close button. */}
                {!isModalExpand && (
                  <LocationView>
                    {geoCodeResults?.results?.length > 0 ? (
                      <>
                        <RoomIcon fontSize="small" color="primary" />
                        <Typography>
                          {geoCodeResults?.results?.[0]?.formatted_address}
                        </Typography>
                      </>
                    ) : (
                      <Typography variant="body2" color="text.secondary">
                        {isValidLocation(location)
                          ? t("Resolving the address for your selected pin...")
                          : t(
                              "Search for a place or use your current location to choose a location."
                            )}
                      </Typography>
                    )}
                  </LocationView>
                )}
                {isValidLocation(location) ? (
                  <GoogleMapComponent
                    mapmodal
                    setDisablePickButton={setDisablePickButton}
                    setLocationEnabled={setLocationEnabled}
                    setLocation={handleLocationSet}
                    setCurrentLocation={setCurrentLocation}
                    locationLoading={locationLoading}
                    location={location}
                    setPlaceDetailsEnabled={setPlaceDetailsEnabled}
                    placeDetailsEnabled={placeDetailsEnabled}
                    locationEnabled={locationEnabled}
                    setPlaceDescription={setPlaceDescription}
                    isModalExpand={isModalExpand}
                    setIsModalExpand={setIsModalExpand}
                    zoomToLocationToken={zoomToLocationToken}
                  />
                ) : (
                  <CustomStackFullWidth
                    alignItems="center"
                    justifyContent="center"
                    sx={{
                      minHeight: "300px",
                    }}
                  >
                    <CustomTypographyGray nodefaultfont="true">
                      {t(
                        "Choose a location by searching above or using your current location."
                      )}
                    </CustomTypographyGray>
                  </CustomStackFullWidth>
                )}
                <WrapperCurrentLocationPick
                  alignItems="center"
                  isXSmall={isXSmall}
                  spacing={{ xs: 1, md: 2 }}
                >
                  <ModalExtendShrink
                    isModalExpand={isModalExpand}
                    setIsModalExpand={setIsModalExpand}
                    t={t}
                  />
                  <UseCurrentLocation
                    setLoadingCurrentLocation={setLoadingCurrentLocation}
                    setLocationEnabled={setLocationEnabled}
                    setLocation={setLocation}
                    coords={coords}
                    refetchCurrentLocation={refetchCurrentLocation}
                    setRerenderMap={setRerenderMap}
                    isLoadingCurrentLocation={isLoadingCurrentLocation}
                    isGeolocationEnabled={isGeolocationEnabled}
                    isGeolocationAvailable={isGeolocationAvailable}
                    positionError={positionError}
                    getPosition={getPosition}
                    fromMapModal={true}
                    onZoomRequest={() =>
                      setZoomToLocationToken((prev) => prev + 1)
                    }
                  />
                </WrapperCurrentLocationPick>
              </CustomBoxFullWidth>
            </SimpleBar>
            {/* Footer actions hidden in fullscreen - the shrink control on the
                map returns to the normal view to pick the location. */}
            {
              <CustomStackFullWidth
                alignItems="center"
                justifyContent="flex-end"
                direction={{ xs: "column", md: "row" }}
                sx={{
                  gap: "1rem",
                  paddingInlineEnd: "1rem",
                  width: "100%",
                }}
              >
                <Button
                  onClick={handleClose}
                  variant="outlined"
                  sx={{
                    width: { xs: "100%", md: "auto" }, // 👈 full width only mobile
                    minWidth: { md: "150px" },
                    minHeight: 44,
                  }}
                >
                  {t("Cancel")}
                </Button>

                {errorLocation?.response?.data ? (
                  <Alert severity="warning" sx={{ width: "100%" }}>
                    {t(
                      "Delivery is unavailable at this location. Try another address or adjust the pin."
                    )}
                  </Alert>
                ) : (
                  <>
                    {!isLoading &&
                      geoCodeResults?.results?.[0]?.formatted_address &&
                      !zoneId && (
                        <Typography
                          color="error"
                          sx={{ fontSize: "14px", textAlign: "center" }}
                        >
                          {t("Sorry, we are not available in this area yet.")}
                        </Typography>
                      )}
                    <Button
                      disabled={
                        isLoading2 ||
                        isLoading ||
                        !isValidLocation(location) ||
                        !geoCodeResults?.results?.[0]?.formatted_address ||
                        !zoneId
                      }
                      variant="contained"
                      sx={{
                        width: { xs: "100%", md: "auto" }, // 👈 full width only mobile
                        minHeight: 44,
                        minWidth: { md: "150px" },
                      }}
                      onClick={() => handlePickLocationOnClick()}
                    >
                      {t(isLoading2 ? "Finding address…" : "Confirm location")}
                    </Button>
                  </>
                )}
              </CustomStackFullWidth>
            }
          </CustomStackFullWidth>
        </CustomBoxWrapper>
      </Modal>
      {openModuleSelection && (
        <ModuleSelection
          location={currentLocation}
          closeModal={handleCloseModuleModal}
          disableAutoFocus={disableAutoFocus}
          zoneId={zoneId}
        />
      )}
    </>
  );
};

export default memo(MapModal);
