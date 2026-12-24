import {
  Box,
  Button,
  Checkbox,
  Chip,
  CircularProgress,
  Divider,
  FormControlLabel,
  IconButton,
  InputAdornment,
  Paper,
  TextField,
  Typography,
  alpha,
} from "@mui/material";
import { useFormik } from "formik";
import { loginSchema } from "../../../yupSchema/loginSchema";
import axios from "axios";
import { baseUrl } from "../../../environment";
import CustomizedSnackbars from "../../../basic utility components/CustomizedSnackbars";
import { useContext, useState, useEffect } from "react";
import { useNavigate, useSearchParams, Link as RouterLink } from "react-router-dom";
import { AuthContext } from "../../../context/AuthContext";
import { storeUserSession } from "../../../utils/authUtils";
import { LOGO_URL } from "../../../branding";

import SecurityIcon from "@mui/icons-material/Security";
import VisibilityIcon from "@mui/icons-material/Visibility";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";
import PersonOutlineIcon from "@mui/icons-material/PersonOutline";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import PhoneIcon from "@mui/icons-material/Phone";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import VerifiedUserIcon from "@mui/icons-material/VerifiedUser";
import FlashOnIcon from "@mui/icons-material/FlashOn";
import DevicesIcon from "@mui/icons-material/Devices";

const SCHOOL_BRAND = {
  name: "Junior Delhi School",
  branch: "Paibigha (Gaya)",
  nameHindi: "जूनियर दिल्ली स्कूल, पाईबिगहा (गया)",
  address: "Near Bharat Petrol Pump, Paibigha – Makhdumpur Bypass, Paibigha, Gaya, Bihar",
  schoolCode: "JDS/BR/GAY/PAI",
  phoneDisplay: "93049 93724 / 74887 71539",
  phoneLink: "tel:+919304993724",
  opens: "Mon – Sat · 8:30 AM – 2:00 PM",
};

const R = "2px"; // crisp sharp architectural radius

// ─── Design tokens: Junior Delhi School emerald / yellow / red / sky theme ───
const C = {
  page: "#ffffff",
  border: "#e2e8f0",
  heading: "#0f172a",
  body: "#475569",
  muted: "#64748b",
};

const GRADIENT = "linear-gradient(135deg, #00923F 0%, #007030 60%, #0284C7 100%)";

const HIGHLIGHTS = [
  { icon: <VerifiedUserIcon sx={{ fontSize: 16 }} />, text: "Secure role-based login", color: "#4ade80" },
  { icon: <FlashOnIcon sx={{ fontSize: 16 }} />, text: "Attendance, fees & reports in one place", color: "#FFD100" },
  { icon: <DevicesIcon sx={{ fontSize: 16 }} />, text: "Optimized for mobile & desktop", color: "#38BDF8" },
];

const REMEMBER_KEY = "login_remember_email";

const fieldSx = {
  "& .MuiInputBase-root": { fontSize: 13.5, borderRadius: R, bgcolor: "#fff", transition: "box-shadow .2s ease" },
  "& .MuiInputLabel-root": { fontSize: 13.5 },
  "& .MuiFormHelperText-root": { fontSize: 11.5, mx: 0.25 },
  "& .MuiOutlinedInput-notchedOutline": { borderRadius: R },
  "& .MuiOutlinedInput-root:hover .MuiOutlinedInput-notchedOutline": { borderColor: "#00923F" },
  "& .MuiOutlinedInput-root.Mui-focused": { boxShadow: `0 0 0 3px ${alpha("#00923F", 0.14)}` },
  "& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: "#00923F", borderWidth: 1.5 },
  "& label.Mui-focused": { color: "#00923F" },
};

const InfoRow = ({ icon, color, label, children, href }) => (
  <Box
    component={href ? "a" : "div"}
    href={href}
    sx={{ display: "flex", alignItems: "flex-start", gap: 1.1, color: "#fff", textDecoration: "none" }}
  >
    <Box sx={{ mt: 0.2, color, flexShrink: 0, display: "flex" }}>{icon}</Box>
    <Box>
      <Typography sx={{ fontSize: "0.64rem", textTransform: "uppercase", letterSpacing: 0.6, opacity: 0.8, fontWeight: 700 }}>
        {label}
      </Typography>
      <Typography sx={{ fontSize: "0.8rem", fontWeight: 500, lineHeight: 1.45 }}>{children}</Typography>
    </Box>
  </Box>
);

