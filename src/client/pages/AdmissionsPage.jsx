import { Box, Button, Container, Grid2, Typography } from '@mui/material';
import CheckIcon from '@mui/icons-material/Check';
import PhoneIcon from '@mui/icons-material/Phone';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';
import DescriptionIcon from '@mui/icons-material/Description';
import {
  ADMISSION_STEPS,
  AGE_CRITERIA,
  BRAND_TOKENS,
  DOCUMENTS_REQUIRED,
  FEE_COMPONENTS,
  SCHOOL_INFO,
} from '../data/schoolData';
import {
  AdmissionFormCard,
  PageBanner,
  RainbowBar,
  SectionHeader,
} from '../components/shared/PublicUi';

const { R, COLORS, DISPLAY_FONT } = BRAND_TOKENS;

export default function AdmissionsPage() {
  return (
    <Box sx={{ bgcolor: '#FFFFFF', width: '100%' }}>
      <PageBanner
        badge={`Admissions Open ${SCHOOL_INFO.session}`}
        title="Join Junior Delhi School, Paibigha"
        subtitle="Simple, transparent admission process for Pre-Nursery, Nursery, LKG, UKG, Std. I to Vth, Day Care & Hostel Facilities."
        breadcrumb="Admissions"
        accent={COLORS.red}
        image="/images/jds/rainbow-kids.jpg"
      />

      {/* 4-Step Admission Process */}
      <Box sx={{ py: { xs: 6, md: 9 }, bgcolor: '#FFFFFF' }}>
        <Container maxWidth="lg">
          <SectionHeader
            align="center"
            badge="How To Apply"
            color={COLORS.green}
            title="4 Simple Steps to Enroll Your Child"
          />
          <Grid2 container spacing={2.5} sx={{ mt: 4 }}>
            {ADMISSION_STEPS.map((s) => (
              <Grid2 size={{ xs: 12, sm: 6, md: 3 }} key={s.step}>
                <Box
                  sx={{
                    height: '100%',
                    p: 3,
                    bgcolor: COLORS.cream,
                    border: `1px solid ${COLORS.border}`,
                    borderTop: `5px solid ${s.color}`,
                    borderRadius: R,
                  }}
                >
                  <Typography
                    sx={{
                      fontFamily: DISPLAY_FONT,
                      fontWeight: 900,
                      fontSize: '2.2rem',
                      lineHeight: 1,
                      color: s.color,
                      mb: 1.25,
                    }}
                  >
                    {s.step}
                  </Typography>
                  <Typography sx={{ fontFamily: DISPLAY_FONT, fontWeight: 800, fontSize: '1.08rem', color: COLORS.ink, mb: 0.75 }}>
                    {s.title}
                  </Typography>
                  <Typography sx={{ fontSize: '0.84rem', lineHeight: 1.6, color: COLORS.body }}>
                    {s.desc}
                  </Typography>
                </Box>
              </Grid2>
            ))}
          </Grid2>
        </Container>
      </Box>

      {/* Age Criteria + Documents */}
      <Box sx={{ py: { xs: 6, md: 9 }, bgcolor: COLORS.cream, borderTop: `1px solid ${COLORS.border}`, borderBottom: `1px solid ${COLORS.border}` }}>
        <Container maxWidth="lg">
          <Grid2 container spacing={4}>
            <Grid2 size={{ xs: 12, md: 6 }}>
              <SectionHeader
                badge="Eligibility"
                color={COLORS.blue}
                title="Age Criteria & Wings"
              />
              <Box sx={{ mt: 3, border: `1px solid ${COLORS.border}`, borderRadius: R, overflow: 'hidden', bgcolor: '#FFFFFF' }}>
                <Box
                  sx={{
                    display: 'grid',
                    gridTemplateColumns: '1.6fr 1fr 0.9fr',
                    bgcolor: COLORS.dark,
                    color: COLORS.yellow,
                    px: 2,
                    py: 1.35,
                    fontSize: '0.72rem',
                    fontWeight: 800,
                    letterSpacing: '0.08em',
                    textTransform: 'uppercase',
                  }}
                >
                  <Box>Program / Class</Box>
                  <Box>Age Criteria</Box>
                  <Box>Wing</Box>
                </Box>
                {AGE_CRITERIA.map((row, idx) => (
                  <Box
                    key={row.program}
                    sx={{
                      display: 'grid',
                      gridTemplateColumns: '1.6fr 1fr 0.9fr',
                      px: 2,
                      py: 1.35,
                      alignItems: 'center',
                      bgcolor: idx % 2 === 0 ? '#FFFFFF' : '#FAFAF7',
                      borderBottom: idx < AGE_CRITERIA.length - 1 ? `1px solid ${COLORS.border}` : 'none',
                      borderLeft: `4px solid ${row.color}`,
                      fontSize: '0.82rem',
                    }}
                  >
                    <Typography sx={{ fontWeight: 700, color: COLORS.ink, fontSize: '0.82rem' }}>
                      {row.program}
                    </Typography>
                    <Typography sx={{ fontWeight: 800, color: row.color, fontSize: '0.8rem' }}>
                      {row.age}
                    </Typography>
                    <Typography sx={{ fontSize: '0.74rem', fontWeight: 600, color: COLORS.muted }}>
                      {row.wing}
                    </Typography>
                  </Box>
                ))}
              </Box>
            </Grid2>

            <Grid2 size={{ xs: 12, md: 6 }}>
              <SectionHeader
                badge="Checklist"
                color={COLORS.amber}
                title="Documents Required"
              />
              <Box sx={{ mt: 3, display: 'flex', flexDirection: 'column', gap: 1.25 }}>
                {DOCUMENTS_REQUIRED.map((doc) => (
                  <Box
                    key={doc}
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 1.25,
                      p: 1.5,
                      bgcolor: '#FFFFFF',
                      border: `1px solid ${COLORS.border}`,
                      borderLeft: `4px solid ${COLORS.green}`,
                      borderRadius: R,
                    }}
                  >
                    <CheckIcon sx={{ fontSize: 18, color: COLORS.green, flexShrink: 0 }} />
                    <Typography sx={{ fontSize: '0.85rem', fontWeight: 600, color: COLORS.ink }}>
                      {doc}
                    </Typography>
                  </Box>
                ))}
              </Box>
            </Grid2>
          </Grid2>
        </Container>
      </Box>

      {/* Transparent Fee Overview */}
      <Box sx={{ py: { xs: 6, md: 8 }, bgcolor: '#FFFFFF' }}>
        <Container maxWidth="lg">
          <SectionHeader
            badge="Fee Structure Overview"
            color={COLORS.violet}
            title="Clear & Affordable Fee Components"
            subtitle="For the exact class-wise fee chart and Hostel fee details for Session 2027–28, please call our office or visit the campus."
          />
          <Grid2 container spacing={2} sx={{ mt: 3 }}>
            {FEE_COMPONENTS.map((item) => (
              <Grid2 size={{ xs: 12, sm: 6, md: 4 }} key={item.title}>
                <Box
                  sx={{
                    height: '100%',
                    p: 2.5,
                    bgcolor: COLORS.cream,
                    border: `1px solid ${COLORS.border}`,
                    borderLeft: `4px solid ${item.color}`,
                    borderRadius: R,
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.75 }}>
                    <DescriptionIcon sx={{ fontSize: 18, color: item.color }} />
                    <Typography sx={{ fontFamily: DISPLAY_FONT, fontWeight: 800, fontSize: '1rem', color: COLORS.ink }}>
                      {item.title}
                    </Typography>
                  </Box>
                  <Typography sx={{ fontSize: '0.82rem', color: COLORS.body, lineHeight: 1.6 }}>
                    {item.desc}
                  </Typography>
                </Box>
              </Grid2>
            ))}
          </Grid2>
        </Container>
      </Box>

      {/* Online Admission Form */}
      <Box sx={{ py: { xs: 6, md: 9 }, bgcolor: COLORS.cream, borderTop: `1px solid ${COLORS.border}` }}>
        <Container maxWidth="lg">
          <Grid2 container spacing={4} alignItems="flex-start">
            <Grid2 size={{ xs: 12, md: 4 }}>
              <Box
                sx={{
                  p: 3.5,
                  bgcolor: COLORS.dark,
                  color: '#FFFFFF',
                  borderRadius: R,
                  borderTop: `5px solid ${COLORS.yellow}`,
                }}
              >
                <Typography sx={{ fontFamily: DISPLAY_FONT, fontWeight: 800, fontSize: '1.35rem', color: COLORS.yellow, mb: 1 }}>
                  Admission Helpline
                </Typography>
                <Typography sx={{ fontSize: '0.86rem', lineHeight: 1.65, color: '#E2E8F0', mb: 2.5 }}>
                  Need guidance choosing the right wing or want the fee sheet on WhatsApp? Speak
                  directly with our Paibigha admission counsellor.
                </Typography>
                <Typography sx={{ fontSize: '0.78rem', fontWeight: 700, color: '#94A3B8', mb: 0.4 }}>
                  OFFICE / HELPLINE
                </Typography>
                <Typography sx={{ fontFamily: DISPLAY_FONT, fontWeight: 800, fontSize: '1.22rem', mb: 0.35 }}>
                  Office: {SCHOOL_INFO.officePhoneDisplay}
                </Typography>
                <Typography sx={{ fontFamily: DISPLAY_FONT, fontWeight: 700, fontSize: '1rem', color: '#4ADE80', mb: 2 }}>
                  Alt: {SCHOOL_INFO.secondaryPhoneDisplay}
                </Typography>
                <Typography sx={{ fontSize: '0.78rem', fontWeight: 700, color: '#94A3B8', mb: 0.4 }}>
                  CAMPUS TIMINGS
                </Typography>
                <Typography sx={{ fontSize: '0.88rem', fontWeight: 600, mb: 2.5 }}>
                  {SCHOOL_INFO.timings}
                </Typography>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.25 }}>
                  <Button
                    component="a"
                    href={SCHOOL_INFO.phoneLink}
                    variant="contained"
                    disableElevation
                    fullWidth
                    startIcon={<PhoneIcon />}
                    sx={{ borderRadius: R, bgcolor: COLORS.green, fontWeight: 700, textTransform: 'none', py: 1.1, '&:hover': { bgcolor: COLORS.greenDark } }}
                  >
                    Call Admission Desk
                  </Button>
                  <Button
                    component="a"
                    href={SCHOOL_INFO.whatsappLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    variant="outlined"
                    fullWidth
                    startIcon={<WhatsAppIcon />}
                    sx={{ borderRadius: R, borderColor: '#4ADE80', color: '#4ADE80', fontWeight: 700, textTransform: 'none', py: 1.05, '&:hover': { bgcolor: 'rgba(74,222,128,0.12)' } }}
                  >
                    Request Fee Sheet on WhatsApp
                  </Button>
                </Box>
              </Box>
            </Grid2>
            <Grid2 size={{ xs: 12, md: 8 }}>
              <AdmissionFormCard title="Online Admission Application" />
            </Grid2>
          </Grid2>
        </Container>
      </Box>
      <RainbowBar height={4} />
    </Box>
  );
}
