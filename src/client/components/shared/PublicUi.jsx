import { useEffect, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import axios from 'axios';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Container,
  Fab,
  Grid2,
  MenuItem,
  Paper,
  Snackbar,
  TextField,
  Typography,
  Zoom,
  alpha,
} from '@mui/material';
import HowToRegIcon from '@mui/icons-material/HowToReg';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import PhoneIcon from '@mui/icons-material/Phone';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import { baseUrl } from '../../../environment';
import { BRAND_TOKENS, CLASS_OPTIONS, SCHOOL_INFO } from '../../data/schoolData';

const { R, COLORS, RAINBOW_STRIPE, DISPLAY_FONT } = BRAND_TOKENS;

export const sharpInputSx = (accent = COLORS.green) => ({
  '& .MuiInputBase-root': {
    fontSize: 13.5,
    borderRadius: R,
    bgcolor: '#FFFFFF',
    fontFamily: BRAND_TOKENS.BODY_FONT,
  },
  '& .MuiInputLabel-root': { fontSize: 13.5 },
  '& .MuiOutlinedInput-notchedOutline': {
    borderColor: '#CBD5E1',
    borderRadius: R,
  },
  '& .MuiOutlinedInput-root:hover .MuiOutlinedInput-notchedOutline': {
    borderColor: accent,
  },
  '& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline': {
    borderColor: accent,
    borderWidth: '1.5px',
  },
  '& label.Mui-focused': { color: accent },
});

export const RainbowBar = ({ height = 4, sx = {} }) => (
  <Box
    sx={{
      width: '100%',
      height,
      background: RAINBOW_STRIPE,
      flexShrink: 0,
      ...sx,
    }}
  />
);

export const SectionHeader = ({
  badge,
  title,
  subtitle,
  color = COLORS.green,
  align = 'left',
  dark = false,
  action,
  sx = {},
}) => {
  const isCenter = align === 'center';
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: isCenter ? 'column' : { xs: 'column', md: 'row' },
        alignItems: isCenter ? 'center' : { xs: 'flex-start', md: 'flex-end' },
        justifyContent: 'space-between',
        textAlign: isCenter ? 'center' : 'left',
        gap: 2,
        ...sx,
      }}
    >
      <Box sx={{ maxWidth: isCenter ? 680 : 640 }}>
        {badge && (
          <Box
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 1,
              mb: 1.25,
            }}
          >
            <Box
              sx={{
                width: 10,
                height: 10,
                bgcolor: color,
                borderRadius: '1px',
                flexShrink: 0,
              }}
            />
            <Typography
              sx={{
                fontSize: '0.72rem',
                fontWeight: 800,
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                color: dark ? '#FFD100' : color,
                fontFamily: BRAND_TOKENS.BODY_FONT,
              }}
            >
              {badge}
            </Typography>
          </Box>
        )}
        <Typography
          variant="h2"
          sx={{
            fontFamily: DISPLAY_FONT,
            fontWeight: 800,
            fontSize: { xs: '1.65rem', sm: '2rem', md: '2.35rem' },
            lineHeight: 1.15,
            letterSpacing: '-0.02em',
            color: dark ? '#FFFFFF' : COLORS.ink,
          }}
        >
          {title}
        </Typography>
        {subtitle && (
          <Typography
            sx={{
              mt: 1.25,
              fontSize: { xs: '0.88rem', md: '0.96rem' },
              lineHeight: 1.65,
              color: dark ? alpha('#E2E8F0', 0.85) : COLORS.body,
            }}
          >
            {subtitle}
          </Typography>
        )}
      </Box>

      {action && (
        <Button
          component={RouterLink}
          to={action.to}
          variant="outlined"
          endIcon={<ArrowForwardIcon sx={{ fontSize: 16 }} />}
          sx={{
            borderRadius: R,
            textTransform: 'none',
            fontWeight: 700,
            fontSize: '0.82rem',
            px: 2.25,
            py: 0.9,
            whiteSpace: 'nowrap',
            borderWidth: '1.5px',
            borderColor: dark ? 'rgba(255,255,255,0.4)' : color,
            color: dark ? '#FFFFFF' : color,
            '&:hover': {
              borderWidth: '1.5px',
              borderColor: dark ? '#FFD100' : color,
              bgcolor: dark ? 'rgba(255,209,0,0.12)' : alpha(color, 0.08),
            },
          }}
        >
          {action.label}
        </Button>
      )}
    </Box>
  );
};