export default function Login() {
  const { login } = useContext(AuthContext);

  const [message, setMessage] = useState("");
  const [type, setType] = useState("success");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  useEffect(() => {
    const session = searchParams.get("session");
    if (session === "expired" || session === "forbidden") {
      setMessage(
        session === "expired"
          ? "Your session expired. Please sign in again."
          : "You do not have access to that resource."
      );
      setType("error");
      const next = new URLSearchParams(searchParams);
      next.delete("session");
      setSearchParams(next, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  // Restore remembered email on mount
  useEffect(() => {
    const saved = localStorage.getItem(REMEMBER_KEY);
    if (saved) {
      Formik.setFieldValue("email", saved);
      setRememberMe(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const resetMessage = () => setMessage("");

  const initialValues = { email: "", password: "" };

  const Formik = useFormik({
    initialValues,
    validationSchema: loginSchema,
    onSubmit: async (values) => {
      setSubmitting(true);
      try {
        const resp = await axios.post(`${baseUrl}/rbac/login`, {
          identifier: values.email,
          password: values.password,
        });
        setMessage(resp.data.message || "Login successful");
        setType("success");
        const token = resp.headers?.get?.("Authorization") || resp.headers?.authorization || resp.data.token;
        if (resp.data.success) {
          storeUserSession(token, resp.data.user);
          if (rememberMe) {
            localStorage.setItem(REMEMBER_KEY, values.email);
          } else {
            localStorage.removeItem(REMEMBER_KEY);
          }
          navigate(resp.data.nav || "/school");
          login(resp.data.user);
        }
        Formik.resetForm();
      } catch (e) {
        setMessage(e.response?.data?.message || "Sign-in failed. Please try again.");
        setType("error");
      } finally {
        setSubmitting(false);
      }
    },
  });

  return (
    <Box sx={{ minHeight: "calc(100vh - 105px)", bgcolor: C.page, display: "flex" }}>
      {message && <CustomizedSnackbars reset={resetMessage} type={type} message={message} />}

      {/* ── Left brand panel (desktop) ── */}
      <Box
        sx={{
          display: { xs: "none", md: "flex" },
          flexDirection: "column",
          justifyContent: "space-between",
          width: "44%",
          minHeight: "calc(100vh - 105px)",
          p: 5,
          background: "linear-gradient(155deg, #0B1F1A 0%, #007030 58%, #0284C7 100%)",
          color: "#fff",
          position: "relative",
          overflow: "hidden",
          borderRight: "4px solid #FFD100",
        }}
      >
        <Box sx={{ position: "absolute", top: 0, right: 0, width: 140, height: 14, bgcolor: "#FFD100" }} />
        <Box sx={{ position: "absolute", bottom: 0, right: 0, width: 200, height: 18, bgcolor: "#E31E24" }} />

        <Box sx={{ position: "relative", zIndex: 1 }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.75, mb: 3.5 }}>
            <Box
              component="img"
              src={LOGO_URL}
              alt={`${SCHOOL_BRAND.name} logo`}
              sx={{
                width: 68,
                height: 68,
                borderRadius: "50%",
                objectFit: "cover",
                bgcolor: "#FFFFFF",
                border: "2px solid #FFD100",
                flexShrink: 0,
              }}
            />
            <Box>
              <Typography sx={{ fontSize: "0.72rem", color: "#FFD100", fontWeight: 800, letterSpacing: "0.1em", textTransform: "uppercase" }}>
                Admission Open 2027–28
              </Typography>
              <Typography sx={{ fontSize: "0.82rem", color: "#4ADE80", fontWeight: 700 }}>
                Hostel Facilities Available
              </Typography>
            </Box>
          </Box>

          <Typography sx={{ fontWeight: 800, lineHeight: 1.2, mb: 0.75, fontSize: "1.65rem", fontFamily: "'Outfit', 'Plus Jakarta Sans', sans-serif" }}>
            {SCHOOL_BRAND.name}, {SCHOOL_BRAND.branch}
          </Typography>
          <Typography sx={{ fontSize: "0.84rem", color: "#FFD100", fontWeight: 600, mb: 2 }}>
            {SCHOOL_BRAND.nameHindi} · Great Place To Grow
          </Typography>
          <Typography sx={{ fontSize: "0.85rem", opacity: 0.9, mb: 3, maxWidth: 390, lineHeight: 1.65 }}>
            Sign in to access attendance, fees, homework, results, notices, and school management tools.
          </Typography>

          <Box
            sx={{
              p: 2.25,
              borderRadius: R,
              bgcolor: "rgba(11,31,26,0.45)",
              border: "1px solid rgba(255,255,255,0.22)",
              borderLeft: "4px solid #FFD100",
              display: "flex",
              flexDirection: "column",
              gap: 1.5,
              maxWidth: 400,
            }}
          >
            <InfoRow icon={<PhoneIcon sx={{ fontSize: 17 }} />} color="#4ADE80" label="Helpline" href={SCHOOL_BRAND.phoneLink}>
              {SCHOOL_BRAND.phoneDisplay}
            </InfoRow>
            <InfoRow icon={<LocationOnIcon sx={{ fontSize: 17 }} />} color="#FFD100" label="Campus Address">
              {SCHOOL_BRAND.address}
              <Box component="span" sx={{ display: "block", fontFamily: "monospace", fontSize: "0.72rem", opacity: 0.88 }}>
                School Code: {SCHOOL_BRAND.schoolCode}
              </Box>
            </InfoRow>
            <InfoRow icon={<AccessTimeIcon sx={{ fontSize: 17 }} />} color="#38BDF8" label="Timings">
              {SCHOOL_BRAND.opens}
            </InfoRow>
          </Box>
        </Box>

        <Box sx={{ position: "relative", zIndex: 1, display: "flex", flexDirection: "column", gap: 1.25, mt: 4 }}>
          {HIGHLIGHTS.map((item) => (
            <Box key={item.text} sx={{ display: "flex", alignItems: "center", gap: 1.2 }}>
              <Box sx={{ width: 26, height: 26, borderRadius: R, bgcolor: alpha(item.color, 0.25), color: item.color, display: "flex", alignItems: "center", justifyContent: "center" }}>
                {item.icon}
              </Box>
              <Typography sx={{ fontSize: "0.78rem", opacity: 0.95 }}>{item.text}</Typography>
            </Box>
          ))}
        </Box>
      </Box>

      {/* ── Right form panel ── */}
      <Box
        sx={{
          flex: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          p: { xs: 2, md: 5 },
          background: "#FAFAF7",
        }}
      >
        <Box sx={{ width: "100%", maxWidth: 420 }}>
          {/* Mobile brand header */}
          <Box sx={{ display: { xs: "flex", md: "none" }, alignItems: "center", gap: 1.25, mb: 2.5 }}>
            <Box
              component="img"
              src={LOGO_URL}
              alt={`${SCHOOL_BRAND.name} logo`}
              sx={{ width: 44, height: 44, borderRadius: "50%", objectFit: "cover", border: "1px solid #00923F" }}
            />
            <Box sx={{ minWidth: 0 }}>
              <Typography sx={{ fontWeight: 800, fontSize: "0.95rem", color: "#00923F" }}>{SCHOOL_BRAND.name}</Typography>
              <Typography sx={{ fontSize: "0.7rem", color: C.muted }}>{SCHOOL_BRAND.address}</Typography>
            </Box>
          </Box>

          <Typography sx={{ fontWeight: 800, color: C.heading, mb: 0.35, fontSize: "1.45rem", fontFamily: "'Outfit', 'Plus Jakarta Sans', sans-serif" }}>
            Portal Login
          </Typography>
          <Typography sx={{ color: C.body, mb: 2.5, fontSize: "0.84rem" }}>
            Sign in with your school username or email to continue
          </Typography>

          <Paper
            elevation={0}
            sx={{
              p: { xs: 2.5, sm: 3.25 },
              borderRadius: R,
              border: `1px solid ${C.border}`,
              borderTop: "4px solid #00923F",
              bgcolor: "#fff",
              boxShadow: "6px 6px 0px rgba(0,146,63,0.12)",
            }}
          >
            <Box component="form" noValidate autoComplete="off" onSubmit={Formik.handleSubmit}>
              <TextField
                fullWidth
                size="small"
                sx={{ ...fieldSx, mb: 1.75 }}
                id="email"
                label="Username"
                placeholder="Enter username or email"
                variant="outlined"
                name="email"
                autoFocus
                value={Formik.values.email}
                onChange={Formik.handleChange}
                onBlur={Formik.handleBlur}
                error={Formik.touched.email && Boolean(Formik.errors.email)}
                helperText={Formik.touched.email && Formik.errors.email}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <PersonOutlineIcon sx={{ fontSize: 18, color: "#00923F" }} />
                    </InputAdornment>
                  ),
                }}
              />

              <TextField
                fullWidth
                size="small"
                sx={fieldSx}
                id="password"
                label="Password"
                type={showPassword ? "text" : "password"}
                variant="outlined"
                name="password"
                value={Formik.values.password}
                onChange={Formik.handleChange}
                onBlur={Formik.handleBlur}
                error={Formik.touched.password && Boolean(Formik.errors.password)}
                helperText={Formik.touched.password && Formik.errors.password}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <LockOutlinedIcon sx={{ fontSize: 18, color: "#0284C7" }} />
                    </InputAdornment>
                  ),
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        aria-label="toggle password visibility"
                        onClick={() => setShowPassword((p) => !p)}
                        edge="end"
                        size="small"
                        sx={{ borderRadius: R }}
                      >
                        {showPassword ? <VisibilityOffIcon sx={{ fontSize: 18 }} /> : <VisibilityIcon sx={{ fontSize: 18 }} />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />

              <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mt: 0.5, mb: 2 }}>
                <FormControlLabel
                  control={
                    <Checkbox
                      size="small"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      sx={{ color: C.muted, "&.Mui-checked": { color: "#00923F" } }}
                    />
                  }
                  label={<Typography sx={{ fontSize: "0.78rem", color: C.body }}>Remember me</Typography>}
                />
                <Typography
                  component={RouterLink}
                  to="/forgot-password"
                  sx={{ fontSize: "0.78rem", fontWeight: 600, color: "#E31E24", textDecoration: "none", "&:hover": { textDecoration: "underline" } }}
                >
                  Forgot password?
                </Typography>
              </Box>

              <Button
                type="submit"
                fullWidth
                variant="contained"
                disableElevation
                disabled={submitting}
                sx={{
                  py: 1.15,
                  borderRadius: R,
                  textTransform: "none",
                  fontWeight: 700,
                  fontSize: "0.88rem",
                  background: GRADIENT,
                  boxShadow: "none",
                  transition: "all .2s ease",
                  "&:hover": { opacity: 0.94, transform: "translateY(-1px)" },
                  "&.Mui-disabled": { background: alpha("#00923F", 0.4), color: "#fff" },
                }}
              >
                {submitting ? <CircularProgress size={20} sx={{ color: "#fff" }} /> : "Login"}
              </Button>
            </Box>
          </Paper>

          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, my: 2.25 }}>
            <Divider sx={{ flex: 1, borderColor: C.border }} />
            <Chip
              icon={<SecurityIcon sx={{ fontSize: 13 }} />}
              label="Secure JDS Portal"
              size="small"
              sx={{ bgcolor: "#ECFDF3", color: "#00923F", fontWeight: 700, fontSize: "0.66rem", height: 22, borderRadius: R, "& .MuiChip-icon": { color: "#00923F" } }}
            />
            <Divider sx={{ flex: 1, borderColor: C.border }} />
          </Box>

          <Typography sx={{ textAlign: "center", fontSize: "0.78rem", color: C.muted }}>
            Need help signing in? Call{" "}
            <Box component="a" href={SCHOOL_BRAND.phoneLink} sx={{ color: "#00923F", fontWeight: 700, textDecoration: "none" }}>
              {SCHOOL_BRAND.phoneDisplay}
            </Box>{" "}
            or{" "}
            <RouterLink to="/contact" style={{ color: "#0284C7", fontWeight: 600, textDecoration: "none" }}>
              contact support
            </RouterLink>
          </Typography>
        </Box>
      </Box>
    </Box>
  );
}