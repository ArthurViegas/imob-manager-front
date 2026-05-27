import { ListItemButton, ListItemIcon, Tooltip } from "@mui/material";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { darkColorConfigs, lightColorConfigs } from "../../configs/colorConfigs";
import { useThemeMode } from "../../contexts/ThemeContext";
import type { RouteType } from "../../Routes/config";
import type { RootState } from "../../redux/Store";

type Props = {
  item: RouteType;
  toggleDrawer: () => void;
};

const SidebarItemMb = ({ item, toggleDrawer }: Props) => {
  const { appState } = useSelector((state: RootState) => state.appState);
  const { mode } = useThemeMode();
  const colors = mode === "dark" ? darkColorConfigs : lightColorConfigs;
  const isActive = appState === item.state || appState.startsWith(item.state + ".");

  if (!item.sidebarProps) return null;

  const button = (
    <ListItemButton
      component={item.path ? Link : "div"}
      to={item.path}
      onClick={item.path ? toggleDrawer : undefined}
      sx={{
        justifyContent: "center",
        "&:hover": {
          backgroundColor: colors.sidebar.hoverBg,
          "& .mb-icon": { color: colors.sidebar.activeColor },
        },
        backgroundColor: isActive ? colors.sidebar.activeBg : "unset",
        borderLeft: isActive ? `3px solid ${colors.sidebar.activeColor}` : "3px solid transparent",
        paddingY: "12px",
        paddingX: "0px",
        transition: "background-color 0.15s ease, border-color 0.15s ease",
      }}
    >
      <ListItemIcon
        className="mb-icon"
        sx={{
          color: isActive ? colors.sidebar.activeColor : colors.sidebar.color,
          minWidth: "unset",
          justifyContent: "center",
          transition: "color 0.15s ease",
        }}
      >
        {item.sidebarProps.icon && item.sidebarProps.icon}
      </ListItemIcon>
    </ListItemButton>
  );

  return (
    <Tooltip title={item.sidebarProps.displayText} placement="right">
      {button}
    </Tooltip>
  );
};

export default SidebarItemMb;