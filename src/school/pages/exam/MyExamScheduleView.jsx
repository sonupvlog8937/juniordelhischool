import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  GlobalStyles,
  Grid,
  IconButton,
  InputAdornment,
  MenuItem,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from "@mui/material";
import { alpha } from "@mui/material/styles";
import {
  ArrowForward,
  CalendarMonthOutlined,
  Close,
  DescriptionOutlined,
  EventAvailableOutlined,
  EventNoteOutlined,
  GridViewOutlined,
  InboxOutlined,
  PrintOutlined,
  Refresh,
  ScheduleOutlined,
  Search,
  TableRowsOutlined,
  TodayOutlined,
} from "@mui/icons-material";
import { baseUrl } from "../../../environment";

const R_MAIN = "6px";
const R_CTRL = "4px";

// Matches screenshot's vibrant multi-color card rotation
const CARD_COLORS = [
  { main: "#4338ca", soft: "#eef2ff", border: "#c7d2fe", iconBg: "#e0e7ff" }, // Indigo
  { main: "#7c3aed", soft: "#f5f3ff", border: "#ddd6fe", iconBg: "#ede9fe" }, // Violet
  { main: "#0369a1", soft: "#f0f9ff", border: "#bae6fd", iconBg: "#e0f2fe" }, // Sky
  { main: "#047857", soft: "#ecfdf5", border: "#a7f3d0", iconBg: "#d1fae5" }, // Emerald
  { main: "#ea580c", soft: "#fff7ed", border: "#fed7aa", iconBg: "#ffedd5" }, // Orange
  { main: "#be123c", soft: "#fff1f2", border: "#fecdd3", iconBg: "#ffe4e6" }, // Rose
];

const STATUS_META = {
  Today: { label: "Today", color: "#b45309", bg: "#fef3c7", border: "#fcd34d" },
  Upcoming: { label: "Upcoming", color: "#0369a1", bg: "#e0f2fe", border: "#7dd3fc" },
  Completed: { label: "Completed", color: "#047857", bg: "#d1fae5", border: "#6ee7b7" },
  Scheduled: { label: "Scheduled", color: "#6d28d9", bg: "#ede9fe", border: "#c4b5fd" },
};

const formatDate = (val) => {
  if (!val) return "TBA";
  const dt = new Date(val);
  if (Number.isNaN(dt.getTime())) return "TBA";
  return dt.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
};

const formatTimeRange = (start, end) => {
  if (!start && !end) return "TBA";
  if (start && end) return `${start} - ${end}`;
  return start || end;
};

const authHeaders = () => {
  const token = localStorage.getItem("token") || "";
  return {
    Authorization: token.startsWith("Bearer ") ? token : `Bearer ${token}`,
  };
};

