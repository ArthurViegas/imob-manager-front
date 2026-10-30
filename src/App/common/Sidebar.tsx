import {
  Drawer, List, IconButton, Box, Typography,
} from "@mui/material";
import { X } from "@phosphor-icons/react";
import { darkColorConfigs, lightColorConfigs } from "../../configs/colorConfigs.ts";
import sizeConfigs from "../../configs/sizeConfigs.ts";
import appRoutes from "../../Routes/AppRoutes.tsx";
import SidebarItem from "./SidebarItem.tsx";
import SidebarItemMb from "./SidebarItemMb.tsx";
import type { RouteType } from "../../Routes/config.ts";
import { Link as RouterLink } from 'react-router-dom';
import logo from '../../assets/logo.png';
import logoWhite from '../../assets/logo-white.png';
import { createContext, useEffect, useState } from "react";
import { useThemeMode } from "../../contexts/ThemeContext.tsx";
import { useAuth } from "../../contexts/AuthContext.tsx";
import { ProfileType } from "../../types/auth.ts";
import { getAuthHealth } from "../../services/authService.ts";

export const SidebarContext = createContext<{
  openMenu: string;
  setOpenMenu: (menu: string) => void;
}>({
  openMenu: "",
  setOpenMenu: () => {},
});

function flattenSidebarRoutes(routes: RouteType[]): RouteType[] {
  const result: RouteType[] = [];
  for (const route of routes) {
    if (route.sidebarProps) result.push(route);
    if (route.child) result.push(...flattenSidebarRoutes(route.child));
  }
  return result;
}

interface SidebarProps {
  open: boolean;
  toggleDrawer: () => void;
  isMobile?: boolean;
}

const Sidebar: React.FC<SidebarProps> = ({ open, toggleDrawer, isMobile = false }) => {
  const drawerVariant = isMobile ? "temporary" : "permanent";
  const { mode } = useThemeMode();
  const { user } = useAuth();
  const colors = mode === "dark" ? darkColorConfigs : lightColorConfigs;
  const currentLogo = mode === "dark" ? logoWhite : logo;
  const [systemVersion, setSystemVersion] = useState<string | null>(null);
  const [versionLoaded, setVersionLoaded] = useState(false);

  useEffect(() => {
    let isMounted = true;
    getAuthHealth()
      .then(({ version }) => {
        if (!isMounted) return;
        setSystemVersion(version ?? null);
        setVersionLoaded(true);
      })
      .catch(() => {
        if (isMounted) setVersionLoaded(true);
      });
    return () => {
      isMounted = false;
    };
  }, []);

  const isAdmin = user?.profileType === ProfileType.ADMIN || user?.profileType === ProfileType.REGIONAL_MASTER;
  const isStrictAdmin = user?.profileType === ProfileType.ADMIN;
  const renderedGroups: string[] = [];
  const flatRoutes = flattenSidebarRoutes(appRoutes).filter(
    (r) => (!r.adminOnly || isAdmin) && (!r.strictAdminOnly || isStrictAdmin),
  );

  return (
    <>
      <Drawer
        variant={drawerVariant}
        open={open}
        onClose={isMobile ? toggleDrawer : undefined}
        className={isMobile ? "mobile-sidebar" : ""}
        ModalProps={isMobile ? { keepMounted: true } : undefined}
        sx={{
          width: isMobile
            ? sizeConfigs.sidebar.mobileWidth
            : open
              ? sizeConfigs.sidebar.width
              : "80px",
          flexShrink: 0,
          "& .MuiDrawer-paper": {
            width: isMobile
              ? `min(${sizeConfigs.sidebar.mobileWidth}, 85vw)`
              : open
                ? sizeConfigs.sidebar.width
                : "80px",
            boxSizing: "border-box",
            borderRight: `1px solid ${colors.sidebar.borderColor}`,
            backgroundColor: colors.sidebar.bg,
            color: colors.sidebar.color,
            transition: "width 0.3s ease-in-out",
            overflowX: "hidden",
            display: "flex",
            flexDirection: "column",
            zIndex: isMobile ? 1500 : 1100,
            ...(isMobile && {
              height: "100%",
              position: "fixed",
              top: 0,
              paddingTop: "env(safe-area-inset-top, 0px)",
              paddingBottom: "env(safe-area-inset-bottom, 0px)",
              boxShadow: "0 0 24px rgba(0,0,0,0.4)",
            }),
          },
        }}
      >
        {/* ── Logo ── */}
        <Box
          component={RouterLink}
          to="/"
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            position: "relative",
            px: open ? "20px" : "0px",
            py: open ? "20px" : "14px",
            textDecoration: "none",
            flexShrink: 0,
            borderBottom: `1px solid ${colors.sidebar.borderColor}`,
          }}
        >
          <img
            style={{
              height: open ? "48px" : "32px",
              width: "auto",
              objectFit: "contain",
              transition: "height 0.3s ease-in-out",
            }}
            src={currentLogo}
            alt="Portal do Primeiro Imóvel"
          />
          {open && isMobile && (
            <IconButton
              onClick={toggleDrawer}
              size="small"
              sx={{ color: colors.sidebar.color, position: "absolute", right: 8 }}
            >
              <X size={20} />
            </IconButton>
          )}
        </Box>

        {/* ── Nav items (scrollable) ── */}
        {open ? (
          <List disablePadding sx={{ flexGrow: 1, overflowY: "auto", overflowX: "hidden", pt: 1 }}>
            {flatRoutes.map((route, index) => {
              const showGroupLabel =
                route.group && !renderedGroups.includes(route.group);
              if (showGroupLabel) renderedGroups.push(route.group!);

              return (
                <Box key={index}>
                  {showGroupLabel && (
                    <Typography
                      variant="caption"
                      sx={{
                        display: "block",
                        px: "24px",
                        pt: index === 0 ? "8px" : "20px",
                        pb: "6px",
                        color: colors.sidebar.groupLabel,
                        fontWeight: 700,
                        fontSize: "0.68rem",
                        letterSpacing: "0.10em",
                        textTransform: "uppercase",
                        userSelect: "none",
                      }}
                    >
                      {route.group}
                    </Typography>
                  )}
                  <SidebarItem
                    item={route}
                    toggleDrawer={toggleDrawer}
                    isMobile={isMobile}
                  />
                </Box>
              );
            })}
          </List>
        ) : (
          <List disablePadding sx={{ flexGrow: 1, overflowY: "auto", overflowX: "hidden", pt: 1 }}>
            {flatRoutes.map((route, index) => (
              <SidebarItemMb item={route} key={index} toggleDrawer={toggleDrawer} />
            ))}
          </List>
        )}
        <Box
          component="footer"
          sx={{
            flexShrink: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: open ? "flex-start" : "center",
            px: open ? "20px" : 0,
            py: "10px",
            minHeight: 40,
            borderTop: `1px solid ${colors.sidebar.borderColor}`,
            color: colors.sidebar.groupLabel,
          }}
        >
          <Typography variant="caption" sx={{ fontSize: "0.68rem", lineHeight: 1.2, whiteSpace: "nowrap" }}>
            {systemVersion
              ? open ? `Versão ${systemVersion}` : `v${systemVersion}`
              : versionLoaded
                ? open ? 'Versão indisponível' : 'v—'
                : open ? 'Carregando versão…' : 'v…'}
          </Typography>
        </Box>
      </Drawer>
    </>
  );
};

export default Sidebar;