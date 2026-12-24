import { useContext, useState } from 'react';
import {
  AppBar,
  Avatar,
  Box,
  Button,
  Container,
  Divider,
  Drawer,
  IconButton,
  Menu,
  MenuItem,
  Toolbar,
  Tooltip,
  Typography,
  alpha,
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import CloseIcon from '@mui/icons-material/Close';
import PhoneIcon from '@mui/icons-material/Phone';
import EmailIcon from '@mui/icons-material/Email';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import LoginIcon from '@mui/icons-material/Login';
import DashboardIcon from '@mui/icons-material/Dashboard';
import LogoutIcon from '@mui/icons-material/Logout';
import HowToRegIcon from '@mui/icons-material/HowToReg';
import { Link, useLocation } from 'react-router-dom';
import { AuthContext } from '../../../context/AuthContext';
import { BRAND_TOKENS, NAV_LINKS, SCHOOL_INFO } from '../../data/schoolData';
import { RainbowBar } from '../../components/shared/PublicUi';

const { R, COLORS, DISPLAY_FONT } = BRAND_TOKENS;

export default function Navbar() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [anchorElUser, setAnchorElUser] = useState(null);
  const { authenticated, user } = useContext(AuthContext);
  const location = useLocation();

  const dashboardPath = user?.role ? `/${user.role.toLowerCase()}` : '/school';

  const isActive = (to) => {
    if (to === '/') return location.pathname === '/' || location.pathname === '/home';
    return location.pathname.startsWith(to);
  };

  return (
    <>
      <AppBar
        position="sticky"
        elevation={0}
        sx={{
          bgcolor: '#FFFFFF',
          color: COLORS.ink,
          borderBottom: `1px solid ${COLORS.border}`,
          zIndex: 1100,
        }}
      >
        {/* Top Utility Strip (sm+) */}
        <Box
          sx={{
            display: { xs: 'none', sm: 'block' },
            bgcolor: COLORS.dark,
            color: '#F8FAFC',
            fontSize: '0.73rem',
          }}
        >
          <Container maxWidth="xl" sx={{ px: { sm: 2.5, lg: 5 } }}>
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                py: 0.65,
                gap: 2,
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2.5, minWidth: 0 }}>
                <Box
                  sx={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 0.6,
                    color: '#E2E8F0',
                    whiteSpace: 'nowrap',
                  }}
                >
                  <LocationOnIcon sx={{ fontSize: 14, color: COLORS.yellow }} />
                  <Box component="span" sx={{ fontWeight: 500 }}>
                    {SCHOOL_INFO.address}
                  </Box>
                </Box>
                <Box
                  sx={{
                    display: { xs: 'none', lg: 'inline-flex' },
                    alignItems: 'center',
                    gap: 0.6,
                    color: COLORS.yellow,
                    fontWeight: 700,
                    fontFamily: 'monospace',
                    letterSpacing: '0.04em',
                    whiteSpace: 'nowrap',
                  }}
                >
                  Code: {SCHOOL_INFO.schoolCode}
                </Box>
                <Box
                  component="a"
                  href={SCHOOL_INFO.emailLink}
                  sx={{
                    display: { xs: 'none', md: 'inline-flex' },
                    alignItems: 'center',
                    gap: 0.6,
                    color: '#CBD5E1',
                    textDecoration: 'none',
                    '&:hover': { color: COLORS.yellow },
                    whiteSpace: 'nowrap',
                  }}
                >
                  <EmailIcon sx={{ fontSize: 14, color: '#38BDF8' }} />
                  {SCHOOL_INFO.email}
                </Box>
              </Box>

              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexShrink: 0 }}>
                <Box
                  component="a"
                  href={SCHOOL_INFO.phoneLink}
                  sx={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 0.5,
                    color: '#FFFFFF',
                    fontWeight: 700,
                    textDecoration: 'none',
                    '&:hover': { color: COLORS.yellow },
                  }}
                >
                  <PhoneIcon sx={{ fontSize: 13.5, color: '#4ADE80' }} />
                  {SCHOOL_INFO.phoneDisplay}
                </Box>
                <Box
                  component={Link}
                  to="/admissions"
                  sx={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    px: 1.25,
                    py: 0.25,
                    bgcolor: COLORS.yellow,
                    color: COLORS.ink,
                    borderRadius: R,
                    fontWeight: 800,
                    fontSize: '0.67rem',
                    letterSpacing: '0.06em',
                    textTransform: 'uppercase',
                    textDecoration: 'none',
                    '&:hover': { bgcolor: '#F5C400' },
                  }}
                >
                  Admissions Open {SCHOOL_INFO.session}
                </Box>
              </Box>
            </Box>
          </Container>
        </Box>

        <RainbowBar height={3} />

        {/* Main Navigation Bar */}
        <Container maxWidth="xl" sx={{ px: { xs: 1.5, sm: 2.5, lg: 5 } }}>
          <Toolbar
            disableGutters
            sx={{
              justifyContent: 'space-between',
              minHeight: { xs: 58, md: 68 },
              gap: 1.5,
            }}
          >
            {/* Official Wide JDS Logo */}
            <Box
              component={Link}
              to="/"
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1.2,
                textDecoration: 'none',
                flexShrink: 0,
              }}
            >
              <Box
                component="img"
                src={SCHOOL_INFO.logo}
                alt={`${SCHOOL_INFO.fullName} Logo`}
                sx={{
                  height: { xs: 34, sm: 40, md: 46 },
                  width: 'auto',
                  maxWidth: { xs: 195, sm: 245, md: 280 },
                  objectFit: 'contain',
                  display: 'block',
                }}
              />
            </Box>

            {/* Desktop Nav Links */}
            <Box
              sx={{
                display: { xs: 'none', lg: 'flex' },
                alignItems: 'center',
                gap: 3,
              }}
            >
              {NAV_LINKS.map((item) => {
                const active = isActive(item.to);
                return (
                  <Box
                    key={item.label}
                    component={Link}
                    to={item.to}
                    sx={{
                      position: 'relative',
                      py: 0.75,
                      textDecoration: 'none',
                      fontFamily: DISPLAY_FONT,
                      fontWeight: active ? 700 : 600,
                      fontSize: '0.88rem',
                      color: active ? item.color : COLORS.ink,
                      transition: 'color 0.2s ease',
                      '&:hover': { color: item.color },
                      '&::after': {
                        content: '""',
                        position: 'absolute',
                        left: 0,
                        right: 0,
                        bottom: 0,
                        height: '3px',
                        bgcolor: item.color,
                        transform: active ? 'scaleX(1)' : 'scaleX(0)',
                        transformOrigin: 'left',
                        transition: 'transform 0.22s ease',
                      },
                      '&:hover::after': { transform: 'scaleX(1)' },
                    }}
                  >
                    {item.label}
                  </Box>
                );
              })}
            </Box>

            {/* Desktop Action Buttons */}
            <Box
              sx={{
                display: { xs: 'none', md: 'flex' },
                alignItems: 'center',
                gap: 1.25,
                flexShrink: 0,
              }}
            >
              <Button
                component={Link}
                to="/admissions"
                variant="contained"
                disableElevation
                startIcon={<HowToRegIcon sx={{ fontSize: 16 }} />}
                sx={{
                  borderRadius: R,
                  bgcolor: COLORS.red,
                  color: '#FFFFFF',
                  fontWeight: 700,
                  fontSize: '0.8rem',
                  textTransform: 'none',
                  px: 2,
                  py: 0.85,
                  '&:hover': { bgcolor: COLORS.redDark },
                }}
              >
                Apply Now
              </Button>

              {!authenticated ? (
                <Button
                  component={Link}
                  to="/login"
                  variant="outlined"
                  startIcon={<LoginIcon sx={{ fontSize: 16 }} />}
                  sx={{
                    borderRadius: R,
                    borderWidth: '1.5px',
                    borderColor: COLORS.green,
                    color: COLORS.green,
                    fontWeight: 700,
                    fontSize: '0.8rem',
                    textTransform: 'none',
                    px: 2,
                    py: 0.78,
                    '&:hover': {
                      borderWidth: '1.5px',
                      bgcolor: COLORS.green,
                      color: '#FFFFFF',
                      borderColor: COLORS.green,
                    },
                  }}
                >
                  Portal Login
                </Button>
              ) : (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Button
                    component={Link}
                    to={dashboardPath}
                    variant="contained"
                    disableElevation
                    startIcon={<DashboardIcon sx={{ fontSize: 16 }} />}
                    sx={{
                      borderRadius: R,
                      bgcolor: COLORS.green,
                      color: '#FFFFFF',
                      fontWeight: 700,
                      fontSize: '0.8rem',
                      textTransform: 'none',
                      px: 2,
                      py: 0.85,
                      '&:hover': { bgcolor: COLORS.greenDark },
                    }}
                  >
                    Dashboard
                  </Button>
                  <Tooltip title="Account">
                    <IconButton
                      onClick={(e) => setAnchorElUser(e.currentTarget)}
                      sx={{ p: 0, borderRadius: R, border: `2px solid ${COLORS.green}` }}
                    >
                      <Avatar
                        alt={user?.name || 'User'}
                        src={user?.avatar}
                        sx={{
                          width: 34,
                          height: 34,
                          borderRadius: '0px',
                          bgcolor: COLORS.green,
                          fontSize: '0.85rem',
                          fontWeight: 700,
                        }}
                      >
                        {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
                      </Avatar>
                    </IconButton>
                  </Tooltip>
                  <Menu
                    anchorEl={anchorElUser}
                    open={Boolean(anchorElUser)}
                    onClose={() => setAnchorElUser(null)}
                    anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                    transformOrigin={{ vertical: 'top', horizontal: 'right' }}
                    slotProps={{
                      paper: {
                        sx: {
                          borderRadius: R,
                          mt: 1,
                          minWidth: 185,
                          border: `1px solid ${COLORS.border}`,
                        },
                      },
                    }}
                  >
                    <Box sx={{ px: 2, py: 1 }}>
                      <Typography sx={{ fontSize: '0.84rem', fontWeight: 700 }}>
                        {user?.name || 'User'}
                      </Typography>
                      <Typography
                        sx={{
                          fontSize: '0.72rem',
                          color: COLORS.muted,
                          textTransform: 'capitalize',
                        }}
                      >
                        {user?.role?.toLowerCase()}
                      </Typography>
                    </Box>
                    <Divider />
                    <MenuItem
                      component={Link}
                      to={dashboardPath}
                      onClick={() => setAnchorElUser(null)}
                      sx={{ fontSize: '0.82rem', gap: 1.25 }}
                    >
                      <DashboardIcon sx={{ fontSize: 18, color: COLORS.green }} />
                      Dashboard
                    </MenuItem>
                    <MenuItem
                      component={Link}
                      to="/logout"
                      onClick={() => setAnchorElUser(null)}
                      sx={{ fontSize: '0.82rem', gap: 1.25, color: COLORS.red }}
                    >
                      <LogoutIcon sx={{ fontSize: 18, color: COLORS.red }} />
                      Logout
                    </MenuItem>
                  </Menu>
                </Box>
              )}
            </Box>

            {/* Mobile Controls */}
            <Box
              sx={{
                display: { xs: 'flex', lg: 'none' },
                alignItems: 'center',
                gap: 0.75,
                flexShrink: 0,
              }}
            >
              <IconButton
                component="a"
                href={SCHOOL_INFO.phoneLink}
                aria-label="Call Junior Delhi School"
                size="small"
                sx={{
                  display: { xs: 'inline-flex', md: 'none' },
                  borderRadius: R,
                  bgcolor: COLORS.green,
                  color: '#FFFFFF',
                  p: 0.85,
                  '&:hover': { bgcolor: COLORS.greenDark },
                }}
              >
                <PhoneIcon sx={{ fontSize: 18 }} />
              </IconButton>

              <IconButton
                aria-label="Open menu"
                onClick={() => setDrawerOpen(true)}
                size="small"
                sx={{
                  borderRadius: R,
                  border: `1.5px solid ${COLORS.border}`,
                  color: COLORS.ink,
                  p: 0.75,
                  '&:hover': { borderColor: COLORS.green, bgcolor: COLORS.greenSoft },
                }}
              >
                <MenuIcon sx={{ fontSize: 22 }} />
              </IconButton>
            </Box>
          </Toolbar>
        </Container>
      </AppBar>

      {/* Mobile Navigation Drawer */}
      <Drawer
        anchor="right"
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        PaperProps={{
          sx: {
            width: { xs: '84vw', sm: 320 },
            maxWidth: 340,
            borderRadius: '0px',
            bgcolor: '#FFFFFF',
          },
        }}
      >
        <RainbowBar height={4} />
        <Box
          sx={{
            p: 2,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderBottom: `1px solid ${COLORS.border}`,
          }}
        >
          <Box
            component="img"
            src={SCHOOL_INFO.logo}
            alt={SCHOOL_INFO.fullName}
            sx={{ height: 34, width: 'auto', maxWidth: 210, objectFit: 'contain' }}
          />
          <IconButton
            onClick={() => setDrawerOpen(false)}
            size="small"
            sx={{ borderRadius: R, border: `1px solid ${COLORS.border}` }}
          >
            <CloseIcon fontSize="small" />
          </IconButton>
        </Box>

        <Box sx={{ p: 1.5, display: 'flex', flexDirection: 'column', gap: 0.5 }}>
          {NAV_LINKS.map((item) => {
            const active = isActive(item.to);
            return (
              <Box
                key={item.label}
                component={Link}
                to={item.to}
                onClick={() => setDrawerOpen(false)}
                sx={{
                  px: 2,
                  py: 1.35,
                  borderRadius: R,
                  textDecoration: 'none',
                  fontFamily: DISPLAY_FONT,
                  fontWeight: 700,
                  fontSize: '0.96rem',
                  color: active ? item.color : COLORS.ink,
                  bgcolor: active ? alpha(item.color, 0.08) : 'transparent',
                  borderLeft: `4px solid ${active ? item.color : 'transparent'}`,
                  '&:hover': { bgcolor: alpha(item.color, 0.08), borderLeftColor: item.color },
                }}
              >
                {item.label}
              </Box>
            );
          })}
        </Box>

        <Divider sx={{ my: 1 }} />

        <Box sx={{ p: 2, display: 'flex', flexDirection: 'column', gap: 1.25 }}>
          <Button
            component={Link}
            to="/admissions"
            onClick={() => setDrawerOpen(false)}
            variant="contained"
            fullWidth
            disableElevation
            startIcon={<HowToRegIcon />}
            sx={{
              borderRadius: R,
              bgcolor: COLORS.red,
              color: '#FFFFFF',
              fontWeight: 700,
              py: 1.1,
              textTransform: 'none',
              '&:hover': { bgcolor: COLORS.redDark },
            }}
          >
            Apply for Admission
          </Button>
          <Button
            component="a"
            href={SCHOOL_INFO.phoneLink}
            variant="contained"
            fullWidth
            disableElevation
            startIcon={<PhoneIcon />}
            sx={{
              borderRadius: R,
              bgcolor: COLORS.green,
              color: '#FFFFFF',
              fontWeight: 700,
              py: 1.1,
              textTransform: 'none',
              '&:hover': { bgcolor: COLORS.greenDark },
            }}
          >
            Call {SCHOOL_INFO.phoneDisplay}
          </Button>
          {!authenticated ? (
            <Button
              component={Link}
              to="/login"
              onClick={() => setDrawerOpen(false)}
              variant="outlined"
              fullWidth
              startIcon={<LoginIcon />}
              sx={{
                borderRadius: R,
                borderWidth: '1.5px',
                borderColor: COLORS.dark,
                color: COLORS.dark,
                fontWeight: 700,
                py: 1,
                textTransform: 'none',
              }}
            >
              Portal Login
            </Button>
          ) : (
            <>
              <Button
                component={Link}
                to={dashboardPath}
                onClick={() => setDrawerOpen(false)}
                variant="outlined"
                fullWidth
                startIcon={<DashboardIcon />}
                sx={{
                  borderRadius: R,
                  borderColor: COLORS.green,
                  color: COLORS.green,
                  fontWeight: 700,
                  textTransform: 'none',
                }}
              >
                Dashboard
              </Button>
              <Button
                component={Link}
                to="/logout"
                onClick={() => setDrawerOpen(false)}
                variant="text"
                fullWidth
                startIcon={<LogoutIcon />}
                sx={{ borderRadius: R, color: COLORS.red, fontWeight: 700, textTransform: 'none' }}
              >
                Logout
              </Button>
            </>
          )}
        </Box>

        <Box sx={{ mt: 'auto', p: 2, bgcolor: COLORS.cream, borderTop: `1px solid ${COLORS.border}` }}>
          <Typography sx={{ fontSize: '0.72rem', fontWeight: 700, color: COLORS.green }}>
            School Code: {SCHOOL_INFO.schoolCode}
          </Typography>
          <Typography sx={{ fontSize: '0.74rem', color: COLORS.body, mt: 0.4 }}>
            {SCHOOL_INFO.address}
          </Typography>
          <Typography sx={{ fontSize: '0.72rem', color: COLORS.muted, mt: 0.3 }}>
            {SCHOOL_INFO.timings}
          </Typography>
        </Box>
      </Drawer>
    </>
  );
}
