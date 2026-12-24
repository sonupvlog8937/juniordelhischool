import { useState } from 'react';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Container,
  Grid2,
  IconButton,
  Paper,
  Snackbar,
  TextField,
  Typography,
  alpha,
} from '@mui/material';
import { useFormik } from 'formik';
import axios from 'axios';
import { descriptionSchema } from '../../../yupSchema/contactSchema';
import { baseUrl } from '../../../environment';

import MailOutlineIcon from '@mui/icons-material/MailOutline';
import PhoneIcon from '@mui/icons-material/Phone';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import SendIcon from '@mui/icons-material/Send';
import SubjectIcon from '@mui/icons-material/Subject';
import DirectionsIcon from '@mui/icons-material/Directions';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';
import BadgeIcon from '@mui/icons-material/Badge';
import FacebookIcon from '@mui/icons-material/Facebook';
import InstagramIcon from '@mui/icons-material/Instagram';
import YouTubeIcon from '@mui/icons-material/YouTube';

import { BRAND_TOKENS, SCHOOL_INFO } from '../../data/schoolData';
import { PageBanner, RainbowBar, sharpInputSx } from '../shared/PublicUi';

const { R, COLORS, DISPLAY_FONT } = BRAND_TOKENS;
const DESCRIPTION_LIMIT = 500;

const CONTACT_CARDS = [
  {
    icon: <PhoneIcon sx={{ fontSize: 19 }} />,
    label: 'Office Contact',
    value: SCHOOL_INFO.officePhoneDisplay,
    sub: `Helpline: ${SCHOOL_INFO.secondaryPhoneDisplay}`,
    href: SCHOOL_INFO.officePhoneLink,
    color: COLORS.green,
  },
  {
    icon: <MailOutlineIcon sx={{ fontSize: 19 }} />,
    label: 'Email Address',
    value: SCHOOL_INFO.email,
    sub: 'Admission 2027–28 & Hostel enquiries',
    href: SCHOOL_INFO.emailLink,
    color: COLORS.blue,
  },
  {
    icon: <LocationOnIcon sx={{ fontSize: 19 }} />,
    label: 'Campus Address',
    value: SCHOOL_INFO.address,
    sub: `School Code: ${SCHOOL_INFO.schoolCode}`,
    href: SCHOOL_INFO.mapsLink,
    color: COLORS.red,
  },
  {
    icon: <AccessTimeIcon sx={{ fontSize: 19 }} />,
    label: 'School Timings',
    value: SCHOOL_INFO.timings,
    sub: 'Hostel Facilities Available',
    color: COLORS.amber,
  },
];

