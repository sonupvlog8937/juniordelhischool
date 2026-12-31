import { useMemo, useState } from "react";
import PropTypes from "prop-types";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Collapse,
  Grid,
  IconButton,
  InputAdornment,
  Snackbar,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import {
  ArrowBack as ArrowBackIcon,
  BadgeOutlined as StaffIcon,
  ExpandLess as ExpandLessIcon,
  ExpandMore as ExpandMoreIcon,
  GroupsOutlined as GroupsIcon,
  LockOpenOutlined as UnlockIcon,
  LockOutlined as LockIcon,
  OpenInNew as OpenInNewIcon,
  PlayArrow as PlayIcon,
  RadioButtonChecked as RecordIcon,
  Refresh as RefreshIcon,
  Search as SearchIcon,
  StopCircleOutlined as StopIcon,
  VideocamOutlined as CameraIcon,
  WarningAmberRounded as WarnIcon,
} from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import {
  clearOnlineClassNotice,
  fetchLiveSessionDetails,
  updateLiveSessionState,
} from "../../../state/onlineClassSlice";

const ACCENT = "#ef5a29";
const INDIGO = "#4f46e5";
const GREEN = "#059669";
const INK = "#1e293b";
const MUTED = "#64748b";
const RADIUS = "3px";

const formatTimeShort = (value) => {
  if (!value) return "-";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "-";
  return d.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: true }).toLowerCase();
};

const formatDateShort = (value) => {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
};

const TAG_STYLE = {
  Coordinator: { bg: "#dcfce7", fg: "#15803d" },
  "Class Teacher": { bg: "#dbeafe", fg: "#1d4ed8" },
  "Admin / Principal": { bg: "#fef3c7", fg: "#b45309" },
};

function ModeTile({ title, subtitle, color, bg }) {
  return (
    <Box
      sx={{
        flex: "1 1 160px",
        p: 1.75,
        textAlign: "center",
        borderRadius: RADIUS,
        border: "1px solid #e2e8f0",
        bgcolor: bg,
      }}
    >
      <Typography sx={{ fontSize: "14px", fontWeight: 700, color }}>{title}</Typography>
      <Typography sx={{ fontSize: "11px", color: MUTED, mt: 0.25 }}>{subtitle}</Typography>
    </Box>
  );
}
ModeTile.propTypes = {
  title: PropTypes.string.isRequired,
  subtitle: PropTypes.string.isRequired,
  color: PropTypes.string.isRequired,
  bg: PropTypes.string.isRequired,
};

function CheckItem({ icon: Icon, title, subtitle, color, bg }) {
  return (
    <Stack
      direction="row"
      spacing={1.25}
      alignItems="center"
      sx={{
        p: 1.35,
        borderRadius: RADIUS,
        border: "1px solid #e2e8f0",
        bgcolor: "#fff",
      }}
    >
      <Box
        sx={{
          width: 34,
          height: 34,
          borderRadius: RADIUS,
          bgcolor: bg,
          color,
          display: "grid",
          placeItems: "center",
          flexShrink: 0,
        }}
      >
        <Icon sx={{ fontSize: 18 }} />
      </Box>
      <Box sx={{ minWidth: 0 }}>
        <Typography sx={{ fontSize: "12.5px", fontWeight: 700, color: INK }}>{title}</Typography>
        <Typography sx={{ fontSize: "11px", color: MUTED }}>{subtitle}</Typography>
      </Box>
    </Stack>
  );
}
CheckItem.propTypes = {
  icon: PropTypes.elementType.isRequired,
  title: PropTypes.string.isRequired,
  subtitle: PropTypes.string.isRequired,
  color: PropTypes.string.isRequired,
  bg: PropTypes.string.isRequired,
};

