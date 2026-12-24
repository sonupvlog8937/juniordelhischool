import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Box } from '@mui/material';
import Navbar from './utility components/app bar/Navbar';
import Footer from './utility components/footer/Footer';
import { FloatingActions } from './components/shared/PublicUi';

export default function Client() {
  const location = useLocation();
  const isAuthPage =
    location.pathname === '/login' ||
    location.pathname === '/register' ||
    location.pathname === '/forgot-password';

  useEffect(() => {
    if (!location.hash) {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [location.pathname, location.hash]);

  return (
    <>
      <Navbar />
      <Box
        component="main"
        sx={{
          minHeight: isAuthPage ? 'auto' : 'calc(100vh - 105px)',
          backgroundColor: '#FFFFFF',
        }}
      >
        <Outlet />
      </Box>
      {!isAuthPage && <Footer />}
      {!isAuthPage && <FloatingActions />}
    </>
  );
}
