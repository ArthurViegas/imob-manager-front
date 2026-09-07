import { ListItemButton, ListItemIcon, Typography } from "@mui/material";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { darkColorConfigs, lightColorConfigs } from "../../configs/colorConfigs";
import { useThemeMode } from "../../contexts/ThemeContext";
import { type RootState } from "../../redux/Store";
import { type RouteType } from "../../Routes/config";

type Props = {
  item: RouteType;
  toggleDrawer?: () => void;
  isMobile?: boolean;
};

const SidebarItem = ({ item, toggleDrawer, isMobile = false }: Props) => {
  const { appState } = useSelector((state: RootState) => state.appState);
  const { mode } = useThemeMode();
  const colors = mode === "dark" ? darkColorConfigs : lightColorConfigs;
  const isActive = appState === item.state;

  const handleClick = () => {
    if (isMobile && toggleDrawer) {
      toggleDrawer();
    }
  };

  return (
    item.sidebarProps && item.path ? (
      <ListItemButton
        component={Link}
        to={item.path}
        onClick={handleClick}
        sx={{
          "&:hover": {
            backgroundColor: colors.sidebar.hoverBg,
            "& .sidebar-icon": { color: colors.sidebar.activeColor },
            "& .sidebar-text": { color: colors.sidebar.activeColor },
          },
          backgroundColor: isActive ? colors.sidebar.activeBg : "unset",
          borderLeft: isActive ? `3px solid ${colors.sidebar.activeColor}` : "3px solid transparent",
          paddingY: "10px",
          paddingX: "21px",
          minHeight: isMobile ? 48 : "auto",
          borderRadius: "0 8px 8px 0",
          mx: "0px",
          transition: "background-color 0.15s ease, border-color 0.15s ease",
        }}
      >
        <ListItemIcon
          className="sidebar-icon"
          sx={{
            color: isActive ? colors.sidebar.activeColor : colors.sidebar.color,
            minWidth: "36px",
            transition: "color 0.15s ease",
          }}
        >
          {item.sidebarProps.icon && item.sidebarProps.icon}
        </ListItemIcon>
        <Typography
          className="sidebar-text"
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
      </ListItemButton>
    ) : null
  );
};

export default SidebarItem;