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
  LinearProgress,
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
  AssignmentTurnedInOutlined,
  AutoAwesomeOutlined,
  Close,
  EmojiEventsOutlined,
  FactCheckOutlined,
  GridViewOutlined,
  InboxOutlined,
  MenuBookOutlined,
  PrintOutlined,
  Refresh,
  SchoolOutlined,
  Search,
  TableRowsOutlined,
  TrendingUpOutlined,
  VerifiedOutlined,
  VisibilityOutlined,
} from "@mui/icons-material";
import { baseUrl } from "../../../environment";

const R_MAIN = "6px";
const R_CTRL = "4px";

const ACCENT_PALETTE = [
  { main: "#4f46e5", soft: "#eef2ff", border: "#c7d2fe", grad: "linear-gradient(90deg, #4f46e5, #7c3aed)" },
  { main: "#059669", soft: "#ecfdf5", border: "#a7f3d0", grad: "linear-gradient(90deg, #059669, #0d9488)" },
  { main: "#ea580c", soft: "#fff7ed", border: "#fed7aa", grad: "linear-gradient(90deg, #ea580c, #f59e0b)" },
  { main: "#e11d48", soft: "#fff1f2", border: "#fecdd3", grad: "linear-gradient(90deg, #e11d48, #ec4899)" },
  { main: "#0284c7", soft: "#f0f9ff", border: "#bae6fd", grad: "linear-gradient(90deg, #0284c7, #2563eb)" },
  { main: "#7c3aed", soft: "#f5f3ff", border: "#ddd6fe", grad: "linear-gradient(90deg, #7c3aed, #a855f7)" },
];

const getScoreColor = (pct) => {
  const n = Number(pct) || 0;
  if (n >= 85) return "#059669";
  if (n >= 70) return "#0284c7";
  if (n >= 55) return "#7c3aed";
  if (n >= 33) return "#d97706";
  return "#dc2626";
};

const getGradeStyle = (grade) => {
  const g = String(grade || "").trim().toUpperCase();
  if (g === "A1" || g === "A+" || g === "A") return { color: "#047857", bg: "#d1fae5", border: "#6ee7b7" };
  if (g === "A2" || g === "B+" || g === "B1") return { color: "#0369a1", bg: "#e0f2fe", border: "#7dd3fc" };
  if (g === "B2" || g === "B" || g === "C1") return { color: "#6d28d9", bg: "#ede9fe", border: "#c4b5fd" };
  if (g === "C2" || g === "C" || g === "D") return { color: "#b45309", bg: "#fef3c7", border: "#fcd34d" };
  if (g === "E" || g === "F") return { color: "#b91c1c", bg: "#fee2e2", border: "#fca5a5" };
  return { color: "#475569", bg: "#f1f5f9", border: "#cbd5e1" };
};

const getStatusStyle = (status) => {
  const s = String(status || "").toLowerCase();
  if (s === "pass") return { color: "#047857", bg: "#d1fae5", border: "#6ee7b7", label: "Pass" };
  if (s === "absent") return { color: "#b45309", bg: "#fef3c7", border: "#fcd34d", label: "Absent" };
  return { color: "#b91c1c", bg: "#fee2e2", border: "#fca5a5", label: "Fail" };
};

const formatDate = (value) => {
  if (!value) return "";
  const dt = new Date(value);
  if (Number.isNaN(dt.getTime())) return "";
  return dt.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
};

const formatNum = (val) => {
  const n = Number(val);
  if (!Number.isFinite(n)) return "0";
  return Number.isInteger(n) ? String(n) : n.toFixed(2);
};