export default function Contact() {
  const [submitting, setSubmitting] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, type: 'success', message: '' });

  const Formik = useFormik({
    initialValues: { email: '', subject: '', description: '' },
    validationSchema: descriptionSchema,
    onSubmit: (values) => {
      setSubmitting(true);
      axios
        .post(`${baseUrl}/contact`, { ...values })
        .then((resp) => {
          setSnackbar({
            open: true,
            type: 'success',
            message: resp.data?.message || "Message sent — we'll get back to you soon!",
          });
          Formik.resetForm();
        })
        .catch((e) => {
          setSnackbar({
            open: true,
            type: 'error',
            message:
              e.response?.data?.message ||
              'Unable to submit right now. Please call us or message on WhatsApp.',
          });
        })
        .finally(() => setSubmitting(false));
    },
  });

  const descLength = Formik.values.description?.length || 0;

  return (
    <Box sx={{ width: '100%', bgcolor: '#FFFFFF' }}>
      <Snackbar
        open={snackbar.open}
        autoHideDuration={5000}
        onClose={() => setSnackbar((s) => ({ ...s, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          onClose={() => setSnackbar((s) => ({ ...s, open: false }))}
          severity={snackbar.type}
          variant="filled"
          sx={{ width: '100%', borderRadius: R, fontSize: '0.84rem' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>

      <PageBanner
        badge="Contact Our Campus"
        title="Get in Touch With Us"
        subtitle={`Questions about admissions, fees, timings, or school tours? Reach ${SCHOOL_INFO.fullName} directly by phone, WhatsApp, or the message form below.`}
        breadcrumb="Contact"
        accent={COLORS.green}
        image="/images/jds/campus-building.jpg"
      />

      {/* Quick Contact Cards */}
      <Box sx={{ bgcolor: COLORS.cream, borderBottom: `1px solid ${COLORS.border}`, py: 4 }}>
        <Container maxWidth="lg">
          <Grid2 container spacing={2}>
            {CONTACT_CARDS.map((card) => (
              <Grid2 size={{ xs: 12, sm: 6, md: 3 }} key={card.label}>
                <Box
                  component={card.href ? 'a' : 'div'}
                  href={card.href}
                  {...(card.href && card.href.startsWith('http')
                    ? { target: '_blank', rel: 'noopener noreferrer' }
                    : {})}
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    height: '100%',
                    p: 2.25,
                    bgcolor: '#FFFFFF',
                    textDecoration: 'none',
                    border: `1px solid ${COLORS.border}`,
                    borderTop: `4px solid ${card.color}`,
                    borderRadius: R,
                    transition: 'transform 0.2s ease',
                    '&:hover': card.href ? { transform: 'translateY(-3px)' } : undefined,
                  }}
                >
                  <Box
                    sx={{
                      width: 36,
                      height: 36,
                      borderRadius: R,
                      bgcolor: card.color,
                      color: '#FFFFFF',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      mb: 1.5,
                    }}
                  >
                    {card.icon}
                  </Box>
                  <Typography sx={{ fontSize: '0.68rem', fontWeight: 800, color: card.color, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                    {card.label}
                  </Typography>
                  <Typography sx={{ fontFamily: DISPLAY_FONT, fontWeight: 700, fontSize: '0.94rem', color: COLORS.ink, mt: 0.35, wordBreak: 'break-word' }}>
                    {card.value}
                  </Typography>
                  <Typography sx={{ fontSize: '0.75rem', color: COLORS.muted, mt: 0.35 }}>
                    {card.sub}
                  </Typography>
                </Box>
              </Grid2>
            ))}
          </Grid2>
        </Container>
      </Box>

      {/* Info Panel + Message Form */}
      <Container maxWidth="lg" sx={{ py: { xs: 6, md: 9 } }}>
        <Grid2 container spacing={4} alignItems="stretch">
          <Grid2 size={{ xs: 12, md: 4.5 }}>
            <Box
              sx={{
                height: '100%',
                p: { xs: 3, md: 3.5 },
                bgcolor: COLORS.dark,
                color: '#FFFFFF',
                borderRadius: R,
                borderTop: `5px solid ${COLORS.yellow}`,
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2.5 }}>
                <Box
                  component="img"
                  src={SCHOOL_INFO.logo}
                  alt={SCHOOL_INFO.fullName}
                  sx={{ width: 54, height: 54, borderRadius: '50%', objectFit: 'cover', bgcolor: '#FFFFFF', border: `2px solid ${COLORS.yellow}` }}
                />
                <Box>
                  <Typography sx={{ fontSize: '0.68rem', fontWeight: 800, color: COLORS.yellow, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
                    Admission Open 2027–28
                  </Typography>
                  <Typography sx={{ fontSize: '0.78rem', color: '#4ADE80', fontWeight: 700 }}>
                    Office: {SCHOOL_INFO.officePhoneDisplay}
                  </Typography>
                </Box>
              </Box>

              <Typography sx={{ fontFamily: DISPLAY_FONT, fontWeight: 800, fontSize: '1.35rem', mb: 0.5 }}>
                {SCHOOL_INFO.fullName}
              </Typography>
              <Typography sx={{ fontSize: '0.84rem', color: COLORS.yellow, mb: 2 }}>
                {SCHOOL_INFO.nameHindi} · {SCHOOL_INFO.tagline}
              </Typography>
              <Typography sx={{ fontSize: '0.84rem', color: '#CBD5E1', lineHeight: 1.65, mb: 3 }}>
                Visit us during school hours for a guided campus tour, fee structure brochure, and
                admission counselling with our principal desk.
              </Typography>

              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, mb: 3 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
                  <BadgeIcon sx={{ color: '#4ADE80', fontSize: 19 }} />
                  <Typography sx={{ fontSize: '0.82rem', fontFamily: 'monospace', fontWeight: 700 }}>
                    School Code: {SCHOOL_INFO.schoolCode}
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
                  <LocationOnIcon sx={{ color: '#FB7185', fontSize: 19 }} />
                  <Typography sx={{ fontSize: '0.84rem' }}>{SCHOOL_INFO.address}</Typography>
                </Box>
              </Box>

              <Box sx={{ display: 'flex', gap: 1, mb: 3 }}>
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
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    size="small"
                    sx={{
                      width: 36,
                      height: 36,
                      borderRadius: R,
                      color,
                      bgcolor: alpha(color, 0.14),
                      border: `1px solid ${alpha(color, 0.4)}`,
                      '&:hover': { bgcolor: color, color: COLORS.dark },
                    }}
                  >
                    <Icon fontSize="small" />
                  </IconButton>
                ))}
              </Box>

              <Box sx={{ mt: 'auto', display: 'flex', flexDirection: 'column', gap: 1.25 }}>
                <Button
                  component="a"
                  href={SCHOOL_INFO.whatsappLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  variant="contained"
                  disableElevation
                  fullWidth
                  startIcon={<WhatsAppIcon />}
                  sx={{
                    borderRadius: R,
                    bgcolor: '#16A34A',
                    color: '#FFFFFF',
                    fontWeight: 700,
                    py: 1.1,
                    textTransform: 'none',
                    '&:hover': { bgcolor: '#15803D' },
                  }}
                >
                  Chat on WhatsApp
                </Button>
                <Button
                  component="a"
                  href={SCHOOL_INFO.mapsLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  variant="outlined"
                  fullWidth
                  startIcon={<DirectionsIcon />}
                  sx={{
                    borderRadius: R,
                    borderColor: COLORS.yellow,
                    color: COLORS.yellow,
                    fontWeight: 700,
                    py: 1.05,
                    textTransform: 'none',
                    '&:hover': { bgcolor: 'rgba(255,209,0,0.12)' },
                  }}
                >
                  Open Google Maps Directions
                </Button>
              </Box>
            </Box>
          </Grid2>

          <Grid2 size={{ xs: 12, md: 7.5 }}>
            <Paper
              elevation={0}
              sx={{
                height: '100%',
                p: { xs: 2.5, sm: 4 },
                borderRadius: R,
                border: `1px solid ${COLORS.border}`,
                borderTop: `5px solid ${COLORS.green}`,
                boxShadow: `6px 6px 0px ${COLORS.greenSoft}`,
              }}
            >
              <Typography sx={{ fontFamily: DISPLAY_FONT, fontWeight: 800, fontSize: '1.35rem', color: COLORS.ink, mb: 0.5 }}>
                Send Us a Message
              </Typography>
              <Typography sx={{ fontSize: '0.86rem', color: COLORS.body, mb: 3 }}>
                Fill out the form below and our school office will respond as soon as possible.
              </Typography>

              <Box component="form" noValidate autoComplete="off" onSubmit={Formik.handleSubmit}>
                <TextField
                  fullWidth
                  size="small"
                  sx={{ mb: 2.25, ...sharpInputSx(COLORS.blue) }}
                  id="email"
                  label="Email Address"
                  name="email"
                  value={Formik.values.email}
                  onChange={Formik.handleChange}
                  onBlur={Formik.handleBlur}
                  error={Formik.touched.email && Boolean(Formik.errors.email)}
                  helperText={Formik.touched.email && Formik.errors.email}
                  InputProps={{
                    startAdornment: <MailOutlineIcon sx={{ fontSize: 18, color: COLORS.blue, mr: 1 }} />,
                  }}
                />

                <TextField
                  fullWidth
                  size="small"
                  sx={{ mb: 2.25, ...sharpInputSx(COLORS.green) }}
                  id="subject"
                  label="Subject"
                  name="subject"
                  value={Formik.values.subject}
                  onChange={Formik.handleChange}
                  onBlur={Formik.handleBlur}
                  error={Formik.touched.subject && Boolean(Formik.errors.subject)}
                  helperText={Formik.touched.subject && Formik.errors.subject}
                  InputProps={{
                    startAdornment: <SubjectIcon sx={{ fontSize: 18, color: COLORS.green, mr: 1 }} />,
                  }}
                />

                <TextField
                  fullWidth
                  size="small"
                  sx={sharpInputSx(COLORS.red)}
                  id="description"
                  label="Your Message"
                  name="description"
                  value={Formik.values.description}
                  onChange={Formik.handleChange}
                  onBlur={Formik.handleBlur}
                  error={Formik.touched.description && Boolean(Formik.errors.description)}
                  helperText={
                    (Formik.touched.description && Formik.errors.description) ||
                    `${descLength}/${DESCRIPTION_LIMIT} characters`
                  }
                  multiline
                  rows={5}
                  inputProps={{ maxLength: DESCRIPTION_LIMIT }}
                />

                <Button
                  type="submit"
                  variant="contained"
                  disableElevation
                  disabled={submitting}
                  fullWidth
                  endIcon={!submitting && <SendIcon sx={{ fontSize: 16 }} />}
                  sx={{
                    mt: 3,
                    py: 1.25,
                    borderRadius: R,
                    bgcolor: COLORS.red,
                    color: '#FFFFFF',
                    fontWeight: 800,
                    fontSize: '0.9rem',
                    textTransform: 'none',
                    '&:hover': { bgcolor: COLORS.redDark },
                  }}
                >
                  {submitting ? <CircularProgress size={20} sx={{ color: '#FFFFFF' }} /> : 'Send Message'}
                </Button>
              </Box>
            </Paper>
          </Grid2>
        </Grid2>

        {/* Embedded Google Map */}
        <Box sx={{ mt: 6 }}>
          <Typography sx={{ fontFamily: DISPLAY_FONT, fontWeight: 800, fontSize: '1.25rem', color: COLORS.ink, mb: 1.5 }}>
            Campus Location Map
          </Typography>
          <Box
            sx={{
              height: { xs: 280, md: 390 },
              border: `2px solid ${COLORS.dark}`,
              borderRadius: R,
              boxShadow: `6px 6px 0px ${COLORS.yellow}`,
              overflow: 'hidden',
              bgcolor: '#E2E8F0',
            }}
          >
            <Box
              component="iframe"
              title="Junior Delhi School Paibigha Map"
              src={SCHOOL_INFO.mapsEmbed}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              sx={{ width: '100%', height: '100%', border: 0, display: 'block' }}
            />
          </Box>
        </Box>
      </Container>

      <RainbowBar height={4} />
    </Box>
  );
}