export default function MyExamScheduleView() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [payload, setPayload] = useState(null);
  const [selectedSession, setSelectedSession] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState("grid");
  const [activeExam, setActiveExam] = useState(null);

  const fetchSchedule = useCallback(async (sessionVal = "All") => {
    setLoading(true);
    setError("");
    try {
      const params = sessionVal && sessionVal !== "All" ? { session: sessionVal } : {};
      const res = await axios.get(`${baseUrl}/exam/my-schedule`, {
        headers: authHeaders(),
        params,
      });
      if (res.data?.success) {
        setPayload(res.data.data || null);
      } else {
        setError(res.data?.message || "Unable to load exam schedule.");
      }
    } catch (err) {
      setError(err?.response?.data?.message || err?.message || "Failed to load exam schedule.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSchedule(selectedSession);
  }, [fetchSchedule, selectedSession]);

  const school = payload?.school || null;
  const student = payload?.student || {};
  const sessions = useMemo(() => payload?.sessions || [], [payload]);
  const summary = useMemo(() => payload?.summary || {}, [payload]);
  const examTypes = useMemo(() => payload?.examTypes || [], [payload]);
  const allPapers = useMemo(() => payload?.allPapers || [], [payload]);

  const filteredExamTypes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return examTypes;
    return examTypes.filter((et) => {
      const metaMatch = [et.title, et.code, et.term, et.commonType, et.description]
        .map((v) => String(v || "").toLowerCase())
        .some((t) => t.includes(q));
      if (metaMatch) return true;
      return (et.papers || []).some((p) =>
        [p.subjectName, p.seating, p.examName].map((v) => String(v || "").toLowerCase()).some((t) => t.includes(q))
      );
    });
  }, [examTypes, searchQuery]);

  const filteredPapers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return allPapers;
    return allPapers.filter((p) =>
      [p.examName, p.examType, p.subjectName, p.seating, p.status]
        .map((v) => String(v || "").toLowerCase())
        .some((t) => t.includes(q))
    );
  }, [allPapers, searchQuery]);

  const nextExam = summary.nextExam || null;

  const kpiCards = [
    {
      label: "EXAM TYPES",
      value: summary.totalExamTypes ?? examTypes.length,
      sub: `${summary.scheduledExamTypes || 0} with date sheet`,
      icon: DescriptionOutlined,
      color: "#4f46e5",
      bg: "linear-gradient(135deg, #eef2ff 0%, #e0e7ff 100%)",
      border: "#c7d2fe",
    },
    {
      label: "TOTAL PAPERS",
      value: summary.totalPapers ?? allPapers.length,
      sub: allPapers.length > 0 ? "Scheduled subjects" : "Awaiting timetable",
      icon: CalendarMonthOutlined,
      color: "#059669",
      bg: "linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%)",
      border: "#a7f3d0",
    },
    {
      label: "UPCOMING EXAMS",
      value: summary.upcomingPapers || 0,
      sub: summary.upcomingPapers > 0 ? "Stay prepared" : "No upcoming papers",
      icon: EventAvailableOutlined,
      color: "#ea580c",
      bg: "linear-gradient(135deg, #fff7ed 0%, #ffedd5 100%)",
      border: "#fed7aa",
    },
    {
      label: "NEXT PAPER",
      value: nextExam ? nextExam.subjectName : "—",
      sub: nextExam ? `${formatDate(nextExam.date)} • ${nextExam.examName}` : "Date TBA",
      icon: TodayOutlined,
      color: "#0284c7",
      bg: "linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%)",
      border: "#bae6fd",
      compact: true,
    },
  ];

  const handlePrint = () => {
    window.print();
  };

  return (
    <Box sx={{ p: { xs: 1.5, md: 2.5 }, maxWidth: 1400, mx: "auto" }}>
      <GlobalStyles
        styles={{
          "@media print": {
            "body *": { visibility: "hidden" },
            ".exam-schedule-print-area, .exam-schedule-print-area *": { visibility: "visible" },
            ".exam-schedule-print-area": {
              position: "absolute",
              left: 0,
              top: 0,
              width: "100%",
              padding: "12px",
              background: "#fff",
            },
            ".no-print": { display: "none !important" },
          },
        }}
      />

      {/* Breadcrumb matching screenshot */}
      <Stack className="no-print" direction="row" spacing={0.75} alignItems="center" sx={{ mb: 1.5 }}>
        <Typography
          sx={{ fontSize: 12.5, color: "#64748b", cursor: "pointer", "&:hover": { color: "#4f46e5" } }}
          onClick={() => navigate("/school")}
        >
          Home
        </Typography>
        <Typography sx={{ fontSize: 12.5, color: "#94a3b8" }}>/</Typography>
        <Typography sx={{ fontSize: 12.5, color: "#64748b" }}>Academic</Typography>
        <Typography sx={{ fontSize: 12.5, color: "#94a3b8" }}>/</Typography>
        <Typography sx={{ fontSize: 12.5, fontWeight: 700, color: "#1e293b" }}>Exam Schedule</Typography>
      </Stack>

      {/* Vibrant Hero Banner */}
      <Box
        className="no-print"
        sx={{
          mb: 2,
          p: { xs: 2, md: 2.5 },
          borderRadius: R_MAIN,
          color: "#fff",
          background: "linear-gradient(135deg, #4f46e5 0%, #7c3aed 40%, #ec4899 78%, #f97316 100%)",
          boxShadow: "0 10px 26px rgba(79,70,229,0.22)",
          position: "relative",
          overflow: "hidden",
        }}
      >
        <Box
          sx={{
            position: "absolute",
            right: -35,
            top: -35,
            width: 170,
            height: 170,
            borderRadius: "50%",
            bgcolor: "rgba(255,255,255,0.10)",
            pointerEvents: "none",
          }}
        />
        <Stack
          direction={{ xs: "column", md: "row" }}
          spacing={2}
          alignItems={{ xs: "flex-start", md: "center" }}
          justifyContent="space-between"
        >
          <Stack direction="row" spacing={1.75} alignItems="center">
            <Avatar
              src={student.photo || undefined}
              sx={{
                width: 52,
                height: 52,
                borderRadius: R_MAIN,
                bgcolor: "rgba(255,255,255,0.22)",
                border: "2px solid rgba(255,255,255,0.45)",
                fontWeight: 800,
                fontSize: 20,
              }}
            >
              {student.name ? student.name.charAt(0).toUpperCase() : <EventNoteOutlined />}
            </Avatar>
            <Box>
              <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
                <Typography variant="h5" sx={{ fontWeight: 800, fontSize: { xs: 20, md: 24 }, letterSpacing: "-0.02em" }}>
                  Exam Schedule
                </Typography>
                {payload?.currentSession && (
                  <Chip
                    size="small"
                    label={`Session ${payload.currentSession}`}
                    sx={{
                      height: 22,
                      borderRadius: R_CTRL,
                      bgcolor: "rgba(255,255,255,0.22)",
                      color: "#fff",
                      fontSize: 11,
                      fontWeight: 700,
                      border: "1px solid rgba(255,255,255,0.35)",
                    }}
                  />
                )}
              </Stack>
              <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap sx={{ mt: 0.65 }}>
                <Chip
                  size="small"
                  label={student.name || "Student"}
                  sx={{ height: 22, borderRadius: R_CTRL, bgcolor: "rgba(255,255,255,0.2)", color: "#fff", fontSize: 11.5, fontWeight: 600 }}
                />
                {student.className && (
                  <Chip
                    size="small"
                    label={`Class ${student.className}${student.section ? ` - ${student.section}` : ""}`}
                    sx={{ height: 22, borderRadius: R_CTRL, bgcolor: "rgba(255,255,255,0.2)", color: "#fff", fontSize: 11.5, fontWeight: 600 }}
                  />
                )}
                {student.admissionNo && (
                  <Chip
                    size="small"
                    label={`Adm: ${student.admissionNo}`}
                    sx={{ height: 22, borderRadius: R_CTRL, bgcolor: "rgba(255,255,255,0.2)", color: "#fff", fontSize: 11.5, fontWeight: 600 }}
                  />
                )}
                {student.rollNumber && (
                  <Chip
                    size="small"
                    label={`Roll: ${student.rollNumber}`}
                    sx={{ height: 22, borderRadius: R_CTRL, bgcolor: "rgba(255,255,255,0.2)", color: "#fff", fontSize: 11.5, fontWeight: 600 }}
                  />
                )}
              </Stack>
            </Box>
          </Stack>

          <Stack direction="row" spacing={1}>
            <Button
              size="small"
              variant="contained"
              startIcon={<PrintOutlined sx={{ fontSize: 16 }} />}
              onClick={handlePrint}
              disabled={allPapers.length === 0}
              sx={{
                borderRadius: R_CTRL,
                textTransform: "none",
                fontWeight: 700,
                bgcolor: "#fff",
                color: "#4f46e5",
                "&:hover": { bgcolor: "#f1f5f9" },
                "&.Mui-disabled": { bgcolor: "rgba(255,255,255,0.45)", color: "rgba(255,255,255,0.9)" },
              }}
            >
              Print / PDF
            </Button>
            <Button
              size="small"
              variant="outlined"
              startIcon={<Refresh sx={{ fontSize: 16 }} />}
              onClick={() => fetchSchedule(selectedSession)}
              disabled={loading}
              sx={{
                borderRadius: R_CTRL,
                textTransform: "none",
                fontWeight: 700,
                color: "#fff",
                borderColor: "rgba(255,255,255,0.55)",
                "&:hover": { borderColor: "#fff", bgcolor: "rgba(255,255,255,0.14)" },
              }}
            >
              Refresh
            </Button>
          </Stack>
        </Stack>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2, borderRadius: R_CTRL }} onClose={() => setError("")}>
          {error}
        </Alert>
      )}

      {/* 4 Multi-Colorful KPI Cards */}
      <Grid container spacing={1.5} className="no-print" sx={{ mb: 2 }}>
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <Grid item xs={12} sm={6} md={3} key={card.label}>
              <Card
                elevation={0}
                sx={{
                  borderRadius: R_MAIN,
                  border: `1px solid ${card.border}`,
                  background: card.bg,
                  height: "100%",
                  transition: "transform .18s ease, box-shadow .18s ease",
                  "&:hover": { transform: "translateY(-2px)", boxShadow: `0 8px 20px ${alpha(card.color, 0.14)}` },
                }}
              >
                <CardContent sx={{ p: 1.75, "&:last-child": { pb: 1.75 } }}>
                  <Stack direction="row" justifyContent="space-between" alignItems="flex-start" spacing={1}>
                    <Box sx={{ minWidth: 0 }}>
                      <Typography sx={{ fontSize: 10.5, fontWeight: 800, color: card.color, letterSpacing: "0.05em" }}>
                        {card.label}
                      </Typography>
                      <Typography
                        noWrap
                        sx={{
                          fontSize: card.compact ? 18 : 24,
                          fontWeight: 800,
                          color: "#0f172a",
                          lineHeight: 1.25,
                          mt: 0.4,
                        }}
                      >
                        {card.value}
                      </Typography>
                      <Typography noWrap sx={{ fontSize: 11.5, color: "#475569", fontWeight: 500, mt: 0.3 }}>
                        {card.sub}
                      </Typography>
                    </Box>
                    <Box
                      sx={{
                        width: 38,
                        height: 38,
                        borderRadius: R_CTRL,
                        bgcolor: alpha(card.color, 0.14),
                        color: card.color,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        flexShrink: 0,
                      }}
                    >
                      <Icon sx={{ fontSize: 20 }} />
                    </Box>
                  </Stack>
                </CardContent>
              </Card>
            </Grid>
          );
        })}
      </Grid>

      {/* Main Card matching screenshot */}
      <Card
        elevation={0}
        className="exam-schedule-print-area"
        sx={{
          borderRadius: R_MAIN,
          border: "1px solid #e2e8f0",
          borderTop: "3px solid #4f46e5",
          boxShadow: "0 2px 10px rgba(15,23,42,0.05)",
          bgcolor: "#fff",
        }}
      >
        <CardContent sx={{ p: { xs: 1.75, md: 2.5 } }}>
          {/* Header Row */}
          <Stack
            direction={{ xs: "column", md: "row" }}
            justifyContent="space-between"
            alignItems={{ xs: "flex-start", md: "center" }}
            spacing={1.5}
            sx={{ mb: 2 }}
          >
            <Stack direction="row" spacing={1} alignItems="center">
              <Typography
                sx={{
                  fontSize: 12.5,
                  fontWeight: 800,
                  color: "#64748b",
                  letterSpacing: "0.06em",
                  textTransform: "uppercase",
                }}
              >
                {filteredExamTypes.length} Exam Type{filteredExamTypes.length === 1 ? "" : "s"}
              </Typography>
              {allPapers.length > 0 && (
                <Chip
                  size="small"
                  label={`${allPapers.length} Paper${allPapers.length > 1 ? "s" : ""}`}
                  sx={{
                    height: 20,
                    borderRadius: R_CTRL,
                    bgcolor: "#eef2ff",
                    color: "#4f46e5",
                    border: "1px solid #c7d2fe",
                    fontSize: 10.5,
                    fontWeight: 700,
                  }}
                />
              )}
            </Stack>

            <Stack
              className="no-print"
              direction={{ xs: "column", sm: "row" }}
              spacing={1}
              alignItems={{ xs: "stretch", sm: "center" }}
              sx={{ width: { xs: "100%", md: "auto" } }}
            >
              {sessions.length > 0 && (
                <TextField
                  size="small"
                  select
                  label="Session"
                  value={selectedSession}
                  onChange={(e) => setSelectedSession(e.target.value)}
                  sx={{ minWidth: 130, "& .MuiOutlinedInput-root": { borderRadius: R_CTRL, fontSize: 12.5 } }}
                >
                  <MenuItem value="All">All Sessions</MenuItem>
                  {sessions.map((s) => (
                    <MenuItem key={s} value={s}>{s}</MenuItem>
                  ))}
                </TextField>
              )}

              <TextField
                size="small"
                placeholder="Search exam, subject..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Search sx={{ fontSize: 16, color: "#94a3b8" }} />
                    </InputAdornment>
                  ),
                }}
                sx={{ minWidth: 195, "& .MuiOutlinedInput-root": { borderRadius: R_CTRL, fontSize: 12.5 } }}
              />

              <ToggleButtonGroup
                size="small"
                exclusive
                value={viewMode}
                onChange={(_e, val) => {
                  if (val) setViewMode(val);
                }}
                sx={{
                  "& .MuiToggleButton-root": {
                    borderRadius: R_CTRL,
                    px: 1.2,
                    py: 0.65,
                    textTransform: "none",
                    fontSize: 11.5,
                    fontWeight: 700,
                    borderColor: "#cbd5e1",
                    color: "#64748b",
                    "&.Mui-selected": {
                      bgcolor: "#4f46e5",
                      color: "#fff",
                      "&:hover": { bgcolor: "#4338ca" },
                    },
                  },
                }}
              >
                <ToggleButton value="grid">
                  <GridViewOutlined sx={{ fontSize: 16, mr: 0.5 }} />
                  Exam Types
                </ToggleButton>
                <ToggleButton value="table">
                  <TableRowsOutlined sx={{ fontSize: 16, mr: 0.5 }} />
                  Date Sheet
                </ToggleButton>
              </ToggleButtonGroup>
            </Stack>
          </Stack>

          {loading ? (
            <Stack alignItems="center" justifyContent="center" spacing={1.5} sx={{ py: 8 }}>
              <CircularProgress size={34} sx={{ color: "#4f46e5" }} />
              <Typography sx={{ fontSize: 13, color: "#64748b", fontWeight: 500 }}>
                Loading exam schedule from database...
              </Typography>
            </Stack>
          ) : viewMode === "grid" ? (
            filteredExamTypes.length === 0 ? (
              <Stack alignItems="center" justifyContent="center" spacing={1.25} sx={{ py: 9, px: 2, textAlign: "center" }}>
                <Box
                  sx={{
                    width: 78,
                    height: 78,
                    borderRadius: R_MAIN,
                    bgcolor: "#f1f5f9",
                    border: "1px dashed #cbd5e1",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "#94a3b8",
                  }}
                >
                  <InboxOutlined sx={{ fontSize: 40 }} />
                </Box>
                <Typography sx={{ fontSize: 15.5, fontWeight: 700, color: "#475569", mt: 0.5 }}>
                  No exam types found
                </Typography>
                <Typography sx={{ fontSize: 12.5, color: "#94a3b8", maxWidth: 420 }}>
                  Exam types and date sheets published by your school will appear here automatically.
                </Typography>
              </Stack>
            ) : (
              /* 4-column colorful Exam Type cards matching screenshot */
              <Grid container spacing={2}>
                {filteredExamTypes.map((et, idx) => {
                  const color = CARD_COLORS[idx % CARD_COLORS.length];
                  return (
                    <Grid item xs={12} sm={6} md={4} lg={3} key={et.id}>
                      <Card
                        elevation={0}
                        onClick={() => setActiveExam({ ...et, color })}
                        sx={{
                          height: "100%",
                          borderRadius: R_MAIN,
                          border: `1px solid ${et.hasSchedule ? color.border : "#e2e8f0"}`,
                          bgcolor: "#fff",
                          cursor: "pointer",
                          transition: "all .2s ease",
                          display: "flex",
                          flexDirection: "column",
                          "&:hover": {
                            bgcolor: color.soft,
                            borderColor: color.border,
                            transform: "translateY(-2px)",
                            boxShadow: `0 8px 20px ${alpha(color.main, 0.14)}`,
                          },
                        }}
                      >
                        <CardContent sx={{ p: 2.25, flex: 1, display: "flex", flexDirection: "column" }}>
                          <Stack direction="row" justifyContent="space-between" alignItems="flex-start" sx={{ mb: 1.75 }}>
                            <Box
                              sx={{
                                width: 42,
                                height: 42,
                                borderRadius: R_CTRL,
                                bgcolor: color.iconBg,
                                color: color.main,
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                              }}
                            >
                              <DescriptionOutlined sx={{ fontSize: 22 }} />
                            </Box>
                            {et.hasSchedule ? (
                              <Chip
                                size="small"
                                label={`${et.paperCount} paper${et.paperCount > 1 ? "s" : ""}`}
                                sx={{
                                  height: 20,
                                  borderRadius: R_CTRL,
                                  fontSize: 10.5,
                                  fontWeight: 800,
                                  bgcolor: color.soft,
                                  color: color.main,
                                  border: `1px solid ${color.border}`,
                                }}
                              />
                            ) : (
                              <Chip
                                size="small"
                                label="Pending"
                                sx={{
                                  height: 20,
                                  borderRadius: R_CTRL,
                                  fontSize: 10,
                                  fontWeight: 700,
                                  bgcolor: "#f1f5f9",
                                  color: "#64748b",
                                }}
                              />
                            )}
                          </Stack>

                          <Typography
                            sx={{
                              fontSize: 14,
                              fontWeight: 800,
                              color: "#0f172a",
                              textTransform: "uppercase",
                              letterSpacing: "0.02em",
                              mb: 0.5,
                            }}
                          >
                            {et.title}
                          </Typography>

                          {(et.term || et.startDate) && (
                            <Typography sx={{ fontSize: 11.5, color: "#64748b", mb: 1 }}>
                              {[
                                et.term,
                                et.startDate ? formatDate(et.startDate) : "",
                              ].filter(Boolean).join(" • ")}
                            </Typography>
                          )}

                          <Stack
                            direction="row"
                            spacing={0.5}
                            alignItems="center"
                            sx={{ mt: "auto", pt: 1, color: color.main }}
                          >
                            <Typography sx={{ fontSize: 12.5, fontWeight: 700 }}>
                              View Schedule
                            </Typography>
                            <ArrowForward sx={{ fontSize: 15 }} />
                          </Stack>
                        </CardContent>
                      </Card>
                    </Grid>
                  );
                })}
              </Grid>
            )
          ) : filteredPapers.length === 0 ? (
            <Stack alignItems="center" justifyContent="center" spacing={1.25} sx={{ py: 9, px: 2, textAlign: "center" }}>
              <Box
                sx={{
                  width: 78,
                  height: 78,
                  borderRadius: R_MAIN,
                  bgcolor: "#f1f5f9",
                  border: "1px dashed #cbd5e1",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#94a3b8",
                }}
              >
                <InboxOutlined sx={{ fontSize: 40 }} />
              </Box>
              <Typography sx={{ fontSize: 15.5, fontWeight: 700, color: "#475569", mt: 0.5 }}>
                No exam schedule published yet
              </Typography>
              <Typography sx={{ fontSize: 12.5, color: "#94a3b8", maxWidth: 420 }}>
                Once your school publishes subject-wise exam dates for your class, the complete date sheet will show here.
              </Typography>
            </Stack>
          ) : (
            <TableContainer component={Paper} elevation={0} sx={{ borderRadius: R_CTRL, border: "1px solid #e2e8f0" }}>
              <Table size="small">
                <TableHead>
                  <TableRow sx={{ background: "linear-gradient(90deg, #eef2ff 0%, #f5f3ff 50%, #fff7ed 100%)" }}>
                    {["Exam", "Date", "Day", "Subject", "Timing", "Duration", "Marks", "Seating / Room", "Status"].map((h) => (
                      <TableCell key={h} sx={{ fontWeight: 800, fontSize: 11.5, color: "#334155", whiteSpace: "nowrap", py: 1.25 }}>
                        {h}
                      </TableCell>
                    ))}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredPapers.map((p) => {
                    const st = STATUS_META[p.status] || STATUS_META.Scheduled;
                    return (
                      <TableRow key={p.id} hover>
                        <TableCell sx={{ fontWeight: 700, fontSize: 12, color: "#4f46e5" }}>{p.examName || p.examType}</TableCell>
                        <TableCell sx={{ fontSize: 12, fontWeight: 700, color: "#0f172a", whiteSpace: "nowrap" }}>{formatDate(p.date)}</TableCell>
                        <TableCell sx={{ fontSize: 12, color: "#64748b" }}>{p.dayName || "—"}</TableCell>
                        <TableCell sx={{ fontWeight: 700, fontSize: 12.5, color: "#0f172a" }}>{p.subjectName}</TableCell>
                        <TableCell sx={{ fontSize: 12, color: "#475569", whiteSpace: "nowrap" }}>
                          <Stack direction="row" spacing={0.5} alignItems="center">
                            <ScheduleOutlined sx={{ fontSize: 14, color: "#64748b" }} />
                            <span>{formatTimeRange(p.startTime, p.endTime)}</span>
                          </Stack>
                        </TableCell>
                        <TableCell sx={{ fontSize: 12, color: "#475569" }}>{p.duration > 0 ? `${p.duration} min` : "—"}</TableCell>
                        <TableCell sx={{ fontSize: 12, fontWeight: 700, color: "#d97706" }}>
                          {p.maxMarks > 0 ? `${p.maxMarks}${p.passingMarks > 0 ? ` (Pass: ${p.passingMarks})` : ""}` : "—"}
                        </TableCell>
                        <TableCell sx={{ fontSize: 12, color: "#475569" }}>{p.seating || "—"}</TableCell>
                        <TableCell>
                          <Chip
                            size="small"
                            label={st.label}
                            sx={{
                              height: 20,
                              borderRadius: R_CTRL,
                              fontSize: 10.5,
                              fontWeight: 800,
                              color: st.color,
                              bgcolor: st.bg,
                              border: `1px solid ${st.border}`,
                            }}
                          />
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </CardContent>
      </Card>

      {/* Detailed Schedule Modal when clicking "View Schedule →" */}
      <Dialog
        open={Boolean(activeExam)}
        onClose={() => setActiveExam(null)}
        maxWidth="md"
        fullWidth
        PaperProps={{ sx: { borderRadius: R_MAIN } }}
      >
        <DialogTitle
          sx={{
            py: 1.75,
            px: 2.5,
            bgcolor: activeExam?.color?.soft || "#eef2ff",
            borderBottom: `1px solid ${activeExam?.color?.border || "#c7d2fe"}`,
          }}
        >
          <Stack direction="row" justifyContent="space-between" alignItems="center">
            <Stack direction="row" spacing={1.25} alignItems="center">
              <Box
                sx={{
                  width: 36,
                  height: 36,
                  borderRadius: R_CTRL,
                  bgcolor: activeExam?.color?.iconBg || "#e0e7ff",
                  color: activeExam?.color?.main || "#4f46e5",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <DescriptionOutlined sx={{ fontSize: 20 }} />
              </Box>
              <Box>
                <Typography sx={{ fontWeight: 800, fontSize: 16, color: "#0f172a", textTransform: "uppercase" }}>
                  {activeExam?.title}
                </Typography>
                <Typography sx={{ fontSize: 11.5, color: "#64748b" }}>
                  {[
                    student.className ? `Class ${student.className}${student.section ? ` - ${student.section}` : ""}` : "",
                    activeExam?.term,
                    activeExam?.session || payload?.currentSession,
                  ].filter(Boolean).join(" • ")}
                </Typography>
              </Box>
            </Stack>
            <IconButton size="small" onClick={() => setActiveExam(null)}>
              <Close fontSize="small" />
            </IconButton>
          </Stack>
        </DialogTitle>

        <DialogContent sx={{ p: 2.5 }}>
          {activeExam && (
            <Box className="exam-schedule-print-area">
              {school?.name && (
                <Box sx={{ textAlign: "center", mb: 2, pb: 1.5, borderBottom: "1px solid #e2e8f0" }}>
                  <Typography sx={{ fontSize: 16, fontWeight: 800, color: "#1e293b", textTransform: "uppercase" }}>
                    {school.name}
                  </Typography>
                  {school.address && (
                    <Typography sx={{ fontSize: 11, color: "#64748b" }}>{school.address}</Typography>
                  )}
                  <Typography sx={{ fontSize: 12.5, fontWeight: 700, color: activeExam.color?.main || "#4f46e5", mt: 0.5 }}>
                    {activeExam.title} — Date Sheet
                  </Typography>
                </Box>
              )}

              {activeExam.papers?.length > 0 ? (
                <TableContainer component={Paper} elevation={0} sx={{ borderRadius: R_CTRL, border: "1px solid #e2e8f0" }}>
                  <Table size="small">
                    <TableHead>
                      <TableRow sx={{ bgcolor: "#f8fafc" }}>
                        {["Date", "Day", "Subject", "Timing", "Duration", "Max / Pass Marks", "Room / Seating", "Status"].map((h) => (
                          <TableCell key={h} sx={{ fontWeight: 800, fontSize: 11.5, color: "#334155", whiteSpace: "nowrap", py: 1.15 }}>
                            {h}
                          </TableCell>
                        ))}
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {activeExam.papers.map((p) => {
                        const st = STATUS_META[p.status] || STATUS_META.Scheduled;
                        return (
                          <TableRow key={`modal-${p.id}`} hover>
                            <TableCell sx={{ fontWeight: 700, fontSize: 12, whiteSpace: "nowrap" }}>{formatDate(p.date)}</TableCell>
                            <TableCell sx={{ fontSize: 12, color: "#64748b" }}>{p.dayName || "—"}</TableCell>
                            <TableCell sx={{ fontWeight: 800, fontSize: 12.5, color: "#0f172a" }}>
                              {p.subjectName}
                              {p.additionalInfo && (
                                <Typography sx={{ fontSize: 10.5, color: "#64748b", fontWeight: 400 }}>{p.additionalInfo}</Typography>
                              )}
                            </TableCell>
                            <TableCell sx={{ fontSize: 12, whiteSpace: "nowrap" }}>{formatTimeRange(p.startTime, p.endTime)}</TableCell>
                            <TableCell sx={{ fontSize: 12 }}>{p.duration > 0 ? `${p.duration} min` : "—"}</TableCell>
                            <TableCell sx={{ fontSize: 12, fontWeight: 700, color: "#d97706" }}>
                              {p.maxMarks > 0 ? `${p.maxMarks}${p.passingMarks > 0 ? ` / ${p.passingMarks}` : ""}` : "—"}
                            </TableCell>
                            <TableCell sx={{ fontSize: 12 }}>{p.seating || "—"}</TableCell>
                            <TableCell>
                              <Chip
                                size="small"
                                label={st.label}
                                sx={{
                                  height: 20,
                                  borderRadius: R_CTRL,
                                  fontSize: 10.5,
                                  fontWeight: 800,
                                  color: st.color,
                                  bgcolor: st.bg,
                                  border: `1px solid ${st.border}`,
                                }}
                              />
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </TableContainer>
              ) : (
                <Stack alignItems="center" justifyContent="center" spacing={1} sx={{ py: 6, textAlign: "center" }}>
                  <InboxOutlined sx={{ fontSize: 44, color: "#94a3b8" }} />
                  <Typography sx={{ fontSize: 14.5, fontWeight: 700, color: "#475569" }}>
                    Schedule not published yet
                  </Typography>
                  <Typography sx={{ fontSize: 12.5, color: "#94a3b8", maxWidth: 380 }}>
                    The date sheet for {activeExam.title} has not been released for your class yet. Please check back later.
                  </Typography>
                  {activeExam.description && (
                    <Typography sx={{ fontSize: 12, color: "#64748b", mt: 1 }}>
                      Note: {activeExam.description}
                    </Typography>
                  )}
                </Stack>
              )}

              {activeExam.papers?.length > 0 && <Divider sx={{ my: 2 }} />}
              {activeExam.defaultMaxMarks > 0 && activeExam.papers?.length === 0 && (
                <Stack direction="row" spacing={1} justifyContent="center" sx={{ mt: 1 }}>
                  <Chip size="small" label={`Default Max Marks: ${activeExam.defaultMaxMarks}`} sx={{ borderRadius: R_CTRL }} />
                  {activeExam.defaultDuration > 0 && (
                    <Chip size="small" label={`Duration: ${activeExam.defaultDuration} min`} sx={{ borderRadius: R_CTRL }} />
                  )}
                </Stack>
              )}
            </Box>
          )}
        </DialogContent>

        <DialogActions sx={{ px: 2.5, py: 1.5, borderTop: "1px solid #e2e8f0" }}>
          <Button onClick={() => setActiveExam(null)} sx={{ borderRadius: R_CTRL, textTransform: "none", fontWeight: 600 }}>
            Close
          </Button>
          {activeExam?.papers?.length > 0 && (
            <Button
              variant="contained"
              startIcon={<PrintOutlined />}
              onClick={handlePrint}
              sx={{
                borderRadius: R_CTRL,
                textTransform: "none",
                fontWeight: 700,
                bgcolor: activeExam.color?.main || "#4f46e5",
                "&:hover": { filter: "brightness(0.92)" },
              }}
            >
              Print Date Sheet
            </Button>
          )}
        </DialogActions>
      </Dialog>
    </Box>
  );
}
