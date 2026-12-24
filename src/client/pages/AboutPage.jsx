import { Link as RouterLink } from 'react-router-dom';
import { Box, Button, Container, Grid2, Typography, alpha } from '@mui/material';
import CheckIcon from '@mui/icons-material/Check';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import VisibilityIcon from '@mui/icons-material/Visibility';
import FlagIcon from '@mui/icons-material/Flag';
import FavoriteIcon from '@mui/icons-material/Favorite';
import ShieldIcon from '@mui/icons-material/Shield';
import {
  BRAND_TOKENS,
  CAMPUS_FACILITIES,
  CELEBRATION_HIGHLIGHTS,
  SCHOOL_INFO,
} from '../data/schoolData';
import { PageBanner, RainbowBar, SectionHeader } from '../components/shared/PublicUi';

const { R, COLORS, DISPLAY_FONT } = BRAND_TOKENS;

const VALUES = [
  {
    title: 'Our Vision',
    color: COLORS.green,
    icon: <VisibilityIcon sx={{ fontSize: 22 }} />,
    text: 'To be Paibigha’s most trusted foundational school where every child discovers joy in learning, develops strong character, and grows into a confident, compassionate global citizen.',
  },
  {
    title: 'Our Mission',
    color: COLORS.red,
    icon: <FlagIcon sx={{ fontSize: 22 }} />,
    text: 'To deliver NEP-aligned, play-based and primary education through trained caring teachers, smart digital classrooms, STEAM discovery, and active partnership with parents.',
  },
  {
    title: 'Core Values',
    color: COLORS.blue,
    icon: <FavoriteIcon sx={{ fontSize: 22 }} />,
    text: 'Child safety first, mutual respect, honesty, curiosity, discipline, creativity, and inclusive warmth — ensuring every learner feels seen, valued, and inspired every single day.',
  },
];

const SAFETY_STANDARDS = [
  'CCTV-monitored campus corridors, entry gate & play area',
  'Controlled visitor verification and parent-pickup handover',
  'Clean drinking water & hygienic child-friendly washrooms',
  'First-aid readiness in the Principal & Admin office',
  'Caring female attendants for toddler care & comfort',
  'Regular parent communication via app, phone & PTM',
];