export default function MyExamResultsView() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [payload, setPayload] = useState(null);
  const [selectedSession, setSelectedSession] = useState("All");
  const [selectedExamFilter, setSelectedExamFilter] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState("cards");
  const [previewExam, setPreviewExam] = useState(null);

  const fetchResults = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(`${baseUrl}/exam/my-results`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (res.data?.success) {
        setPayload(res.data.data || null);
      } else {
        setError(res.data?.message || "Unable to load exam results.");
      }
    } catch (err) {
      setError(err?.response?.data?.message || err?.message || "Failed to fetch exam results.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchResults();
  }, [fetchResults]);

  const school = payload?.school || null;
  const student = payload?.student || {};
  const sessions = useMemo(() => payload?.sessions || [], [payload]);
  const allExams = useMemo(() => payload?.exams || [], [payload]);
  const summary = useMemo(() => payload?.summary || {}, [payload]);
  const globalCoScholastic = useMemo(() => payload?.coScholastic || [], [payload]);

  const examOptions = useMemo(() => {
    const names = new Set();
    allExams.forEach((e) => {
      if (selectedSession === "All" || e.session === selectedSession) {
        names.add(e.examName);
      }
    });
    return [...names];
  }, [allExams, selectedSession]);

  const filteredExams = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allExams
      .filter((e) => (selectedSession === "All" ? true : e.session === selectedSession))
      .filter((e) => (selectedExamFilter === "All" ? true : e.examName === selectedExamFilter))
      .map((e) => {
        if (!q) return e;
        const examMatches = [e.examName, e.term, e.examType, e.session]
          .map((v) => String(v || "").toLowerCase())
          .some((t) => t.includes(q));
        if (examMatches) return e;
        const matchedSubjects = (e.subjects || []).filter((s) =>
          [s.subject, s.grade, s.remark, s.status]
            .map((v) => String(v || "").toLowerCase())
            .some((t) => t.includes(q))
        );
        if (matchedSubjects.length === 0) return null;
        return { ...e, subjects: matchedSubjects };
      })
      .filter(Boolean);
  }, [allExams, selectedSession, selectedExamFilter, searchQuery]);

  const displaySummary = useMemo(() => {
    if (selectedSession === "All" && selectedExamFilter === "All" && !searchQuery.trim()) {
      return {
        totalExams: summary.totalExams || 0,
        passedExams: summary.passedExams || 0,
        failedExams: summary.failedExams || 0,
        overallPercentage: summary.overallPercentage || 0,
        overallGrade: summary.overallGrade || "-",
        totalSubjectsEvaluated: summary.totalSubjectsEvaluated || 0,
        bestSubject: summary.bestSubject || null,
      };
    }
    const totalExams = filteredExams.length;
    const passedExams = filteredExams.filter((e) => e.result === "Pass").length;
    const failedExams = filteredExams.filter((e) => e.result === "Fail").length;
    let sumObt = 0;
    let sumMax = 0;
    let best = null;
    let totalSubjects = 0;
    filteredExams.forEach((e) => {
      (e.subjects || []).forEach((s) => {
        totalSubjects += 1;
        sumMax += Number(s.maxMarks) || 0;
        if (!s.isAbsent) {
          sumObt += Number(s.obtainedMarks) || 0;
          if (!best || s.percentage > best.percentage) {
            best = {
              subject: s.subject,
              percentage: s.percentage,
              grade: s.grade,
              examName: e.examName,
              obtainedMarks: s.obtainedMarks,
              maxMarks: s.maxMarks,
            };
          }
        }
      });
    });
    const avg = sumMax > 0 ? Math.round((sumObt / sumMax) * 10000) / 100 : 0;
    return {
      totalExams,
      passedExams,
      failedExams,
      overallPercentage: avg,
      overallGrade: totalExams > 0 ? (filteredExams[0]?.grade || "-") : "-",
      totalSubjectsEvaluated: totalSubjects,
      bestSubject: best,
    };
  }, [filteredExams, searchQuery, selectedExamFilter, selectedSession, summary]);

  const kpiCards = [
    {
      label: "EXAMS PUBLISHED",
      value: displaySummary.totalExams,
      sub: displaySummary.totalSubjectsEvaluated > 0
        ? `${displaySummary.totalSubjectsEvaluated} subject(s) graded`
        : "No marks uploaded yet",
      icon: FactCheckOutlined,
      color: "#4f46e5",
      bg: "linear-gradient(135deg, #eef2ff 0%, #e0e7ff 100%)",
      border: "#c7d2fe",
    },
    {
      label: "OVERALL AVERAGE",
      value: displaySummary.totalExams > 0 ? `${formatNum(displaySummary.overallPercentage)}%` : "0%",
      sub: displaySummary.totalExams > 0 ? `Grade: ${displaySummary.overallGrade}` : "Awaiting evaluation",
      icon: TrendingUpOutlined,
      color: "#059669",
      bg: "linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%)",
      border: "#a7f3d0",
    },
    {
      label: "BEST SUBJECT",
      value: displaySummary.bestSubject ? `${formatNum(displaySummary.bestSubject.percentage)}%` : "—",
      sub: displaySummary.bestSubject
        ? `${displaySummary.bestSubject.subject} (${displaySummary.bestSubject.grade || "—"})`
        : "Available after results",
      icon: EmojiEventsOutlined,
      color: "#d97706",
      bg: "linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%)",
      border: "#fcd34d",
    },
    {
      label: "RESULT STATUS",
      value: displaySummary.totalExams > 0
        ? `${displaySummary.passedExams}/${displaySummary.totalExams}`
        : "—",
      sub: displaySummary.totalExams > 0
        ? (displaySummary.failedExams > 0 ? `${displaySummary.failedExams} need attention` : "All exams cleared")
        : "Pending declaration",
      icon: VerifiedOutlined,
      color: displaySummary.failedExams > 0 ? "#e11d48" : "#0284c7",
      bg: displaySummary.failedExams > 0
        ? "linear-gradient(135deg, #fff1f2 0%, #ffe4e6 100%)"
        : "linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%)",
      border: displaySummary.failedExams > 0 ? "#fecdd3" : "#bae6fd",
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
            ".exam-results-print-area, .exam-results-print-area *": { visibility: "visible" },
            ".exam-results-print-area": {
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

      {/* Breadcrumb */}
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
        <Typography sx={{ fontSize: 12.5, fontWeight: 700, color: "#1e293b" }}>Results</Typography>
      </Stack>

      {/* Hero Banner */}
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
            right: -40,
            top: -40,
            width: 180,
            height: 180,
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
                width: 54,
                height: 54,
                borderRadius: R_MAIN,
                bgcolor: "rgba(255,255,255,0.22)",
                border: "2px solid rgba(255,255,255,0.45)",
                fontWeight: 800,
                fontSize: 20,
              }}
            >
              {student.name ? student.name.charAt(0).toUpperCase() : <SchoolOutlined />}
            </Avatar>
            <Box>
              <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
                <Typography variant="h5" sx={{ fontWeight: 800, fontSize: { xs: 20, md: 24 }, letterSpacing: "-0.02em" }}>
                  Exam Results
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
                      fontWeight: 700,
                      fontSize: 11,
                      border: "1px solid rgba(255,255,255,0.35)",
                    }}
                  />
                )}
              </Stack>
              <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap sx={{ mt: 0.75 }}>
                <Chip
                  size="small"
                  label={student.name || "Student"}
                  sx={{ height: 22, borderRadius: R_CTRL, bgcolor: "rgba(255,255,255,0.18)", color: "#fff", fontSize: 11.5, fontWeight: 600 }}
                />
                {student.className && (
                  <Chip
                    size="small"
                    label={`Class ${student.className}${student.section ? ` - ${student.section}` : ""}`}
                    sx={{ height: 22, borderRadius: R_CTRL, bgcolor: "rgba(255,255,255,0.18)", color: "#fff", fontSize: 11.5, fontWeight: 600 }}
                  />
                )}
                {student.admissionNo && (
                  <Chip
                    size="small"
                    label={`Adm: ${student.admissionNo}`}
                    sx={{ height: 22, borderRadius: R_CTRL, bgcolor: "rgba(255,255,255,0.18)", color: "#fff", fontSize: 11.5, fontWeight: 600 }}
                  />
                )}
                {student.rollNumber && (
                  <Chip
                    size="small"
                    label={`Roll: ${student.rollNumber}`}
                    sx={{ height: 22, borderRadius: R_CTRL, bgcolor: "rgba(255,255,255,0.18)", color: "#fff", fontSize: 11.5, fontWeight: 600 }}
                  />
                )}
              </Stack>
            </Box>
          </Stack>

          <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
            <Button
              size="small"
              variant="contained"
              startIcon={<PrintOutlined sx={{ fontSize: 16 }} />}
              onClick={handlePrint}
              disabled={filteredExams.length === 0}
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
              startIcon={<MenuBookOutlined sx={{ fontSize: 16 }} />}
              onClick={() => navigate("/school/student-profile/annual-profile")}
              sx={{
                borderRadius: R_CTRL,
                textTransform: "none",
                fontWeight: 700,
                color: "#fff",
                borderColor: "rgba(255,255,255,0.55)",
                "&:hover": { borderColor: "#fff", bgcolor: "rgba(255,255,255,0.12)" },
              }}
            >
              Annual Profile
            </Button>
            <Button
              size="small"
              variant="outlined"
              startIcon={<Refresh sx={{ fontSize: 16 }} />}
              onClick={fetchResults}
              disabled={loading}
              sx={{
                borderRadius: R_CTRL,
                textTransform: "none",
                fontWeight: 700,
                color: "#fff",
                borderColor: "rgba(255,255,255,0.55)",
                "&:hover": { borderColor: "#fff", bgcolor: "rgba(255,255,255,0.12)" },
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

      {/* KPI Summary Cards */}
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
                      <Typography sx={{ fontSize: 24, fontWeight: 800, color: "#0f172a", lineHeight: 1.2, mt: 0.4 }}>
                        {card.value}
                      </Typography>
                      <Typography noWrap sx={{ fontSize: 11.5, color: "#475569", fontWeight: 500, mt: 0.35 }}>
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

      {/* Main Exam Results Card */}
      <Card
        elevation={0}
        className="exam-results-print-area"
        sx={{
          borderRadius: R_MAIN,
          border: "1px solid #e2e8f0",
          borderTop: "3px solid #ea580c",
          boxShadow: "0 2px 10px rgba(15,23,42,0.05)",
          bgcolor: "#fff",
        }}
      >
        <CardContent sx={{ p: { xs: 1.75, md: 2.5 } }}>
          {/* Card Header */}
          <Stack
            direction={{ xs: "column", md: "row" }}
            justifyContent="space-between"
            alignItems={{ xs: "flex-start", md: "center" }}
            spacing={1.5}
            sx={{ mb: allExams.length > 0 ? 2 : 1 }}
          >
            <Stack direction="row" spacing={1} alignItems="center">
              <Box
                sx={{
                  width: 32,
                  height: 32,
                  borderRadius: R_CTRL,
                  bgcolor: "#fff7ed",
                  color: "#ea580c",
                  border: "1px solid #fed7aa",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <SchoolOutlined sx={{ fontSize: 19 }} />
              </Box>
              <Typography sx={{ fontSize: 17, fontWeight: 800, color: "#ea580c", letterSpacing: "-0.01em" }}>
                Exam Results
              </Typography>
              {filteredExams.length > 0 && (
                <Chip
                  size="small"
                  label={`${filteredExams.length} Result${filteredExams.length > 1 ? "s" : ""}`}
                  sx={{
                    height: 22,
                    borderRadius: R_CTRL,
                    bgcolor: "#eef2ff",
                    color: "#4f46e5",
                    border: "1px solid #c7d2fe",
                    fontWeight: 700,
                    fontSize: 11,
                  }}
                />
              )}
            </Stack>

            {allExams.length > 0 && (
              <Stack className="no-print" direction={{ xs: "column", sm: "row" }} spacing={1} alignItems={{ xs: "stretch", sm: "center" }} sx={{ width: { xs: "100%", md: "auto" } }}>
                <TextField
                  size="small"
                  select
                  label="Session"
                  value={selectedSession}
                  onChange={(e) => {
                    setSelectedSession(e.target.value);
                    setSelectedExamFilter("All");
                  }}
                  sx={{ minWidth: 130, "& .MuiOutlinedInput-root": { borderRadius: R_CTRL, fontSize: 12.5 } }}
                >
                  <MenuItem value="All">All Sessions</MenuItem>
                  {sessions.map((s) => (
                    <MenuItem key={s} value={s}>{s}</MenuItem>
                  ))}
                </TextField>

                <TextField
                  size="small"
                  select
                  label="Exam"
                  value={selectedExamFilter}
                  onChange={(e) => setSelectedExamFilter(e.target.value)}
                  sx={{ minWidth: 150, "& .MuiOutlinedInput-root": { borderRadius: R_CTRL, fontSize: 12.5 } }}
                >
                  <MenuItem value="All">All Exams</MenuItem>
                  {examOptions.map((name) => (
                    <MenuItem key={name} value={name}>{name}</MenuItem>
                  ))}
                </TextField>

                <TextField
                  size="small"
                  placeholder="Search subject, grade..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Search sx={{ fontSize: 16, color: "#94a3b8" }} />
                      </InputAdornment>
                    ),
                  }}
                  sx={{ minWidth: 185, "& .MuiOutlinedInput-root": { borderRadius: R_CTRL, fontSize: 12.5 } }}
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
                      px: 1.1,
                      py: 0.65,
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
                  <ToggleButton value="cards" aria-label="Detailed Cards">
                    <GridViewOutlined sx={{ fontSize: 17 }} />
                  </ToggleButton>
                  <ToggleButton value="table" aria-label="Overview Table">
                    <TableRowsOutlined sx={{ fontSize: 17 }} />
                  </ToggleButton>
                </ToggleButtonGroup>
              </Stack>
            )}
          </Stack>

          <Divider sx={{ mb: 2, borderColor: "#f1f5f9" }} />

          {loading ? (
            <Stack alignItems="center" justifyContent="center" spacing={1.5} sx={{ py: 8 }}>
              <CircularProgress size={34} sx={{ color: "#4f46e5" }} />
              <Typography sx={{ fontSize: 13, color: "#64748b", fontWeight: 500 }}>
                Loading your exam results from database...
              </Typography>
            </Stack>
          ) : filteredExams.length === 0 ? (
            /* Clean Empty State matching screenshot */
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
                No results available
              </Typography>
              <Typography sx={{ fontSize: 12.5, color: "#94a3b8", maxWidth: 420 }}>
                {allExams.length === 0
                  ? "Your exam marks and report cards will appear here once your teachers publish them."
                  : "No exam results match the selected session, exam, or search filter."}
              </Typography>
              {allExams.length > 0 && (
                <Button
                  size="small"
                  variant="outlined"
                  onClick={() => {
                    setSelectedSession("All");
                    setSelectedExamFilter("All");
                    setSearchQuery("");
                  }}
                  sx={{ mt: 0.75, borderRadius: R_CTRL, textTransform: "none", fontWeight: 700 }}
                >
                  Clear Filters
                </Button>
              )}
            </Stack>
          ) : viewMode === "table" ? (
            <TableContainer component={Paper} elevation={0} sx={{ borderRadius: R_CTRL, border: "1px solid #e2e8f0" }}>
              <Table size="small">
                <TableHead>
                  <TableRow sx={{ background: "linear-gradient(90deg, #eef2ff 0%, #f5f3ff 50%, #fff7ed 100%)" }}>
                    {["Exam Name", "Term", "Session", "Subjects", "Total Marks", "Percentage", "Grade", "Rank", "Result", "Action"].map((h) => (
                      <TableCell key={h} sx={{ fontWeight: 800, fontSize: 11.5, color: "#334155", whiteSpace: "nowrap", py: 1.25 }}>
                        {h}
                      </TableCell>
                    ))}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredExams.map((exam) => {
                    const gradeStyle = getGradeStyle(exam.grade);
                    const statusStyle = getStatusStyle(exam.result);
                    return (
                      <TableRow key={exam.id} hover>
                        <TableCell sx={{ fontWeight: 700, fontSize: 12.5, color: "#0f172a" }}>
                          {exam.examName}
                          {exam.examType && (
                            <Typography sx={{ fontSize: 10.5, color: "#64748b" }}>{exam.examType}</Typography>
                          )}
                        </TableCell>
                        <TableCell sx={{ fontSize: 12, color: "#475569" }}>{exam.term || "—"}</TableCell>
                        <TableCell sx={{ fontSize: 12, color: "#475569" }}>{exam.session}</TableCell>
                        <TableCell sx={{ fontSize: 12, color: "#475569" }}>{exam.subjects?.length || 0}</TableCell>
                        <TableCell sx={{ fontSize: 12.5, fontWeight: 700, color: "#4f46e5" }}>
                          {formatNum(exam.totalObtained)} / {formatNum(exam.totalMax)}
                        </TableCell>
                        <TableCell sx={{ minWidth: 130 }}>
                          <Stack spacing={0.35}>
                            <Typography sx={{ fontSize: 12, fontWeight: 700, color: getScoreColor(exam.percentage) }}>
                              {formatNum(exam.percentage)}%
                            </Typography>
                            <LinearProgress
                              variant="determinate"
                              value={Math.min(100, Math.max(0, Number(exam.percentage) || 0))}
                              sx={{
                                height: 6,
                                borderRadius: R_CTRL,
                                bgcolor: "#f1f5f9",
                                "& .MuiLinearProgress-bar": {
                                  borderRadius: R_CTRL,
                                  bgcolor: getScoreColor(exam.percentage),
                                },
                              }}
                            />
                          </Stack>
                        </TableCell>
                        <TableCell>
                          <Chip
                            size="small"
                            label={exam.grade || "—"}
                            sx={{
                              height: 22,
                              borderRadius: R_CTRL,
                              fontWeight: 800,
                              fontSize: 11,
                              color: gradeStyle.color,
                              bgcolor: gradeStyle.bg,
                              border: `1px solid ${gradeStyle.border}`,
                            }}
                          />
                        </TableCell>
                        <TableCell sx={{ fontSize: 12, fontWeight: 700, color: "#7c3aed" }}>
                          {exam.rank > 0 ? `#${exam.rank}` : "—"}
                        </TableCell>
                        <TableCell>
                          <Chip
                            size="small"
                            label={statusStyle.label}
                            sx={{
                              height: 22,
                              borderRadius: R_CTRL,
                              fontWeight: 800,
                              fontSize: 11,
                              color: statusStyle.color,
                              bgcolor: statusStyle.bg,
                              border: `1px solid ${statusStyle.border}`,
                            }}
                          />
                        </TableCell>
                        <TableCell>
                          <Button
                            size="small"
                            variant="outlined"
                            startIcon={<VisibilityOutlined sx={{ fontSize: 14 }} />}
                            onClick={() => setPreviewExam(exam)}
                            sx={{ borderRadius: R_CTRL, textTransform: "none", fontSize: 11, fontWeight: 700, py: 0.35 }}
                          >
                            Marksheet
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </TableContainer>
          ) : (
            <Stack spacing={2.25}>
              {filteredExams.map((exam, idx) => {
                const accent = ACCENT_PALETTE[idx % ACCENT_PALETTE.length];
                const gradeStyle = getGradeStyle(exam.grade);
                const statusStyle = getStatusStyle(exam.result);

                return (
                  <Card
                    key={exam.id}
                    elevation={0}
                    sx={{
                      borderRadius: R_MAIN,
                      border: `1px solid ${accent.border}`,
                      borderTop: `4px solid ${accent.main}`,
                      overflow: "hidden",
                      boxShadow: "0 2px 10px rgba(15,23,42,0.04)",
                    }}
                  >
                    {/* Exam Card Header */}
                    <Box
                      sx={{
                        px: 2,
                        py: 1.5,
                        bgcolor: accent.soft,
                        borderBottom: `1px solid ${accent.border}`,
                      }}
                    >
                      <Stack
                        direction={{ xs: "column", md: "row" }}
                        justifyContent="space-between"
                        alignItems={{ xs: "flex-start", md: "center" }}
                        spacing={1.25}
                      >
                        <Stack spacing={0.5}>
                          <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
                            <Typography sx={{ fontSize: 15.5, fontWeight: 800, color: "#0f172a" }}>
                              {exam.examName}
                            </Typography>
                            {exam.term && (
                              <Chip
                                size="small"
                                label={exam.term}
                                sx={{ height: 20, borderRadius: R_CTRL, fontSize: 10.5, fontWeight: 700, bgcolor: "#fff", color: accent.main, border: `1px solid ${accent.border}` }}
                              />
                            )}
                            <Chip
                              size="small"
                              label={exam.session}
                              sx={{ height: 20, borderRadius: R_CTRL, fontSize: 10.5, fontWeight: 700, bgcolor: "#fff", color: "#475569", border: "1px solid #cbd5e1" }}
                            />
                            {exam.rank > 0 && (
                              <Chip
                                size="small"
                                icon={<EmojiEventsOutlined sx={{ fontSize: "13px !important", color: "#b45309 !important" }} />}
                                label={`Rank #${exam.rank}`}
                                sx={{ height: 20, borderRadius: R_CTRL, fontSize: 10.5, fontWeight: 800, bgcolor: "#fef3c7", color: "#b45309", border: "1px solid #fcd34d" }}
                              />
                            )}
                          </Stack>
                          <Typography sx={{ fontSize: 11.5, color: "#64748b" }}>
                            {[
                              exam.examType ? `Type: ${exam.examType}` : "",
                              exam.attendance > 0 ? `Attendance: ${exam.attendance} days` : "",
                              exam.publishedAt ? `Updated: ${formatDate(exam.publishedAt)}` : "",
                            ].filter(Boolean).join(" • ") || "Subject-wise marks summary"}
                          </Typography>
                        </Stack>

                        <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
                          <Chip
                            size="small"
                            label={`${formatNum(exam.totalObtained)} / ${formatNum(exam.totalMax)}`}
                            sx={{ height: 24, borderRadius: R_CTRL, fontWeight: 800, fontSize: 11.5, color: "#fff", background: accent.grad }}
                          />
                          <Chip
                            size="small"
                            label={`${formatNum(exam.percentage)}%`}
                            sx={{ height: 24, borderRadius: R_CTRL, fontWeight: 800, fontSize: 11.5, color: getScoreColor(exam.percentage), bgcolor: "#fff", border: `1px solid ${alpha(getScoreColor(exam.percentage), 0.4)}` }}
                          />
                          <Chip
                            size="small"
                            label={`Grade ${exam.grade || "—"}`}
                            sx={{ height: 24, borderRadius: R_CTRL, fontWeight: 800, fontSize: 11.5, color: gradeStyle.color, bgcolor: gradeStyle.bg, border: `1px solid ${gradeStyle.border}` }}
                          />
                          <Chip
                            size="small"
                            label={statusStyle.label}
                            sx={{ height: 24, borderRadius: R_CTRL, fontWeight: 800, fontSize: 11.5, color: statusStyle.color, bgcolor: statusStyle.bg, border: `1px solid ${statusStyle.border}` }}
                          />
                          <Button
                            className="no-print"
                            size="small"
                            variant="outlined"
                            startIcon={<VisibilityOutlined sx={{ fontSize: 15 }} />}
                            onClick={() => setPreviewExam(exam)}
                            sx={{
                              height: 26,
                              borderRadius: R_CTRL,
                              textTransform: "none",
                              fontSize: 11,
                              fontWeight: 700,
                              bgcolor: "#fff",
                              borderColor: accent.border,
                              color: accent.main,
                              "&:hover": { bgcolor: "#fff", borderColor: accent.main },
                            }}
                          >
                            Marksheet
                          </Button>
                        </Stack>
                      </Stack>
                    </Box>

                    {/* Subject-wise Marks Table */}
                    <TableContainer>
                      <Table size="small">
                        <TableHead>
                          <TableRow sx={{ bgcolor: "#f8fafc" }}>
                            {["Subject", "Obtained", "Max Marks", "Pass Marks", "Performance", "Grade", "Status", "Teacher Remark"].map((h) => (
                              <TableCell key={h} sx={{ fontWeight: 800, fontSize: 11.5, color: "#475569", py: 1.1, whiteSpace: "nowrap" }}>
                                {h}
                              </TableCell>
                            ))}
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {(exam.subjects || []).map((sub, sIdx) => {
                            const sGrade = getGradeStyle(sub.grade);
                            const sStatus = getStatusStyle(sub.status);
                            const barColor = getScoreColor(sub.percentage);
                            return (
                              <TableRow key={`${exam.id}-${sub.subject}-${sIdx}`} hover sx={{ "&:last-child td": { borderBottom: 0 } }}>
                                <TableCell sx={{ fontWeight: 700, fontSize: 12.5, color: "#1e293b" }}>
                                  {sub.subject}
                                </TableCell>
                                <TableCell sx={{ fontWeight: 800, fontSize: 12.5, color: sub.isAbsent ? "#b45309" : accent.main }}>
                                  {sub.isAbsent ? "AB" : formatNum(sub.obtainedMarks)}
                                </TableCell>
                                <TableCell sx={{ fontSize: 12, color: "#475569" }}>{formatNum(sub.maxMarks)}</TableCell>
                                <TableCell sx={{ fontSize: 12, color: "#64748b" }}>{formatNum(sub.passMarks)}</TableCell>
                                <TableCell sx={{ minWidth: 155 }}>
                                  <Stack direction="row" spacing={1} alignItems="center">
                                    <LinearProgress
                                      variant="determinate"
                                      value={Math.min(100, Math.max(0, Number(sub.percentage) || 0))}
                                      sx={{
                                        flex: 1,
                                        height: 7,
                                        borderRadius: R_CTRL,
                                        bgcolor: "#e2e8f0",
                                        "& .MuiLinearProgress-bar": { borderRadius: R_CTRL, bgcolor: barColor },
                                      }}
                                    />
                                    <Typography sx={{ fontSize: 11.5, fontWeight: 700, color: barColor, minWidth: 44, textAlign: "right" }}>
                                      {sub.isAbsent ? "—" : `${formatNum(sub.percentage)}%`}
                                    </Typography>
                                  </Stack>
                                </TableCell>
                                <TableCell>
                                  <Chip
                                    size="small"
                                    label={sub.grade || "—"}
                                    sx={{
                                      height: 20,
                                      borderRadius: R_CTRL,
                                      fontWeight: 800,
                                      fontSize: 10.5,
                                      color: sGrade.color,
                                      bgcolor: sGrade.bg,
                                      border: `1px solid ${sGrade.border}`,
                                    }}
                                  />
                                </TableCell>
                                <TableCell>
                                  <Chip
                                    size="small"
                                    label={sStatus.label}
                                    sx={{
                                      height: 20,
                                      borderRadius: R_CTRL,
                                      fontWeight: 800,
                                      fontSize: 10.5,
                                      color: sStatus.color,
                                      bgcolor: sStatus.bg,
                                      border: `1px solid ${sStatus.border}`,
                                    }}
                                  />
                                </TableCell>
                                <TableCell sx={{ fontSize: 11.5, color: "#475569", maxWidth: 260 }}>
                                  {sub.remark || "—"}
                                </TableCell>
                              </TableRow>
                            );
                          })}
                          {/* Totals Footer Row */}
                          <TableRow sx={{ bgcolor: accent.soft }}>
                            <TableCell sx={{ fontWeight: 800, fontSize: 12.5, color: "#0f172a" }}>Grand Total</TableCell>
                            <TableCell sx={{ fontWeight: 800, fontSize: 13, color: accent.main }}>{formatNum(exam.totalObtained)}</TableCell>
                            <TableCell sx={{ fontWeight: 800, fontSize: 12.5, color: "#334155" }}>{formatNum(exam.totalMax)}</TableCell>
                            <TableCell sx={{ fontSize: 12, color: "#64748b" }}>—</TableCell>
                            <TableCell sx={{ fontWeight: 800, fontSize: 12.5, color: getScoreColor(exam.percentage) }}>
                              {formatNum(exam.percentage)}%
                            </TableCell>
                            <TableCell sx={{ fontWeight: 800, fontSize: 12, color: gradeStyle.color }}>{exam.grade || "—"}</TableCell>
                            <TableCell sx={{ fontWeight: 800, fontSize: 12, color: statusStyle.color }}>{statusStyle.label}</TableCell>
                            <TableCell sx={{ fontSize: 11.5, color: "#64748b" }}>
                              {exam.gradePoint > 0 ? `GPA / Point: ${exam.gradePoint}` : ""}
                            </TableCell>
                          </TableRow>
                        </TableBody>
                      </Table>
                    </TableContainer>

                    {/* Co-Scholastic & Remarks Footer */}
                    {(exam.coScholastic?.length > 0 || exam.atlSkills?.length > 0 || exam.classTeacherRemark || exam.principalRemark || exam.remarks) && (
                      <Box sx={{ px: 2, py: 1.5, bgcolor: "#fafcff", borderTop: "1px solid #e2e8f0" }}>
                        {exam.coScholastic?.length > 0 && (
                          <Box sx={{ mb: exam.atlSkills?.length > 0 || exam.classTeacherRemark || exam.principalRemark || exam.remarks ? 1.25 : 0 }}>
                            <Stack direction="row" spacing={0.75} alignItems="center" sx={{ mb: 0.75 }}>
                              <AutoAwesomeOutlined sx={{ fontSize: 15, color: "#7c3aed" }} />
                              <Typography sx={{ fontSize: 11.5, fontWeight: 800, color: "#6d28d9", textTransform: "uppercase", letterSpacing: "0.04em" }}>
                                Co-Scholastic Areas
                              </Typography>
                            </Stack>
                            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                              {exam.coScholastic.map((cs, cIdx) => {
                                const csGrade = getGradeStyle(cs.grade);
                                return (
                                  <Chip
                                    key={`${exam.id}-cs-${cIdx}`}
                                    size="small"
                                    label={`${cs.area}: ${cs.grade || "—"}${cs.remark ? ` (${cs.remark})` : ""}`}
                                    sx={{
                                      borderRadius: R_CTRL,
                                      fontSize: 11,
                                      fontWeight: 700,
                                      color: csGrade.color,
                                      bgcolor: csGrade.bg,
                                      border: `1px solid ${csGrade.border}`,
                                    }}
                                  />
                                );
                              })}
                            </Stack>
                          </Box>
                        )}

                        {exam.atlSkills?.length > 0 && (
                          <Box sx={{ mb: exam.classTeacherRemark || exam.principalRemark || exam.remarks ? 1.25 : 0 }}>
                            <Stack direction="row" spacing={0.75} alignItems="center" sx={{ mb: 0.75 }}>
                              <AssignmentTurnedInOutlined sx={{ fontSize: 15, color: "#0284c7" }} />
                              <Typography sx={{ fontSize: 11.5, fontWeight: 800, color: "#0369a1", textTransform: "uppercase", letterSpacing: "0.04em" }}>
                                Approaches to Learning (ATL)
                              </Typography>
                            </Stack>
                            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                              {exam.atlSkills.map((atl, aIdx) => (
                                <Chip
                                  key={`${exam.id}-atl-${aIdx}`}
                                  size="small"
                                  label={`${atl.skillCategory}${atl.skillCluster ? ` • ${atl.skillCluster}` : ""}: ${atl.level || "—"}`}
                                  sx={{
                                    borderRadius: R_CTRL,
                                    fontSize: 11,
                                    fontWeight: 700,
                                    color: "#0369a1",
                                    bgcolor: "#e0f2fe",
                                    border: "1px solid #7dd3fc",
                                  }}
                                />
                              ))}
                            </Stack>
                          </Box>
                        )}

                        {(exam.classTeacherRemark || exam.principalRemark || exam.remarks) && (
                          <Grid container spacing={1}>
                            {exam.classTeacherRemark && (
                              <Grid item xs={12} md={6}>
                                <Box sx={{ p: 1.1, borderRadius: R_CTRL, bgcolor: "#fff7ed", border: "1px solid #fed7aa" }}>
                                  <Typography sx={{ fontSize: 10.5, fontWeight: 800, color: "#c2410c", mb: 0.25 }}>
                                    CLASS TEACHER REMARK
                                  </Typography>
                                  <Typography sx={{ fontSize: 12, color: "#334155" }}>{exam.classTeacherRemark}</Typography>
                                </Box>
                              </Grid>
                            )}
                            {exam.principalRemark && (
                              <Grid item xs={12} md={6}>
                                <Box sx={{ p: 1.1, borderRadius: R_CTRL, bgcolor: "#f5f3ff", border: "1px solid #ddd6fe" }}>
                                  <Typography sx={{ fontSize: 10.5, fontWeight: 800, color: "#6d28d9", mb: 0.25 }}>
                                    PRINCIPAL REMARK
                                  </Typography>
                                  <Typography sx={{ fontSize: 12, color: "#334155" }}>{exam.principalRemark}</Typography>
                                </Box>
                              </Grid>
                            )}
                            {exam.remarks && !exam.classTeacherRemark && !exam.principalRemark && (
                              <Grid item xs={12}>
                                <Box sx={{ p: 1.1, borderRadius: R_CTRL, bgcolor: "#f0f9ff", border: "1px solid #bae6fd" }}>
                                  <Typography sx={{ fontSize: 10.5, fontWeight: 800, color: "#0369a1", mb: 0.25 }}>
                                    REMARKS
                                  </Typography>
                                  <Typography sx={{ fontSize: 12, color: "#334155" }}>{exam.remarks}</Typography>
                                </Box>
                              </Grid>
                            )}
                          </Grid>
                        )}
                      </Box>
                    )}
                  </Card>
                );
              })}

              {/* Standalone Co-Scholastic Records (if any weren't attached to an exam card) */}
              {globalCoScholastic.length > 0 && filteredExams.every((e) => !e.coScholastic?.length) && (
                <Card elevation={0} sx={{ borderRadius: R_MAIN, border: "1px solid #ddd6fe", borderTop: "3px solid #7c3aed" }}>
                  <CardContent sx={{ p: 2 }}>
                    <Typography sx={{ fontSize: 13.5, fontWeight: 800, color: "#6d28d9", mb: 1.25 }}>
                      Co-Scholastic Assessments
                    </Typography>
                    <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                      {globalCoScholastic.map((cs, i) => {
                        const csStyle = getGradeStyle(cs.grade);
                        return (
                          <Chip
                            key={`global-cs-${i}`}
                            size="small"
                            label={`${cs.area} (${cs.term || cs.session}): ${cs.grade || "—"}`}
                            sx={{
                              borderRadius: R_CTRL,
                              fontWeight: 700,
                              fontSize: 11.5,
                              color: csStyle.color,
                              bgcolor: csStyle.bg,
                              border: `1px solid ${csStyle.border}`,
                            }}
                          />
                        );
                      })}
                    </Stack>
                  </CardContent>
                </Card>
              )}
            </Stack>
          )}
        </CardContent>
      </Card>

      {/* Printable Marksheet Preview Dialog */}
      <Dialog
        open={Boolean(previewExam)}
        onClose={() => setPreviewExam(null)}
        maxWidth="md"
        fullWidth
        PaperProps={{ sx: { borderRadius: R_MAIN } }}
      >
        <DialogTitle sx={{ py: 1.5, px: 2.5, bgcolor: "#eef2ff", borderBottom: "1px solid #c7d2fe" }}>
          <Stack direction="row" justifyContent="space-between" alignItems="center">
            <Stack direction="row" spacing={1} alignItems="center">
              <SchoolOutlined sx={{ color: "#4f46e5" }} />
              <Typography sx={{ fontWeight: 800, fontSize: 16, color: "#1e293b" }}>
                Statement of Marks — {previewExam?.examName}
              </Typography>
            </Stack>
            <IconButton size="small" onClick={() => setPreviewExam(null)}>
              <Close fontSize="small" />
            </IconButton>
          </Stack>
        </DialogTitle>
        <DialogContent sx={{ p: 3 }}>
          {previewExam && (
            <Box className="exam-results-print-area" sx={{ border: "2px solid #334155", borderRadius: R_CTRL, p: 2.5 }}>
              {/* School Header */}
              <Stack direction="row" spacing={2} alignItems="center" justifyContent="center" sx={{ pb: 1.75, borderBottom: "2px solid #4f46e5", mb: 2 }}>
                {school?.image && (
                  <Avatar src={school.image} variant="rounded" sx={{ width: 60, height: 60, borderRadius: R_CTRL }} />
                )}
                <Box sx={{ textAlign: "center" }}>
                  <Typography sx={{ fontWeight: 800, fontSize: 20, color: "#1e293b", textTransform: "uppercase" }}>
                    {school?.name || "School Report Card"}
                  </Typography>
                  {school?.address && (
                    <Typography sx={{ fontSize: 11.5, color: "#475569" }}>
                      {[school.address, school.city, school.state, school.pincode].filter(Boolean).join(", ")}
                    </Typography>
                  )}
                  {(school?.phone || school?.email) && (
                    <Typography sx={{ fontSize: 11, color: "#64748b" }}>
                      {[school.phone ? `Ph: ${school.phone}` : "", school.email ? `Email: ${school.email}` : ""].filter(Boolean).join(" | ")}
                    </Typography>
                  )}
                </Box>
              </Stack>

              <Box sx={{ textAlign: "center", mb: 2 }}>
                <Chip
                  label={`${previewExam.examName}${previewExam.term ? ` — ${previewExam.term}` : ""} (${previewExam.session})`}
                  sx={{
                    borderRadius: R_CTRL,
                    fontWeight: 800,
                    fontSize: 12.5,
                    bgcolor: "#eef2ff",
                    color: "#3730a3",
                    border: "1px solid #c7d2fe",
                    px: 1,
                  }}
                />
              </Box>

              {/* Student Details */}
              <Grid container spacing={1} sx={{ mb: 2, p: 1.25, bgcolor: "#f8fafc", border: "1px solid #cbd5e1", borderRadius: R_CTRL }}>
                {[
                  ["Student Name", student.name || "—"],
                  ["Class & Section", [student.className, student.section].filter(Boolean).join(" - ") || "—"],
                  ["Admission No", student.admissionNo || "—"],
                  ["Roll Number", student.rollNumber || "—"],
                  ["Father's Name", student.fatherName || "—"],
                  ["Mother's Name", student.motherName || "—"],
                ].map(([label, val]) => (
                  <Grid item xs={6} sm={4} key={label}>
                    <Typography sx={{ fontSize: 10, fontWeight: 700, color: "#64748b", textTransform: "uppercase" }}>{label}</Typography>
                    <Typography sx={{ fontSize: 12.5, fontWeight: 700, color: "#0f172a" }}>{val}</Typography>
                  </Grid>
                ))}
              </Grid>

              {/* Marks Table */}
              <TableContainer sx={{ border: "1px solid #94a3b8", borderRadius: R_CTRL, mb: 2 }}>
                <Table size="small">
                  <TableHead>
                    <TableRow sx={{ bgcolor: "#eef2ff" }}>
                      {["Subject", "Max Marks", "Pass Marks", "Obtained", "Percentage", "Grade", "Status"].map((h) => (
                        <TableCell key={h} sx={{ fontWeight: 800, fontSize: 11.5, color: "#1e293b", borderBottom: "1px solid #94a3b8" }}>
                          {h}
                        </TableCell>
                      ))}
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {(previewExam.subjects || []).map((s, idx) => (
                      <TableRow key={`modal-sub-${idx}`}>
                        <TableCell sx={{ fontWeight: 700, fontSize: 12 }}>{s.subject}</TableCell>
                        <TableCell sx={{ fontSize: 12 }}>{formatNum(s.maxMarks)}</TableCell>
                        <TableCell sx={{ fontSize: 12 }}>{formatNum(s.passMarks)}</TableCell>
                        <TableCell sx={{ fontWeight: 700, fontSize: 12 }}>{s.isAbsent ? "AB" : formatNum(s.obtainedMarks)}</TableCell>
                        <TableCell sx={{ fontSize: 12 }}>{s.isAbsent ? "—" : `${formatNum(s.percentage)}%`}</TableCell>
                        <TableCell sx={{ fontWeight: 700, fontSize: 12 }}>{s.grade || "—"}</TableCell>
                        <TableCell sx={{ fontWeight: 700, fontSize: 12, color: getStatusStyle(s.status).color }}>
                          {getStatusStyle(s.status).label}
                        </TableCell>
                      </TableRow>
                    ))}
                    <TableRow sx={{ bgcolor: "#f1f5f9" }}>
                      <TableCell sx={{ fontWeight: 800, fontSize: 12.5 }}>Grand Total</TableCell>
                      <TableCell sx={{ fontWeight: 800, fontSize: 12.5 }}>{formatNum(previewExam.totalMax)}</TableCell>
                      <TableCell sx={{ fontSize: 12 }}>—</TableCell>
                      <TableCell sx={{ fontWeight: 800, fontSize: 12.5 }}>{formatNum(previewExam.totalObtained)}</TableCell>
                      <TableCell sx={{ fontWeight: 800, fontSize: 12.5 }}>{formatNum(previewExam.percentage)}%</TableCell>
                      <TableCell sx={{ fontWeight: 800, fontSize: 12.5 }}>{previewExam.grade || "—"}</TableCell>
                      <TableCell sx={{ fontWeight: 800, fontSize: 12.5, color: getStatusStyle(previewExam.result).color }}>
                        {previewExam.result}
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </TableContainer>

              {/* Signatures */}
              <Grid container spacing={2} sx={{ mt: 4, pt: 1 }}>
                {["Class Teacher", "Exam Controller", "Principal"].map((sig) => (
                  <Grid item xs={4} key={sig} sx={{ textAlign: "center" }}>
                    <Divider sx={{ borderColor: "#64748b", width: "75%", mx: "auto", mb: 0.75 }} />
                    <Typography sx={{ fontSize: 11.5, fontWeight: 700, color: "#334155" }}>{sig}</Typography>
                  </Grid>
                ))}
              </Grid>
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 2.5, py: 1.5, borderTop: "1px solid #e2e8f0" }}>
          <Button onClick={() => setPreviewExam(null)} sx={{ borderRadius: R_CTRL, textTransform: "none", fontWeight: 600 }}>
            Close
          </Button>
          <Button
            variant="contained"
            startIcon={<PrintOutlined />}
            onClick={handlePrint}
            sx={{
              borderRadius: R_CTRL,
              textTransform: "none",
              fontWeight: 700,
              background: "linear-gradient(90deg, #4f46e5, #7c3aed)",
            }}
          >
            Print Marksheet
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
