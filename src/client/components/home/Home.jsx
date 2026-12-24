import { useCallback, useEffect, useRef, useState } from 'react';
import { Link as RouterLink, useLocation } from 'react-router-dom';
import {
  Box,
  Button,
  Container,
  Dialog,
  Grid2,
  IconButton,
  Typography,
  alpha,
} from '@mui/material';
import { motion } from 'framer-motion';

import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import CloseIcon from '@mui/icons-material/Close';
import CheckIcon from '@mui/icons-material/Check';
import PhoneIcon from '@mui/icons-material/Phone';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import SchoolIcon from '@mui/icons-material/School';
import VideocamIcon from '@mui/icons-material/Videocam';
import GroupsIcon from '@mui/icons-material/Groups';
import ScienceIcon from '@mui/icons-material/Science';
import PhoneAndroidIcon from '@mui/icons-material/PhoneAndroid';
import VerifiedUserIcon from '@mui/icons-material/VerifiedUser';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import StarIcon from '@mui/icons-material/Star';
import DirectionsIcon from '@mui/icons-material/Directions';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';
import ZoomInIcon from '@mui/icons-material/ZoomIn';
import HowToRegIcon from '@mui/icons-material/HowToReg';

import HotelIcon from '@mui/icons-material/Hotel';
import PlayCircleFilledIcon from '@mui/icons-material/PlayCircleFilled';

import {
  AGE_CRITERIA,
  BRAND_TOKENS,
  CAMPUS_FACILITIES,
  CELEBRATION_HIGHLIGHTS,
  CURRICULUM_PILLARS,
  GALLERY_IMAGES,
  HERO_SLIDES,
  HOSTEL_FEATURES,
  PROGRAMS,
  SCHOOL_INFO,
  TESTIMONIALS,
  WHY_JDS,
} from '../../data/schoolData';

const HOME_GALLERY = GALLERY_IMAGES.slice(0, 8);
import { AdmissionFormCard, RainbowBar, SectionHeader } from '../shared/PublicUi';

const { R, COLORS, DISPLAY_FONT } = BRAND_TOKENS;

const WHY_ICONS = {
  security: <VideocamIcon sx={{ fontSize: 22 }} />,
  teachers: <GroupsIcon sx={{ fontSize: 22 }} />,
  steam: <ScienceIcon sx={{ fontSize: 22 }} />,
  app: <PhoneAndroidIcon sx={{ fontSize: 22 }} />,
  safety: <VerifiedUserIcon sx={{ fontSize: 22 }} />,
  holistic: <AutoAwesomeIcon sx={{ fontSize: 22 }} />,
};

const QUICK_STRIP = [
  {
    label: 'Admission 2027–28',
    value: 'Pre-Nursery – Std. Vth',
    sub: 'Now Open · Enroll Early',
    color: COLORS.red,
    icon: <SchoolIcon sx={{ fontSize: 22 }} />,
    to: '/admissions',
  },
  {
    label: 'Hostel Facilities',
    value: 'Safe Residential Care',
    sub: 'Meals, Warden & Evening Study',
    color: COLORS.green,
    icon: <HotelIcon sx={{ fontSize: 22 }} />,
    to: '/#hostel',
  },
  {
    label: 'Office Contact',
    value: SCHOOL_INFO.officePhoneDisplay,
    sub: `Alt: ${SCHOOL_INFO.secondaryPhoneDisplay}`,
    color: COLORS.blue,
    icon: <PhoneIcon sx={{ fontSize: 22 }} />,
    href: SCHOOL_INFO.officePhoneLink,
  },
  {
    label: 'New Campus Address',
    value: 'Near Bharat Petrol Pump',
    sub: 'Paibigha–Makhdumpur Bypass',
    color: COLORS.amber,
    icon: <LocationOnIcon sx={{ fontSize: 22 }} />,
    href: SCHOOL_INFO.mapsLink,
  },
];

