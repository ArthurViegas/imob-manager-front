import { AppBar, Toolbar, Typography, IconButton, Menu, MenuItem, Box, Divider } from "@mui/material";
import { useState } from 'react';
import { darkColorConfigs, lightColorConfigs } from "../../configs/colorConfigs";
import sizeConfigs from "../../configs/sizeConfigs";
import MenuIcon from '@mui/icons-material/Menu';
import AccountCircle from '@mui/icons-material/AccountCircle';
import ContentCopy from '@mui/icons-material/ContentCopy';
import { useNavigate } from 'react-router-dom';
import { useAuth } from "../../contexts/AuthContext";
import { ProfileType } from "../../types/auth";
import { useThemeMode } from "../../contexts/ThemeContext";
import { useUiFeedback } from "../../hooks/useUiFeedback";
import { useHeaderControls } from "../../contexts/HeaderControlsContext";

interface AppBarProps {
  open: boolean;
  toggleDrawer: () => void;
  pageTitle: string;
  isMobile?: boolean;
}

const Topbar: React.FC<AppBarProps> = ({ open, toggleDrawer, pageTitle, isMobile = false }) => {
  const { logout, user, tenant, token } = useAuth();
  const [auth, setAuth] = useState(true);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const { mode } = useThemeMode();
  const colors = mode === "dark" ? darkColorConfigs : lightColorConfigs;
  const navigate = useNavigate();
  const ui = useUiFeedback();
  const isDev = import.meta.env.DEV;
  const { controls } = useHeaderControls();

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
          {controls.periodSelector}
          {controls.refreshButton}
          {tenant && (
            <Box sx={{
              textAlign: 'right',
              mr: 1,
              maxWidth: 220,
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis'
            }}>
              <Typography variant="subtitle2" sx={{ fontWeight: 600, lineHeight: 1.2 }}>
                {tenant.organizationName}
              </Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                {tenant.organizationSlug}
              </Typography>
            </Box>
          )}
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
                  <AccountCircle />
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
                  <MenuItem onClick={() => { navigate("/alterar-senha"); handleClose(); }}>
                    Alterar Senha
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