export default function AboutPage() {
  return (
    <Box sx={{ bgcolor: '#FFFFFF', width: '100%' }}>
      <PageBanner
        badge="About Our School"
        title="About Junior Delhi School, Paibigha"
        subtitle="Bringing joyful, safe, and future-ready early childhood & primary education to Paibigha, Gaya — true to our promise: Great Place To Grow."
        breadcrumb="About"
        accent={COLORS.yellow}
        image="/images/jds/playground-group.webp"
        cta={{ label: 'Apply for Admission', to: '/admissions' }}
      />

      {/* Heritage & Story */}
      <Box sx={{ py: { xs: 6, md: 9 }, bgcolor: '#FFFFFF' }}>
        <Container maxWidth="lg">
          <Grid2 container spacing={{ xs: 4, md: 6 }} alignItems="center">
            <Grid2 size={{ xs: 12, md: 6 }}>
              <Box
                sx={{
                  border: `2px solid ${COLORS.dark}`,
                  boxShadow: `8px 8px 0px ${COLORS.green}`,
                  overflow: 'hidden',
                }}
              >
                <Box
                  component="img"
                  src="/images/jds/campus-building.jpg"
                  alt="Junior Delhi School Paibigha Campus Building"
                  sx={{ width: '100%', height: { xs: 300, md: 410 }, objectFit: 'cover', display: 'block' }}
                />
              </Box>
            </Grid2>
            <Grid2 size={{ xs: 12, md: 6 }}>
              <SectionHeader
                badge={`School Code: ${SCHOOL_INFO.schoolCode}`}
                color={COLORS.green}
                title="Building Strong Foundations Right Here in Paibigha"
              />
              <Typography sx={{ mt: 2, fontSize: '0.95rem', lineHeight: 1.78, color: COLORS.body }}>
                Located conveniently at <strong>{SCHOOL_INFO.address}</strong>,{' '}
                <strong>Junior Delhi School, Paibigha (Gaya)</strong> is proud to be part of the
                respected Junior Delhi School network (<strong>{SCHOOL_INFO.networkBadge}</strong>)
                dedicated to joyful, CBSE-aligned English medium early childhood education.
              </Typography>
              <Typography sx={{ mt: 1.5, fontSize: '0.93rem', lineHeight: 1.75, color: COLORS.body }}>
                With our <strong>{SCHOOL_INFO.established}</strong>, families in Paibigha and
                surrounding areas now have access to modern smart TV classrooms, bilingual
                Hindi–English learning murals, Montessori puzzles, a dedicated student computer lab,
                and <strong>Navodaya & Sainik School foundation preparation</strong> — all from{' '}
                <strong>Pre-Nursery to Std. Vth</strong> alongside Day Care support.
              </Typography>

              <Grid2 container spacing={1.5} sx={{ mt: 3 }}>
                {[
                  { label: 'Programs', val: 'Pre-Nursery – Std. V', color: COLORS.green },
                  { label: 'Age Group', val: '1.5 – 11 Years', color: COLORS.red },
                  { label: 'Curriculum', val: 'JIL & STEAM', color: COLORS.blue },
                  { label: 'Campus', val: 'CCTV Secured', color: COLORS.amber },
                ].map((stat) => (
                  <Grid2 size={{ xs: 6 }} key={stat.label}>
                    <Box
                      sx={{
                        p: 1.75,
                        bgcolor: COLORS.cream,
                        border: `1px solid ${COLORS.border}`,
                        borderLeft: `4px solid ${stat.color}`,
                        borderRadius: R,
                      }}
                    >
                      <Typography sx={{ fontSize: '0.68rem', fontWeight: 800, color: stat.color, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                        {stat.label}
                      </Typography>
                      <Typography sx={{ fontFamily: DISPLAY_FONT, fontWeight: 800, fontSize: '1.08rem', color: COLORS.ink, mt: 0.25 }}>
                        {stat.val}
                      </Typography>
                    </Box>
                  </Grid2>
                ))}
              </Grid2>
            </Grid2>
          </Grid2>
        </Container>
      </Box>

      {/* Vision, Mission, Values */}
      <Box sx={{ py: { xs: 6, md: 9 }, bgcolor: COLORS.cream, borderTop: `1px solid ${COLORS.border}`, borderBottom: `1px solid ${COLORS.border}` }}>
        <Container maxWidth="lg">
          <SectionHeader
            align="center"
            badge="Purpose & Philosophy"
            color={COLORS.red}
            title="Vision, Mission & Core Values"
          />
          <Grid2 container spacing={2.5} sx={{ mt: 4 }}>
            {VALUES.map((v) => (
              <Grid2 size={{ xs: 12, md: 4 }} key={v.title}>
                <Box
                  sx={{
                    height: '100%',
                    p: 3.5,
                    bgcolor: '#FFFFFF',
                    border: `1px solid ${COLORS.border}`,
                    borderTop: `5px solid ${v.color}`,
                    borderRadius: R,
                  }}
                >
                  <Box
                    sx={{
                      width: 46,
                      height: 46,
                      borderRadius: R,
                      bgcolor: v.color,
                      color: '#FFFFFF',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      mb: 2,
                    }}
                  >
                    {v.icon}
                  </Box>
                  <Typography sx={{ fontFamily: DISPLAY_FONT, fontWeight: 800, fontSize: '1.25rem', color: COLORS.ink, mb: 1.25 }}>
                    {v.title}
                  </Typography>
                  <Typography sx={{ fontSize: '0.88rem', lineHeight: 1.72, color: COLORS.body }}>
                    {v.text}
                  </Typography>
                </Box>
              </Grid2>
            ))}
          </Grid2>
        </Container>
      </Box>

      {/* Leadership Message */}
      <Box sx={{ py: { xs: 6, md: 9 }, bgcolor: '#FFFFFF' }}>
        <Container maxWidth="lg">
          <Grid2 container spacing={{ xs: 4, md: 6 }} alignItems="center">
            <Grid2 size={{ xs: 12, md: 7 }} sx={{ order: { xs: 2, md: 1 } }}>
              <SectionHeader
                badge="Message from Leadership"
                color={COLORS.amber}
                title="Every Child Deserves a Joyful Beginning"
              />
              <Typography
                sx={{
                  mt: 2.5,
                  pl: 2.5,
                  borderLeft: `4px solid ${COLORS.yellow}`,
                  fontSize: '1.02rem',
                  lineHeight: 1.75,
                  fontStyle: 'italic',
                  color: COLORS.ink,
                  fontWeight: 500,
                }}
              >
                “The first few years of schooling shape a child’s love for learning for life. At
                Junior Delhi School, Paibigha, our promise is simple — a safe campus, teachers who
                genuinely care, modern tools that spark curiosity, and values that keep children
                grounded and confident.”
              </Typography>
              <Typography sx={{ mt: 2, fontSize: '0.9rem', lineHeight: 1.72, color: COLORS.body }}>
                We warmly invite parents to visit our counselling desk, observe our classrooms, and
                join us in nurturing the bright future of Gaya’s youngest learners.
              </Typography>
              <Box sx={{ mt: 2.5 }}>
                <Typography sx={{ fontFamily: DISPLAY_FONT, fontWeight: 800, fontSize: '1.06rem', color: COLORS.ink }}>
                  {SCHOOL_INFO.principalName}
                </Typography>
                <Typography sx={{ fontSize: '0.84rem', fontWeight: 700, color: COLORS.green }}>
                  Principal · {SCHOOL_INFO.fullName}
                </Typography>
              </Box>
            </Grid2>
            <Grid2 size={{ xs: 12, md: 5 }} sx={{ order: { xs: 1, md: 2 } }}>
              <Box sx={{ position: 'relative', pb: { xs: 4, sm: 5 }, pr: { xs: 2, sm: 3 } }}>
                <Box
                  sx={{
                    border: `2px solid ${COLORS.dark}`,
                    boxShadow: `6px 6px 0px ${COLORS.yellow}`,
                    overflow: 'hidden',
                  }}
                >
                  <Box
                    component="img"
                    src="/images/jds/principal-smiling.jpg"
                    alt={`Principal ${SCHOOL_INFO.principalName} with student`}
                    sx={{
                      width: '100%',
                      height: { xs: 300, md: 375 },
                      objectFit: 'cover',
                      objectPosition: 'center 15%',
                      display: 'block',
                    }}
                  />
                </Box>
                <Box
                  sx={{
                    position: 'absolute',
                    right: 0,
                    bottom: 0,
                    width: '44%',
                    bgcolor: '#FFFFFF',
                    p: 0.7,
                    border: `2px solid ${COLORS.dark}`,
                    boxShadow: `4px 4px 0px ${COLORS.green}`,
                  }}
                >
                  <Box
                    component="img"
                    src="/images/jds/birthday-celebration.jpg"
                    alt="Student birthday greeting celebration"
                    sx={{
                      width: '100%',
                      height: { xs: 115, sm: 135 },
                      objectFit: 'cover',
                      objectPosition: 'center 15%',
                      display: 'block',
                    }}
                  />
                </Box>
              </Box>
            </Grid2>
          </Grid2>
        </Container>
      </Box>

      {/* Festivals & School Family */}
      <Box sx={{ py: { xs: 6, md: 8.5 }, bgcolor: COLORS.cream, borderTop: `1px solid ${COLORS.border}` }}>
        <Container maxWidth="lg">
          <SectionHeader
            badge="Festivals & School Family"
            color={COLORS.red}
            title="Moments That Make JDS Paibigha Special"
            subtitle="Real photographs of our students, teachers, Janmashtami festivities, Teachers’ Day, and birthday celebrations."
            action={{ label: 'Full Photo Gallery', to: '/gallery' }}
          />
          <Grid2 container spacing={2.5} sx={{ mt: 3.5 }}>
            {[
              { src: '/images/jds/students-teacher-group.jpg', title: 'Happy Classmates & Educator', pos: 'center 18%', color: COLORS.green },
              { src: '/images/jds/teachers-day-group-1.jpg', title: 'Teachers’ Day Celebration', pos: 'center 18%', color: COLORS.blue },
              CELEBRATION_HIGHLIGHTS[0] && { src: CELEBRATION_HIGHLIGHTS[0].src, title: CELEBRATION_HIGHLIGHTS[0].title, pos: CELEBRATION_HIGHLIGHTS[0].objectPosition, color: CELEBRATION_HIGHLIGHTS[0].color },
              CELEBRATION_HIGHLIGHTS[1] && { src: CELEBRATION_HIGHLIGHTS[1].src, title: CELEBRATION_HIGHLIGHTS[1].title, pos: CELEBRATION_HIGHLIGHTS[1].objectPosition, color: CELEBRATION_HIGHLIGHTS[1].color },
            ].filter(Boolean).map((p) => (
              <Grid2 size={{ xs: 6, md: 3 }} key={p.src}>
                <Box sx={{ border: `1px solid ${COLORS.border}`, borderTop: `4px solid ${p.color}`, bgcolor: '#FFFFFF', borderRadius: R, overflow: 'hidden', height: '100%' }}>
                  <Box component="img" src={p.src} alt={p.title} loading="lazy" sx={{ width: '100%', height: { xs: 175, md: 235 }, objectFit: 'cover', objectPosition: p.pos, display: 'block' }} />
                  <Typography sx={{ p: 1.5, fontFamily: DISPLAY_FONT, fontWeight: 700, fontSize: '0.9rem', color: COLORS.ink }}>
                    {p.title}
                  </Typography>
                </Box>
              </Grid2>
            ))}
          </Grid2>
        </Container>
      </Box>

      {/* Campus Infrastructure */}
      <Box sx={{ py: { xs: 6, md: 9 }, bgcolor: COLORS.dark, color: '#FFFFFF' }}>
        <Container maxWidth="lg">
          <SectionHeader
            dark
            badge="Campus Infrastructure"
            color={COLORS.yellow}
            title="Real Facilities Built for Young Learners"
          />
          <Grid2 container spacing={2.5} sx={{ mt: 4 }}>
            {CAMPUS_FACILITIES.map((fac) => (
              <Grid2 size={{ xs: 12, sm: 6 }} key={fac.title}>
                <Box
                  sx={{
                    display: 'flex',
                    flexDirection: { xs: 'column', sm: 'row' },
                    bgcolor: 'rgba(255,255,255,0.05)',
                    border: '1px solid rgba(255,255,255,0.12)',
                    borderLeft: `4px solid ${fac.color}`,
                    borderRadius: R,
                    overflow: 'hidden',
                    height: '100%',
                  }}
                >
                  <Box
                    component="img"
                    src={fac.image}
                    alt={fac.title}
                    sx={{
                      width: { xs: '100%', sm: 200 },
                      height: { xs: 200, sm: 'auto' },
                      minHeight: { sm: 190 },
                      objectFit: 'cover',
                      flexShrink: 0,
                    }}
                  />
                  <Box sx={{ p: 2.5, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                    <Typography sx={{ fontSize: '0.66rem', fontWeight: 800, color: COLORS.yellow, letterSpacing: '0.1em' }}>
                      {fac.tag}
                    </Typography>
                    <Typography sx={{ fontFamily: DISPLAY_FONT, fontWeight: 800, fontSize: '1.1rem', mt: 0.4, mb: 0.8 }}>
                      {fac.title}
                    </Typography>
                    <Typography sx={{ fontSize: '0.83rem', lineHeight: 1.65, color: alpha('#E2E8F0', 0.82) }}>
                      {fac.desc}
                    </Typography>
                  </Box>
                </Box>
              </Grid2>
            ))}
          </Grid2>
        </Container>
      </Box>

      {/* Safety Standards + CTA */}
      <Box sx={{ py: { xs: 6, md: 9 }, bgcolor: COLORS.cream }}>
        <Container maxWidth="lg">
          <Grid2 container spacing={4} alignItems="center">
            <Grid2 size={{ xs: 12, md: 7 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, mb: 1.5 }}>
                <Box sx={{ width: 38, height: 38, bgcolor: COLORS.green, color: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: R }}>
                  <ShieldIcon />
                </Box>
                <Typography sx={{ fontFamily: DISPLAY_FONT, fontWeight: 800, fontSize: '1.5rem', color: COLORS.ink }}>
                  Child Safety & Hygiene Standards
                </Typography>
              </Box>
              <Grid2 container spacing={1.5} sx={{ mt: 1 }}>
                {SAFETY_STANDARDS.map((s) => (
                  <Grid2 size={{ xs: 12, sm: 6 }} key={s}>
                    <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1, p: 1.5, bgcolor: '#FFFFFF', border: `1px solid ${COLORS.border}`, borderRadius: R }}>
                      <CheckIcon sx={{ fontSize: 18, color: COLORS.green, mt: 0.1, flexShrink: 0 }} />
                      <Typography sx={{ fontSize: '0.84rem', fontWeight: 600, color: COLORS.ink }}>{s}</Typography>
                    </Box>
                  </Grid2>
                ))}
              </Grid2>
            </Grid2>
            <Grid2 size={{ xs: 12, md: 5 }}>
              <Box sx={{ p: 3.5, bgcolor: COLORS.green, color: '#FFFFFF', borderRadius: R, border: `2px solid ${COLORS.dark}`, boxShadow: `6px 6px 0px ${COLORS.yellow}` }}>
                <Typography sx={{ fontFamily: DISPLAY_FONT, fontWeight: 800, fontSize: '1.4rem', mb: 1 }}>
                  Admissions Open {SCHOOL_INFO.session}
                </Typography>
                <Typography sx={{ fontSize: '0.88rem', lineHeight: 1.65, opacity: 0.94, mb: 2.5 }}>
                  Book a campus tour or submit your child’s admission enquiry online in under 2 minutes.
                </Typography>
                <Button
                  component={RouterLink}
                  to="/admissions"
                  variant="contained"
                  disableElevation
                  endIcon={<ArrowForwardIcon />}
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
                  Go to Admissions
                </Button>
              </Box>
            </Grid2>
          </Grid2>
        </Container>
      </Box>
      <RainbowBar height={4} />
    </Box>
  );
}
