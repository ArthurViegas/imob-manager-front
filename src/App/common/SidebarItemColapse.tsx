import { Collapse, List, ListItemButton, ListItemIcon, ListItemText, Typography } from "@mui/material";
import { useContext, useEffect, useState } from "react";
import colorConfigs from "../../configs/colorConfigs";
import { type RouteType } from "../../Routes/config";
import ExpandLessOutlinedIcon from '@mui/icons-material/ExpandLessOutlined';
import ExpandMoreOutlinedIcon from '@mui/icons-material/ExpandMoreOutlined';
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

  useEffect(() => {
    if (appState.includes(item.state)) {
      setOpen(true);
    }
  }, [appState, item]);

  // Fechar menu se outro menu for aberto
  useEffect(() => {
    if (openMenu !== item.state && open) {
      setOpen(false);
    }
  }, [openMenu, item.state, open]);

  const handleMenuClick = () => {
    const newOpenState = !open;
    setOpen(newOpenState);

    // Se estiver abrindo este menu, fechar os outros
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
            "&: hover": {
              backgroundColor: colorConfigs.sidebar.hoverBg
            },
            paddingY: "12px",
            paddingX: "24px"
          }}
        >
          <ListItemIcon sx={{
            color: colorConfigs.sidebar.color
          }}>
            {item.sidebarProps.icon && item.sidebarProps.icon}
          </ListItemIcon>
          <ListItemText
            disableTypography
            primary={
              <Typography>
                {item.sidebarProps.displayText}
              </Typography>
            }
          />
          {open ? <ExpandLessOutlinedIcon /> : <ExpandMoreOutlinedIcon />}
        </ListItemButton>
        <Collapse in={open} timeout="auto">
          <List
            sx={{
              backgroundColor: colorConfigs.sidebar.collapsedBg,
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