export default function Home() {
  const [slideIdx, setSlideIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const [lightbox, setLightbox] = useState(null);
  const touchX = useRef(null);
  const location = useLocation();

  const totalSlides = HERO_SLIDES.length;
  const goSlide = useCallback(
    (delta) => setSlideIdx((i) => (i + delta + totalSlides) % totalSlides),
    [totalSlides]
  );

  useEffect(() => {
    if (paused) return undefined;
    const t = setInterval(() => goSlide(1), 5200);
    return () => clearInterval(t);
  }, [paused, goSlide]);

  useEffect(() => {
    if (!location.hash) return undefined;
    const t = setTimeout(() => {
      const el = document.getElementById(location.hash.slice(1));
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 80);
    return () => clearTimeout(t);
  }, [location.hash, location.key]);

  const activeSlide = HERO_SLIDES[slideIdx];

  const scrollToAdmission = () => {
    document.getElementById('admission')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <Box sx={{ width: '100%', overflowX: 'hidden', bgcolor: '#FFFFFF' }}>
      {/* ── 1. FULL-BLEED HERO SLIDER ── */}
      <Box
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onTouchStart={(e) => {
          touchX.current = e.touches[0].clientX;
          setPaused(true);
        }}
        onTouchEnd={(e) => {
          if (touchX.current !== null) {
            const dx = e.changedTouches[0].clientX - touchX.current;
            if (Math.abs(dx) > 40) goSlide(dx < 0 ? 1 : -1);
          }
          touchX.current = null;
          setPaused(false);
        }}
        sx={{
          position: 'relative',
          height: { xs: 500, sm: 540, md: 610 },
          bgcolor: COLORS.dark,
          overflow: 'hidden',
        }}
      >
        {HERO_SLIDES.map((slide, i) => (
          <Box
            key={slide.src}
            aria-hidden={i !== slideIdx}
            sx={{
              position: 'absolute',
              inset: 0,
              opacity: i === slideIdx ? 1 : 0,
              transition: 'opacity 0.75s ease',
              pointerEvents: 'none',
            }}
          >
            <Box
              component="img"
              src={slide.src}
              alt={slide.caption}
              loading={i === 0 ? 'eager' : 'lazy'}
              sx={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                objectPosition: slide.objectPosition || 'center center',
                transform: i === slideIdx ? 'scale(1.02)' : 'scale(1)',
                transition: 'transform 6s ease',
              }}
            />
          </Box>
        ))}

        {/* Editorial dark-to-transparent scrim for ultra-crisp legibility */}
        <Box
          sx={{
            position: 'absolute',
            inset: 0,
            background: {
              xs: 'linear-gradient(180deg, rgba(11,31,26,0.68) 0%, rgba(11,31,26,0.88) 100%)',
              md: 'linear-gradient(95deg, rgba(11,31,26,0.94) 0%, rgba(11,31,26,0.78) 48%, rgba(11,31,26,0.28) 100%)',
            },
          }}
        />

        {/* Hero Content */}
        <Container
          maxWidth="lg"
          sx={{
            position: 'relative',
            zIndex: 2,
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            pb: { xs: 5, md: 3 },
          }}
        >
          <Box sx={{ maxWidth: 650 }}>
            <Box
              sx={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 1,
                px: 1.5,
                py: 0.55,
                mb: 2,
                bgcolor: COLORS.yellow,
                color: COLORS.ink,
                borderRadius: R,
                fontSize: { xs: '0.66rem', sm: '0.72rem' },
                fontWeight: 800,
                letterSpacing: '0.1em',
                textTransform: 'uppercase',
              }}
            >
              <Box sx={{ width: 8, height: 8, bgcolor: COLORS.red }} />
              {activeSlide.tag}
            </Box>

            <Typography
              variant="h1"
              sx={{
                fontFamily: DISPLAY_FONT,
                fontWeight: 900,
                color: '#FFFFFF',
                fontSize: { xs: '2.2rem', sm: '3rem', md: '3.75rem' },
                lineHeight: 1.06,
                letterSpacing: '-0.025em',
                mb: 1.5,
              }}
            >
              {activeSlide.title}
              <Box
                component="span"
                sx={{
                  display: 'block',
                  color: activeSlide.accent === '#00923F' ? '#4ADE80' : activeSlide.accent === '#0284C7' ? '#38BDF8' : activeSlide.accent === '#E31E24' ? '#FF6B6B' : COLORS.yellow,
                  mt: 0.4,
                }}
              >
                {activeSlide.highlight}
              </Box>
            </Typography>

            <Typography
              sx={{
                fontSize: { xs: '0.9rem', sm: '1rem', md: '1.05rem' },
                lineHeight: 1.65,
                color: alpha('#F8FAFC', 0.9),
                mb: 2.25,
                maxWidth: 560,
              }}
            >
              {activeSlide.subtitle}
            </Typography>

            <Box
              sx={{
                display: 'inline-block',
                px: 1.6,
                py: 0.7,
                mb: 3,
                borderLeft: `4px solid ${COLORS.green}`,
                bgcolor: 'rgba(255,255,255,0.1)',
                backdropFilter: 'blur(4px)',
                color: '#FFFFFF',
                fontSize: { xs: '0.7rem', sm: '0.78rem' },
                fontWeight: 700,
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
              }}
            >
              {SCHOOL_INFO.classesSummary}
            </Box>

            <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap' }}>
              <Button
                onClick={scrollToAdmission}
                variant="contained"
                disableElevation
                startIcon={<HowToRegIcon sx={{ fontSize: 18 }} />}
                sx={{
                  borderRadius: R,
                  bgcolor: COLORS.red,
                  color: '#FFFFFF',
                  fontWeight: 800,
                  fontSize: '0.9rem',
                  textTransform: 'none',
                  px: 3,
                  py: 1.25,
                  border: '2px solid transparent',
                  boxShadow: '4px 4px 0px #FFD100',
                  '&:hover': { bgcolor: COLORS.redDark, transform: 'translate(-1px, -1px)' },
                }}
              >
                Apply for Admission
              </Button>
              <Button
                component={RouterLink}
                to="/programs"
                variant="outlined"
                endIcon={<ArrowForwardIcon sx={{ fontSize: 18 }} />}
                sx={{
                  borderRadius: R,
                  borderWidth: '2px',
                  borderColor: '#FFFFFF',
                  color: '#FFFFFF',
                  fontWeight: 700,
                  fontSize: '0.9rem',
                  textTransform: 'none',
                  px: 2.75,
                  py: 1.2,
                  '&:hover': {
                    borderWidth: '2px',
                    borderColor: COLORS.yellow,
                    bgcolor: 'rgba(255,209,0,0.14)',
                    color: COLORS.yellow,
                  },
                }}
              >
                Explore Programs
              </Button>
            </Box>
          </Box>
        </Container>

        {/* Slide Controls */}
        <Box
          sx={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 0,
            zIndex: 3,
            bgcolor: 'rgba(11,31,26,0.72)',
            borderTop: '1px solid rgba(255,255,255,0.14)',
          }}
        >
          <Container maxWidth="lg">
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                py: 1.1,
                gap: 2,
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, minWidth: 0 }}>
                <Typography
                  sx={{
                    fontFamily: 'monospace',
                    fontSize: '0.78rem',
                    fontWeight: 800,
                    color: COLORS.yellow,
                  }}
                >
                  0{slideIdx + 1} / 0{totalSlides}
                </Typography>
                <Typography
                  noWrap
                  sx={{
                    fontSize: '0.8rem',
                    color: '#E2E8F0',
                    display: { xs: 'none', sm: 'block' },
                  }}
                >
                  {activeSlide.caption}
                </Typography>
              </Box>

              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                {HERO_SLIDES.map((s, i) => (
                  <Box
                    key={s.src}
                    role="button"
                    aria-label={`Go to slide ${i + 1}`}
                    onClick={() => setSlideIdx(i)}
                    sx={{
                      width: i === slideIdx ? 34 : 14,
                      height: 5,
                      bgcolor: i === slideIdx ? COLORS.yellow : 'rgba(255,255,255,0.35)',
                      cursor: 'pointer',
                      transition: 'all 0.25s ease',
                    }}
                  />
                ))}
                <Box sx={{ display: 'flex', gap: 0.5, ml: 1.5 }}>
                  <IconButton
                    size="small"
                    aria-label="Previous slide"
                    onClick={() => goSlide(-1)}
                    sx={{
                      borderRadius: R,
                      bgcolor: 'rgba(255,255,255,0.12)',
                      color: '#FFFFFF',
                      border: '1px solid rgba(255,255,255,0.28)',
                      '&:hover': { bgcolor: COLORS.green, borderColor: COLORS.green },
                    }}
                  >
                    <ChevronLeftIcon fontSize="small" />
                  </IconButton>
                  <IconButton
                    size="small"
                    aria-label="Next slide"
                    onClick={() => goSlide(1)}
                    sx={{
                      borderRadius: R,
                      bgcolor: 'rgba(255,255,255,0.12)',
                      color: '#FFFFFF',
                      border: '1px solid rgba(255,255,255,0.28)',
                      '&:hover': { bgcolor: COLORS.green, borderColor: COLORS.green },
                    }}
                  >
                    <ChevronRightIcon fontSize="small" />
                  </IconButton>
                </Box>
              </Box>
            </Box>
          </Container>
        </Box>
      </Box>

      {/* ── 2. 4-COLUMN FLUSH HIGHLIGHTS RIBBON ── */}
      <Box sx={{ borderBottom: `1px solid ${COLORS.border}`, bgcolor: '#FFFFFF' }}>
        <Container maxWidth="lg" disableGutters={false} sx={{ px: { xs: 0, sm: 2, md: 3 } }}>
          <Grid2 container>
            {QUICK_STRIP.map((item, idx) => {
              const linkProps = item.to
                ? { component: RouterLink, to: item.to }
                : {
                    component: 'a',
                    href: item.href,
                    ...(item.href?.startsWith('http')
                      ? { target: '_blank', rel: 'noopener noreferrer' }
                      : {}),
                  };
              return (
                <Grid2 size={{ xs: 6, md: 3 }} key={item.label}>
                  <Box
                    {...linkProps}
                    sx={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 0.75,
                      p: { xs: 2, md: 2.75 },
                      height: '100%',
                      textDecoration: 'none',
                      borderTop: `4px solid ${item.color}`,
                      borderRight: {
                        xs: idx % 2 === 0 ? `1px solid ${COLORS.border}` : 'none',
                        md: idx < 3 ? `1px solid ${COLORS.border}` : 'none',
                      },
                      borderBottom: { xs: idx < 2 ? `1px solid ${COLORS.border}` : 'none', md: 'none' },
                      transition: 'background-color 0.2s ease',
                      '&:hover': { bgcolor: alpha(item.color, 0.06) },
                    }}
                  >
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <Typography
                        sx={{
                          fontSize: '0.68rem',
                          fontWeight: 800,
                          letterSpacing: '0.08em',
                          textTransform: 'uppercase',
                          color: item.color,
                        }}
                      >
                        {item.label}
                      </Typography>
                      <Box sx={{ color: item.color }}>{item.icon}</Box>
                    </Box>
                    <Typography
                      sx={{
                        fontFamily: DISPLAY_FONT,
                        fontWeight: 800,
                        fontSize: { xs: '0.96rem', md: '1.12rem' },
                        color: COLORS.ink,
                        lineHeight: 1.2,
                      }}
                    >
                      {item.value}
                    </Typography>
                    <Typography sx={{ fontSize: '0.75rem', color: COLORS.body }}>
                      {item.sub}
                    </Typography>
                  </Box>
                </Grid2>
              );
            })}
          </Grid2>
        </Container>
      </Box>

      {/* ── 3. WELCOME / ABOUT SPLIT EDITORIAL SECTION ── */}
      <Box sx={{ py: { xs: 6.5, md: 10 }, bgcolor: COLORS.cream }}>
        <Container maxWidth="lg">
          <Grid2 container spacing={{ xs: 4, md: 6 }} alignItems="center">
            {/* Left Real Campus Collage */}
            <Grid2 size={{ xs: 12, md: 6 }}>
              <Box sx={{ position: 'relative', pb: { xs: 4, sm: 6 }, pr: { xs: 2, sm: 4 } }}>
                <Box
                  component="img"
                  src="/images/jds/campus-building.jpg"
                  alt="Junior Delhi School Paibigha Campus"
                  sx={{
                    width: '100%',
                    height: { xs: 290, sm: 370 },
                    objectFit: 'cover',
                    display: 'block',
                    borderRadius: R,
                    border: `2px solid ${COLORS.dark}`,
                    boxShadow: `8px 8px 0px ${COLORS.green}`,
                  }}
                />
                {/* Inset Smart Classroom Frame */}
                <Box
                  sx={{
                    position: 'absolute',
                    right: 0,
                    bottom: 0,
                    width: { xs: '56%', sm: '48%' },
                    bgcolor: '#FFFFFF',
                    p: 0.75,
                    border: `2px solid ${COLORS.dark}`,
                    boxShadow: `5px 5px 0px ${COLORS.yellow}`,
                  }}
                >
                  <Box
                    component="img"
                    src="/images/jds/smart-classroom.jpg"
                    alt="Smart Classroom at Junior Delhi School Paibigha"
                    sx={{
                      width: '100%',
                      height: { xs: 115, sm: 145 },
                      objectFit: 'cover',
                      display: 'block',
                    }}
                  />
                  <Typography
                    sx={{
                      fontSize: '0.66rem',
                      fontWeight: 800,
                      letterSpacing: '0.06em',
                      textTransform: 'uppercase',
                      color: COLORS.dark,
                      pt: 0.6,
                      textAlign: 'center',
                    }}
                  >
                    Smart TV Classroom
                  </Typography>
                </Box>
                {/* Stamp */}
                <Box
                  sx={{
                    position: 'absolute',
                    top: 16,
                    left: 16,
                    bgcolor: COLORS.red,
                    color: '#FFFFFF',
                    px: 1.5,
                    py: 0.65,
                    borderRadius: R,
                    border: '2px solid #FFFFFF',
                  }}
                >
                  <Typography sx={{ fontSize: '0.64rem', fontWeight: 800, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
                    {SCHOOL_INFO.established}
                  </Typography>
                </Box>
              </Box>
            </Grid2>

            {/* Right Editorial Text */}
            <Grid2 size={{ xs: 12, md: 6 }}>
              <SectionHeader
                badge="Welcome to JDS Paibigha"
                color={COLORS.green}
                title="Shaping Confident, Happy & Curious Young Minds"
              />
              <Typography sx={{ mt: 2, fontSize: '0.95rem', lineHeight: 1.75, color: COLORS.body }}>
                <strong>Junior Delhi School, Paibigha (Gaya)</strong> brings India’s trusted
                early-childhood education network right to our neighborhood near Surya Mandir.
                Guided by the motto <strong>“Great Place To Grow”</strong>, we blend joyful
                play-based learning with strong foundational academics from{' '}
                <strong>Pre-Nursery to Std. Vth</strong>.
              </Typography>
              <Typography sx={{ mt: 1.5, fontSize: '0.92rem', lineHeight: 1.72, color: COLORS.body }}>
                Our NEP-aligned <strong>Junior Integrated Learning (JIL)</strong> &{' '}
                <strong>STEAM</strong> approach focuses on language fluency, logical reasoning,
                creativity, good values, and real digital readiness.
              </Typography>

              <Grid2 container spacing={1.5} sx={{ mt: 2.5, mb: 3.5 }}>
                {[
                  { text: 'NEP-Aligned Play & Primary Curriculum', color: COLORS.green },
                  { text: 'CCTV-Secured Safe Campus & Caring Staff', color: COLORS.red },
                  { text: 'Smart TV Classroom & Computer Lab', color: COLORS.blue },
                  { text: 'Affordable Fees & Personal Attention', color: COLORS.amber },
                ].map((pt) => (
                  <Grid2 size={{ xs: 12, sm: 6 }} key={pt.text}>
                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1.1,
                        p: 1.25,
                        bgcolor: '#FFFFFF',
                        border: `1px solid ${COLORS.border}`,
                        borderLeft: `4px solid ${pt.color}`,
                        borderRadius: R,
                      }}
                    >
                      <CheckIcon sx={{ fontSize: 17, color: pt.color, flexShrink: 0 }} />
                      <Typography sx={{ fontSize: '0.8rem', fontWeight: 700, color: COLORS.ink }}>
                        {pt.text}
                      </Typography>
                    </Box>
                  </Grid2>
                ))}
              </Grid2>

              <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap' }}>
                <Button
                  component={RouterLink}
                  to="/about"
                  variant="contained"
                  disableElevation
                  endIcon={<ArrowForwardIcon sx={{ fontSize: 17 }} />}
                  sx={{
                    borderRadius: R,
                    bgcolor: COLORS.green,
                    color: '#FFFFFF',
                    fontWeight: 700,
                    textTransform: 'none',
                    px: 2.75,
                    py: 1.15,
                    '&:hover': { bgcolor: COLORS.greenDark },
                  }}
                >
                  Discover Our Story
                </Button>
                <Button
                  component={RouterLink}
                  to="/contact"
                  variant="outlined"
                  sx={{
                    borderRadius: R,
                    borderWidth: '1.5px',
                    borderColor: COLORS.dark,
                    color: COLORS.dark,
                    fontWeight: 700,
                    textTransform: 'none',
                    px: 2.5,
                    py: 1.1,
                    '&:hover': { borderWidth: '1.5px', bgcolor: COLORS.dark, color: '#FFFFFF' },
                  }}
                >
                  Schedule Campus Visit
                </Button>
              </Box>
            </Grid2>
          </Grid2>
        </Container>
      </Box>

      {/* ── 4. OUR PROGRAMS SECTION ── */}
      <Box id="programs" sx={{ py: { xs: 6.5, md: 10 }, bgcolor: '#FFFFFF' }}>
        <Container maxWidth="lg">
          <SectionHeader
            badge="Academic Programs"
            color={COLORS.red}
            title="Age-Appropriate Programs for Every Stage"
            subtitle="From playful toddlers taking their first steps to confident primary learners in Std. Vth — every classroom is designed for joyful mastery."
            action={{ label: 'Full Curriculum Details', to: '/programs' }}
          />

          <Grid2 container spacing={2.5} sx={{ mt: 4 }}>
            {PROGRAMS.map((prog, idx) => (
              <Grid2 size={{ xs: 12, sm: 6, md: 4 }} key={prog.id}>
                <motion.div
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.35, delay: idx * 0.05 }}
                  style={{ height: '100%' }}
                >
                  <Box
                    sx={{
                      height: '100%',
                      display: 'flex',
                      flexDirection: 'column',
                      bgcolor: '#FFFFFF',
                      border: `1px solid ${COLORS.border}`,
                      borderTop: `4px solid ${prog.color}`,
                      borderRadius: R,
                      overflow: 'hidden',
                      transition: 'transform 0.22s ease, box-shadow 0.22s ease',
                      '&:hover': {
                        transform: 'translateY(-4px)',
                        boxShadow: `6px 6px 0px ${alpha(prog.color, 0.22)}`,
                      },
                    }}
                  >
                    <Box sx={{ position: 'relative', height: 185, overflow: 'hidden', bgcolor: COLORS.dark }}>
                      <Box
                        component="img"
                        src={prog.image}
                        alt={prog.title}
                        loading="lazy"
                        sx={{
                          width: '100%',
                          height: '100%',
                          objectFit: 'cover',
                          objectPosition: prog.objectPosition || 'center 20%',
                          display: 'block',
                        }}
                      />
                      <Box
                        sx={{
                          position: 'absolute',
                          top: 12,
                          left: 12,
                          bgcolor: prog.color,
                          color: '#FFFFFF',
                          px: 1.1,
                          py: 0.35,
                          borderRadius: R,
                          fontSize: '0.68rem',
                          fontWeight: 800,
                          letterSpacing: '0.06em',
                          textTransform: 'uppercase',
                        }}
                      >
                        {prog.age}
                      </Box>
                      <Box
                        sx={{
                          position: 'absolute',
                          bottom: 0,
                          right: 0,
                          bgcolor: COLORS.dark,
                          color: COLORS.yellow,
                          px: 1.1,
                          py: 0.3,
                          fontFamily: 'monospace',
                          fontWeight: 800,
                          fontSize: '0.72rem',
                        }}
                      >
                        {prog.code}
                      </Box>
                    </Box>

                    <Box sx={{ p: 2.5, display: 'flex', flexDirection: 'column', flex: 1 }}>
                      <Typography
                        sx={{
                          fontSize: '0.68rem',
                          fontWeight: 800,
                          letterSpacing: '0.09em',
                          textTransform: 'uppercase',
                          color: prog.color,
                          mb: 0.4,
                        }}
                      >
                        {prog.category} · {prog.schedule}
                      </Typography>
                      <Typography
                        sx={{
                          fontFamily: DISPLAY_FONT,
                          fontWeight: 800,
                          fontSize: '1.2rem',
                          color: COLORS.ink,
                          mb: 1,
                        }}
                      >
                        {prog.title}
                      </Typography>
                      <Typography sx={{ fontSize: '0.84rem', lineHeight: 1.65, color: COLORS.body, mb: 2 }}>
                        {prog.summary}
                      </Typography>

                      <Box sx={{ mt: 'auto', pt: 1.5, borderTop: `1px solid ${COLORS.border}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Button
                          component={RouterLink}
                          to="/admissions"
                          size="small"
                          endIcon={<ArrowForwardIcon sx={{ fontSize: 15 }} />}
                          sx={{
                            borderRadius: R,
                            color: prog.color,
                            fontWeight: 800,
                            fontSize: '0.8rem',
                            textTransform: 'none',
                            p: 0,
                            '&:hover': { bgcolor: 'transparent', textDecoration: 'underline' },
                          }}
                        >
                          Enquire for Admission
                        </Button>
                      </Box>
                    </Box>
                  </Box>
                </motion.div>
              </Grid2>
            ))}
          </Grid2>
        </Container>
      </Box>

      {/* ── 5. WHY CHOOSE JDS? (HIGH-CONTRAST DARK EDITORIAL BAND) ── */}
      <Box sx={{ py: { xs: 6.5, md: 10 }, bgcolor: COLORS.dark, color: '#FFFFFF' }}>
        <Container maxWidth="lg">
          <SectionHeader
            dark
            badge="Why Choose JDS?"
            color={COLORS.yellow}
            title="Six Pillars That Make Parents Trust Us"
            subtitle="Thoughtfully built for safety, joyful academics, strong communication, and all-round growth of every child."
          />

          <Grid2 container spacing={2.5} sx={{ mt: 4 }}>
            {WHY_JDS.map((item) => (
              <Grid2 size={{ xs: 12, sm: 6, md: 4 }} key={item.code}>
                <Box
                  sx={{
                    height: '100%',
                    p: 3,
                    bgcolor: 'rgba(255,255,255,0.04)',
                    border: '1px solid rgba(255,255,255,0.12)',
                    borderTop: `4px solid ${item.color}`,
                    borderRadius: R,
                    transition: 'background-color 0.2s ease, transform 0.2s ease',
                    '&:hover': {
                      bgcolor: 'rgba(255,255,255,0.08)',
                      transform: 'translateY(-3px)',
                    },
                  }}
                >
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      mb: 2,
                    }}
                  >
                    <Box
                      sx={{
                        width: 44,
                        height: 44,
                        borderRadius: R,
                        bgcolor: item.color,
                        color: item.color === '#FFD100' ? COLORS.ink : '#FFFFFF',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      {WHY_ICONS[item.iconKey]}
                    </Box>
                    <Typography
                      sx={{
                        fontFamily: 'monospace',
                        fontWeight: 800,
                        fontSize: '1.15rem',
                        color: alpha('#FFFFFF', 0.3),
                      }}
                    >
                      {item.code}
                    </Typography>
                  </Box>
                  <Typography
                    sx={{
                      fontFamily: DISPLAY_FONT,
                      fontWeight: 700,
                      fontSize: '1.12rem',
                      color: '#FFFFFF',
                      mb: 0.9,
                    }}
                  >
                    {item.title}
                  </Typography>
                  <Typography sx={{ fontSize: '0.84rem', lineHeight: 1.65, color: alpha('#E2E8F0', 0.8) }}>
                    {item.desc}
                  </Typography>
                </Box>
              </Grid2>
            ))}
          </Grid2>
        </Container>
      </Box>

      {/* ── 6. JIL & STEAM LEARNING APPROACH ── */}
      <Box sx={{ py: { xs: 6.5, md: 10 }, bgcolor: '#FFFFFF' }}>
        <Container maxWidth="lg">
          <Grid2 container spacing={{ xs: 4, md: 5 }} alignItems="center">
            <Grid2 size={{ xs: 12, md: 6 }}>
              <SectionHeader
                badge="JIL & STEAM Methodology"
                color={COLORS.blue}
                title="Learning Beyond Textbooks"
                subtitle="Our Junior Integrated Learning (JIL) program nurtures the four core areas of child development through hands-on discovery."
              />

              <Grid2 container spacing={2} sx={{ mt: 3 }}>
                {CURRICULUM_PILLARS.map((p) => (
                  <Grid2 size={{ xs: 12, sm: 6 }} key={p.code}>
                    <Box
                      sx={{
                        height: '100%',
                        p: 2.25,
                        bgcolor: p.softBg,
                        border: `1px solid ${alpha(p.color, 0.25)}`,
                        borderLeft: `4px solid ${p.color}`,
                        borderRadius: R,
                      }}
                    >
                      <Typography sx={{ fontFamily: 'monospace', fontWeight: 800, fontSize: '0.72rem', color: p.color }}>
                        {p.code} · {p.subtitle}
                      </Typography>
                      <Typography
                        sx={{
                          fontFamily: DISPLAY_FONT,
                          fontWeight: 800,
                          fontSize: '1.08rem',
                          color: COLORS.ink,
                          mt: 0.3,
                          mb: 0.65,
                        }}
                      >
                        {p.title}
                      </Typography>
                      <Typography sx={{ fontSize: '0.8rem', lineHeight: 1.6, color: COLORS.body }}>
                        {p.desc}
                      </Typography>
                    </Box>
                  </Grid2>
                ))}
              </Grid2>

              <Button
                component={RouterLink}
                to="/programs"
                variant="contained"
                disableElevation
                endIcon={<ArrowForwardIcon sx={{ fontSize: 16 }} />}
                sx={{
                  mt: 3,
                  borderRadius: R,
                  bgcolor: COLORS.blue,
                  color: '#FFFFFF',
                  fontWeight: 700,
                  textTransform: 'none',
                  px: 2.75,
                  py: 1.1,
                  '&:hover': { bgcolor: '#0369A1' },
                }}
              >
                Explore Daily Schedule & STEAM
              </Button>
            </Grid2>

            <Grid2 size={{ xs: 12, md: 6 }}>
              <Grid2 container spacing={2}>
                <Grid2 size={{ xs: 12 }}>
                  <Box
                    sx={{
                      border: `2px solid ${COLORS.dark}`,
                      boxShadow: `6px 6px 0px ${COLORS.blue}`,
                      overflow: 'hidden',
                    }}
                  >
                    <Box
                      component="img"
                      src="/images/jds/montessori-blocks.jpg"
                      alt="Montessori wooden blocks and puzzles learning"
                      loading="lazy"
                      sx={{ width: '100%', height: { xs: 210, sm: 250 }, objectFit: 'cover', display: 'block' }}
                    />
                  </Box>
                </Grid2>
                <Grid2 size={{ xs: 6 }}>
                  <Box sx={{ border: `2px solid ${COLORS.dark}`, boxShadow: `4px 4px 0px ${COLORS.yellow}`, overflow: 'hidden' }}>
                    <Box
                      component="img"
                      src="/images/jds/flower-mosaic-craft.jpg"
                      alt="Flower mosaic craft activity"
                      loading="lazy"
                      sx={{ width: '100%', height: 155, objectFit: 'cover', display: 'block' }}
                    />
                  </Box>
                </Grid2>
                <Grid2 size={{ xs: 6 }}>
                  <Box sx={{ border: `2px solid ${COLORS.dark}`, boxShadow: `4px 4px 0px ${COLORS.red}`, overflow: 'hidden' }}>
                    <Box
                      component="img"
                      src="/images/jds/classroom-drawing.jpg"
                      alt="Creative drawing session"
                      loading="lazy"
                      sx={{ width: '100%', height: 155, objectFit: 'cover', objectPosition: 'center 20%', display: 'block' }}
                    />
                  </Box>
                </Grid2>
              </Grid2>
            </Grid2>
          </Grid2>
        </Container>
      </Box>

      {/* ── 7. REAL PAIBIGHA CAMPUS & FACILITIES ── */}
      <Box sx={{ py: { xs: 6.5, md: 9 }, bgcolor: COLORS.cream, borderTop: `1px solid ${COLORS.border}`, borderBottom: `1px solid ${COLORS.border}` }}>
        <Container maxWidth="lg">
          <SectionHeader
            badge="Real Campus Photos"
            color={COLORS.violet}
            title="Inside Junior Delhi School, Paibigha"
            subtitle="See our actual campus exterior, bilingual smart classroom, computer lab, and parent counselling office near Surya Mandir."
          />

          <Grid2 container spacing={2.5} sx={{ mt: 4 }}>
            {CAMPUS_FACILITIES.map((fac) => (
              <Grid2 size={{ xs: 12, sm: 6, md: 3 }} key={fac.title}>
                <Box
                  sx={{
                    height: '100%',
                    bgcolor: '#FFFFFF',
                    border: `1px solid ${COLORS.border}`,
                    borderTop: `4px solid ${fac.color}`,
                    borderRadius: R,
                    overflow: 'hidden',
                    display: 'flex',
                    flexDirection: 'column',
                  }}
                >
                  <Box sx={{ height: 195, overflow: 'hidden', bgcolor: COLORS.dark }}>
                    <Box
                      component="img"
                      src={fac.image}
                      alt={fac.title}
                      loading="lazy"
                      sx={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                        transition: 'transform 0.35s ease',
                        '&:hover': { transform: 'scale(1.05)' },
                      }}
                    />
                  </Box>
                  <Box sx={{ p: 2, flex: 1 }}>
                    <Typography
                      sx={{
                        fontSize: '0.65rem',
                        fontWeight: 800,
                        letterSpacing: '0.1em',
                        color: fac.color,
                        mb: 0.4,
                      }}
                    >
                      {fac.tag}
                    </Typography>
                    <Typography
                      sx={{
                        fontFamily: DISPLAY_FONT,
                        fontWeight: 800,
                        fontSize: '1rem',
                        color: COLORS.ink,
                        mb: 0.6,
                      }}
                    >
                      {fac.title}
                    </Typography>
                    <Typography sx={{ fontSize: '0.8rem', lineHeight: 1.55, color: COLORS.body }}>
                      {fac.desc}
                    </Typography>
                  </Box>
                </Box>
              </Grid2>
            ))}
          </Grid2>
        </Container>
      </Box>

      {/* ── 7B. FROM THE PRINCIPAL'S DESK & REAL CELEBRATIONS ── */}
      <Box sx={{ py: { xs: 6.5, md: 9.5 }, bgcolor: '#FFFFFF', borderBottom: `1px solid ${COLORS.border}` }}>
        <Container maxWidth="lg">
          <Grid2 container spacing={{ xs: 4, md: 5 }} alignItems="center" sx={{ mb: 6 }}>
            <Grid2 size={{ xs: 12, md: 4.5 }}>
              <Box sx={{ position: 'relative', pr: 2, pb: 2 }}>
                <Box
                  component="img"
                  src="/images/jds/principal-smiling.jpg"
                  alt={`Principal ${SCHOOL_INFO.principalName}`}
                  loading="lazy"
                  sx={{
                    width: '100%',
                    height: { xs: 320, md: 370 },
                    objectFit: 'cover',
                    objectPosition: 'center 15%',
                    display: 'block',
                    borderRadius: R,
                    border: `2px solid ${COLORS.dark}`,
                    boxShadow: `8px 8px 0px ${COLORS.yellow}`,
                  }}
                />
                <Box
                  sx={{
                    position: 'absolute',
                    left: 14,
                    bottom: 28,
                    bgcolor: COLORS.dark,
                    color: '#FFFFFF',
                    px: 1.75,
                    py: 0.9,
                    borderLeft: `4px solid ${COLORS.yellow}`,
                    borderRadius: R,
                  }}
                >
                  <Typography sx={{ fontFamily: DISPLAY_FONT, fontWeight: 800, fontSize: '0.96rem', lineHeight: 1.2 }}>
                    {SCHOOL_INFO.principalName}
                  </Typography>
                  <Typography sx={{ fontSize: '0.68rem', color: COLORS.yellow, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                    Principal · JDS Paibigha
                  </Typography>
                </Box>
              </Box>
            </Grid2>
            <Grid2 size={{ xs: 12, md: 7.5 }}>
              <SectionHeader
                badge={`From the Principal’s Desk · ${SCHOOL_INFO.networkBadge}`}
                color={COLORS.green}
                title="Personal Care, Cultural Values & Strong Foundations"
              />
              <Typography
                sx={{
                  mt: 2.25,
                  pl: 2.5,
                  borderLeft: `4px solid ${COLORS.yellow}`,
                  fontSize: '0.98rem',
                  lineHeight: 1.75,
                  fontStyle: 'italic',
                  color: COLORS.ink,
                  fontWeight: 500,
                }}
              >
                “At Junior Delhi School, Paibigha, every student is known by name, nurtured with
                affection, and guided toward strong English–Hindi fluency, computer literacy, and
                Navodaya & Sainik School foundation excellence.”
              </Typography>
              <Typography sx={{ mt: 1.75, fontSize: '0.9rem', lineHeight: 1.7, color: COLORS.body }}>
                From celebrating Janmashtami and Teachers’ Day together to gifting personalized
                birthday cards to every child, we build a school family where learning truly feels
                like home.
              </Typography>
              <Button
                component={RouterLink}
                to="/about"
                variant="contained"
                disableElevation
                endIcon={<ArrowForwardIcon sx={{ fontSize: 16 }} />}
                sx={{
                  mt: 2.75,
                  borderRadius: R,
                  bgcolor: COLORS.dark,
                  color: COLORS.yellow,
                  fontWeight: 700,
                  textTransform: 'none',
                  px: 2.5,
                  py: 1.05,
                  '&:hover': { bgcolor: COLORS.green, color: '#FFFFFF' },
                }}
              >
                Meet Our School Family
              </Button>
            </Grid2>
          </Grid2>

          <SectionHeader
            badge="Real Campus Celebrations"
            color={COLORS.red}
            title="Festivals, Teachers’ Day & Birthday Joy"
            subtitle="Captured straight from our Paibigha campus events and everyday classroom bonding."
          />

          <Grid2 container spacing={2.5} sx={{ mt: 3.5 }}>
            {CELEBRATION_HIGHLIGHTS.map((item) => (
              <Grid2 size={{ xs: 12, sm: 6, md: 3 }} key={item.title}>
                <Box
                  sx={{
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    bgcolor: COLORS.cream,
                    border: `1px solid ${COLORS.border}`,
                    borderTop: `4px solid ${item.color}`,
                    borderRadius: R,
                    overflow: 'hidden',
                  }}
                >
                  <Box sx={{ height: 245, overflow: 'hidden', bgcolor: COLORS.dark }}>
                    <Box
                      component="img"
                      src={item.src}
                      alt={item.title}
                      loading="lazy"
                      sx={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                        objectPosition: item.objectPosition || 'center 15%',
                        display: 'block',
                        transition: 'transform 0.35s ease',
                        '&:hover': { transform: 'scale(1.05)' },
                      }}
                    />
                  </Box>
                  <Box sx={{ p: 2, flex: 1 }}>
                    <Typography sx={{ fontSize: '0.65rem', fontWeight: 800, color: item.color, letterSpacing: '0.1em' }}>
                      {item.tag}
                    </Typography>
                    <Typography sx={{ fontFamily: DISPLAY_FONT, fontWeight: 800, fontSize: '1.02rem', color: COLORS.ink, mt: 0.3, mb: 0.6 }}>
                      {item.title}
                    </Typography>
                    <Typography sx={{ fontSize: '0.8rem', lineHeight: 1.55, color: COLORS.body }}>
                      {item.desc}
                    </Typography>
                  </Box>
                </Box>
              </Grid2>
            ))}
          </Grid2>
        </Container>
      </Box>

      {/* ── 7C. HOSTEL FACILITIES & CAMPUS VIDEO SPOTLIGHT ── */}
      <Box
        id="hostel"
        sx={{
          scrollMarginTop: 120,
          py: { xs: 6.5, md: 9.5 },
          bgcolor: COLORS.cream,
          borderBottom: `1px solid ${COLORS.border}`,
        }}
      >
        <Container maxWidth="lg">
          <Grid2 container spacing={{ xs: 4, md: 5 }} alignItems="center">
            <Grid2 size={{ xs: 12, md: 7 }}>
              <SectionHeader
                badge="Hostel Facilities Available"
                color={COLORS.green}
                title="Safe, Disciplined & Caring Hostel Home"
                subtitle="Designed for families seeking trusted residential care alongside strong English–Hindi academics and Navodaya & Sainik School coaching."
              />

              <Grid2 container spacing={2} sx={{ mt: 3 }}>
                {HOSTEL_FEATURES.map((feat) => (
                  <Grid2 size={{ xs: 12, sm: 6 }} key={feat.code}>
                    <Box
                      sx={{
                        height: '100%',
                        p: 2,
                        bgcolor: '#FFFFFF',
                        border: `1px solid ${COLORS.border}`,
                        borderLeft: `4px solid ${feat.color}`,
                        borderRadius: R,
                      }}
                    >
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                        <Typography sx={{ fontFamily: 'monospace', fontWeight: 800, fontSize: '0.72rem', color: feat.color }}>
                          {feat.code}
                        </Typography>
                        <Typography sx={{ fontFamily: DISPLAY_FONT, fontWeight: 800, fontSize: '0.96rem', color: COLORS.ink }}>
                          {feat.title}
                        </Typography>
                      </Box>
                      <Typography sx={{ fontSize: '0.79rem', lineHeight: 1.55, color: COLORS.body }}>
                        {feat.desc}
                      </Typography>
                    </Box>
                  </Grid2>
                ))}
              </Grid2>

              <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap', mt: 3 }}>
                <Button
                  component={RouterLink}
                  to="/admissions"
                  variant="contained"
                  disableElevation
                  startIcon={<HotelIcon />}
                  sx={{
                    borderRadius: R,
                    bgcolor: COLORS.green,
                    color: '#FFFFFF',
                    fontWeight: 700,
                    textTransform: 'none',
                    px: 2.75,
                    py: 1.1,
                    '&:hover': { bgcolor: COLORS.greenDark },
                  }}
                >
                  Enquire for Hostel & Admission
                </Button>
                <Button
                  component="a"
                  href={SCHOOL_INFO.officePhoneLink}
                  variant="outlined"
                  startIcon={<PhoneIcon />}
                  sx={{
                    borderRadius: R,
                    borderWidth: '1.5px',
                    borderColor: COLORS.red,
                    color: COLORS.red,
                    fontWeight: 700,
                    textTransform: 'none',
                    px: 2.25,
                    py: 1.05,
                    '&:hover': { borderWidth: '1.5px', bgcolor: COLORS.redSoft },
                  }}
                >
                  Office: {SCHOOL_INFO.officePhoneDisplay}
                </Button>
              </Box>
            </Grid2>

            {/* Campus Video Spotlight */}
            <Grid2 size={{ xs: 12, md: 5 }}>
              <Box
                sx={{
                  bgcolor: COLORS.dark,
                  border: `2px solid ${COLORS.dark}`,
                  boxShadow: `8px 8px 0px ${COLORS.yellow}`,
                  borderRadius: R,
                  overflow: 'hidden',
                }}
              >
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1,
                    px: 2,
                    py: 1.1,
                    bgcolor: COLORS.dark,
                    borderBottom: `2px solid ${COLORS.yellow}`,
                  }}
                >
                  <PlayCircleFilledIcon sx={{ color: COLORS.yellow, fontSize: 20 }} />
                  <Typography sx={{ fontFamily: DISPLAY_FONT, fontWeight: 700, fontSize: '0.86rem', color: '#FFFFFF' }}>
                    Campus Glimpse Video — JDS Paibigha
                  </Typography>
                </Box>
                <Box
                  component="video"
                  controls
                  playsInline
                  preload="metadata"
                  poster="/images/jds/independence-day-group.jpg"
                  src={SCHOOL_INFO.campusVideo}
                  sx={{ width: '100%', maxHeight: 420, display: 'block', bgcolor: '#000000' }}
                />
              </Box>
            </Grid2>
          </Grid2>
        </Container>
      </Box>

      {/* ── 8. CAMPUS LIFE GALLERY PREVIEW + LIGHTBOX ── */}
      <Box sx={{ py: { xs: 6.5, md: 10 }, bgcolor: '#FFFFFF' }}>
        <Container maxWidth="lg">
          <SectionHeader
            badge="Life at JDS"
            color={COLORS.orange}
            title="Joyful Moments & Celebrations"
            subtitle="Click any photo to view it full-screen."
            action={{ label: `View All ${GALLERY_IMAGES.length} Photos`, to: '/gallery' }}
          />

          <Grid2 container spacing={1.5} sx={{ mt: 4 }}>
            {HOME_GALLERY.map((img, idx) => (
              <Grid2 size={{ xs: 6, sm: 4, md: 3 }} key={img.src}>
                <Box
                  onClick={() => setLightbox(idx)}
                  sx={{
                    position: 'relative',
                    height: { xs: 165, sm: 215, md: 235 },
                    overflow: 'hidden',
                    cursor: 'pointer',
                    borderRadius: R,
                    border: `2px solid ${COLORS.border}`,
                    '&:hover img': { transform: 'scale(1.06)' },
                    '&:hover .galleryOverlay': { opacity: 1 },
                  }}
                >
                  <Box
                    component="img"
                    src={img.src}
                    alt={img.title}
                    loading="lazy"
                    sx={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                      objectPosition: img.objectPosition || 'center 18%',
                      transition: 'transform 0.35s ease',
                    }}
                  />
                  <Box
                    className="galleryOverlay"
                    sx={{
                      position: 'absolute',
                      inset: 0,
                      bgcolor: 'rgba(11,31,26,0.68)',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      p: 1.75,
                      opacity: 0,
                      transition: 'opacity 0.25s ease',
                    }}
                  >
                    <Box
                      sx={{
                        alignSelf: 'flex-end',
                        width: 32,
                        height: 32,
                        bgcolor: COLORS.yellow,
                        color: COLORS.ink,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        borderRadius: R,
                      }}
                    >
                      <ZoomInIcon fontSize="small" />
                    </Box>
                    <Box>
                      <Typography sx={{ fontSize: '0.64rem', fontWeight: 800, color: COLORS.yellow, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                        {img.category}
                      </Typography>
                      <Typography sx={{ fontFamily: DISPLAY_FONT, fontWeight: 700, fontSize: '0.96rem', color: '#FFFFFF' }}>
                        {img.title}
                      </Typography>
                    </Box>
                  </Box>
                  <Box sx={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 3, bgcolor: img.color }} />
                </Box>
              </Grid2>
            ))}
          </Grid2>
        </Container>
      </Box>

      {/* Lightbox */}
      <Dialog
        open={lightbox !== null}
        onClose={() => setLightbox(null)}
        maxWidth="lg"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: R,
            bgcolor: COLORS.dark,
            border: `2px solid ${COLORS.yellow}`,
            m: { xs: 1.5, sm: 3 },
          },
        }}
      >
        {lightbox !== null && (
          <Box sx={{ position: 'relative', p: { xs: 1, sm: 2 } }}>
            <IconButton
              aria-label="Close"
              onClick={() => setLightbox(null)}
              sx={{
                position: 'absolute',
                top: 12,
                right: 12,
                zIndex: 3,
                borderRadius: R,
                bgcolor: COLORS.red,
                color: '#FFFFFF',
                '&:hover': { bgcolor: COLORS.redDark },
              }}
            >
              <CloseIcon fontSize="small" />
            </IconButton>
            <IconButton
              aria-label="Previous photo"
              onClick={() => setLightbox((i) => (i - 1 + HOME_GALLERY.length) % HOME_GALLERY.length)}
              sx={{
                position: 'absolute',
                left: 12,
                top: '50%',
                transform: 'translateY(-50%)',
                zIndex: 3,
                borderRadius: R,
                bgcolor: 'rgba(11,31,26,0.8)',
                color: '#FFFFFF',
                border: '1px solid rgba(255,255,255,0.4)',
                '&:hover': { bgcolor: COLORS.green },
              }}
            >
              <ChevronLeftIcon />
            </IconButton>
            <IconButton
              aria-label="Next photo"
              onClick={() => setLightbox((i) => (i + 1) % HOME_GALLERY.length)}
              sx={{
                position: 'absolute',
                right: 12,
                top: '50%',
                transform: 'translateY(-50%)',
                zIndex: 3,
                borderRadius: R,
                bgcolor: 'rgba(11,31,26,0.8)',
                color: '#FFFFFF',
                border: '1px solid rgba(255,255,255,0.4)',
                '&:hover': { bgcolor: COLORS.green },
              }}
            >
              <ChevronRightIcon />
            </IconButton>
            <Box
              component="img"
              src={HOME_GALLERY[lightbox].src}
              alt={HOME_GALLERY[lightbox].title}
              sx={{
                width: '100%',
                maxHeight: '76vh',
                objectFit: 'contain',
                display: 'block',
                mx: 'auto',
              }}
            />
            <Box sx={{ pt: 1.5, textAlign: 'center' }}>
              <Typography sx={{ fontFamily: DISPLAY_FONT, fontWeight: 700, fontSize: '1.05rem', color: COLORS.yellow }}>
                {HOME_GALLERY[lightbox].title}
              </Typography>
              <Typography sx={{ fontSize: '0.82rem', color: '#E2E8F0', mt: 0.25 }}>
                {HOME_GALLERY[lightbox].caption}
              </Typography>
            </Box>
          </Box>
        )}
      </Dialog>

      {/* ── 9. OUR HAPPY PARENTS (TESTIMONIALS) ── */}
      <Box sx={{ py: { xs: 6.5, md: 9 }, bgcolor: COLORS.cream, borderTop: `1px solid ${COLORS.border}` }}>
        <Container maxWidth="lg">
          <SectionHeader
            align="center"
            badge="Happy Parents"
            color={COLORS.green}
            title="What Families Say About Us"
            subtitle="Real trust built through caring teachers, safe classrooms, and visible progress in every child."
          />

          <Grid2 container spacing={2.5} sx={{ mt: 4 }}>
            {TESTIMONIALS.slice(0, 3).map((t) => (
              <Grid2 size={{ xs: 12, md: 4 }} key={t.name}>
                <Box
                  sx={{
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    p: 3,
                    bgcolor: '#FFFFFF',
                    border: `1px solid ${COLORS.border}`,
                    borderLeft: `4px solid ${t.color}`,
                    borderRadius: R,
                  }}
                >
                  <Box sx={{ display: 'flex', gap: 0.25, mb: 1.5 }}>
                    {[1, 2, 3, 4, 5].map((s) => (
                      <StarIcon key={s} sx={{ fontSize: 17, color: '#F59E0B' }} />
                    ))}
                  </Box>
                  <Typography
                    sx={{
                      fontSize: '0.88rem',
                      lineHeight: 1.7,
                      color: COLORS.body,
                      fontStyle: 'italic',
                      mb: 2.5,
                      flex: 1,
                    }}
                  >
                    “{t.quote}”
                  </Typography>
                  <Box sx={{ pt: 1.5, borderTop: `1px solid ${COLORS.border}` }}>
                    <Typography sx={{ fontFamily: DISPLAY_FONT, fontWeight: 800, fontSize: '0.96rem', color: COLORS.ink }}>
                      {t.name}
                    </Typography>
                    <Typography sx={{ fontSize: '0.76rem', fontWeight: 600, color: t.color }}>
                      {t.role}
                    </Typography>
                  </Box>
                </Box>
              </Grid2>
            ))}
          </Grid2>
        </Container>
      </Box>

      {/* ── 10. ONLINE ADMISSION FORM SECTION ── */}
      <Box
        id="admission"
        sx={{
          scrollMarginTop: 100,
          py: { xs: 6.5, md: 10 },
          bgcolor: '#FFFFFF',
          borderTop: `1px solid ${COLORS.border}`,
        }}
      >
        <Container maxWidth="lg">
          <Grid2 container spacing={{ xs: 4, md: 5 }} alignItems="flex-start">
            <Grid2 size={{ xs: 12, md: 5 }}>
              <SectionHeader
                badge={`Admissions Open ${SCHOOL_INFO.session}`}
                color={COLORS.red}
                title="Begin Your Child’s Learning Journey"
                subtitle="Seats are filling fast for Pre-Nursery, Nursery, LKG, UKG, Std. I–Vth & Day Care."
              />

              <Box sx={{ mt: 3, border: `1px solid ${COLORS.border}`, borderRadius: R, overflow: 'hidden' }}>
                <Box sx={{ bgcolor: COLORS.dark, color: '#FFFFFF', px: 2, py: 1.25 }}>
                  <Typography sx={{ fontFamily: DISPLAY_FONT, fontWeight: 700, fontSize: '0.88rem', color: COLORS.yellow }}>
                    Quick Age Eligibility Guide
                  </Typography>
                </Box>
                {AGE_CRITERIA.map((row, idx) => (
                  <Box
                    key={row.program}
                    sx={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      px: 2,
                      py: 1.15,
                      bgcolor: idx % 2 === 0 ? '#FFFFFF' : COLORS.cream,
                      borderBottom: idx < AGE_CRITERIA.length - 1 ? `1px solid ${COLORS.border}` : 'none',
                      borderLeft: `4px solid ${row.color}`,
                    }}
                  >
                    <Typography sx={{ fontSize: '0.8rem', fontWeight: 700, color: COLORS.ink }}>
                      {row.program}
                    </Typography>
                    <Typography sx={{ fontSize: '0.78rem', fontWeight: 800, color: row.color }}>
                      {row.age}
                    </Typography>
                  </Box>
                ))}
              </Box>

              <Box sx={{ display: 'flex', gap: 1.25, flexWrap: 'wrap', mt: 2.5 }}>
                <Button
                  component="a"
                  href={SCHOOL_INFO.phoneLink}
                  variant="contained"
                  disableElevation
                  startIcon={<PhoneIcon />}
                  sx={{
                    borderRadius: R,
                    bgcolor: COLORS.green,
                    color: '#FFFFFF',
                    fontWeight: 700,
                    textTransform: 'none',
                    '&:hover': { bgcolor: COLORS.greenDark },
                  }}
                >
                  {SCHOOL_INFO.phoneDisplay}
                </Button>
                <Button
                  component="a"
                  href={SCHOOL_INFO.whatsappLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  variant="outlined"
                  startIcon={<WhatsAppIcon />}
                  sx={{
                    borderRadius: R,
                    borderWidth: '1.5px',
                    borderColor: '#16A34A',
                    color: '#15803D',
                    fontWeight: 700,
                    textTransform: 'none',
                    '&:hover': { borderWidth: '1.5px', bgcolor: '#F0FDF4' },
                  }}
                >
                  Chat on WhatsApp
                </Button>
              </Box>
            </Grid2>

            <Grid2 size={{ xs: 12, md: 7 }}>
              <AdmissionFormCard />
            </Grid2>
          </Grid2>
        </Container>
      </Box>

      {/* ── 11. VISIT CAMPUS & GOOGLE MAP CTA BAND ── */}
      <RainbowBar height={4} />
      <Box sx={{ bgcolor: COLORS.dark, color: '#FFFFFF', py: { xs: 6, md: 8 } }}>
        <Container maxWidth="lg">
          <Grid2 container spacing={4} alignItems="center">
            <Grid2 size={{ xs: 12, md: 5 }}>
              <Typography
                sx={{
                  fontSize: '0.72rem',
                  fontWeight: 800,
                  letterSpacing: '0.12em',
                  textTransform: 'uppercase',
                  color: COLORS.yellow,
                  mb: 1,
                }}
              >
                Visit Our Campus
              </Typography>
              <Typography
                variant="h2"
                sx={{
                  fontFamily: DISPLAY_FONT,
                  fontWeight: 800,
                  fontSize: { xs: '1.7rem', md: '2.15rem' },
                  lineHeight: 1.15,
                  mb: 1.5,
                }}
              >
                Find Junior Delhi School in Paibigha, Gaya
              </Typography>
              <Typography sx={{ fontSize: '0.9rem', lineHeight: 1.65, color: alpha('#E2E8F0', 0.85), mb: 2.5 }}>
                We warmly invite parents to tour our classrooms, meet our educators, and experience
                our joyful learning environment firsthand.
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.25, mb: 3 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.2 }}>
                  <LocationOnIcon sx={{ color: COLORS.yellow, fontSize: 20 }} />
                  <Typography sx={{ fontSize: '0.88rem', fontWeight: 600 }}>{SCHOOL_INFO.address}</Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.2 }}>
                  <AccessTimeIcon sx={{ color: '#4ADE80', fontSize: 20 }} />
                  <Typography sx={{ fontSize: '0.88rem', fontWeight: 600 }}>{SCHOOL_INFO.timings}</Typography>
                </Box>
              </Box>
              <Box sx={{ display: 'flex', gap: 1.25, flexWrap: 'wrap' }}>
                <Button
                  component="a"
                  href={SCHOOL_INFO.mapsLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  variant="contained"
                  disableElevation
                  startIcon={<DirectionsIcon />}
                  sx={{
                    borderRadius: R,
                    bgcolor: COLORS.yellow,
                    color: COLORS.ink,
                    fontWeight: 800,
                    textTransform: 'none',
                    px: 2.5,
                    py: 1.1,
                    '&:hover': { bgcolor: '#F5C400' },
                  }}
                >
                  Open in Google Maps
                </Button>
                <Button
                  component={RouterLink}
                  to="/contact"
                  variant="outlined"
                  endIcon={<ArrowForwardIcon />}
                  sx={{
                    borderRadius: R,
                    borderColor: 'rgba(255,255,255,0.45)',
                    color: '#FFFFFF',
                    fontWeight: 700,
                    textTransform: 'none',
                    px: 2.5,
                    py: 1.1,
                    '&:hover': { borderColor: '#FFFFFF', bgcolor: 'rgba(255,255,255,0.1)' },
                  }}
                >
                  Contact Page
                </Button>
              </Box>
            </Grid2>

            <Grid2 size={{ xs: 12, md: 7 }}>
              <Box
                sx={{
                  border: `3px solid ${COLORS.yellow}`,
                  borderRadius: R,
                  overflow: 'hidden',
                  height: { xs: 260, md: 340 },
                  bgcolor: '#1E293B',
                }}
              >
                <Box
                  component="iframe"
                  title="Junior Delhi School Paibigha Location Map"
                  src={SCHOOL_INFO.mapsEmbed}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  sx={{ width: '100%', height: '100%', border: 0, display: 'block' }}
                />
              </Box>
            </Grid2>
          </Grid2>
        </Container>
      </Box>
    </Box>
  );
}
