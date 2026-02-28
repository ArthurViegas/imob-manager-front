import { ListItemButton, ListItemIcon } from "@mui/material";
import { useSelector } from "react-redux";
import colorConfigs from "../../configs/colorConfigs";
import type { RouteType } from "../../Routes/config";
import type { RootState } from "../../redux/Store";

type Props = {
  item: RouteType;
  toggleDrawer: () => void;
};

const SidebarItem = ({ item, toggleDrawer }: Props) => {
  const { appState } = useSelector((state: RootState) => state.appState);

  return (
    item.sidebarProps && item.path ? (
      <ListItemButton
        onClick={toggleDrawer}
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
      </ListItemButton>
    ) : null
  );
};

export default SidebarItem;