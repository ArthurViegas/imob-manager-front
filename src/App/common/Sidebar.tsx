import {
  Drawer, List, IconButton, Box, Typography,
  Switch, Avatar, Divider, Tooltip,
} from "@mui/material";
import { X, Moon, Sun, SignOut } from "@phosphor-icons/react";
import { darkColorConfigs, lightColorConfigs } from "../../configs/colorConfigs.ts";
import sizeConfigs from "../../configs/sizeConfigs.ts";
import appRoutes from "../../Routes/AppRoutes.tsx";
import SidebarItem from "./SidebarItem.tsx";
import SidebarItemMb from "./SidebarItemMb.tsx";
import type { RouteType } from "../../Routes/config.ts";
import { Link as RouterLink } from 'react-router-dom';
import logo from '../../assets/logo.jpg';
import { createContext } from "react";
import { useThemeMode } from "../../contexts/ThemeContext.tsx";
import { useAuth } from "../../contexts/AuthContext.tsx";
import { ProfileType } from "../../types/auth.ts";

export const SidebarContext = createContext({
  openMenu: "",
  setOpenMenu: (_menu: string) => {},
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

function getProfileLabel(profileType?: ProfileType): string {
  switch (profileType) {
    case ProfileType.ADMIN: return "Administrador";
    case ProfileType.BROKER: return "Corretor";
    default: return "Usuário";
  }
}

function getInitials(name?: string | null): string {
  if (!name) return "U";
  const parts = name.trim().split(" ");
  if (parts.length === 1) return parts[0][0].toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

const Sidebar: React.FC<SidebarProps> = ({ open, toggleDrawer, isMobile = false }) => {
  const drawerVariant = isMobile ? "temporary" : "permanent";
  const { mode, toggleTheme } = useThemeMode();
  const { user, logout } = useAuth();
  const colors = mode === "dark" ? darkColorConfigs : lightColorConfigs;
  const isDark = mode === "dark";

  const isAdmin = user?.profileType === ProfileType.ADMIN;
  const renderedGroups: string[] = [];
  const flatRoutes = flattenSidebarRoutes(appRoutes).filter(
    (r) => !r.adminOnly || isAdmin,
  );

  // Debug: log routes to console
  console.log('Sidebar routes:', flatRoutes.map(r => ({ path: r.path, displayText: r.sidebarProps?.displayText, adminOnly: r.adminOnly })));

  return (
    <>
      <Drawer
        variant={drawerVariant}
        open={open}
        onClose={isMobile ? toggleDrawer : undefined}
        className={isMobile ? "mobile-sidebar" : ""}
        keepMounted={true}
        sx={{
          width: open ? sizeConfigs.sidebar.width : "80px",
          flexShrink: 0,
          "& .MuiDrawer-paper": {
            width: open ? sizeConfigs.sidebar.width : "80px",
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
              paddingTop: 0,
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
            justifyContent: open ? "space-between" : "center",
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
            src={logo}
            alt="logo"
          />
          {open && isMobile && (
            <IconButton
              onClick={toggleDrawer}
              size="small"
              sx={{ color: colors.sidebar.color }}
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

        {/* ── Footer ── */}
        <Box
          sx={{
            flexShrink: 0,
            borderTop: `1px solid ${colors.sidebar.borderColor}`,
          }}
        >
          {/* Theme toggle */}
          {open ? (
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                px: "16px",
                py: "10px",
                gap: 1,
                cursor: "pointer",
                "&:hover": { backgroundColor: colors.sidebar.hoverBg },
                borderRadius: "8px",
                mx: "8px",
                mt: "8px",
              }}
              onClick={toggleTheme}
            >
              {isDark ? (
                <Moon size={18} color={colors.sidebar.groupLabel} weight="regular" />
              ) : (
                <Sun size={18} color={colors.sidebar.groupLabel} weight="regular" />
              )}
              <Typography
                variant="body2"
                sx={{ flexGrow: 1, color: colors.sidebar.color, fontSize: "0.82rem" }}
              >
                {isDark ? "Modo Escuro" : "Modo Claro"}
              </Typography>
              <Switch
                size="small"
                checked={isDark}
                onChange={toggleTheme}
                onClick={e => e.stopPropagation()}
                sx={{
                  "& .MuiSwitch-switchBase.Mui-checked": { color: "#FF7A18" },
                  "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track": {
                    backgroundColor: "#FF7A18",
                  },
                }}
              />
            </Box>
          ) : (
            <Tooltip title={isDark ? "Modo Escuro" : "Modo Claro"} placement="right">
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "center",
                  py: "10px",
                  cursor: "pointer",
                  "&:hover": { backgroundColor: colors.sidebar.hoverBg },
                  mx: "8px",
                  mt: "8px",
                  borderRadius: "8px",
                }}
                onClick={toggleTheme}
              >
                {isDark ? (
                  <Moon size={20} color={colors.sidebar.groupLabel} weight="regular" />
                ) : (
                  <Sun size={20} color={colors.sidebar.groupLabel} weight="regular" />
                )}
              </Box>
            </Tooltip>
          )}

          {/* User card */}
          <Divider sx={{ borderColor: colors.sidebar.borderColor, mx: "8px", my: "6px" }} />
          {open ? (
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                px: "16px",
                py: "10px",
                gap: "10px",
              }}
            >
              <Avatar
                sx={{
                  width: 32,
                  height: 32,
                  bgcolor: "#FF7A18",
                  fontSize: "0.75rem",
                  fontWeight: 700,
                  flexShrink: 0,
                }}
              >
                {getInitials(user?.name)}
              </Avatar>
              <Box sx={{ overflow: "hidden" }}>
                <Typography
                  variant="body2"
                  sx={{
                    color: colors.sidebar.color,
                    fontWeight: 600,
                    fontSize: "0.82rem",
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  {user?.name || "Usuário"}
                </Typography>
                <Typography
                  variant="caption"
                  sx={{ color: colors.sidebar.groupLabel, fontSize: "0.70rem" }}
                >
                  {getProfileLabel(user?.profileType)}
                </Typography>
              </Box>
            </Box>
          ) : (
            <Tooltip title={user?.name || "Usuário"} placement="right">
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "center",
                  py: "10px",
                }}
              >
                <Avatar
                  sx={{
                    width: 28,
                    height: 28,
                    bgcolor: "#FF7A18",
                    fontSize: "0.68rem",
                    fontWeight: 700,
                  }}
                >
                  {getInitials(user?.name)}
                </Avatar>
              </Box>
            </Tooltip>
          )}

          {/* Logout */}
          <Divider sx={{ borderColor: colors.sidebar.borderColor, mx: "8px", my: "6px" }} />
          {open ? (
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                px: "16px",
                py: "10px",
                mb: "8px",
                gap: 1.5,
                cursor: "pointer",
                borderRadius: "8px",
                mx: "8px",
                "&:hover": { backgroundColor: colors.sidebar.hoverBg },
              }}
              onClick={logout}
            >
              <SignOut size={18} color={colors.sidebar.groupLabel} weight="regular" />
              <Typography
                variant="body2"
                sx={{ color: colors.sidebar.groupLabel, fontSize: "0.82rem" }}
              >
                Sair do Sistema
              </Typography>
            </Box>
          ) : (
            <Tooltip title="Sair do Sistema" placement="right">
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "center",
                  py: "10px",
                  mb: "8px",
                  cursor: "pointer",
                  borderRadius: "8px",
                  mx: "8px",
                  "&:hover": { backgroundColor: colors.sidebar.hoverBg },
                }}
                onClick={logout}
              >
                <SignOut size={20} color={colors.sidebar.groupLabel} weight="regular" />
              </Box>
            </Tooltip>
          )}
        </Box>
      </Drawer>
    </>
  );
};

export default Sidebar;