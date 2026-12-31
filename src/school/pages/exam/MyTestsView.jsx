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
  Divider,
  Grid,
  InputAdornment,
  LinearProgress,
  Stack,
  Tab,
  Tabs,
  TextField,
  Typography,
} from "@mui/material";
import { alpha } from "@mui/material/styles";
import {
  AccessTimeOutlined,
  AssignmentOutlined,
  CalendarTodayOutlined,
  CheckCircleOutline,
  DownloadOutlined,
  HelpOutlineOutlined,
  HourglassTopOutlined,
  InboxOutlined,
  LaunchOutlined,
  PendingActionsOutlined,
  PlayArrowOutlined,
  QuizOutlined,
  Refresh,
  Search,
  StarBorderRounded,
  TrendingUpOutlined,
} from "@mui/icons-material";
import { baseUrl } from "../../../environment";

const R_MAIN = "6px";
const R_CTRL = "4px";

const ACCENT_PALETTE = [
  { main: "#ea580c", soft: "#fff7ed", border: "#fed7aa", grad: "linear-gradient(90deg, #ea580c, #f59e0b)" },
  { main: "#4f46e5", soft: "#eef2ff", border: "#c7d2fe", grad: "linear-gradient(90deg, #4f46e5, #7c3aed)" },
  { main: "#059669", soft: "#ecfdf5", border: "#a7f3d0", grad: "linear-gradient(90deg, #059669, #0d9488)" },
  { main: "#e11d48", soft: "#fff1f2", border: "#fecdd3", grad: "linear-gradient(90deg, #e11d48, #ec4899)" },
  { main: "#0284c7", soft: "#f0f9ff", border: "#bae6fd", grad: "linear-gradient(90deg, #0284c7, #2563eb)" },
  { main: "#7c3aed", soft: "#f5f3ff", border: "#ddd6fe", grad: "linear-gradient(90deg, #7c3aed, #a855f7)" },
];

const STATUS_META = {
  Completed: { label: "Completed", color: "#047857", bg: "#d1fae5", border: "#6ee7b7" },
  "In Progress": { label: "In Progress", color: "#0369a1", bg: "#e0f2fe", border: "#7dd3fc" },
  Pending: { label: "Pending", color: "#b45309", bg: "#fef3c7", border: "#fcd34d" },
  Expired: { label: "Expired", color: "#b91c1c", bg: "#fee2e2", border: "#fca5a5" },
  Absent: { label: "Absent", color: "#b91c1c", bg: "#fee2e2", border: "#fca5a5" },
};