export const PageBanner = ({
  badge,
  title,
  subtitle,
  breadcrumb,
  accent = COLORS.yellow,
  image,
  cta,
}) => (
  <Box
    sx={{
      position: 'relative',
      bgcolor: COLORS.dark,
      color: '#FFFFFF',
      overflow: 'hidden',
      borderBottom: `4px solid ${accent}`,
    }}
  >
    {image && (
      <Box
        sx={{
          position: 'absolute',
          inset: 0,
          backgroundImage: `url(${image})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center 30%',
          opacity: 0.18,
        }}
      />
    )}
    <Box
      sx={{
        position: 'absolute',
        inset: 0,
        background:
          'linear-gradient(110deg, rgba(11,31,26,0.97) 0%, rgba(11,31,26,0.88) 58%, rgba(0,146,63,0.42) 100%)',
      }}
    />
    {/* Crisp geometric non-rounded accents */}
    <Box
      sx={{
        position: 'absolute',
        top: 0,
        right: { xs: -40, md: 48 },
        width: 120,
        height: 12,
        bgcolor: COLORS.yellow,
      }}
    />
    <Box
      sx={{
        position: 'absolute',
        bottom: 0,
        right: 0,
        width: { xs: 90, md: 200 },
        height: { xs: 14, md: 22 },
        bgcolor: COLORS.red,
      }}
    />

    <Container maxWidth="lg" sx={{ position: 'relative', zIndex: 1, py: { xs: 5, md: 7 } }}>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 0.5,
          mb: 2,
          fontSize: '0.78rem',
          color: alpha('#FFFFFF', 0.72),
        }}
      >
        <Box
          component={RouterLink}
          to="/"
          sx={{
            color: alpha('#FFFFFF', 0.85),
            textDecoration: 'none',
            fontWeight: 600,
            '&:hover': { color: COLORS.yellow },
          }}
        >
          Home
        </Box>
        <NavigateNextIcon sx={{ fontSize: 16, opacity: 0.6 }} />
        <Typography sx={{ fontSize: '0.78rem', fontWeight: 700, color: COLORS.yellow }}>
          {breadcrumb}
        </Typography>
      </Box>

      <Box
        sx={{
          display: 'flex',
          flexDirection: { xs: 'column', md: 'row' },
          justifyContent: 'space-between',
          alignItems: { xs: 'flex-start', md: 'flex-end' },
          gap: 3,
        }}
      >
        <Box sx={{ maxWidth: 680 }}>
          {badge && (
            <Box
              sx={{
                display: 'inline-block',
                px: 1.4,
                py: 0.45,
                mb: 1.5,
                bgcolor: accent,
                color: accent === COLORS.yellow ? COLORS.ink : '#FFFFFF',
                borderRadius: R,
                fontSize: '0.68rem',
                fontWeight: 800,
                letterSpacing: '0.1em',
                textTransform: 'uppercase',
              }}
            >
              {badge}
            </Box>
          )}
          <Typography
            variant="h1"
            sx={{
              fontFamily: DISPLAY_FONT,
              fontWeight: 800,
              fontSize: { xs: '1.9rem', sm: '2.45rem', md: '2.9rem' },
              lineHeight: 1.12,
              letterSpacing: '-0.02em',
              mb: 1.25,
            }}
          >
            {title}
          </Typography>
          <Typography
            sx={{
              fontSize: { xs: '0.9rem', md: '1rem' },
              lineHeight: 1.65,
              color: alpha('#F1F5F9', 0.86),
            }}
          >
            {subtitle}
          </Typography>
        </Box>

        {cta && (
          <Box sx={{ display: 'flex', gap: 1.25, flexWrap: 'wrap' }}>
            <Button
              component={RouterLink}
              to={cta.to}
              variant="contained"
              disableElevation
              endIcon={<ArrowForwardIcon sx={{ fontSize: 16 }} />}
              sx={{
                borderRadius: R,
                bgcolor: COLORS.red,
                color: '#FFFFFF',
                fontWeight: 700,
                textTransform: 'none',
                px: 2.5,
                py: 1.05,
                '&:hover': { bgcolor: COLORS.redDark },
              }}
            >
              {cta.label}
            </Button>
            <Button
              component="a"
              href={SCHOOL_INFO.phoneLink}
              variant="outlined"
              startIcon={<PhoneIcon sx={{ fontSize: 16 }} />}
              sx={{
                borderRadius: R,
                borderColor: 'rgba(255,255,255,0.5)',
                color: '#FFFFFF',
                fontWeight: 700,
                textTransform: 'none',
                px: 2.25,
                py: 1.05,
                '&:hover': { borderColor: COLORS.yellow, bgcolor: 'rgba(255,209,0,0.1)' },
              }}
            >
              {SCHOOL_INFO.phoneDisplay}
            </Button>
          </Box>
        )}
      </Box>
    </Container>
  </Box>
);

const INITIAL_ADMISSION = {
  firstName: '',
  lastName: '',
  dateOfBirth: '',
  gender: '',
  classApplied: '',
  fatherName: '',
  motherName: '',
  guardianPhone: '',
  email: '',
  currentAddress: '',
};

export const AdmissionFormCard = ({ title = 'Online Admission Form', subtitle }) => {
  const [form, setForm] = useState(INITIAL_ADMISSION);
  const [schoolId, setSchoolId] = useState('');
  const [schoolName, setSchoolName] = useState(SCHOOL_INFO.fullName);
  const [loadingSchool, setLoadingSchool] = useState(true);
  const [apiUnavailable, setApiUnavailable] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState({ open: false, severity: 'success', text: '' });

  useEffect(() => {
    let cancelled = false;
    axios
      .get(`${baseUrl}/school/public/admission-schools`)
      .then((res) => {
        if (cancelled) return;
        const schools = Array.isArray(res.data?.data) ? res.data.data : [];
        const defaultId = res.data?.defaultSchoolId || schools[0]?._id || '';
        setSchoolId(defaultId);
        const match = schools.find((s) => s._id === defaultId);
        if (match?.school_name) {
          setSchoolName(match.school_name);
        }
        setApiUnavailable(!defaultId);
      })
      .catch(() => {
        if (!cancelled) {
          setApiUnavailable(true);
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingSchool(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const buildWhatsAppText = () =>
    [
      `Admission Enquiry — ${SCHOOL_INFO.fullName}`,
      `Student Name: ${form.firstName} ${form.lastName}`,
      `Class Applied: ${form.classApplied}`,
      `DOB: ${form.dateOfBirth} | Gender: ${form.gender}`,
      `Father/Guardian: ${form.fatherName}`,
      form.motherName ? `Mother: ${form.motherName}` : null,
      `Phone: ${form.guardianPhone}`,
      form.email ? `Email: ${form.email}` : null,
      `Address: ${form.currentAddress}`,
    ]
      .filter(Boolean)
      .join('\n');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (
      !form.firstName.trim() ||
      !form.lastName.trim() ||
      !form.dateOfBirth ||
      !form.gender ||
      !form.classApplied ||
      !form.fatherName.trim() ||
      !form.guardianPhone.trim() ||
      !form.currentAddress.trim()
    ) {
      setNotice({
        open: true,
        severity: 'error',
        text: 'Please fill in all required fields marked with *.',
      });
      return;
    }

    if (!/^\d{10}$/.test(form.guardianPhone.trim())) {
      setNotice({
        open: true,
        severity: 'error',
        text: 'Guardian phone number must be exactly 10 digits.',
      });
      return;
    }

    if (apiUnavailable || !schoolId) {
      const waUrl = `https://wa.me/${SCHOOL_INFO.whatsappNumber}?text=${encodeURIComponent(
        buildWhatsAppText()
      )}`;
      window.open(waUrl, '_blank', 'noopener,noreferrer');
      setNotice({
        open: true,
        severity: 'info',
        text: 'Opening WhatsApp so you can send your admission enquiry directly to our school desk!',
      });
      return;
    }

    setSubmitting(true);
    try {
      const resp = await axios.post(`${baseUrl}/school/public/apply`, {
        schoolId,
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        dateOfBirth: form.dateOfBirth,
        gender: form.gender,
        classApplied: form.classApplied,
        fatherName: form.fatherName.trim(),
        motherName: form.motherName.trim(),
        guardianPhone: form.guardianPhone.trim(),
        email: form.email.trim(),
        currentAddress: form.currentAddress.trim(),
      });
      const appNo = resp.data?.data?.applicationNo;
      setNotice({
        open: true,
        severity: 'success',
        text: appNo
          ? `Admission application submitted! Application No: ${appNo}`
          : 'Admission application submitted successfully! Our team will contact you shortly.',
      });
      setForm(INITIAL_ADMISSION);
    } catch (err) {
      setNotice({
        open: true,
        severity: 'error',
        text:
          err.response?.data?.message ||
          'Could not reach the admission server right now. Please try WhatsApp Enquiry below.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Paper
      elevation={0}
      sx={{
        borderRadius: R,
        border: `1px solid ${COLORS.border}`,
        borderTop: `4px solid ${COLORS.green}`,
        boxShadow: `6px 6px 0px ${alpha(COLORS.green, 0.12)}`,
        bgcolor: '#FFFFFF',
        overflow: 'hidden',
      }}
    >
      <Box sx={{ p: { xs: 2.5, md: 3.5 } }}>
        <Box sx={{ mb: 2.5 }}>
          <Typography
            sx={{
              fontFamily: DISPLAY_FONT,
              fontWeight: 800,
              fontSize: { xs: '1.2rem', md: '1.35rem' },
              color: COLORS.ink,
              mb: 0.4,
            }}
          >
            {title}
          </Typography>
          <Typography sx={{ fontSize: '0.84rem', color: COLORS.body }}>
            {subtitle ||
              `Submit student & guardian details for Session ${SCHOOL_INFO.session} at ${SCHOOL_INFO.fullName}.`}
          </Typography>
        </Box>

        <Box component="form" onSubmit={handleSubmit} noValidate>
          <Grid2 container spacing={1.75}>
            <Grid2 size={{ xs: 12 }}>
              <TextField
                fullWidth
                size="small"
                label="Selected School Campus"
                value={loadingSchool ? 'Loading campus...' : schoolName}
                InputProps={{ readOnly: true }}
                sx={sharpInputSx(COLORS.green)}
                helperText={`School Code: ${SCHOOL_INFO.schoolCode} · ${SCHOOL_INFO.address}`}
              />
            </Grid2>
            <Grid2 size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                size="small"
                required
                label="Student First Name"
                value={form.firstName}
                onChange={(e) => handleField('firstName', e.target.value)}
                sx={sharpInputSx(COLORS.green)}
              />
            </Grid2>
            <Grid2 size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                size="small"
                required
                label="Student Last Name"
                value={form.lastName}
                onChange={(e) => handleField('lastName', e.target.value)}
                sx={sharpInputSx(COLORS.green)}
              />
            </Grid2>
            <Grid2 size={{ xs: 12, sm: 4 }}>
              <TextField
                fullWidth
                size="small"
                required
                type="date"
                label="Date of Birth"
                InputLabelProps={{ shrink: true }}
                value={form.dateOfBirth}
                onChange={(e) => handleField('dateOfBirth', e.target.value)}
                sx={sharpInputSx(COLORS.blue)}
              />
            </Grid2>
            <Grid2 size={{ xs: 6, sm: 4 }}>
              <TextField
                fullWidth
                select
                size="small"
                required
                label="Gender"
                value={form.gender}
                onChange={(e) => handleField('gender', e.target.value)}
                sx={sharpInputSx(COLORS.blue)}
              >
                {['Male', 'Female', 'Other'].map((g) => (
                  <MenuItem key={g} value={g} sx={{ fontSize: 13.5 }}>
                    {g}
                  </MenuItem>
                ))}
              </TextField>
            </Grid2>
            <Grid2 size={{ xs: 6, sm: 4 }}>
              <TextField
                fullWidth
                select
                size="small"
                required
                label="Class Applied"
                value={form.classApplied}
                onChange={(e) => handleField('classApplied', e.target.value)}
                sx={sharpInputSx(COLORS.blue)}
              >
                {CLASS_OPTIONS.map((cls) => (
                  <MenuItem key={cls} value={cls} sx={{ fontSize: 13.5 }}>
                    {cls}
                  </MenuItem>
                ))}
              </TextField>
            </Grid2>
            <Grid2 size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                size="small"
                required
                label="Father's / Guardian Name"
                value={form.fatherName}
                onChange={(e) => handleField('fatherName', e.target.value)}
                sx={sharpInputSx(COLORS.amber)}
              />
            </Grid2>
            <Grid2 size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                size="small"
                label="Mother's Name"
                value={form.motherName}
                onChange={(e) => handleField('motherName', e.target.value)}
                sx={sharpInputSx(COLORS.amber)}
              />
            </Grid2>
            <Grid2 size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                size="small"
                required
                label="Guardian Phone (10 digits)"
                inputProps={{ inputMode: 'numeric' }}
                value={form.guardianPhone}
                onChange={(e) =>
                  handleField('guardianPhone', e.target.value.replace(/\D/g, '').slice(0, 10))
                }
                sx={sharpInputSx(COLORS.red)}
              />
            </Grid2>
            <Grid2 size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                size="small"
                type="email"
                label="Email (Optional)"
                value={form.email}
                onChange={(e) => handleField('email', e.target.value)}
                sx={sharpInputSx(COLORS.red)}
              />
            </Grid2>
            <Grid2 size={{ xs: 12 }}>
              <TextField
                fullWidth
                size="small"
                required
                multiline
                rows={2}
                label="Residential Address"
                value={form.currentAddress}
                onChange={(e) => handleField('currentAddress', e.target.value)}
                sx={sharpInputSx(COLORS.green)}
              />
            </Grid2>
            <Grid2 size={{ xs: 12 }}>
              <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: 1.25 }}>
                <Button
                  type="submit"
                  fullWidth
                  variant="contained"
                  disableElevation
                  disabled={submitting}
                  startIcon={!submitting ? <HowToRegIcon /> : null}
                  sx={{
                    py: 1.2,
                    borderRadius: R,
                    bgcolor: COLORS.green,
                    color: '#FFFFFF',
                    fontWeight: 700,
                    fontSize: '0.88rem',
                    textTransform: 'none',
                    '&:hover': { bgcolor: COLORS.greenDark },
                  }}
                >
                  {submitting ? (
                    <CircularProgress size={20} sx={{ color: '#FFFFFF' }} />
                  ) : apiUnavailable ? (
                    'Send Admission Enquiry on WhatsApp'
                  ) : (
                    'Submit Online Admission'
                  )}
                </Button>
                <Button
                  component="a"
                  href={SCHOOL_INFO.whatsappLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  variant="outlined"
                  startIcon={<WhatsAppIcon />}
                  sx={{
                    py: 1.2,
                    px: 2.5,
                    borderRadius: R,
                    whiteSpace: 'nowrap',
                    borderColor: '#16A34A',
                    borderWidth: '1.5px',
                    color: '#15803D',
                    fontWeight: 700,
                    fontSize: '0.84rem',
                    textTransform: 'none',
                    '&:hover': { borderWidth: '1.5px', bgcolor: '#F0FDF4', borderColor: '#15803D' },
                  }}
                >
                  WhatsApp Help
                </Button>
              </Box>
            </Grid2>
          </Grid2>
        </Box>
      </Box>

      <Snackbar
        open={notice.open}
        autoHideDuration={6000}
        onClose={() => setNotice((n) => ({ ...n, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          onClose={() => setNotice((n) => ({ ...n, open: false }))}
          severity={notice.severity}
          variant="filled"
          sx={{ width: '100%', borderRadius: R, fontSize: '0.84rem' }}
        >
          {notice.text}
        </Alert>
      </Snackbar>
    </Paper>
  );
};

export const FloatingActions = () => {
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 360);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <>
      <Fab
        component="a"
        href={SCHOOL_INFO.whatsappLink}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp"
        title="Enquire on WhatsApp"
        sx={{
          position: 'fixed',
          bottom: 20,
          right: 18,
          zIndex: 1300,
          width: 48,
          height: 48,
          borderRadius: R,
          bgcolor: '#16A34A',
          color: '#FFFFFF',
          border: '2px solid #FFFFFF',
          boxShadow: '4px 4px 0px #0B1F1A',
          '&:hover': { bgcolor: '#15803D', transform: 'translate(-1px, -1px)' },
          transition: 'all 0.2s ease',
        }}
      >
        <WhatsAppIcon sx={{ fontSize: 24 }} />
      </Fab>

      <Zoom in={showTop}>
        <Fab
          size="small"
          aria-label="Scroll to top"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          sx={{
            position: 'fixed',
            bottom: 78,
            right: 22,
            zIndex: 1290,
            borderRadius: R,
            bgcolor: COLORS.dark,
            color: COLORS.yellow,
            border: `1.5px solid ${COLORS.yellow}`,
            boxShadow: '3px 3px 0px rgba(11,31,26,0.28)',
            '&:hover': { bgcolor: COLORS.green, color: '#FFFFFF', borderColor: '#FFFFFF' },
          }}
        >
          <KeyboardArrowUpIcon fontSize="small" />
        </Fab>
      </Zoom>
    </>
  );
};
