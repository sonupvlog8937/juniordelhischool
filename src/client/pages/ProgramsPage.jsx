import { useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { Box, Button, Container, Grid2, Typography, alpha } from '@mui/material';
import CheckIcon from '@mui/icons-material/Check';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import ScheduleIcon from '@mui/icons-material/Schedule';
import {
  BRAND_TOKENS,
  CURRICULUM_PILLARS,
  DAILY_SCHEDULE,
  PROGRAMS,
  STEAM_FOUR_CS,
} from '../data/schoolData';
import { PageBanner, RainbowBar, SectionHeader } from '../components/shared/PublicUi';

const { R, COLORS, DISPLAY_FONT } = BRAND_TOKENS;
const FILTER_TABS = ['All Programs', 'Pre-Primary', 'Primary Std. I–V', 'Day Care'];

export default function ProgramsPage() {
  const [activeTab, setActiveTab] = useState('All Programs');

  const visiblePrograms =
    activeTab === 'All Programs'
      ? PROGRAMS
      : PROGRAMS.filter((p) => p.category === activeTab);

  return (
    <Box sx={{ bgcolor: '#FFFFFF', width: '100%' }}>
      <PageBanner
        badge="Curriculum & Wings"
        title="Programs & JIL / STEAM Learning"
        subtitle="Structured early childhood & primary programs designed to build curiosity, language confidence, logical reasoning, and creative joy."
        breadcrumb="Programs"
        accent={COLORS.blue}
        image="/images/jds/montessori-blocks.jpg"
        cta={{ label: 'Apply Now', to: '/admissions' }}
      />

      {/* Filter Tabs + Programs Grid */}
      <Box sx={{ py: { xs: 6, md: 9 }, bgcolor: '#FFFFFF' }}>
        <Container maxWidth="lg">
          <Box
            sx={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: 1,
              mb: 4,
              pb: 2,
              borderBottom: `2px solid ${COLORS.border}`,
            }}
          >
            {FILTER_TABS.map((tab) => {
              const selected = activeTab === tab;
              return (
                <Button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  disableElevation
                  sx={{
                    borderRadius: R,
                    textTransform: 'none',
                    fontFamily: DISPLAY_FONT,
                    fontWeight: 700,
                    fontSize: '0.84rem',
                    px: 2.25,
                    py: 0.9,
                    bgcolor: selected ? COLORS.green : COLORS.cream,
                    color: selected ? '#FFFFFF' : COLORS.ink,
                    border: `1.5px solid ${selected ? COLORS.green : COLORS.border}`,
                    '&:hover': {
                      bgcolor: selected ? COLORS.greenDark : COLORS.greenSoft,
                      borderColor: COLORS.green,
                    },
                  }}
                >
                  {tab}
                </Button>
              );
            })}
          </Box>

          <Grid2 container spacing={3}>
            {visiblePrograms.map((prog) => (
              <Grid2 size={{ xs: 12, md: 6 }} key={prog.id}>
                <Box
                  sx={{
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    bgcolor: '#FFFFFF',
                    border: `1px solid ${COLORS.border}`,
                    borderTop: `5px solid ${prog.color}`,
                    borderRadius: R,
                    overflow: 'hidden',
                  }}
                >
                  <Box sx={{ position: 'relative', height: 220, overflow: 'hidden', bgcolor: COLORS.dark }}>
                    <Box
                      component="img"
                      src={prog.image}
                      alt={prog.title}
                      sx={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: prog.objectPosition || 'center 20%' }}
                    />
                    <Box
                      sx={{
                        position: 'absolute',
                        top: 14,
                        left: 14,
                        px: 1.3,
                        py: 0.4,
                        bgcolor: prog.color,
                        color: '#FFFFFF',
                        borderRadius: R,
                        fontSize: '0.7rem',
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
                        bottom: 14,
                        right: 14,
                        px: 1.2,
                        py: 0.35,
                        bgcolor: COLORS.dark,
                        color: COLORS.yellow,
                        borderRadius: R,
                        fontSize: '0.68rem',
                        fontWeight: 700,
                      }}
                    >
                      {prog.schedule}
                    </Box>
                  </Box>

                  <Box sx={{ p: 3, display: 'flex', flexDirection: 'column', flex: 1 }}>
                    <Typography sx={{ fontSize: '0.7rem', fontWeight: 800, color: prog.color, textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                      {prog.category} · Program {prog.code}
                    </Typography>
                    <Typography sx={{ fontFamily: DISPLAY_FONT, fontWeight: 800, fontSize: '1.4rem', color: COLORS.ink, mt: 0.35, mb: 1 }}>
                      {prog.title}
                    </Typography>
                    <Typography sx={{ fontSize: '0.88rem', lineHeight: 1.68, color: COLORS.body, mb: 2 }}>
                      {prog.summary}
                    </Typography>

                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.85, mb: 2.5 }}>
                      {prog.highlights.map((hl) => (
                        <Box key={hl} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <CheckIcon sx={{ fontSize: 16, color: prog.color, flexShrink: 0 }} />
                          <Typography sx={{ fontSize: '0.83rem', fontWeight: 600, color: COLORS.ink }}>
                            {hl}
                          </Typography>
                        </Box>
                      ))}
                    </Box>

                    <Box sx={{ mt: 'auto', pt: 2, borderTop: `1px solid ${COLORS.border}` }}>
                      <Button
                        component={RouterLink}
                        to="/admissions"
                        variant="contained"
                        disableElevation
                        endIcon={<ArrowForwardIcon sx={{ fontSize: 16 }} />}
                        sx={{
                          borderRadius: R,
                          bgcolor: prog.color,
                          color: '#FFFFFF',
                          fontWeight: 700,
                          fontSize: '0.82rem',
                          textTransform: 'none',
                          '&:hover': { opacity: 0.9, bgcolor: prog.color },
                        }}
                      >
                        Enquire for {prog.title}
                      </Button>
                    </Box>
                  </Box>
                </Box>
              </Grid2>
            ))}
          </Grid2>
        </Container>
      </Box>

      {/* JIL & STEAM 4 C's */}
      <Box sx={{ py: { xs: 6, md: 9 }, bgcolor: COLORS.dark, color: '#FFFFFF' }}>
        <Container maxWidth="lg">
          <SectionHeader
            dark
            badge="Junior Integrated Learning"
            color={COLORS.yellow}
            title="The 4 C’s of Our STEAM Approach"
            subtitle="Every lesson blends Science, Technology, Engineering, Arts, and Mathematics through joyful age-appropriate play."
          />

          <Grid2 container spacing={2.5} sx={{ mt: 4 }}>
            {STEAM_FOUR_CS.map((c, idx) => (
              <Grid2 size={{ xs: 12, sm: 6, md: 3 }} key={c.title}>
                <Box
                  sx={{
                    height: '100%',
                    p: 3,
                    bgcolor: 'rgba(255,255,255,0.05)',
                    border: '1px solid rgba(255,255,255,0.12)',
                    borderTop: `4px solid ${c.color}`,
                    borderRadius: R,
                  }}
                >
                  <Typography
                    sx={{
                      fontFamily: DISPLAY_FONT,
                      fontWeight: 900,
                      fontSize: '2.4rem',
                      lineHeight: 1,
                      color: c.color,
                      mb: 1,
                    }}
                  >
                    0{idx + 1}
                  </Typography>
                  <Typography sx={{ fontFamily: DISPLAY_FONT, fontWeight: 800, fontSize: '1.15rem', mb: 0.75 }}>
                    {c.title}
                  </Typography>
                  <Typography sx={{ fontSize: '0.84rem', lineHeight: 1.6, color: alpha('#E2E8F0', 0.8) }}>
                    {c.desc}
                  </Typography>
                </Box>
              </Grid2>
            ))}
          </Grid2>

          <Grid2 container spacing={2.5} sx={{ mt: 4 }}>
            {CURRICULUM_PILLARS.map((p) => (
              <Grid2 size={{ xs: 12, sm: 6 }} key={p.code}>
                <Box
                  sx={{
                    p: 2.5,
                    bgcolor: 'rgba(255,255,255,0.04)',
                    borderLeft: `4px solid ${p.color}`,
                    borderRadius: R,
                  }}
                >
                  <Typography sx={{ fontSize: '0.7rem', fontWeight: 800, color: COLORS.yellow, letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                    {p.subtitle}
                  </Typography>
                  <Typography sx={{ fontFamily: DISPLAY_FONT, fontWeight: 700, fontSize: '1.12rem', mt: 0.25, mb: 0.6 }}>
                    {p.title}
                  </Typography>
                  <Typography sx={{ fontSize: '0.84rem', color: alpha('#E2E8F0', 0.8), lineHeight: 1.6 }}>
                    {p.desc}
                  </Typography>
                </Box>
              </Grid2>
            ))}
          </Grid2>
        </Container>
      </Box>

      {/* Sample Daily Schedule */}
      <Box sx={{ py: { xs: 6, md: 9 }, bgcolor: COLORS.cream }}>
        <Container maxWidth="lg">
          <SectionHeader
            badge="Typical Preschool Day"
            color={COLORS.green}
            title="Balanced Daily Routine"
            subtitle="A predictable, joyful rhythm mixing active movement, focused concepts, healthy breaks, and creative play."
          />

          <Box sx={{ mt: 4, border: `1px solid ${COLORS.border}`, borderRadius: R, overflow: 'hidden', bgcolor: '#FFFFFF' }}>
            {DAILY_SCHEDULE.map((row, idx) => (
              <Grid2
                container
                key={row.time}
                sx={{
                  alignItems: 'center',
                  borderBottom: idx < DAILY_SCHEDULE.length - 1 ? `1px solid ${COLORS.border}` : 'none',
                  borderLeft: `5px solid ${row.color}`,
                  bgcolor: idx % 2 === 0 ? '#FFFFFF' : '#FAFAF7',
                  px: { xs: 2, md: 3 },
                  py: 1.85,
                }}
              >
                <Grid2 size={{ xs: 12, sm: 3.5 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <ScheduleIcon sx={{ fontSize: 17, color: row.color }} />
                    <Typography sx={{ fontFamily: 'monospace', fontWeight: 800, fontSize: '0.82rem', color: row.color }}>
                      {row.time}
                    </Typography>
                  </Box>
                </Grid2>
                <Grid2 size={{ xs: 12, sm: 4 }}>
                  <Typography sx={{ fontFamily: DISPLAY_FONT, fontWeight: 800, fontSize: '0.98rem', color: COLORS.ink, mt: { xs: 0.4, sm: 0 } }}>
                    {row.activity}
                  </Typography>
                </Grid2>
                <Grid2 size={{ xs: 12, sm: 4.5 }}>
                  <Typography sx={{ fontSize: '0.83rem', color: COLORS.body, mt: { xs: 0.25, sm: 0 } }}>
                    {row.focus}
                  </Typography>
                </Grid2>
              </Grid2>
            ))}
          </Box>

          <Box sx={{ mt: 4, textAlign: 'center' }}>
            <Button
              component={RouterLink}
              to="/admissions"
              variant="contained"
              disableElevation
              size="large"
              endIcon={<ArrowForwardIcon />}
              sx={{
                borderRadius: R,
                bgcolor: COLORS.red,
                color: '#FFFFFF',
                fontWeight: 800,
                textTransform: 'none',
                px: 3.5,
                py: 1.25,
                boxShadow: '4px 4px 0px #0B1F1A',
                '&:hover': { bgcolor: COLORS.redDark },
              }}
            >
              Apply for Session 2027–28
            </Button>
          </Box>
          <Box sx={{ mt: 5, p: 3, bgcolor: COLORS.dark, color: '#FFFFFF', borderRadius: R, borderLeft: `5px solid ${COLORS.yellow}`, display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, justifyContent: 'space-between', alignItems: { xs: 'flex-start', sm: 'center' }, gap: 2 }}>
            <Box>
              <Typography sx={{ fontFamily: DISPLAY_FONT, fontWeight: 800, fontSize: '1.15rem', color: COLORS.yellow }}>
                Residential Hostel Facilities Available
              </Typography>
              <Typography sx={{ fontSize: '0.84rem', color: '#E2E8F0', mt: 0.4 }}>
                CCTV-secured campus, resident warden, nutritious meals, and evening study guidance for Navodaya & Sainik School preparation.
              </Typography>
            </Box>
            <Button
              component={RouterLink}
              to="/#hostel"
              variant="outlined"
              sx={{ borderRadius: R, borderColor: COLORS.yellow, color: COLORS.yellow, fontWeight: 700, textTransform: 'none', whiteSpace: 'nowrap', '&:hover': { bgcolor: 'rgba(255,209,0,0.12)' } }}
            >
              View Hostel Details
            </Button>
          </Box>
        </Container>
      </Box>
      <RainbowBar height={4} />
    </Box>
  );
}
