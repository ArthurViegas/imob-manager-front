import { Drawer, List, Stack, Toolbar, IconButton, Box } from "@mui/material";
import CloseIcon from '@mui/icons-material/Close';
import colorConfigs from "../../configs/colorConfigs.ts";
import sizeConfigs from "../../configs/sizeConfigs.ts";
import appRoutes from "../../Routes/AppRoutes.tsx";
import SidebarItem from "./SidebarItem.tsx";
import SidebarItemCollapse from "./SidebarItemColapse.tsx";
import SidebarItemMb from "./SidebarItemMb.tsx";
import { Link as RouterLink } from 'react-router-dom';
import logo from '../../assets/logo.jpg';
import { createContext, useState } from "react";

// Criar um contexto para controlar qual menu está aberto
export const SidebarContext = createContext({
  openMenu: "",
  setOpenMenu: (menu: string) => { }
});

interface SidebarProps {
  open: boolean;
  toggleDrawer: () => void;
  isMobile?: boolean;
}

const Sidebar: React.FC<SidebarProps> = ({ open, toggleDrawer, isMobile = false }) => {
  const drawerVariant = isMobile ? "temporary" : "permanent";
  const [openMenu, setOpenMenu] = useState("");

  return (
    <SidebarContext.Provider value={{ openMenu, setOpenMenu }}>
      <Drawer
        variant={drawerVariant}
        open={open}
        onClose={isMobile ? toggleDrawer : undefined}
        className={isMobile ? 'mobile-sidebar' : ''}
        keepMounted={true}
        sx={{
          width: open ? sizeConfigs.sidebar.width : "80px",
          flexShrink: 0,
          "& .MuiDrawer-paper": {
            width: open ? sizeConfigs.sidebar.width : "80px",
            boxSizing: "border-box",
            borderRight: "0px",
            backgroundColor: colorConfigs.sidebar.bg,
            color: colorConfigs.sidebar.color,
            transition: "width 0.3s ease-in-out",
            overflowX: "hidden",
            zIndex: isMobile ? 1500 : 1100,
            ...(isMobile && {
              height: '100%',
              position: 'fixed',
              top: 0,
              paddingTop: 0,
              boxShadow: '0 0 10px rgba(0, 0, 0, 0.2)'
            })
          }
        }}
      >
        {open ? (
          <List disablePadding>
            <Box
              className="sidebar-logo-container"
              sx={{
                ...(isMobile && {
                  marginTop: 0,
                  paddingTop: 0,
                  position: 'relative',
                  zIndex: 1500
                })
              }}
            >
              <Toolbar
                component={RouterLink}
                to="/"
                sx={{
                  minHeight: isMobile ? '64px' : 'auto',
                  ...(isMobile && {
                    marginTop: 0,
                    paddingTop: 0,
                  })
                }}
              >
                <Stack
                  sx={{
                    width: "100%",
                    padding: isMobile ? "10px" : "25px 20px",
                    transition: "all 0.3s ease-in-out"
                  }}
                  direction="row"
                  justifyContent="space-between"
                  alignItems="center"
                >
                  <img
                    style={{
                      height: isMobile ? "40px" : "100px",
                      width: "auto",
                      objectFit: "contain",
                      transition: "all 0.3s ease-in-out"
                    }}
                    src={logo}
                    alt='logo'
                  />
                  {isMobile && (
                    <IconButton onClick={toggleDrawer} sx={{ mr: 1 }}>
                      <CloseIcon />
                    </IconButton>
                  )}
                </Stack>
              </Toolbar>
            </Box>
            {appRoutes.map((route:any, index:any) => (
              route.sidebarProps ? (
                route.child ? (
                  <SidebarItemCollapse item={route} key={index} toggleDrawer={toggleDrawer} isMobile={isMobile} />
                ) : (
                  <SidebarItem item={route} key={index} toggleDrawer={toggleDrawer} isMobile={isMobile} />
                )
              ) : null
            ))}
          </List>
        ) : (
          <List disablePadding>
            <Toolbar component={RouterLink} to="/">
              <Stack
                sx={{
                  width: "100%",
                  padding: "10px",
                  transition: "all 0.3s ease-in-out"
                }}
                direction="row"
                justifyContent="center"
                alignItems="center"
              >
                <img
                  style={{
                    height: "40px",
                    width: "auto",
                    objectFit: "contain",
                    transition: "all 0.3s ease-in-out"
                  }}
                  src={logo}
                  alt='logo'
                />
              </Stack>
            </Toolbar>
            {appRoutes.map((route:any, index:any) => (
              route.sidebarProps ? (
                <SidebarItemMb item={route} key={index} toggleDrawer={toggleDrawer} />
              ) : null
            ))}
          </List>
        )}
      </Drawer>
    </SidebarContext.Provider>
  );
};

export default Sidebar;