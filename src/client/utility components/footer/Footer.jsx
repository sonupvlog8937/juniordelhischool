import { Link as RouterLink } from 'react-router-dom';
import {
  Box,
  Button,
  Container,
  Divider,
  Grid2,
  IconButton,
  Link,
  Typography,
  alpha,
} from '@mui/material';
import FacebookIcon from '@mui/icons-material/Facebook';
import InstagramIcon from '@mui/icons-material/Instagram';
import YouTubeIcon from '@mui/icons-material/YouTube';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';
import PhoneIcon from '@mui/icons-material/Phone';
import EmailIcon from '@mui/icons-material/Email';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import DirectionsIcon from '@mui/icons-material/Directions';
import LoginIcon from '@mui/icons-material/Login';
import { BRAND_TOKENS, NAV_LINKS, PROGRAMS, SCHOOL_INFO } from '../../data/schoolData';
import { RainbowBar } from '../../components/shared/PublicUi';

const { R, COLORS, DISPLAY_FONT } = BRAND_TOKENS;

const ContactItem = ({ icon, color, children, href }) => (
  <Box
    component={href ? 'a' : 'div'}
    href={href}
    {...(href && href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
    sx={{
      display: 'flex',
      alignItems: 'flex-start',
      gap: 1.25,
      mb: 1.5,
      textDecoration: 'none',
      color: alpha('#F1F5F9', 0.86),
      fontSize: '0.82rem',
      lineHeight: 1.55,
      '&:hover': href ? { color: COLORS.yellow } : undefined,
    }}
  >
    <Box
      sx={{
        width: 28,
        height: 28,
        borderRadius: R,
        bgcolor: alpha(color, 0.16),
        border: `1px solid ${alpha(color, 0.4)}`,
        color,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
        mt: 0.1,
      }}
    >
      {icon}
    </Box>
    <Box>{children}</Box>
  </Box>
);

export default function Footer() {
  return (
    <Box component="footer" sx={{ bgcolor: COLORS.dark, color: '#E2E8F0' }}>
      <RainbowBar height={4} />

      <Container maxWidth="lg" sx={{ pt: { xs: 5, md: 6.5 }, pb: 4 }}>
        <Grid2 container spacing={{ xs: 4, md: 4.5 }}>
          {/* Brand Column */}
          <Grid2 size={{ xs: 12, md: 4 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
              <Box
                component="img"
                src={SCHOOL_INFO.logo}
                alt={SCHOOL_INFO.fullName}
                sx={{
                  width: 56,
                  height: 56,
                  borderRadius: '50%',
                  objectFit: 'cover',
                  bgcolor: '#FFFFFF',
                  border: `2px solid ${COLORS.yellow}`,
                  flexShrink: 0,
                }}
              />
              <Box>
                <Typography sx={{ fontFamily: DISPLAY_FONT, fontWeight: 800, fontSize: '1.15rem', color: '#FFFFFF', lineHeight: 1.15 }}>
                  Junior Delhi School
                </Typography>
                <Typography sx={{ fontSize: '0.76rem', color: COLORS.yellow, fontWeight: 700 }}>
                  {SCHOOL_INFO.branch} · {SCHOOL_INFO.tagline}
                </Typography>
              </Box>
            </Box>
            <Typography
              sx={{
                fontSize: '0.74rem',
                fontFamily: 'monospace',
                color: '#4ADE80',
                mb: 1.5,
              }}
            >
              School Code: {SCHOOL_INFO.schoolCode} · Hostel Available
            </Typography>
            <Typography
              sx={{
                fontSize: '0.82rem',
                lineHeight: 1.7,
                color: alpha('#E2E8F0', 0.78),
                mb: 2.25,
                maxWidth: 340,
              }}
            >
              Nurturing young learners in Paibigha, Gaya with play-based Montessori & STEAM learning,
              smart classrooms, strong moral values, and a safe CCTV-monitored campus.
            </Typography>
            <Box sx={{ display: 'flex', gap: 0.9 }}>
              {[
                { Icon: FacebookIcon, color: '#38BDF8', label: 'Facebook', href: SCHOOL_INFO.socials.facebook },
                { Icon: InstagramIcon, color: '#FB7185', label: 'Instagram', href: SCHOOL_INFO.socials.instagram },
                { Icon: YouTubeIcon, color: '#F87171', label: 'YouTube', href: SCHOOL_INFO.socials.youtube },
                { Icon: WhatsAppIcon, color: '#4ADE80', label: 'WhatsApp', href: SCHOOL_INFO.whatsappLink },
              ].map(({ Icon, color, label, href }) => (
                <IconButton
                  key={label}
                  component="a"
                  href={href}
                  target={href.startsWith('http') ? '_blank' : undefined}
                  rel={href.startsWith('http') ? 'noopener noreferrer' : undefined}
                  aria-label={label}
                  size="small"
                  sx={{
                    width: 34,
                    height: 34,
                    borderRadius: R,
                    color,
                    bgcolor: alpha(color, 0.14),
                    border: `1px solid ${alpha(color, 0.35)}`,
                    '&:hover': { bgcolor: color, color: COLORS.dark },
                  }}
                >
                  <Icon fontSize="small" />
                </IconButton>
              ))}
            </Box>
          </Grid2>

          {/* Explore Links */}
          <Grid2 size={{ xs: 6, md: 2 }}>
            <Typography
              sx={{
                fontFamily: DISPLAY_FONT,
                fontWeight: 700,
                fontSize: '0.92rem',
                color: '#FFFFFF',
                mb: 2,
                pb: 0.75,
                borderBottom: `2px solid ${COLORS.yellow}`,
                display: 'inline-block',
              }}
            >
              Explore
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.05 }}>
              {NAV_LINKS.map((item) => (
                <Link
                  key={item.label}
                  component={RouterLink}
                  to={item.to}
                  underline="none"
                  sx={{
                    fontSize: '0.83rem',
                    color: alpha('#E2E8F0', 0.8),
                    pl: 1.25,
                    borderLeft: `2px solid ${item.color}`,
                    transition: 'all 0.2s ease',
                    '&:hover': { color: '#FFFFFF', pl: 1.8 },
                  }}
                >
                  {item.label}
                </Link>
              ))}
            </Box>
          </Grid2>

          {/* Programs Links */}
          <Grid2 size={{ xs: 6, md: 2.5 }}>
            <Typography
              sx={{
                fontFamily: DISPLAY_FONT,
                fontWeight: 700,
                fontSize: '0.92rem',
                color: '#FFFFFF',
                mb: 2,
                pb: 0.75,
                borderBottom: `2px solid ${COLORS.green}`,
                display: 'inline-block',
              }}
            >
              Programs
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.05 }}>
              {PROGRAMS.map((prog) => (
                <Link
                  key={prog.id}
                  component={RouterLink}
                  to="/programs"
                  underline="none"
                  sx={{
                    fontSize: '0.82rem',
                    color: alpha('#E2E8F0', 0.8),
                    pl: 1.25,
                    borderLeft: `2px solid ${prog.color}`,
                    transition: 'all 0.2s ease',
                    '&:hover': { color: '#FFFFFF', pl: 1.8 },
                  }}
                >
                  {prog.title}
                </Link>
              ))}
            </Box>
          </Grid2>

          {/* Contact & Campus */}
          <Grid2 size={{ xs: 12, md: 3.5 }}>
            <Typography
              sx={{
                fontFamily: DISPLAY_FONT,
                fontWeight: 700,
                fontSize: '0.92rem',
                color: '#FFFFFF',
                mb: 2,
                pb: 0.75,
                borderBottom: `2px solid ${COLORS.red}`,
                display: 'inline-block',
              }}
            >
              Contact & Campus
            </Typography>

            <ContactItem icon={<PhoneIcon sx={{ fontSize: 15 }} />} color="#4ADE80" href={SCHOOL_INFO.officePhoneLink}>
              <Box component="span" sx={{ display: 'block', fontWeight: 700 }}>
                Office: {SCHOOL_INFO.officePhoneDisplay}
              </Box>
              <Box component="span" sx={{ display: 'block', fontSize: '0.76rem', opacity: 0.85 }}>
                Helpline: {SCHOOL_INFO.secondaryPhoneDisplay}
              </Box>
            </ContactItem>
            <ContactItem icon={<EmailIcon sx={{ fontSize: 15 }} />} color="#38BDF8" href={SCHOOL_INFO.emailLink}>
              {SCHOOL_INFO.email}
            </ContactItem>
            <ContactItem icon={<LocationOnIcon sx={{ fontSize: 15 }} />} color="#FB7185" href={SCHOOL_INFO.mapsLink}>
              {SCHOOL_INFO.address}
            </ContactItem>
            <ContactItem icon={<AccessTimeIcon sx={{ fontSize: 15 }} />} color={COLORS.yellow}>
              {SCHOOL_INFO.timings}
            </ContactItem>

            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mt: 2 }}>
              <Button
                component={RouterLink}
                to="/login"
                variant="contained"
                size="small"
                disableElevation
                startIcon={<LoginIcon sx={{ fontSize: 15 }} />}
                sx={{
                  borderRadius: R,
                  bgcolor: COLORS.green,
                  color: '#FFFFFF',
                  fontWeight: 700,
                  fontSize: '0.78rem',
                  textTransform: 'none',
                  px: 1.75,
                  py: 0.75,
                  '&:hover': { bgcolor: COLORS.greenDark },
                }}
              >
                Portal Login
              </Button>
              <Button
                component="a"
                href={SCHOOL_INFO.mapsLink}
                target="_blank"
                rel="noopener noreferrer"
                variant="outlined"
                size="small"
                startIcon={<DirectionsIcon sx={{ fontSize: 15 }} />}
                sx={{
                  borderRadius: R,
                  borderColor: alpha(COLORS.yellow, 0.6),
                  color: COLORS.yellow,
                  fontWeight: 700,
                  fontSize: '0.78rem',
                  textTransform: 'none',
                  px: 1.75,
                  py: 0.7,
                  '&:hover': { borderColor: COLORS.yellow, bgcolor: alpha(COLORS.yellow, 0.1) },
                }}
              >
                Google Maps
              </Button>
            </Box>
          </Grid2>
        </Grid2>

        <Divider sx={{ borderColor: alpha('#FFFFFF', 0.12), my: 3.5 }} />

        <Box
          sx={{
            display: 'flex',
            flexDirection: { xs: 'column', sm: 'row' },
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 1.5,
          }}
        >
          <Typography sx={{ fontSize: '0.76rem', color: alpha('#E2E8F0', 0.72), textAlign: 'center' }}>
            © {new Date().getFullYear()} {SCHOOL_INFO.fullName}. All rights reserved.
          </Typography>
          <Typography sx={{ fontSize: '0.74rem', color: alpha('#E2E8F0', 0.6), textAlign: 'center' }}>
            {SCHOOL_INFO.nameHindi} · {SCHOOL_INFO.classesSummary}
          </Typography>
        </Box>
      </Container>
    </Box>
  );
}
