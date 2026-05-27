import { Outlet } from "react-router-dom";
import { Box, useMediaQuery, useTheme } from "@mui/material";
import { darkColorConfigs, lightColorConfigs } from "../../configs/colorConfigs.ts";
import sizeConfigs from "../../configs/sizeConfigs.ts";
import Sidebar from "../common/Sidebar.tsx";
import Topbar from "../common/TopBar.tsx";
import { useState, type ReactNode, useEffect } from "react";
import usePageTitle from "../../Routes/PageTitle.tsx";
import { useThemeMode } from "../../contexts/ThemeContext.tsx";

interface MainLayoutProps {
  children?: ReactNode;
}

const MainLayout: React.FC<MainLayoutProps> = ({ children }) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const isTablet = useMediaQuery(theme.breakpoints.between('sm', 'md'));
  const { mode } = useThemeMode();
  const colors = mode === "dark" ? darkColorConfigs : lightColorConfigs;

  const [open, setOpen] = useState(!isMobile);
  const pageTitle = usePageTitle();

  useEffect(() => {
    // Auto-collapse sidebar on mobile devices
    setOpen(!isMobile);
  }, [isMobile]);

  const toggleDrawer = () => {
    setOpen(!open);
  };

  // Calculate sidebar width based on device and open state
  const sidebarWidth = isMobile
    ? 0 // On mobile, sidebar will be overlay, so don't take space in layout
    : (open ? sizeConfigs.sidebar.width : "80px");

  // Calculate content padding based on device size
  const contentPadding = isMobile ? 1 : isTablet ? 2 : 3;

  // Add/remove body overflow when sidebar is open on mobile
  useEffect(() => {
    if (isMobile && open) {
      document.body.classList.add('sidebar-open');
    } else {
      document.body.classList.remove('sidebar-open');
    }

    return () => {
      document.body.classList.remove('sidebar-open');
    };
  }, [isMobile, open]);

  return (
    <Box sx={{ display: 'flex', position: 'relative' }} className={open && isMobile ? 'sidebar-open' : ''}>
      <Topbar
        open={open}
        toggleDrawer={toggleDrawer}
        pageTitle={pageTitle}
        isMobile={isMobile}
      />

      <Box
        component="nav"
        sx={{
          width: sidebarWidth,
          flexShrink: 0,
          zIndex: isMobile ? 1400 : 1100,
          position: isMobile ? 'fixed' : 'relative',
          height: '100%',
          top: 0,
        }}
      >
        <Sidebar open={open} toggleDrawer={toggleDrawer} isMobile={isMobile} />
      </Box>

      {/* Overlay for mobile when sidebar is open */}
      {isMobile && open && (
        <Box
          sx={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            bgcolor: 'rgba(0, 0, 0, 0.5)',
            zIndex: 1300,
          }}
          onClick={toggleDrawer}
        />
      )}

      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: contentPadding,
          paddingTop: "74px", // Add a bit more space for top bar
          width: {
            xs: "100%",
            sm: `calc(100% - ${open ? sizeConfigs.sidebar.width : "80px"})`,
          },
          transition: "width 0.3s ease, margin 0.3s ease",
          backgroundColor: colors.mainBg,
          overflowX: "auto",
          minHeight: "100vh",
          position: 'relative',
        }}
      >
        {children ? children : <Outlet />}
      </Box>
    </Box>
  );
};

export default MainLayout;