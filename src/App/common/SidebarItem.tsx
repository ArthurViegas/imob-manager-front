import { ListItemButton, ListItemIcon } from "@mui/material";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import colorConfigs from "../../configs/colorConfigs";
import { type RootState } from "../../redux/Store";
import { type RouteType } from "../../Routes/config";

type Props = {
  item: RouteType;
  toggleDrawer?: () => void;
  isMobile?: boolean;
};

const SidebarItem = ({ item, toggleDrawer, isMobile = false }: Props) => {
  const { appState } = useSelector((state: RootState) => state.appState);

  const handleClick = () => {
    // Close sidebar on mobile when an item is clicked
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
          "&: hover": {
            backgroundColor: colorConfigs.sidebar.hoverBg
          },
          backgroundColor: appState === item.state ? colorConfigs.sidebar.activeBg : "unset",
          paddingY: "12px",
          paddingX: "24px"
        }}
      >
        <ListItemIcon sx={{
          color: colorConfigs.sidebar.color
        }}>
          {item.sidebarProps.icon && item.sidebarProps.icon}
        </ListItemIcon>
        {item.sidebarProps.displayText}
      </ListItemButton>
    ) : null
  );
};

export default SidebarItem;