export default function BroadcastRoomView({ sessionId, onBack }) {
  const dispatch = useDispatch();
  const {
    sessionDetails = null,
    sessionDetailsLoading = false,
    sessionActionLoading = false,
    error = null,
    success = null,
  } = useSelector((state) => state.onlineClass || {});

  const [rosterSearch, setRosterSearch] = useState("");
  const [studentsOpen, setStudentsOpen] = useState(true);
  const [staffOpen, setStaffOpen] = useState(true);

  const session = sessionDetails?.session;
  const d = session?.data || {};
  const meta = sessionDetails?.statusMeta || {};
  const staffSummary = sessionDetails?.staffSummary || { attachedCount: 0, schoolWideCount: 0 };

  const statusLabel = meta.isLiveNow
    ? "LIVE"
    : meta.broadcastStatus === "ended"
      ? "ENDED"
      : meta.isExpired
        ? "EXPIRED"
        : "NOT STARTED";

  const statusColors = meta.isLiveNow
    ? { bg: "#fee2e2", fg: "#dc2626" }
    : meta.isExpired
      ? { bg: "#fef3c7", fg: "#b45309" }
      : { bg: "#f1f5f9", fg: "#475569" };

  const filteredStudents = useMemo(() => {
    const list = sessionDetails?.studentsAllowed || [];
    const q = rosterSearch.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (s) =>
        String(s.name || "").toLowerCase().includes(q) ||
        String(s.rollNumber || "").toLowerCase().includes(q) ||
        String(s.section || "").toLowerCase().includes(q) ||
        String(s.admissionNo || "").toLowerCase().includes(q)
    );
  }, [sessionDetails?.studentsAllowed, rosterSearch]);

  const filteredStaff = useMemo(() => {
    const list = sessionDetails?.staffWithAccess || [];
    const q = rosterSearch.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (s) =>
        String(s.name || "").toLowerCase().includes(q) ||
        String(s.tag || "").toLowerCase().includes(q) ||
        String(s.note || "").toLowerCase().includes(q)
    );
  }, [sessionDetails?.staffWithAccess, rosterSearch]);

  const handleSessionAction = async (action) => {
    if (!sessionId) return;
    await dispatch(updateLiveSessionState({ id: sessionId, action }));
  };

  return (
    <Box sx={{ p: { xs: 1.5, md: 2.5 }, bgcolor: "#f4f6fb", minHeight: "calc(100vh - 64px)" }}>
      <Card elevation={0} sx={{ borderRadius: "4px", border: "1px solid #e2e8f0", overflow: "hidden" }}>
        <Box sx={{ height: 3, background: `linear-gradient(90deg, ${ACCENT}, ${INDIGO}, ${GREEN})` }} />
        <CardContent sx={{ p: { xs: 2, md: 2.5 } }}>
          {/* Top Bar */}
          <Stack
            direction={{ xs: "column", sm: "row" }}
            justifyContent="space-between"
            alignItems={{ xs: "flex-start", sm: "center" }}
            spacing={1}
            sx={{ mb: 2 }}
          >
            <Stack direction="row" alignItems="center" spacing={1} flexWrap="wrap">
              <IconButton
                size="small"
                onClick={onBack}
                aria-label="Back"
                sx={{ borderRadius: RADIUS, border: "1px solid #e2e8f0", color: INK }}
              >
                <ArrowBackIcon sx={{ fontSize: 17 }} />
              </IconButton>
              <Typography sx={{ fontSize: "15px", fontWeight: 800, color: ACCENT, textTransform: "uppercase" }}>
                {d.meetingName || "Live Class Room"}
              </Typography>
              <Chip
                size="small"
                label={statusLabel}
                sx={{
                  height: 22,
                  fontSize: "10px",
                  fontWeight: 800,
                  borderRadius: RADIUS,
                  bgcolor: statusColors.bg,
                  color: statusColors.fg,
                }}
              />
            </Stack>

            <Button
              size="small"
              variant="outlined"
              startIcon={<RefreshIcon sx={{ fontSize: 15 }} />}
              onClick={() => dispatch(fetchLiveSessionDetails(sessionId))}
              disabled={sessionDetailsLoading}
              sx={{ textTransform: "none", fontSize: "12px", fontWeight: 600, borderRadius: RADIUS }}
            >
              Refresh Room
            </Button>
          </Stack>

          {sessionDetailsLoading && !sessionDetails ? (
            <Box sx={{ py: 8, display: "grid", placeItems: "center" }}>
              <CircularProgress size={28} sx={{ color: ACCENT }} />
            </Box>
          ) : (
            <Stack spacing={2}>
              {meta.isExpired ? (
                <Alert
                  severity="warning"
                  icon={<WarnIcon fontSize="small" />}
                  sx={{ borderRadius: RADIUS, fontSize: "12.5px" }}
                >
                  This class has expired. Classes can only be started within 1 hour of the scheduled time.
                </Alert>
              ) : null}

              {/* Ready to Go Live Banner */}
              <Box
                sx={{
                  p: { xs: 2, md: 2.5 },
                  borderRadius: RADIUS,
                  border: `1px solid ${meta.isLiveNow ? "#fecaca" : "#bfdbfe"}`,
                  bgcolor: meta.isLiveNow ? "#fef2f2" : "#eff6ff",
                  display: "flex",
                  flexDirection: { xs: "column", sm: "row" },
                  justifyContent: "space-between",
                  alignItems: { xs: "flex-start", sm: "center" },
                  gap: 1.5,
                }}
              >
                <Box>
                  <Typography
                    sx={{
                      fontSize: "10.5px",
                      fontWeight: 800,
                      letterSpacing: "0.5px",
                      color: meta.isLiveNow ? "#dc2626" : "#2563eb",
                    }}
                  >
                    {meta.isLiveNow ? "CLASS IS LIVE NOW" : "READY TO GO LIVE"}
                  </Typography>
                  <Typography sx={{ fontSize: "16px", fontWeight: 800, color: INK, mt: 0.25 }}>
                    {d.meetingName || "-"}
                  </Typography>
                  <Typography sx={{ fontSize: "12px", color: MUTED, mt: 0.35 }}>
                    {[
                      d.className,
                      d.sectionNames?.length ? `Sec ${d.sectionNames.join(", ")}` : "",
                      d.subjectName,
                      d.startDateTime
                        ? `${formatDateShort(d.startDateTime)} · ${formatTimeShort(d.startDateTime)} - ${formatTimeShort(d.endDateTime)}`
                        : "",
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </Typography>
                  <Typography sx={{ fontSize: "11.5px", color: "#475569", mt: 0.25 }}>
                    {meta.isLiveNow
                      ? "Students can currently join this session."
                      : "Students will be able to join once you start the class."}
                  </Typography>
                </Box>

                <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                  {d.meetingLink ? (
                    <Button
                      variant="outlined"
                      component="a"
                      href={d.meetingLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      endIcon={<OpenInNewIcon sx={{ fontSize: 15 }} />}
                      sx={{
                        textTransform: "none",
                        fontSize: "12px",
                        fontWeight: 600,
                        borderRadius: RADIUS,
                        borderColor: GREEN,
                        color: GREEN,
                        bgcolor: "#fff",
                      }}
                    >
                      Open Link
                    </Button>
                  ) : null}

                  <Button
                    variant="outlined"
                    disabled={sessionActionLoading}
                    startIcon={meta.isLocked ? <UnlockIcon sx={{ fontSize: 15 }} /> : <LockIcon sx={{ fontSize: 15 }} />}
                    onClick={() => handleSessionAction("toggle-lock")}
                    sx={{
                      textTransform: "none",
                      fontSize: "12px",
                      fontWeight: 600,
                      borderRadius: RADIUS,
                      bgcolor: "#fff",
                    }}
                  >
                    {meta.isLocked ? "Unlock" : "Lock Room"}
                  </Button>

                  {meta.isLiveNow ? (
                    <Button
                      variant="contained"
                      disabled={sessionActionLoading}
                      startIcon={<StopIcon sx={{ fontSize: 17 }} />}
                      onClick={() => handleSessionAction("end")}
                      sx={{
                        textTransform: "none",
                        fontSize: "12.5px",
                        fontWeight: 700,
                        borderRadius: RADIUS,
                        bgcolor: "#dc2626",
                        boxShadow: "none",
                        "&:hover": { bgcolor: "#b91c1c" },
                      }}
                    >
                      End Class
                    </Button>
                  ) : (
                    <Button
                      variant="contained"
                      disabled={!meta.canStart || sessionActionLoading}
                      startIcon={<PlayIcon sx={{ fontSize: 18 }} />}
                      onClick={() => handleSessionAction("start")}
                      sx={{
                        textTransform: "none",
                        fontSize: "12.5px",
                        fontWeight: 700,
                        borderRadius: RADIUS,
                        bgcolor: ACCENT,
                        boxShadow: "none",
                        "&:hover": { bgcolor: "#d9481a" },
                      }}
                    >
                      Start Class
                    </Button>
                  )}
                </Stack>
              </Box>

              {/* 3 Mode Tiles */}
              <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5}>
                <ModeTile title="Live" subtitle="Mode" color="#2563eb" bg="#f8fafc" />
                <ModeTile title="Auto" subtitle="Student Join" color="#16a34a" bg="#f8fafc" />
                <ModeTile title="Manual" subtitle="Recording" color="#d97706" bg="#f8fafc" />
              </Stack>

              {/* Before You Start */}
              <Box>
                <Typography
                  sx={{ fontSize: "11px", fontWeight: 800, color: MUTED, letterSpacing: "0.4px", mb: 1 }}
                >
                  BEFORE YOU START
                </Typography>
                <Grid container spacing={1.25}>
                  <Grid item xs={12} sm={6}>
                    <CheckItem
                      icon={CameraIcon}
                      title="Camera & Mic"
                      subtitle="Ensure your camera and microphone are working."
                      color="#0284c7"
                      bg="#e0f2fe"
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <CheckItem
                      icon={GroupsIcon}
                      title="Student Access"
                      subtitle="Students join automatically. Grant mic/camera from the panel."
                      color="#16a34a"
                      bg="#dcfce7"
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <CheckItem
                      icon={RecordIcon}
                      title="Recording"
                      subtitle="Start recording from the toolbar once live."
                      color="#d97706"
                      bg="#fef3c7"
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <CheckItem
                      icon={meta.isLocked ? LockIcon : UnlockIcon}
                      title="Classroom Lock"
                      subtitle={
                        meta.isLocked
                          ? "Classroom is currently locked to prevent late entry."
                          : "Lock the class anytime to prevent late entry."
                      }
                      color="#7c3aed"
                      bg="#ede9fe"
                    />
                  </Grid>
                </Grid>
              </Box>

              {/* Find a Person */}
              <TextField
                size="small"
                placeholder="Find a person"
                value={rosterSearch}
                onChange={(e) => setRosterSearch(e.target.value)}
                sx={{
                  width: { xs: "100%", sm: 280 },
                  "& .MuiOutlinedInput-root": { borderRadius: RADIUS, fontSize: "12.5px", bgcolor: "#fff" },
                }}
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <SearchIcon sx={{ fontSize: 17, color: "#94a3b8" }} />
                    </InputAdornment>
                  ),
                }}
              />

              {/* Students Allowed to Join */}
              <Box sx={{ borderRadius: RADIUS, overflow: "hidden", border: "1px solid #fed7aa" }}>
                <Stack
                  direction="row"
                  alignItems="center"
                  justifyContent="space-between"
                  onClick={() => setStudentsOpen((prev) => !prev)}
                  sx={{ px: 1.75, py: 1, bgcolor: ACCENT, color: "#fff", cursor: "pointer" }}
                >
                  <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
                    {studentsOpen ? <ExpandLessIcon sx={{ fontSize: 18 }} /> : <ExpandMoreIcon sx={{ fontSize: 18 }} />}
                    <GroupsIcon sx={{ fontSize: 17 }} />
                    <Typography sx={{ fontSize: "13px", fontWeight: 700 }}>
                      Students allowed to join
                    </Typography>
                    <Box
                      sx={{
                        px: 0.85,
                        py: 0.1,
                        borderRadius: RADIUS,
                        bgcolor: "#fff",
                        color: ACCENT,
                        fontSize: "11px",
                        fontWeight: 800,
                      }}
                    >
                      {filteredStudents.length}
                    </Box>
                    <Typography sx={{ fontSize: "11px", opacity: 0.9 }}>
                      enrolled in {d.className || "this class"}
                      {d.sectionNames?.length ? ` – ${d.sectionNames.join(", ")}` : ""} this session
                    </Typography>
                  </Stack>
                </Stack>
                <Collapse in={studentsOpen}>
                  <Box sx={{ p: 1.5, bgcolor: "#fff" }}>
                    {filteredStudents.length === 0 ? (
                      <Typography sx={{ fontSize: "12px", color: MUTED, textAlign: "center", py: 2 }}>
                        No enrolled students found for this class/filter.
                      </Typography>
                    ) : (
                      <Grid container spacing={1}>
                        {filteredStudents.map((student) => (
                          <Grid item xs={12} sm={6} md={3} key={student._id}>
                            <Box
                              sx={{
                                p: 1.15,
                                borderRadius: RADIUS,
                                border: "1px solid #e2e8f0",
                                bgcolor: "#f8fafc",
                              }}
                            >
                              <Typography noWrap sx={{ fontSize: "12px", fontWeight: 700, color: INK, textTransform: "uppercase" }}>
                                {student.name}
                              </Typography>
                              <Typography sx={{ fontSize: "10.5px", color: MUTED, mt: 0.2 }}>
                                {[
                                  student.rollNumber ? `Roll ${student.rollNumber}` : "",
                                  student.section || "",
                                ]
                                  .filter(Boolean)
                                  .join(" · ") || student.admissionNo || "Enrolled"}
                              </Typography>
                            </Box>
                          </Grid>
                        ))}
                      </Grid>
                    )}
                  </Box>
                </Collapse>
              </Box>

              {/* Staff With Access */}
              <Box sx={{ borderRadius: RADIUS, overflow: "hidden", border: "1px solid #fed7aa" }}>
                <Stack
                  direction="row"
                  alignItems="center"
                  justifyContent="space-between"
                  onClick={() => setStaffOpen((prev) => !prev)}
                  sx={{ px: 1.75, py: 1, bgcolor: ACCENT, color: "#fff", cursor: "pointer" }}
                >
                  <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
                    {staffOpen ? <ExpandLessIcon sx={{ fontSize: 18 }} /> : <ExpandMoreIcon sx={{ fontSize: 18 }} />}
                    <StaffIcon sx={{ fontSize: 17 }} />
                    <Typography sx={{ fontSize: "13px", fontWeight: 700 }}>
                      Staff with access
                    </Typography>
                    <Box
                      sx={{
                        px: 0.85,
                        py: 0.1,
                        borderRadius: RADIUS,
                        bgcolor: "#fff",
                        color: ACCENT,
                        fontSize: "11px",
                        fontWeight: 800,
                      }}
                    >
                      {filteredStaff.length}
                    </Box>
                    <Typography sx={{ fontSize: "11px", opacity: 0.9 }}>
                      {staffSummary.attachedCount} attached to this class, {staffSummary.schoolWideCount} school-wide
                    </Typography>
                  </Stack>
                </Stack>
                <Collapse in={staffOpen}>
                  <Box sx={{ p: 1.5, bgcolor: "#fff" }}>
                    {filteredStaff.length === 0 ? (
                      <Typography sx={{ fontSize: "12px", color: MUTED, textAlign: "center", py: 2 }}>
                        No staff matched your search.
                      </Typography>
                    ) : (
                      <Grid container spacing={1}>
                        {filteredStaff.map((member) => {
                          const style = TAG_STYLE[member.tag] || { bg: "#f1f5f9", fg: "#475569" };
                          return (
                            <Grid item xs={12} sm={6} md={3} key={`${member._id}-${member.tag}`}>
                              <Box
                                sx={{
                                  p: 1.15,
                                  borderRadius: RADIUS,
                                  border: "1px solid #e2e8f0",
                                  bgcolor: "#f8fafc",
                                  height: "100%",
                                }}
                              >
                                <Typography noWrap sx={{ fontSize: "12px", fontWeight: 700, color: INK, textTransform: "uppercase" }}>
                                  {member.name}
                                </Typography>
                                <Stack direction="row" spacing={0.6} alignItems="center" flexWrap="wrap" sx={{ mt: 0.45 }}>
                                  <Chip
                                    size="small"
                                    label={member.tag}
                                    sx={{
                                      height: 19,
                                      fontSize: "9.5px",
                                      fontWeight: 700,
                                      borderRadius: RADIUS,
                                      bgcolor: style.bg,
                                      color: style.fg,
                                    }}
                                  />
                                  <Typography sx={{ fontSize: "10px", color: MUTED }}>
                                    {member.note}
                                  </Typography>
                                </Stack>
                              </Box>
                            </Grid>
                          );
                        })}
                      </Grid>
                    )}
                  </Box>
                </Collapse>
              </Box>
            </Stack>
          )}
        </CardContent>
      </Card>

      {[
        ["error", error, 4000],
        ["success", success, 3000],
      ].map(([severity, message, duration]) => (
        <Snackbar
          key={severity}
          open={Boolean(message)}
          autoHideDuration={duration}
          onClose={() => dispatch(clearOnlineClassNotice())}
          anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        >
          <Alert
            severity={severity}
            onClose={() => dispatch(clearOnlineClassNotice())}
            variant="filled"
            sx={{ borderRadius: RADIUS, fontSize: "12.5px" }}
          >
            {message}
          </Alert>
        </Snackbar>
      ))}
    </Box>
  );
}

BroadcastRoomView.propTypes = {
  sessionId: PropTypes.string.isRequired,
  onBack: PropTypes.func.isRequired,
};
