import { BrowserRouter, Route, Routes, Navigate, useLocation } from "react-router-dom";
import LoginPage from "../App/pages/Login/Login";
import LeadAcceptancePage from "../App/pages/LeadAcceptance/LeadAcceptance";
import PrimeiroAcesso from "../App/pages/PrimeiroAcesso/PrimeiroAcesso";
import CadastroCompartilhado from "../App/pages/CadastroCompartilhado/CadastroCompartilhado";
import { routes } from ".";
import MainLayout from "../App/layout/MainLayout";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css"
import { Box, CircularProgress } from "@mui/material";
import { AuthProvider, useAuth } from "../contexts/AuthContext";
import { ThemeModeProvider, useThemeMode } from "../contexts/ThemeContext";
import { ConfigProvider, App as AntApp, theme as antdTheme } from "antd";
import ptBR from "antd/locale/pt_BR";
import type { ReactNode } from "react";

const Spinner = () => (
  <Box
    sx={{
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      minHeight: '100vh',
    }}
  >
    <CircularProgress />
  </Box>
)

const AntdConfigBridge = ({ children }: { children: ReactNode }) => {
  const { mode } = useThemeMode();
  const isDark = mode === 'dark';

  return (
    <ConfigProvider
      locale={ptBR}
      theme={{
        algorithm: isDark ? antdTheme.darkAlgorithm : antdTheme.defaultAlgorithm,
        token: {
          colorPrimary: '#FF7A18',
          colorBgBase: isDark ? '#080C1A' : '#F7F7F7',
          colorBgContainer: isDark ? '#0D1126' : '#FFFFFF',
          colorBgElevated: isDark ? '#141830' : '#FFFFFF',
          colorBorder: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.12)',
          colorBorderSecondary: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.06)',
          colorSplit: isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.06)',
          colorText: isDark ? '#E6ECFF' : '#1A1A2E',
          colorTextSecondary: isDark ? '#6B7599' : '#9AA5C0',
          borderRadius: 8,
          fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
        },
        components: {
          Table: {
            headerBg: isDark ? '#111529' : undefined,
            rowHoverBg: isDark ? 'rgba(255,122,24,0.06)' : undefined,
          },
          Descriptions: {
            labelBg: isDark ? '#111529' : undefined,
          },
          Modal: {
            contentBg: isDark ? '#0D1126' : '#FFFFFF',
            headerBg: isDark ? '#0D1126' : '#FFFFFF',
          },
          Message: { zIndexPopup: 9999 },
          Notification: { zIndexPopup: 9999 },
          Tooltip: {
            zIndexPopup: 9999,
            ...(isDark
              ? {
                  colorBgSpotlight: '#1B2240',
                  colorTextLightSolid: '#E6ECFF',
                }
              : {}),
          },
        },
      }}
    >
      <AntApp>{children}</AntApp>
    </ConfigProvider>
  );
};

function Router() {
  const Private = ({ children }: any) => {
    const { authenticated, loading } = useAuth();
    const location = useLocation();

    if (loading) {
      return <Spinner />
    }
    if (!authenticated) {
      const redirect = encodeURIComponent(location.pathname + location.search);
      return <Navigate to={`/login?redirect=${redirect}`} replace />
    }
    return children;
  }

  return (
    <BrowserRouter>
      <ThemeModeProvider>
        <AntdConfigBridge>
          <AuthProvider>
            <ToastContainer />
            <Routes>
              <Route path="/login" element={<LoginPage />} />
              <Route path="/primeiro-acesso" element={<PrimeiroAcesso />} />
              <Route path="/cadastro-compartilhado" element={<CadastroCompartilhado />} />
              <Route path="/leads/aceite/:id" element={
                <Private>
                  <LeadAcceptancePage />
                </Private>
              } />

              <Route path="/" element={
                <Private>
                  <MainLayout />
                </Private>
              }>
                {routes}
              </Route>
              
            </Routes>
          </AuthProvider>
        </AntdConfigBridge>
      </ThemeModeProvider>
    </BrowserRouter>
  );
}

export default Router;