import { useContext, useEffect, useRef, useState } from 'react';
import {
  AppBar,
  Avatar,
  Box,
  Button,
  Collapse,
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
import LocationOnIcon from '@mui/icons-material/LocationOn';
import LoginIcon from '@mui/icons-material/Login';
import DashboardIcon from '@mui/icons-material/Dashboard';
import LogoutIcon from '@mui/icons-material/Logout';
import HowToRegIcon from '@mui/icons-material/HowToReg';
import HotelIcon from '@mui/icons-material/Hotel';
import { Link, useLocation } from 'react-router-dom';
import { AuthContext } from '../../../context/AuthContext';
import { BRAND_TOKENS, NAV_LINKS, SCHOOL_INFO } from '../../data/schoolData';
import { RainbowBar } from '../../components/shared/PublicUi';

const { R, COLORS, DISPLAY_FONT } = BRAND_TOKENS;

export default function Navbar() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [anchorElUser, setAnchorElUser] = useState(null);
  const [showTopBars, setShowTopBars] = useState(true);
  const [isScrolled, setIsScrolled] = useState(false);
  const lastScrollY = useRef(0);
  const ticking = useRef(false);
  const cooldownUntil = useRef(0);
  const { authenticated, user } = useContext(AuthContext);
  const location = useLocation();

  useEffect(() => {
    const update = () => {
      ticking.current = false;
      const currentY = Math.max(window.scrollY || 0, 0);
      setIsScrolled(currentY > 10);

      if (currentY <= 40) {
        setShowTopBars((prev) => {
          if (!prev) cooldownUntil.current = Date.now() + 260;
          return true;
        });
        lastScrollY.current = currentY;
        return;
      }

      if (Date.now() < cooldownUntil.current) {
        lastScrollY.current = currentY;
        return;
      }

      const delta = currentY - lastScrollY.current;
      if (delta > 12) {
        setShowTopBars((prev) => {
          if (prev) cooldownUntil.current = Date.now() + 260;
          return false;
        });
        lastScrollY.current = currentY;
      } else if (delta < -12) {
        setShowTopBars((prev) => {
          if (!prev) cooldownUntil.current = Date.now() + 260;
          return true;
        });
        lastScrollY.current = currentY;
      }
    };

    const onScroll = () => {
      if (!ticking.current) {
        ticking.current = true;
        window.requestAnimationFrame(update);
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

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
          boxShadow: isScrolled ? '0 4px 16px rgba(15, 23, 42, 0.08)' : 'none',
          transition: 'box-shadow 0.2s ease',
          zIndex: 1100,
        }}
      >
        <Collapse
          in={showTopBars}
          timeout={320}
          easing={{
            enter: 'cubic-bezier(0.22, 1, 0.36, 1)',
            exit: 'cubic-bezier(0.4, 0, 0.2, 1)',
          }}
        >
          <Box
            sx={{
              opacity: showTopBars ? 1 : 0,
              transform: showTopBars ? 'translateY(0)' : 'translateY(-100%)',
              transition:
                'opacity 0.28s ease, transform 0.32s cubic-bezier(0.22, 1, 0.36, 1)',
              willChange: 'transform, opacity',
            }}
          >
          {/* ALWAYS-ON-TOP BLINKING ADMISSION OPEN 2027-28 ANNOUNCEMENT BAR */}
          <Box
            sx={{
              bgcolor: COLORS.red,
              color: '#FFFFFF',
              borderBottom: `2px solid ${COLORS.yellow}`,
              '@keyframes jdsBlink': {
                '0%, 100%': { opacity: 1, transform: 'scale(1)' },
                '50%': { opacity: 0.35, transform: 'scale(0.98)' },
              },
              '@keyframes jdsPulseBg': {
                '0%, 100%': { bgcolor: '#FFD100', color: '#0F172A' },
                '50%': { bgcolor: '#FFFFFF', color: '#B91C1C' },
              },
            }}
          >
            <Container maxWidth="xl" sx={{ px: { xs: 1, sm: 2.5, lg: 5 } }}>
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexWrap: 'wrap',
                  gap: { xs: 0.65, sm: 1.75 },
                  py: { xs: 0.55, sm: 0.65 },
                  textAlign: 'center',
                }}
              >
                <Box
                  component={Link}
                  to="/admissions"
                  sx={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 0.65,
                    px: { xs: 1, sm: 1.4 },
                    py: 0.25,
                    borderRadius: R,
                    textDecoration: 'none',
                    fontWeight: 900,
                    fontSize: { xs: '0.66rem', sm: '0.74rem' },
                    letterSpacing: '0.07em',
                    textTransform: 'uppercase',
                    animation: 'jdsPulseBg 1.2s ease-in-out infinite',
                  }}
                >
                  <Box
                    component="span"
                    sx={{
                      width: 7,
                      height: 7,
                      bgcolor: COLORS.red,
                      borderRadius: '50%',
                      animation: 'jdsBlink 0.9s infinite',
                    }}
                  />
                  Admission Open 2027–28 — Now Open!
                </Box>

                <Box
                  component={Link}
                  to="/#hostel"
                  sx={{
                    display: { xs: 'none', sm: 'inline-flex' },
                    alignItems: 'center',
                    gap: 0.5,
                    color: COLORS.yellow,
                    textDecoration: 'none',
                    fontWeight: 800,
                    fontSize: '0.74rem',
                    letterSpacing: '0.03em',
                    '&:hover': { color: '#FFFFFF' },
                  }}
                >
                  <HotelIcon sx={{ fontSize: 15 }} />
                  Hostel Facilities Available
                </Box>

                {/* Both phone numbers visible side-by-side on mobile & desktop */}
                <Box
                  sx={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexWrap: 'nowrap',
                    gap: { xs: 0.65, sm: 1 },
                  }}
                >
                  <Box
                    component="a"
                    href={SCHOOL_INFO.officePhoneLink}
                    sx={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 0.4,
                      color: '#FFFFFF',
                      textDecoration: 'none',
                      fontWeight: 800,
                      fontSize: { xs: '0.68rem', sm: '0.74rem' },
                      whiteSpace: 'nowrap',
                      '&:hover': { color: COLORS.yellow },
                    }}
                  >
                    <PhoneIcon sx={{ fontSize: 12.5 }} />
                    Office: 93049 93724
                  </Box>
                  <Box component="span" sx={{ color: alpha('#FFFFFF', 0.65), fontSize: '0.72rem', fontWeight: 700 }}>
                    |
                  </Box>
                  <Box
                    component="a"
                    href={SCHOOL_INFO.secondaryPhoneLink}
                    sx={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 0.35,
                      color: '#FFFFFF',
                      textDecoration: 'none',
                      fontWeight: 800,
                      fontSize: { xs: '0.68rem', sm: '0.74rem' },
                      whiteSpace: 'nowrap',
                      '&:hover': { color: COLORS.yellow },
                    }}
                  >
                    74887 71539
                  </Box>
                </Box>
              </Box>
            </Container>
          </Box>

          {/* Secondary Utility Strip (sm+) */}
          <Box
            sx={{
              display: { xs: 'none', sm: 'block' },
              bgcolor: COLORS.dark,
              color: '#F8FAFC',
              fontSize: '0.72rem',
            }}
          >
            <Container maxWidth="xl" sx={{ px: { sm: 2.5, lg: 5 } }}>
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  py: 0.55,
                  gap: 2,
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, minWidth: 0 }}>
                  <Box
                    sx={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 0.6,
                      color: '#E2E8F0',
                      minWidth: 0,
                    }}
                  >
                    <LocationOnIcon sx={{ fontSize: 14, color: COLORS.yellow, flexShrink: 0 }} />
                    <Typography noWrap sx={{ fontSize: '0.72rem', fontWeight: 500 }}>
                      {SCHOOL_INFO.address}
                    </Typography>
                  </Box>
                  <Box
                    sx={{
                      display: { xs: 'none', xl: 'inline-flex' },
                      color: COLORS.yellow,
                      fontWeight: 700,
                      fontFamily: 'monospace',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    Code: {SCHOOL_INFO.schoolCode}
                  </Box>
                </Box>

                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexShrink: 0 }}>
                  <Box
                    component="a"
                    href={SCHOOL_INFO.officePhoneLink}
                    sx={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 0.45,
                      color: '#4ADE80',
                      fontWeight: 700,
                      textDecoration: 'none',
                      '&:hover': { color: COLORS.yellow },
                    }}
                  >
                    <PhoneIcon sx={{ fontSize: 13 }} />
                    93049 93724
                  </Box>
                  <Box
                    component="a"
                    href={SCHOOL_INFO.secondaryPhoneLink}
                    sx={{
                      display: { xs: 'none', md: 'inline-flex' },
                      alignItems: 'center',
                      gap: 0.45,
                      color: '#CBD5E1',
                      fontWeight: 600,
                      textDecoration: 'none',
                      '&:hover': { color: COLORS.yellow },
                    }}
                  >
                    74887 71539
                  </Box>
                </Box>
              </Box>
            </Container>
          </Box>
          </Box>
        </Collapse>

        <RainbowBar height={3} />

        {/* Main Navigation Bar */}
        <Container maxWidth="xl" sx={{ px: { xs: 1.5, sm: 2.5, lg: 5 } }}>
          <Toolbar
            disableGutters
            sx={{
              justifyContent: 'space-between',
              minHeight: { xs: 60, md: 70 },
              gap: 1.5,
            }}
          >
            {/* NEW Circular JDS Logo + Brand Lockup */}
            <Box
              component={Link}
              to="/"
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: { xs: 1, sm: 1.35 },
                textDecoration: 'none',
                flexShrink: 0,
              }}
            >
              <Box
                component="img"
                src={SCHOOL_INFO.logo}
                alt={`${SCHOOL_INFO.fullName} Logo`}
                sx={{
                  width: { xs: 44, sm: 48, md: 52 },
                  height: { xs: 44, sm: 48, md: 52 },
                  borderRadius: '50%',
                  objectFit: 'cover',
                  display: 'block',
                  flexShrink: 0,
                  border: `1px solid ${COLORS.green}`,
                }}
              />
              <Box sx={{ lineHeight: 1.15 }}>
                <Typography
                  sx={{
                    fontFamily: DISPLAY_FONT,
                    fontWeight: 900,
                    fontSize: { xs: '0.96rem', sm: '1.12rem', md: '1.2rem' },
                    color: COLORS.green,
                    letterSpacing: '-0.02em',
                    lineHeight: 1.1,
                  }}
                >
                  Junior Delhi School
                </Typography>
                <Typography
                  sx={{
                    fontSize: { xs: '0.62rem', sm: '0.68rem' },
                    fontWeight: 700,
                    color: COLORS.red,
                    letterSpacing: '0.04em',
                    textTransform: 'uppercase',
                  }}
                >
                  Paibigha, Gaya · Great Place To Grow
                </Typography>
              </Box>
            </Box>

            {/* Desktop Nav Links */}
            <Box
              sx={{
                display: { xs: 'none', lg: 'flex' },
                alignItems: 'center',
                gap: 2.75,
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
                href={SCHOOL_INFO.officePhoneLink}
                aria-label="Call Junior Delhi School Office"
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
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Box
              component="img"
              src={SCHOOL_INFO.logo}
              alt={SCHOOL_INFO.fullName}
              sx={{ width: 40, height: 40, borderRadius: '50%', objectFit: 'cover' }}
            />
            <Box>
              <Typography sx={{ fontFamily: DISPLAY_FONT, fontWeight: 800, fontSize: '0.92rem', color: COLORS.green }}>
                Junior Delhi School
              </Typography>
              <Typography sx={{ fontSize: '0.64rem', color: COLORS.red, fontWeight: 700 }}>
                Paibigha, Gaya
              </Typography>
            </Box>
          </Box>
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
          <Box
            component={Link}
            to="/#hostel"
            onClick={() => setDrawerOpen(false)}
            sx={{
              px: 2,
              py: 1.35,
              borderRadius: R,
              textDecoration: 'none',
              fontFamily: DISPLAY_FONT,
              fontWeight: 700,
              fontSize: '0.96rem',
              color: COLORS.ink,
              borderLeft: `4px solid ${COLORS.yellow}`,
            }}
          >
            Hostel Facilities
          </Box>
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
            Admission Open 2027–28
          </Button>
          <Button
            component="a"
            href={SCHOOL_INFO.officePhoneLink}
            variant="contained"
            fullWidth
            disableElevation
            startIcon={<PhoneIcon />}
            sx={{
              borderRadius: R,
              bgcolor: COLORS.green,
              color: '#FFFFFF',
              fontWeight: 700,
              py: 1.05,
              textTransform: 'none',
              '&:hover': { bgcolor: COLORS.greenDark },
            }}
          >
            Office: 93049 93724
          </Button>
          <Button
            component="a"
            href={SCHOOL_INFO.secondaryPhoneLink}
            variant="outlined"
            fullWidth
            startIcon={<PhoneIcon />}
            sx={{
              borderRadius: R,
              borderWidth: '1.5px',
              borderColor: COLORS.green,
              color: COLORS.green,
              fontWeight: 700,
              py: 0.95,
              textTransform: 'none',
              '&:hover': { borderWidth: '1.5px', bgcolor: COLORS.greenSoft },
            }}
          >
            Call: 74887 71539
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
            Office: {SCHOOL_INFO.officePhoneDisplay} · {SCHOOL_INFO.secondaryPhoneDisplay}
          </Typography>
          <Typography sx={{ fontSize: '0.72rem', color: COLORS.body, mt: 0.4 }}>
            {SCHOOL_INFO.address}
          </Typography>
          <Typography sx={{ fontSize: '0.7rem', color: COLORS.muted, mt: 0.3 }}>
            {SCHOOL_INFO.timings}
          </Typography>
        </Box>
      </Drawer>
    </>
  );
}
