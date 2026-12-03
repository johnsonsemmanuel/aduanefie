import TranslateOutlinedIcon from "@mui/icons-material/TranslateOutlined";
import { safeJsonParse } from "utils/safeJsonParse";
import { getActiveCountry } from "helper-functions/marketZone";
import {
  resolveLanguageOption,
  localePreferenceChange,
} from "utils/localeSelection";
/* eslint-disable jsx-a11y/alt-text */
/* eslint-disable @next/next/no-img-element */
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import {
  Button,
  Grid,
  ListItemIcon,
  MenuItem,
  Stack,
  Typography,
} from "@mui/material";
import React, { useEffect, useRef, useState } from "react";
//import { CustomColouredTypography } from "../styled-components/CustomStyles.style";
import { useTheme } from "@mui/material/styles";
import i18n, { t } from "i18next";
import cookie from "js-cookie";
import { useRouter } from "next/router";
import { toast } from "react-hot-toast";
import { useQueryClient } from "react-query";
import { useDispatch, useSelector } from "react-redux";
import { useSettings } from "../../../../contexts/use-settings";
import {
  setCountryCode,
  setLanguage,
} from "../../../../redux/slices/configData";
import {
  CustomPaperBigCard,
  CustomStackFullWidth,
} from "../../../../styled-components/CustomStyles.style";
import CustomModal from "components/modal";
import { StyledMenu, TopBarButton } from "../../NavBar.style";
import { languageList } from "./languageList";
import { haveRtlLanguages } from "./rtlLanguageList";
import { clearStoredZoneAndLocationOnCountryChange } from "helper-functions/marketZone";

const getValues = (settings) => ({
  direction: settings.direction,
  responsiveFontSizes: settings.responsiveFontSizes,
  theme: settings.theme,
});

