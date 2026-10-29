import { AppBar, Toolbar, Typography, IconButton, Menu, MenuItem, Box, Divider, Popover, Tooltip, ListItemIcon } from "@mui/material";
import { useEffect, useState } from 'react';
import { darkColorConfigs, lightColorConfigs } from "../../configs/colorConfigs";
import sizeConfigs from "../../configs/sizeConfigs";
import MenuIcon from '@mui/icons-material/Menu';
import ContentCopy from '@mui/icons-material/ContentCopy';
import CheckIcon from '@mui/icons-material/Check';
import { Moon, Sun } from '@phosphor-icons/react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from "../../contexts/AuthContext";
import { ProfileType } from "../../types/auth";
import { useThemeMode } from "../../contexts/ThemeContext";
import { useUiFeedback } from "../../hooks/useUiFeedback";
import { useHeaderControls } from "../../contexts/HeaderControlsContext";
import { Avatar } from '../components/management';
import { getAvailableOrganizations } from '../../services/authService';
import type { AvailableOrganization } from '../../types/region';

interface AppBarProps {
  open: boolean;
  toggleDrawer: () => void;
  pageTitle: string;
  isMobile?: boolean;
}

const Topbar: React.FC<AppBarProps> = ({ open, toggleDrawer, pageTitle, isMobile = false }) => {
  const { logout, user, tenant, token, switchOrganization } = useAuth();
  const [auth] = useState(true);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [tenantAnchor, setTenantAnchor] = useState<null | HTMLElement>(null);
  const [orgMenuAnchor, setOrgMenuAnchor] = useState<null | HTMLElement>(null);
  const [availableOrganizations, setAvailableOrganizations] = useState<AvailableOrganization[]>([]);
  const [isSwitchingOrganization, setIsSwitchingOrganization] = useState(false);
  const { mode, toggleTheme } = useThemeMode();
  const colors = mode === "dark" ? darkColorConfigs : lightColorConfigs;
  const navigate = useNavigate();
  const ui = useUiFeedback();
  const isDev = import.meta.env.DEV;
  const { controls } = useHeaderControls();

  const isRegionalMaster = user?.profileType === ProfileType.REGIONAL_MASTER;

  useEffect(() => {
    if (!isRegionalMaster) {
      setAvailableOrganizations([]);
      return;
    }
    let isMounted = true;
    getAvailableOrganizations()
      .then((orgs) => {
        if (isMounted) setAvailableOrganizations(orgs);
      })
      .catch(() => {
        if (isMounted) setAvailableOrganizations([]);
      });
    return () => {
      isMounted = false;
    };
  }, [isRegionalMaster]);

  const canSwitchOrganization = isRegionalMaster && availableOrganizations.length > 1;

  const handleOrgMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setOrgMenuAnchor(event.currentTarget);
  };

  const handleOrgMenuClose = () => {
    setOrgMenuAnchor(null);
  };

  const handleSwitchOrganization = async (organizationId: string) => {
    handleOrgMenuClose();
    if (organizationId === tenant?.organizationId) return;
    setIsSwitchingOrganization(true);
    try {
      await switchOrganization(organizationId);
      window.location.reload();
    } catch {
      ui.error('Não foi possível trocar de organização.');
      setIsSwitchingOrganization(false);
    }
  };

  const handleLogout = () => {
    logout();
  }

  const handleMenu = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleCopyToken = () => {
    if (token) {
      const bearerToken = `Bearer ${token}`;
      navigator.clipboard.writeText(bearerToken).then(() => {
        ui.success('Token copiado para a área de transferência');
      }).catch(() => {
        ui.error('Erro ao copiar token');
      });
    }
    handleClose();
  };

  // Função para formatar o perfil do usuário
  const getProfileLabel = (profileType?: ProfileType): string => {
    switch (profileType) {
      case ProfileType.ADMIN:
        return 'Administrador'
      case ProfileType.BROKER:
        return 'Corretor'
      case ProfileType.REGIONAL_MASTER:
        return 'Master Regional'
      default:
        return 'Usuário'
    }
  }

  return (
    <AppBar
      position="fixed"
      className={open ? 'sidebar-open' : ''}
      sx={{
        width: isMobile
          ? "100%"
          : open
            ? `calc(100% - ${sizeConfigs.sidebar.width})`
            : "calc(100% - 80px)",
        ml: isMobile ? 0 : open ? sizeConfigs.sidebar.width : "80px",
        boxShadow: "unset",
        backgroundColor: colors.topbar.bg,
        color: colors.topbar.color,
        transition: "width 0.3s ease, margin-left 0.3s ease",
        zIndex: isMobile && open ? 1200 : 1300,
        paddingTop: isMobile ? "env(safe-area-inset-top, 0px)" : 0,
      }}
    >
      <Toolbar sx={{
        padding: isMobile ? '0 8px' : '0 16px',
        minHeight: { xs: '56px', sm: '64px' }
      }}>
        <IconButton
          edge="start"
          color="inherit"
          aria-label="open drawer"
          onClick={toggleDrawer}
          className="menu-button"
          sx={{
            marginRight: isMobile ? '8px' : '36px',
            display: isMobile && open ? 'none' : 'flex',
          }}
        >
          <MenuIcon />
        </IconButton>
        <Typography
          variant={isMobile ? "subtitle1" : "h6"}
          noWrap
          sx={{
            flexGrow: 1,
            width: isMobile ? "auto" : "500px",
            fontSize: isMobile ? "1rem" : "1.25rem",
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap"
          }}
        >
          {pageTitle}
        </Typography>

        <Box sx={{
          display: "flex",
          justifyContent: "flex-end",
          alignItems: "center",
          gap: 2,
          ml: "auto"
        }}>
          {!isMobile && (
            <>
              {controls.periodSelector}
              {controls.refreshButton}
            </>
          )}
          {tenant && isMobile ? (
            <>
              <Box
                component="button"
                onClick={canSwitchOrganization ? handleOrgMenuOpen : (e: React.MouseEvent<HTMLElement>) => setTenantAnchor(e.currentTarget)}
                aria-label={`Organização: ${tenant.organizationName}${canSwitchOrganization ? ' (clique para trocar)' : ''}`}
                disabled={isSwitchingOrganization}
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  minWidth: 44,
                  minHeight: 44,
                  px: 1,
                  borderRadius: '8px',
                  border: `1px solid ${colors.topbar.color}33`,
                  background: 'transparent',
                  color: 'inherit',
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                }}
              >
                <Typography variant="subtitle2" sx={{ fontWeight: 700, lineHeight: 1 }}>
                  {tenant.organizationName
                    .trim()
                    .split(/\s+/)
                    .slice(0, 2)
                    .map((w: string) => w[0].toUpperCase())
                    .join('')}
                </Typography>
              </Box>
              {!canSwitchOrganization && (
                <Popover
                  open={Boolean(tenantAnchor)}
                  anchorEl={tenantAnchor}
                  onClose={() => setTenantAnchor(null)}
                  anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                  transformOrigin={{ vertical: 'top', horizontal: 'right' }}
                >
                  <Box sx={{ p: 2, maxWidth: 260 }}>
                    <Typography variant="subtitle2" sx={{ fontWeight: 600, lineHeight: 1.2 }}>
                      {tenant.organizationName}
                    </Typography>
                    <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                      {tenant.organizationSlug}
                    </Typography>
                  </Box>
                </Popover>
              )}
            </>
          ) : tenant && (
            <Box
              component={canSwitchOrganization ? 'button' : 'div'}
              onClick={canSwitchOrganization ? handleOrgMenuOpen : undefined}
              aria-label={canSwitchOrganization ? `Organização: ${tenant.organizationName} (clique para trocar)` : undefined}
              disabled={canSwitchOrganization ? isSwitchingOrganization : undefined}
              sx={{
                textAlign: 'right',
                mr: 1,
                maxWidth: 220,
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                background: 'transparent',
                border: 'none',
                color: 'inherit',
                fontFamily: 'inherit',
                cursor: canSwitchOrganization ? 'pointer' : 'default',
              }}
            >
              <Typography variant="subtitle2" sx={{ fontWeight: 600, lineHeight: 1.2 }}>
                {tenant.organizationName}
              </Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                {tenant.organizationSlug}
              </Typography>
            </Box>
          )}
          {canSwitchOrganization && (
            <Menu
              anchorEl={orgMenuAnchor}
              open={Boolean(orgMenuAnchor)}
              onClose={handleOrgMenuClose}
              anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
              transformOrigin={{ vertical: 'top', horizontal: 'right' }}
            >
              <MenuItem disabled sx={{ opacity: '1 !important' }}>
                <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600 }}>
                  Trocar organização
                </Typography>
              </MenuItem>
              <Divider />
              {availableOrganizations.map((org) => (
                <MenuItem
                  key={org.id}
                  selected={org.isCurrent}
                  onClick={() => handleSwitchOrganization(org.id)}
                >
                  {org.isCurrent && (
                    <ListItemIcon>
                      <CheckIcon fontSize="small" />
                    </ListItemIcon>
                  )}
                  <Typography variant="body2" sx={{ fontWeight: org.isCurrent ? 600 : 400 }}>
                    {org.name}
                  </Typography>
                </MenuItem>
              ))}
            </Menu>
          )}
          {/* Theme toggle */}
          <Tooltip title={mode === "dark" ? "Ativar modo claro" : "Ativar modo escuro"} placement="bottom">
            <IconButton
              aria-label={mode === "dark" ? "Ativar modo claro" : "Ativar modo escuro"}
              onClick={toggleTheme}
              color="inherit"
              size={isMobile ? "medium" : "small"}
              sx={{ width: isMobile ? 48 : 44, height: isMobile ? 48 : 44 }}
            >
              {mode === "dark" ? <Moon size={20} weight="regular" /> : <Sun size={20} weight="regular" />}
            </IconButton>
          </Tooltip>
          {auth && (
            <>
              <div>
                <IconButton
                  size={isMobile ? "medium" : "large"}
                  aria-label="usuario"
                  aria-controls="menu-appbar"
                  aria-haspopup="true"
                  onClick={handleMenu}
                  color="inherit"
                >
                  <Avatar name={user?.name} photoUrl={user?.photoUrl ?? undefined} size={isMobile ? 36 : 40} />
                </IconButton>
                <Menu
                  id="menu-appbar"
                  anchorEl={anchorEl}
                  anchorOrigin={{
                    vertical: 'top',
                    horizontal: 'right',
                  }}
                  keepMounted
                  transformOrigin={{
                    vertical: 'top',
                    horizontal: 'right',
                  }}
                  open={Boolean(anchorEl)}
                  onClose={handleClose}
                >
                  {/* Informações do usuário */}
                  <MenuItem sx={{ 
                    opacity: 1, 
                    cursor: 'default',
                    '&:hover': { backgroundColor: 'transparent' },
                    flexDirection: 'column',
                    alignItems: 'flex-start',
                    minHeight: 'auto',
                    py: 1
                  }}>
                    <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'text.primary' }}>
                      {user?.name || 'Usuário'}
                    </Typography>
                    <Typography variant="caption" sx={{ color: 'text.secondary', mt: 0.5 }}>
                      {getProfileLabel(user?.profileType)}
                    </Typography>
                  </MenuItem>
                  <Divider />
                  {isDev && (
                    <MenuItem onClick={handleCopyToken}>
                      <ContentCopy sx={{ mr: 1 }} fontSize="small" />
                      Copiar Token
                    </MenuItem>
                  )}
                  <MenuItem onClick={() => { navigate("/editar-perfil"); handleClose(); }}>
                    Editar Perfil
                  </MenuItem>
                  <MenuItem onClick={() => { handleLogout(); handleClose(); }}>
                    Sair
                  </MenuItem>
                </Menu>
              </div>
            </>
          )}
        </Box>
      </Toolbar>
    </AppBar>
  );
};

export default Topbar;