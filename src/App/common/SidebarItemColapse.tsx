import { Collapse, List, ListItemButton, ListItemIcon, ListItemText, Typography } from "@mui/material";
import { useContext, useEffect, useState } from "react";
import { CaretDown, CaretUp } from "@phosphor-icons/react";
import { darkColorConfigs, lightColorConfigs } from "../../configs/colorConfigs";
import { useThemeMode } from "../../contexts/ThemeContext";
import { type RouteType } from "../../Routes/config";
import SidebarItem from "./SidebarItem";
import { useSelector } from "react-redux";
import { type RootState } from "../../redux/Store";
import { SidebarContext } from "./Sidebar";

type Props = {
  item: RouteType;
  toggleDrawer?: () => void;
  isMobile?: boolean;
};

const SidebarItemCollapse = ({ item, toggleDrawer, isMobile = false }: Props) => {
  const [open, setOpen] = useState(false);
  const { appState } = useSelector((state: RootState) => state.appState);
  const { openMenu, setOpenMenu } = useContext(SidebarContext);
  const { mode } = useThemeMode();
  const colors = mode === "dark" ? darkColorConfigs : lightColorConfigs;
  const isActive = appState.includes(item.state);

  useEffect(() => {
    if (appState.includes(item.state)) {
      setOpen(true);
    }
  }, [appState, item]);

  useEffect(() => {
    if (openMenu !== item.state && open) {
      setOpen(false);
    }
  }, [openMenu, item.state, open]);

  const handleMenuClick = () => {
    const newOpenState = !open;
    setOpen(newOpenState);
    if (newOpenState) {
      setOpenMenu(item.state);
    }
  };

  return (
    item.sidebarProps ? (
      <>
        <ListItemButton
          onClick={handleMenuClick}
          sx={{
            "&:hover": {
              backgroundColor: colors.sidebar.hoverBg,
              "& .collapse-icon": { color: colors.sidebar.activeColor },
              "& .collapse-text": { color: colors.sidebar.activeColor },
            },
            backgroundColor: isActive ? colors.sidebar.activeBg : "unset",
            borderLeft: isActive ? `3px solid ${colors.sidebar.activeColor}` : "3px solid transparent",
            paddingY: "10px",
            paddingX: "21px",
            minHeight: isMobile ? 48 : "auto",
            borderRadius: "0 8px 8px 0",
            transition: "background-color 0.15s ease, border-color 0.15s ease",
          }}
        >
          <ListItemIcon
            className="collapse-icon"
            sx={{
              color: isActive ? colors.sidebar.activeColor : colors.sidebar.color,
              minWidth: "36px",
              transition: "color 0.15s ease",
            }}
          >
            {item.sidebarProps.icon && item.sidebarProps.icon}
          </ListItemIcon>
          <ListItemText
            disableTypography
            primary={
              <Typography
                className="collapse-text"
                variant="body2"
                sx={{
                  color: isActive ? colors.sidebar.activeColor : colors.sidebar.color,
                  fontWeight: isActive ? 600 : 400,
                  fontSize: "0.875rem",
                  transition: "color 0.15s ease",
                }}
              >
                {item.sidebarProps.displayText}
              </Typography>
            }
          />
          {open ? (
            <CaretUp size={14} color={colors.sidebar.groupLabel} weight="bold" />
          ) : (
            <CaretDown size={14} color={colors.sidebar.groupLabel} weight="bold" />
          )}
        </ListItemButton>
        <Collapse in={open} timeout="auto">
          <List
            sx={{
              backgroundColor: colors.sidebar.collapsedBg,
              fontSize: "0.82rem",
            }}
          >
            {item.child?.map((route, index) => (
              route.sidebarProps ? (
                route.child ? (
                  <SidebarItemCollapse item={route} key={index} toggleDrawer={toggleDrawer} isMobile={isMobile} />
                ) : (
                  <SidebarItem item={route} key={index} toggleDrawer={toggleDrawer} isMobile={isMobile} />
                )
              ) : null
            ))}
          </List>
        </Collapse>
      </>
    ) : null
  );
};

export default SidebarItemCollapse;