const formatDateTime = (val) => {
  if (!val) return "—";
  const dt = new Date(val);
  if (Number.isNaN(dt.getTime())) return "—";
  return dt.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const formatDate = (val) => {
  if (!val) return "—";
  const dt = new Date(val);
  if (Number.isNaN(dt.getTime())) return "—";
  return dt.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
};

const formatDuration = (seconds) => {
  const s = Math.max(0, Number(seconds) || 0);
  if (!s) return "—";
  const mins = Math.floor(s / 60);
  const rem = s % 60;
  if (mins === 0) return `${rem}s`;
  return rem ? `${mins}m ${rem}s` : `${mins}m`;
};

const authHeaders = () => {
  const token = localStorage.getItem("token") || "";
  return {
    Authorization: token.startsWith("Bearer ") ? token : `Bearer ${token}`,
  };
};

export default function MyTestsView() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [payload, setPayload] = useState(null);
  const [activeTab, setActiveTab] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");

  const fetchTests = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await axios.get(`${baseUrl}/exam/my-tests`, {
        headers: authHeaders(),
      });
      if (res.data?.success) {
        setPayload(res.data.data || null);
      } else {
        setError(res.data?.message || "Unable to load your tests.");
      }
    } catch (err) {
      setError(err?.response?.data?.message || err?.message || "Failed to load tests.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTests();
  }, [fetchTests]);

  const student = payload?.student || {};
  const summary = useMemo(() => payload?.summary || {}, [payload]);
  const allTests = useMemo(() => payload?.tests || [], [payload]);
  const onlineExams = useMemo(() => payload?.onlineExams || [], [payload]);

  const counts = useMemo(() => ({
    All: allTests.length,
    Pending: allTests.filter((t) => t.tabStatus === "Pending").length,
    "In Progress": allTests.filter((t) => t.tabStatus === "In Progress").length,
    Completed: allTests.filter((t) => t.tabStatus === "Completed").length,
  }), [allTests]);

  const filteredTests = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allTests
      .filter((t) => (activeTab === "All" ? true : t.tabStatus === activeTab))
      .filter((t) => {
        if (!q) return true;
        return [t.title, t.testCode, t.subject, t.examType, t.term, t.sourceType]
          .map((v) => String(v || "").toLowerCase())
          .some((text) => text.includes(q));
      });
  }, [activeTab, allTests, searchQuery]);

  const kpiCards = [
    {
      label: "TOTAL TESTS",
      value: summary.all ?? counts.All,
      sub: onlineExams.length > 0 ? `+${onlineExams.length} online assessment${onlineExams.length > 1 ? "s" : ""}` : "Assigned to you",
      icon: QuizOutlined,
      color: "#4f46e5",
      bg: "linear-gradient(135deg, #eef2ff 0%, #e0e7ff 100%)",
      border: "#c7d2fe",
    },
    {
      label: "PENDING",
      value: summary.pending ?? counts.Pending,
      sub: counts.Pending > 0 ? "Ready to attempt" : "Nothing pending",
      icon: PendingActionsOutlined,
      color: "#ea580c",
      bg: "linear-gradient(135deg, #fff7ed 0%, #ffedd5 100%)",
      border: "#fed7aa",
    },
    {
      label: "IN PROGRESS",
      value: summary.inProgress ?? counts["In Progress"],
      sub: counts["In Progress"] > 0 ? "Resume where you left" : "No active attempt",
      icon: HourglassTopOutlined,
      color: "#0284c7",
      bg: "linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%)",
      border: "#bae6fd",
    },
    {
      label: "COMPLETED",
      value: summary.completed ?? counts.Completed,
      sub: (summary.avgPercentage || 0) > 0 ? `Avg Score: ${summary.avgPercentage}%` : "Completed assessments",
      icon: TrendingUpOutlined,
      color: "#059669",
      bg: "linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%)",
      border: "#a7f3d0",
    },
  ];

  const handleOpenTest = (test) => {
    if (test.sourceType === "External" && test.externalLink) {
      window.open(test.externalLink, "_blank", "noopener,noreferrer");
      return;
    }
    if (test.takeTestPath) {
      navigate(test.takeTestPath);
    }
  };

  return (
    <Box sx={{ p: { xs: 1.5, md: 2.5 }, maxWidth: 1400, mx: "auto" }}>
      {/* Breadcrumb */}
      <Stack direction="row" spacing={0.75} alignItems="center" sx={{ mb: 1.5 }}>
        <Typography
          sx={{ fontSize: 12.5, color: "#64748b", cursor: "pointer", "&:hover": { color: "#4f46e5" } }}
          onClick={() => navigate("/school")}
        >
          Home
        </Typography>
        <Typography sx={{ fontSize: 12.5, color: "#94a3b8" }}>/</Typography>
        <Typography sx={{ fontSize: 12.5, fontWeight: 700, color: "#1e293b" }}>My Tests</Typography>
      </Stack>

      {/* Vibrant Hero Banner */}
      <Box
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
              {student.name ? student.name.charAt(0).toUpperCase() : <QuizOutlined />}
            </Avatar>
            <Box>
              <Typography variant="h5" sx={{ fontWeight: 800, fontSize: { xs: 20, md: 24 }, letterSpacing: "-0.02em" }}>
                My Tests
              </Typography>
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

          <Button
            size="small"
            variant="outlined"
            startIcon={<Refresh sx={{ fontSize: 16 }} />}
            onClick={fetchTests}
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
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2, borderRadius: R_CTRL }} onClose={() => setError("")}>
          {error}
        </Alert>
      )}

      {/* 4 Multi-Colorful KPI Cards */}
      <Grid container spacing={1.5} sx={{ mb: 2 }}>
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

      {/* Main My Tests Card matching screenshot */}
      <Card
        elevation={0}
        sx={{
          borderRadius: R_MAIN,
          border: "1px solid #e2e8f0",
          borderTop: "3px solid #ea580c",
          boxShadow: "0 2px 10px rgba(15,23,42,0.05)",
          bgcolor: "#fff",
        }}
      >
        <CardContent sx={{ p: { xs: 1.75, md: 2.5 } }}>
          {/* Header Row */}
          <Stack
            direction={{ xs: "column", sm: "row" }}
            justifyContent="space-between"
            alignItems={{ xs: "flex-start", sm: "center" }}
            spacing={1.25}
            sx={{ mb: 1.25 }}
          >
            <Typography sx={{ fontSize: 18, fontWeight: 800, color: "#0f172a", letterSpacing: "-0.01em" }}>
              My Tests
            </Typography>

            {allTests.length > 0 && (
              <TextField
                size="small"
                placeholder="Search test, subject, code..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Search sx={{ fontSize: 16, color: "#94a3b8" }} />
                    </InputAdornment>
                  ),
                }}
                sx={{ minWidth: { xs: "100%", sm: 230 }, "& .MuiOutlinedInput-root": { borderRadius: R_CTRL, fontSize: 12.5 } }}
              />
            )}
          </Stack>

          {/* Tabs matching screenshot: All (0), Pending (0), In Progress (0), Completed (0) */}
          <Tabs
            value={activeTab}
            onChange={(_e, val) => setActiveTab(val)}
            variant="scrollable"
            scrollButtons="auto"
            sx={{
              minHeight: 40,
              borderBottom: "1px solid #e2e8f0",
              mb: 2.5,
              "& .MuiTabs-indicator": {
                height: 3,
                bgcolor: "#ea580c",
                borderRadius: "2px 2px 0 0",
              },
              "& .MuiTab-root": {
                minHeight: 40,
                textTransform: "none",
                fontSize: 13,
                fontWeight: 600,
                color: "#64748b",
                px: 2,
                "&.Mui-selected": {
                  color: "#ea580c",
                  fontWeight: 800,
                },
              },
            }}
          >
            <Tab value="All" label={`All (${counts.All})`} />
            <Tab value="Pending" label={`Pending (${counts.Pending})`} />
            <Tab value="In Progress" label={`In Progress (${counts["In Progress"]})`} />
            <Tab value="Completed" label={`Completed (${counts.Completed})`} />
          </Tabs>

          {loading ? (
            <Stack alignItems="center" justifyContent="center" spacing={1.5} sx={{ py: 8 }}>
              <CircularProgress size={34} sx={{ color: "#ea580c" }} />
              <Typography sx={{ fontSize: 13, color: "#64748b", fontWeight: 500 }}>
                Loading your tests from database...
              </Typography>
            </Stack>
          ) : filteredTests.length === 0 ? (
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
                No tests found
              </Typography>
              <Typography sx={{ fontSize: 12.5, color: "#94a3b8", maxWidth: 420 }}>
                {allTests.length === 0
                  ? "Assigned quizzes, online exams, and class tests from your teachers will appear here automatically."
                  : `No tests found in "${activeTab}"${searchQuery ? ` matching "${searchQuery}"` : ""}.`}
              </Typography>
              {(activeTab !== "All" || searchQuery) && allTests.length > 0 && (
                <Button
                  size="small"
                  variant="outlined"
                  onClick={() => {
                    setActiveTab("All");
                    setSearchQuery("");
                  }}
                  sx={{ mt: 0.75, borderRadius: R_CTRL, textTransform: "none", fontWeight: 700 }}
                >
                  Show All Tests
                </Button>
              )}
            </Stack>
          ) : (
            <Grid container spacing={2}>
              {filteredTests.map((test, idx) => {
                const accent = ACCENT_PALETTE[idx % ACCENT_PALETTE.length];
                const effectiveKey = test.isExpired
                  ? "Expired"
                  : test.assigneeStatus === "Absent"
                    ? "Absent"
                    : test.tabStatus;
                const st = STATUS_META[effectiveKey] || STATUS_META.Pending;
                const scoreColor = (test.percentage || 0) >= 60 ? "#059669" : (test.percentage || 0) >= 33 ? "#d97706" : "#dc2626";

                return (
                  <Grid item xs={12} md={6} key={test.id}>
                    <Card
                      elevation={0}
                      sx={{
                        height: "100%",
                        display: "flex",
                        flexDirection: "column",
                        borderRadius: R_MAIN,
                        border: `1px solid ${accent.border}`,
                        borderTop: `4px solid ${accent.main}`,
                        boxShadow: "0 2px 10px rgba(15,23,42,0.04)",
                        transition: "transform .18s ease, box-shadow .18s ease",
                        "&:hover": { transform: "translateY(-2px)", boxShadow: `0 10px 24px ${alpha(accent.main, 0.14)}` },
                      }}
                    >
                      <Box sx={{ px: 2, py: 1.5, bgcolor: accent.soft, borderBottom: `1px solid ${accent.border}` }}>
                        <Stack direction="row" justifyContent="space-between" alignItems="flex-start" spacing={1}>
                          <Box sx={{ minWidth: 0 }}>
                            <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap sx={{ mb: 0.6 }}>
                              {test.subject && (
                                <Chip
                                  size="small"
                                  label={test.subject}
                                  sx={{ height: 20, borderRadius: R_CTRL, fontSize: 10.5, fontWeight: 800, bgcolor: "#fff", color: accent.main, border: `1px solid ${accent.border}` }}
                                />
                              )}
                              {test.testCode && (
                                <Chip
                                  size="small"
                                  label={test.testCode}
                                  sx={{ height: 20, borderRadius: R_CTRL, fontSize: 10.5, fontWeight: 700, bgcolor: "#fff", color: "#475569", border: "1px solid #cbd5e1" }}
                                />
                              )}
                              <Chip
                                size="small"
                                label={test.sourceType}
                                sx={{ height: 20, borderRadius: R_CTRL, fontSize: 10.5, fontWeight: 700, bgcolor: "#eef2ff", color: "#4f46e5", border: "1px solid #c7d2fe" }}
                              />
                            </Stack>
                            <Typography sx={{ fontSize: 15.5, fontWeight: 800, color: "#0f172a", lineHeight: 1.3 }}>
                              {test.title}
                            </Typography>
                          </Box>

                          <Chip
                            size="small"
                            label={st.label}
                            sx={{ height: 22, borderRadius: R_CTRL, fontWeight: 800, fontSize: 11, color: st.color, bgcolor: st.bg, border: `1px solid ${st.border}`, flexShrink: 0 }}
                          />
                        </Stack>
                      </Box>

                      <CardContent sx={{ p: 2, flex: 1, display: "flex", flexDirection: "column" }}>
                        {/* Details Chips */}
                        <Stack direction="row" spacing={1.5} flexWrap="wrap" useFlexGap sx={{ mb: 1.25 }}>
                          <Stack direction="row" spacing={0.5} alignItems="center">
                            <AccessTimeOutlined sx={{ fontSize: 15, color: accent.main }} />
                            <Typography sx={{ fontSize: 12, color: "#475569", fontWeight: 600 }}>
                              {test.durationMinutes} min
                            </Typography>
                          </Stack>
                          <Stack direction="row" spacing={0.5} alignItems="center">
                            <HelpOutlineOutlined sx={{ fontSize: 15, color: "#4f46e5" }} />
                            <Typography sx={{ fontSize: 12, color: "#475569", fontWeight: 600 }}>
                              {test.questionsCount} Qs
                            </Typography>
                          </Stack>
                          <Stack direction="row" spacing={0.5} alignItems="center">
                            <StarBorderRounded sx={{ fontSize: 16, color: "#d97706" }} />
                            <Typography sx={{ fontSize: 12, color: "#475569", fontWeight: 600 }}>
                              {test.totalMarks} Marks
                            </Typography>
                          </Stack>
                          <Typography sx={{ fontSize: 11.5, color: "#64748b", fontWeight: 600 }}>
                            Attempts: {test.attempts}/{test.maxAttempts}
                          </Typography>
                        </Stack>

                        {(test.startAt || test.dueAt || test.date) && (
                          <Stack direction="row" spacing={1.5} flexWrap="wrap" useFlexGap sx={{ mb: 1.25 }}>
                            {test.startAt && (
                              <Stack direction="row" spacing={0.4} alignItems="center">
                                <CalendarTodayOutlined sx={{ fontSize: 13, color: "#64748b" }} />
                                <Typography sx={{ fontSize: 11.5, color: "#64748b" }}>
                                  Start: <b>{formatDateTime(test.startAt)}</b>
                                </Typography>
                              </Stack>
                            )}
                            {test.dueAt && (
                              <Typography sx={{ fontSize: 11.5, color: test.isExpired ? "#dc2626" : "#475569" }}>
                                Due: <b>{formatDateTime(test.dueAt)}</b>
                              </Typography>
                            )}
                            {!test.startAt && !test.dueAt && test.date && (
                              <Typography sx={{ fontSize: 11.5, color: "#64748b" }}>
                                Date: <b>{formatDate(test.date)}</b>
                              </Typography>
                            )}
                          </Stack>
                        )}

                        {test.instructions && (
                          <Typography sx={{ fontSize: 12, color: "#475569", mb: 1.5, lineHeight: 1.5 }}>
                            {test.instructions}
                          </Typography>
                        )}

                        {/* Completed Score Box */}
                        {test.tabStatus === "Completed" && (
                          <Box
                            sx={{
                              mb: 1.5,
                              p: 1.25,
                              borderRadius: R_CTRL,
                              bgcolor: "#ecfdf5",
                              border: "1px solid #a7f3d0",
                            }}
                          >
                            <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 0.5 }}>
                              <Typography sx={{ fontSize: 11, fontWeight: 800, color: "#047857", textTransform: "uppercase" }}>
                                Submitted {test.submittedAt ? `• ${formatDateTime(test.submittedAt)}` : ""}
                              </Typography>
                              <Typography sx={{ fontSize: 11, fontWeight: 700, color: "#475569" }}>
                                Time: {formatDuration(test.timeSpentSeconds)}
                              </Typography>
                            </Stack>
                            {test.showResultImmediately && test.score !== null ? (
                              <Box>
                                <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 0.5 }}>
                                  <Typography sx={{ fontSize: 13.5, fontWeight: 800, color: "#0f172a" }}>
                                    Score: {test.score} / {test.maxScore} ({test.percentage ?? 0}%)
                                  </Typography>
                                  {test.passed !== null && (
                                    <Chip
                                      size="small"
                                      label={test.passed ? "Passed" : "Needs Practice"}
                                      sx={{
                                        height: 20,
                                        borderRadius: R_CTRL,
                                        fontWeight: 800,
                                        fontSize: 10.5,
                                        bgcolor: test.passed ? "#d1fae5" : "#fee2e2",
                                        color: test.passed ? "#047857" : "#b91c1c",
                                        border: `1px solid ${test.passed ? "#6ee7b7" : "#fca5a5"}`,
                                      }}
                                    />
                                  )}
                                </Stack>
                                <LinearProgress
                                  variant="determinate"
                                  value={Math.min(100, Math.max(0, Number(test.percentage) || 0))}
                                  sx={{
                                    height: 7,
                                    borderRadius: R_CTRL,
                                    bgcolor: "#d1fae5",
                                    "& .MuiLinearProgress-bar": { borderRadius: R_CTRL, bgcolor: scoreColor },
                                  }}
                                />
                              </Box>
                            ) : (
                              <Typography sx={{ fontSize: 12, color: "#047857", fontWeight: 600 }}>
                                Your submission is recorded. Result will be declared by your teacher.
                              </Typography>
                            )}
                            {test.remark && (
                              <Typography sx={{ fontSize: 11.5, color: "#334155", mt: 0.75 }}>
                                Remark: {test.remark}
                              </Typography>
                            )}
                          </Box>
                        )}

                        <Box sx={{ mt: "auto", pt: 0.5 }}>
                          {test.canAttempt ? (
                            <Button
                              size="small"
                              variant="contained"
                              startIcon={test.sourceType === "External" ? <LaunchOutlined sx={{ fontSize: 15 }} /> : <PlayArrowOutlined sx={{ fontSize: 17 }} />}
                              onClick={() => handleOpenTest(test)}
                              sx={{
                                borderRadius: R_CTRL,
                                textTransform: "none",
                                fontWeight: 700,
                                fontSize: 12.5,
                                background: accent.grad,
                                boxShadow: "none",
                                "&:hover": { filter: "brightness(1.06)", boxShadow: `0 6px 14px ${alpha(accent.main, 0.28)}` },
                              }}
                            >
                              {test.tabStatus === "In Progress"
                                ? "Resume Test"
                                : test.tabStatus === "Completed"
                                  ? "Retake Test"
                                  : "Start Test"}
                            </Button>
                          ) : test.tabStatus === "Completed" ? (
                            <Chip
                              size="small"
                              icon={<CheckCircleOutline sx={{ fontSize: "15px !important" }} />}
                              label="Completed"
                              sx={{ borderRadius: R_CTRL, fontWeight: 700, fontSize: 11.5, bgcolor: "#d1fae5", color: "#047857", border: "1px solid #6ee7b7" }}
                            />
                          ) : test.notStartedYet ? (
                            <Chip
                              size="small"
                              label="Upcoming — Not Started Yet"
                              sx={{ borderRadius: R_CTRL, fontWeight: 700, fontSize: 11, bgcolor: "#eef2ff", color: "#4f46e5", border: "1px solid #c7d2fe" }}
                            />
                          ) : test.isExpired ? (
                            <Chip
                              size="small"
                              label="Test Expired / Closed"
                              sx={{ borderRadius: R_CTRL, fontWeight: 700, fontSize: 11, bgcolor: "#fee2e2", color: "#b91c1c", border: "1px solid #fca5a5" }}
                            />
                          ) : null}
                        </Box>
                      </CardContent>
                    </Card>
                  </Grid>
                );
              })}
            </Grid>
          )}
        </CardContent>
      </Card>

      {/* Additional Class Online Assessments Section (if any exist outside TestAssignment) */}
      {onlineExams.length > 0 && (
        <Card
          elevation={0}
          sx={{
            mt: 2.5,
            borderRadius: R_MAIN,
            border: "1px solid #c7d2fe",
            borderTop: "3px solid #4f46e5",
            boxShadow: "0 2px 10px rgba(15,23,42,0.04)",
          }}
        >
          <CardContent sx={{ p: { xs: 1.75, md: 2.5 } }}>
            <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1.5 }}>
              <AssignmentOutlined sx={{ color: "#4f46e5", fontSize: 20 }} />
              <Typography sx={{ fontSize: 16, fontWeight: 800, color: "#1e293b" }}>
                Class Online Assessments
              </Typography>
              <Chip
                size="small"
                label={`${onlineExams.length}`}
                sx={{ height: 20, borderRadius: R_CTRL, bgcolor: "#eef2ff", color: "#4f46e5", fontWeight: 800, fontSize: 11 }}
              />
            </Stack>
            <Divider sx={{ mb: 1.75, borderColor: "#f1f5f9" }} />
            <Grid container spacing={1.5}>
              {onlineExams.map((ex, idx) => {
                const accent = ACCENT_PALETTE[(idx + 1) % ACCENT_PALETTE.length];
                return (
                  <Grid item xs={12} sm={6} md={4} key={ex.id}>
                    <Box
                      sx={{
                        p: 1.5,
                        height: "100%",
                        display: "flex",
                        flexDirection: "column",
                        borderRadius: R_CTRL,
                        bgcolor: accent.soft,
                        border: `1px solid ${accent.border}`,
                        borderLeft: `3px solid ${accent.main}`,
                      }}
                    >
                      <Typography sx={{ fontSize: 13.5, fontWeight: 800, color: "#0f172a" }}>
                        {ex.title}
                      </Typography>
                      <Typography sx={{ fontSize: 11.5, color: "#475569", mt: 0.4 }}>
                        {[ex.subject, ex.examType, ex.date ? formatDate(ex.date) : ""].filter(Boolean).join(" • ") || "Online Assessment"}
                      </Typography>
                      {(ex.duration > 0 || ex.totalMarks > 0) && (
                        <Typography sx={{ fontSize: 11, color: "#64748b", mt: 0.4 }}>
                          {[ex.duration > 0 ? `${ex.duration} min` : "", ex.totalMarks > 0 ? `${ex.totalMarks} marks` : ""].filter(Boolean).join(" • ")}
                        </Typography>
                      )}
                      <Stack direction="row" spacing={1} sx={{ mt: "auto", pt: 1.25 }}>
                        {ex.link && (
                          <Button
                            size="small"
                            variant="contained"
                            component="a"
                            href={ex.link}
                            target="_blank"
                            rel="noopener noreferrer"
                            startIcon={<LaunchOutlined sx={{ fontSize: 14 }} />}
                            sx={{ borderRadius: R_CTRL, textTransform: "none", fontSize: 11.5, fontWeight: 700, background: accent.grad }}
                          >
                            Open Link
                          </Button>
                        )}
                        {ex.fileUrl && (
                          <Button
                            size="small"
                            variant="outlined"
                            component="a"
                            href={ex.fileUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            startIcon={<DownloadOutlined sx={{ fontSize: 14 }} />}
                            sx={{ borderRadius: R_CTRL, textTransform: "none", fontSize: 11.5, fontWeight: 700, bgcolor: "#fff" }}
                          >
                            Question Paper
                          </Button>
                        )}
                      </Stack>
                    </Box>
                  </Grid>
                );
              })}
            </Grid>
          </CardContent>
        </Card>
      )}
    </Box>
  );
}