const CustomLanguage = ({
  formmobilemenu,
  language,
  countryCode,
  noPaddingRight,
  noText,
}) => {
  const { configData } = useSelector((state) => state.configData);
  const [selectedLanguage, setSelectedLanguage] = useState(null);
  const [openModal, setOpenModal] = useState(false);
  const theme = useTheme();
  // const [language, setLanguage] = useState("");
  const [anchorEl, setAnchorEl] = useState(null);
  const { settings, saveSettings } = useSettings();
  const [values, setValues] = useState(getValues(settings));
  const anchorRef = useRef(null);
  //const { configData } = useSelector((state) => state.configDataSettings);
  const dispatch = useDispatch();
  const router = useRouter();
  const queryClient = useQueryClient();
  useEffect(() => {
    if (typeof window !== "undefined") {
      let languageSetting = safeJsonParse(
        localStorage.getItem("language-setting"),
        "en"
      );
      const isSupported = languageList?.some(
        (item) => item?.languageCode === languageSetting
      );
      const normalized = isSupported ? languageSetting : "en";
      localStorage.setItem("language-setting", JSON.stringify(normalized));
      if (!isSupported) {
        cookie.set("languageSetting", "en");
        dispatch(setLanguage("en"));
        i18n.changeLanguage("en");
        if (settings?.direction !== "ltr") {
          saveSettings({ ...values, direction: "ltr" });
        }
      }
    }
  }, []);

  useEffect(() => {
    if (typeof window !== "undefined") {
      let languageSetting = safeJsonParse(
        localStorage.getItem("language-setting"),
        "en"
      );
      let country = safeJsonParse(
        localStorage.getItem("country"),
        getActiveCountry()
      );
      if (languageSetting) {
        if (country) dispatch(setCountryCode(country));
        dispatch(setLanguage(languageSetting));
        i18n.changeLanguage(languageSetting);
      }
    }
  }, [language]);

  useEffect(() => {
    if (selectedLanguage) {
      setOpenModal(true);
    }
  }, [selectedLanguage]);

  const handleClick = (event) => {
    // i18n.changeLanguage(language)
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  useEffect(() => {
    settings && setValues(getValues(settings));
  }, [settings]);
  const open = Boolean(anchorEl);
  const isRTLLanguage = (value) => {
    return haveRtlLanguages.includes(value);
  };

  const handleChangeLanguage = (lan) => {
    const preference = localePreferenceChange(
      lan,
      countryCode || getActiveCountry()
    );
    if (preference.changeCountry) {
      clearStoredZoneAndLocationOnCountryChange(preference.country);
      dispatch(setCountryCode(preference.country));
      localStorage.setItem("country", JSON.stringify(preference.country));
    }
    dispatch(setLanguage(preference.language));
    cookie.set("languageSetting", preference.language);
    localStorage.setItem(
      "language-setting",
      JSON.stringify(preference.language)
    );

    saveSettings({
      ...values,
      direction: isRTLLanguage(lan?.languageCode) ? "rtl" : "ltr",
    });

    // Switch UI strings in place, then refetch data instead of reloading the page.
    // MainApi reads localStorage["language-setting"] fresh on every request, so
    // invalidated React Query calls re-fire with the new X-localization header.
    i18n.changeLanguage(lan?.languageCode);
    queryClient.invalidateQueries();
    // Re-run getServerSideProps for the current route (reads the languageSetting
    // cookie) via a soft navigation - no full-page reload.
    router.replace(router.asPath, undefined, { scroll: false });

    toast.success(t("Language has been changed"), {
      id: "lan",
    });
    handleClose?.();
  };
  const handleSelection = (lan) => {
    if (!lan.countryCode || lan.countryCode === getActiveCountry())
      handleChangeLanguage(lan);
    else setSelectedLanguage(lan);
  };
  const handleCloseModal = () => {
    setSelectedLanguage(null);
    setOpenModal(false);
  };
  const handleYes = (value) => {
    handleChangeLanguage(value);
    handleCloseModal();
  };

  return (
    <>
      <TopBarButton
        aria-label={t("Language and market")}
        formmobilemenu={formmobilemenu}
        // id="demo-customized-button"
        variant="text"
        size="small"
        aria-controls={open ? "demo-customized-menu" : undefined}
        aria-haspopup="true"
        aria-expanded={open ? "true" : undefined}
        disableElevation
        onClick={handleClick}
        sx={{
          paddingRight: noPaddingRight && "0px",
          ".MuiTypography-body1": {
            transition: "all ease 0.5s",
          },
          "&:hover .MuiTypography-body1": {
            color: theme.palette.primary.main + "!important",
          },
        }}
        startIcon={
          <Stack color={theme.palette.neutral[1000]}>
            <TranslateOutlinedIcon sx={{ fontSize: 20 }} />
          </Stack>
        }
        endIcon={
          <Stack color={theme.palette.neutral[1000]}>
            <KeyboardArrowDownIcon />
          </Stack>
        }
      >
        {!noText && (
          <Typography color={theme.palette.neutral[1000]}>
            {
              resolveLanguageOption(
                languageList,
                language,
                countryCode || getActiveCountry()
              )?.languageName
            }
          </Typography>
        )}
      </TopBarButton>
      <StyledMenu
        disableScrollLock={true}
        id="demo-customized-menu"
        MenuListProps={{
          "aria-labelledby": "demo-customized-button",
        }}
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
      >
        {languageList?.map((lan, index) => (
          <MenuItem
            onClick={() => handleSelection(lan)}
            disableRipple
            key={index}
            sx={{
              "&:hover": {
                backgroundColor: "primary.main",
              },
            }}
          >
            <ListItemIcon>
              {lan.countryFlag ? (
                <img width="20" src={lan.countryFlag} alt="" />
              ) : (
                <TranslateOutlinedIcon fontSize="small" />
              )}
            </ListItemIcon>
            {lan.languageName}
          </MenuItem>
        ))}
      </StyledMenu>
      <CustomModal
        openModal={openModal}
        closeButton
        handleClose={handleCloseModal}
      >
        <CustomPaperBigCard noboxshadow="true" sx={{ width: "100%" }}>
          <CustomStackFullWidth
            spacing={2}
            alignItems="center"
            justifyContent="center"
          >
            <Grid container spacing={2}>
              <Grid item xs={12} align="center">
                <CustomStackFullWidth spacing={1}>
                  <Typography variant="h6">{t("Change market?")}</Typography>
                  <Typography variant="h8">
                    {t(
                      "Changing market clears the previous delivery location."
                    )}
                  </Typography>
                </CustomStackFullWidth>
              </Grid>
              <Grid item xs={12}>
                <CustomStackFullWidth
                  direction="row"
                  alignItems="center"
                  justifyContent="center"
                  spacing={2}
                >
                  <Button
                    sx={{ maxWidth: "200px" }}
                    variant="outlined"
                    fullWidth
                    onClick={handleCloseModal}
                  >
                    {t("No")}
                  </Button>
                  <Button
                    sx={{ maxWidth: "200px" }}
                    fullWidth
                    variant="contained"
                    onClick={() => handleYes(selectedLanguage)}
                  >
                    {t("Yes")}
                  </Button>
                </CustomStackFullWidth>
              </Grid>
            </Grid>
          </CustomStackFullWidth>
        </CustomPaperBigCard>
      </CustomModal>
    </>
  );
};

CustomLanguage.propTypes = {};

export default CustomLanguage;
