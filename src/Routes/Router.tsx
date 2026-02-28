import { BrowserRouter, Route, Routes, Navigate } from "react-router-dom";
import { useContext } from "react";
import LoginPage from "../App/pages/Login/Login";
import { routes } from ".";
import MainLayout from "../App/layout/MainLayout";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css"
import { Box, CircularProgress } from "@mui/material";
import { AuthProvider, useAuth } from "../contexts/AuthContext";

const Spinner = () => (
  <Box
    sx={{
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      minHeight: '100vh',
      bgcolor: '#f0f2f5'
    }}
  >
    <CircularProgress />
  </Box>
)

function Router() {
  const Private = ({ children }: any) => {
    const { authenticated, loading } = useAuth();

    if (loading) {
      return <Spinner />
    }
    if (!authenticated) {
      return <Navigate to="/login" />
    }
    return children;
  }

  return (
    <BrowserRouter>
      <AuthProvider>
        <ToastContainer />
        <Routes>
          <Route path="/login" element={<LoginPage />} />

          <Route path="/" element={
            <Private>
              <MainLayout />
            </Private>
          }>
            {routes}
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default Router;