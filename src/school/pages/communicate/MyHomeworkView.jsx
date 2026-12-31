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
  Grid,
  IconButton,
  InputAdornment,
  MenuItem,
  Paper,
  Snackbar,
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
  Tooltip,
  Typography,
} from "@mui/material";
import { alpha } from "@mui/material/styles";
import {
  AssignmentOutlined,
  AttachFileOutlined,
  CalendarTodayOutlined,
  CheckCircleOutline,
  Close,
  CloudUploadOutlined,
  GridViewOutlined,
  InboxOutlined,
  MenuBookOutlined,
  PersonOutline,
  Refresh,
  ScheduleOutlined,
  Search,
  SendOutlined,
  StarBorderRounded,
  TableRowsOutlined,
  WarningAmberOutlined,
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

const STATUS_META = {
  Evaluated: { label: "Evaluated", color: "#047857", bg: "#d1fae5", border: "#6ee7b7" },
  Submitted: { label: "Submitted", color: "#0369a1", bg: "#e0f2fe", border: "#7dd3fc" },
  "Due Today": { label: "Due Today", color: "#b45309", bg: "#fef3c7", border: "#fcd34d" },
  Overdue: { label: "Overdue", color: "#b91c1c", bg: "#fee2e2", border: "#fca5a5" },
  Pending: { label: "Pending", color: "#6d28d9", bg: "#ede9fe", border: "#c4b5fd" },
};

const formatDate = (val) => {
  if (!val) return "—";
  const dt = new Date(val);
  if (Number.isNaN(dt.getTime())) return "—";
  return dt.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
};

const isImageUrl = (url = "", name = "") =>
  /\.(?:avif|bmp|gif|jpe?g|png|svg|webp)(?:$|[?#\s])/i.test(`${name} ${url}`) ||
  /^data:image\//i.test(String(url || ""));

const authHeaders = (isMultipart = false) => {
  const token = localStorage.getItem("token") || "";
  const headers = {
    Authorization: token.startsWith("Bearer ") ? token : `Bearer ${token}`,
  };
  if (isMultipart) headers["Content-Type"] = "multipart/form-data";
  return headers;
};

const getDueLabel = (daysRemaining, submissionStatus) => {
  if (submissionStatus === "Evaluated") return "Graded";
  if (submissionStatus === "Submitted") return "Turned in";
  if (daysRemaining === null || daysRemaining === undefined) return "";
  if (daysRemaining < 0) return `${Math.abs(daysRemaining)}d overdue`;
  if (daysRemaining === 0) return "Due today";
  if (daysRemaining === 1) return "Due tomorrow";
  return `${daysRemaining}d left`;
};

export default function MyHomeworkView() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [payload, setPayload] = useState(null);

  const [dateFilter, setDateFilter] = useState("");
  const [subjectFilter, setSubjectFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState("cards");

  const [submitTarget, setSubmitTarget] = useState(null);
  const [submissionText, setSubmissionText] = useState("");
  const [attachmentUrl, setAttachmentUrl] = useState("");
  const [attachmentFile, setAttachmentFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const [imagePreview, setImagePreview] = useState(null);
  const [toast, setToast] = useState({ open: false, message: "", severity: "success" });

  const fetchHomework = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await axios.get(`${baseUrl}/homework/my`, {
        headers: authHeaders(false),
      });
      if (res.data?.success) {
        setPayload(res.data.data || null);
      } else {
        setError(res.data?.message || "Unable to load homework assignments.");
      }
    } catch (err) {
      setError(err?.response?.data?.message || err?.message || "Failed to load homework.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchHomework();
  }, [fetchHomework]);

  const student = payload?.student || {};
  const summary = useMemo(() => payload?.summary || {}, [payload]);
  const subjects = useMemo(() => payload?.subjects || [], [payload]);
  const allAssignments = useMemo(() => payload?.assignments || [], [payload]);

  const filteredAssignments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allAssignments.filter((hw) => {
      if (dateFilter && hw.homeworkDateYmd !== dateFilter && hw.submissionDateYmd !== dateFilter) {
        return false;
      }
      if (subjectFilter !== "All") {
        const matchesId = hw.subject?.id === subjectFilter;
        const matchesName = hw.subject?.name === subjectFilter;
        if (!matchesId && !matchesName) return false;
      }
      if (statusFilter !== "All" && hw.submissionStatus !== statusFilter) {
        return false;
      }
      if (q) {
        const haystack = [hw.title, hw.description, hw.subject?.name, hw.teacherName, hw.submissionStatus]
          .map((v) => String(v || "").toLowerCase())
          .join(" ");
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [allAssignments, dateFilter, subjectFilter, statusFilter, searchQuery]);

  const openSubmitDialog = (hw) => {
    setSubmitTarget(hw);
    setSubmissionText(hw.studentSubmission?.submissionText || "");
    setAttachmentUrl(hw.studentSubmission?.attachment || "");
    setAttachmentFile(null);
    setSubmitError("");
  };

  const closeSubmitDialog = () => {
    if (submitting) return;
    setSubmitTarget(null);
    setSubmissionText("");
    setAttachmentUrl("");
    setAttachmentFile(null);
    setSubmitError("");
  };

  const handleFileChange = (event) => {
    const file = event.target.files?.[0] || null;
    if (!file) {
      setAttachmentFile(null);
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setSubmitError("Attachment file must be 5 MB or smaller.");
      event.target.value = "";
      return;
    }
    setSubmitError("");
    setAttachmentFile(file);
  };

  const handleSubmitHomework = async (event) => {
    event.preventDefault();
    if (!submitTarget) return;
    if (!submissionText.trim() && !attachmentUrl.trim() && !attachmentFile) {
      setSubmitError("Please write your answer, add a link, or upload a file.");
      return;
    }
    setSubmitting(true);
    setSubmitError("");
    try {
      let res;
      if (attachmentFile) {
        const formData = new FormData();
        formData.append("homeworkId", submitTarget.id);
        formData.append("submission_text", submissionText.trim());
        formData.append("attachmentFile", attachmentFile);
        res = await axios.post(`${baseUrl}/homework/my/submit`, formData, {
          headers: authHeaders(true),
        });
      } else {
        res = await axios.post(
          `${baseUrl}/homework/my/submit`,
          {
            homeworkId: submitTarget.id,
            submission_text: submissionText.trim(),
            attachment: attachmentUrl.trim(),
          },
          { headers: authHeaders(false) }
        );
      }

      if (res.data?.success) {
        setToast({
          open: true,
          message: res.data.message || "Homework submitted successfully!",
          severity: "success",
        });
        setSubmitTarget(null);
        setSubmissionText("");
        setAttachmentUrl("");
        setAttachmentFile(null);
        fetchHomework();
      } else {
        setSubmitError(res.data?.message || "Unable to submit homework.");
      }
    } catch (err) {
      setSubmitError(err?.response?.data?.message || err?.message || "Failed to submit homework.");
    } finally {
      setSubmitting(false);
    }
  };

  const kpiCards = [
    {
      label: "TOTAL ASSIGNMENTS",
      value: summary.total || 0,
      sub: subjects.length > 0 ? `${subjects.length} subject${subjects.length > 1 ? "s" : ""}` : "No homework yet",
      icon: AssignmentOutlined,
      color: "#4f46e5",
      bg: "linear-gradient(135deg, #eef2ff 0%, #e0e7ff 100%)",
      border: "#c7d2fe",
    },
    {
      label: "PENDING / DUE TODAY",
      value: (summary.pending || 0) + (summary.dueToday || 0),
      sub: summary.dueToday > 0 ? `${summary.dueToday} due today` : `${summary.upcoming || 0} upcoming`,
      icon: ScheduleOutlined,
      color: "#ea580c",
      bg: "linear-gradient(135deg, #fff7ed 0%, #ffedd5 100%)",
      border: "#fed7aa",
    },
    {
      label: "SUBMITTED / GRADED",
      value: (summary.submitted || 0) + (summary.evaluated || 0),
      sub: summary.evaluated > 0 ? `${summary.evaluated} evaluated` : `${summary.submitted || 0} awaiting review`,
      icon: CheckCircleOutline,
      color: "#059669",
      bg: "linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%)",
      border: "#a7f3d0",
    },
    {
      label: "OVERDUE",
      value: summary.overdue || 0,
      sub: summary.overdue > 0 ? "Needs urgent submission" : "All caught up!",
      icon: WarningAmberOutlined,
      color: summary.overdue > 0 ? "#e11d48" : "#0284c7",
      bg: summary.overdue > 0
        ? "linear-gradient(135deg, #fff1f2 0%, #ffe4e6 100%)"
        : "linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%)",
      border: summary.overdue > 0 ? "#fecdd3" : "#bae6fd",
    },
  ];

  const hasActiveFilters = Boolean(dateFilter || subjectFilter !== "All" || statusFilter !== "All" || searchQuery.trim());

  const clearFilters = () => {
    setDateFilter("");
    setSubjectFilter("All");
    setStatusFilter("All");
    setSearchQuery("");
  };

  return (
    <Box sx={{ p: { xs: 1.5, md: 2.5 }, maxWidth: 1400, mx: "auto" }}>
      {/* Breadcrumb matching screenshot */}
      <Stack direction="row" spacing={0.75} alignItems="center" sx={{ mb: 1.5 }}>
        <Typography
          sx={{ fontSize: 12.5, color: "#64748b", cursor: "pointer", "&:hover": { color: "#4f46e5" } }}
          onClick={() => navigate("/school")}
        >
          Home
        </Typography>
        <Typography sx={{ fontSize: 12.5, color: "#94a3b8" }}>/</Typography>
        <Typography sx={{ fontSize: 12.5, color: "#64748b" }}>Academic</Typography>
        <Typography sx={{ fontSize: 12.5, color: "#94a3b8" }}>/</Typography>
        <Typography sx={{ fontSize: 12.5, fontWeight: 700, color: "#1e293b" }}>Homework</Typography>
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
              {student.name ? student.name.charAt(0).toUpperCase() : <MenuBookOutlined />}
            </Avatar>
            <Box>
              <Typography variant="h5" sx={{ fontWeight: 800, fontSize: { xs: 20, md: 24 }, letterSpacing: "-0.02em" }}>
                My Homework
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
            onClick={fetchHomework}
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

      {/* Main Homework Card matching screenshot */}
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
          {/* Card Header */}
          <Stack
            direction={{ xs: "column", sm: "row" }}
            justifyContent="space-between"
            alignItems={{ xs: "flex-start", sm: "center" }}
            spacing={1.5}
            sx={{ mb: 1.5 }}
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
                <MenuBookOutlined sx={{ fontSize: 19 }} />
              </Box>
              <Typography sx={{ fontSize: 17, fontWeight: 800, color: "#ea580c", letterSpacing: "-0.01em" }}>
                Homework
              </Typography>
            </Stack>

            <Stack direction="row" spacing={1.25} alignItems="center" flexWrap="wrap" useFlexGap>
              <Typography sx={{ fontSize: 12.5, color: "#64748b", fontWeight: 600 }}>
                {filteredAssignments.length} assignment{filteredAssignments.length === 1 ? "" : "s"}
              </Typography>
              <TextField
                size="small"
                type="date"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                InputLabelProps={{ shrink: true }}
                inputProps={{ "aria-label": "Filter by date" }}
                placeholder="Filter by date"
                InputProps={{
                  endAdornment: dateFilter ? (
                    <InputAdornment position="end">
                      <IconButton size="small" onClick={() => setDateFilter("")} aria-label="Clear date filter">
                        <Close sx={{ fontSize: 14 }} />
                      </IconButton>
                    </InputAdornment>
                  ) : null,
                }}
                sx={{
                  minWidth: 165,
                  "& .MuiOutlinedInput-root": { borderRadius: R_CTRL, fontSize: 12.5, bgcolor: "#fafbff" },
                }}
              />
            </Stack>
          </Stack>

          {/* Extra Filters when assignments exist */}
          {allAssignments.length > 0 && (
            <Stack
              direction={{ xs: "column", md: "row" }}
              spacing={1.25}
              alignItems={{ xs: "stretch", md: "center" }}
              justifyContent="space-between"
              sx={{ mb: 2, p: 1.25, bgcolor: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: R_CTRL }}
            >
              <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap>
                {["All", "Pending", "Due Today", "Overdue", "Submitted", "Evaluated"].map((st) => {
                  const active = statusFilter === st;
                  const meta = STATUS_META[st] || { color: "#4f46e5", bg: "#eef2ff", border: "#c7d2fe" };
                  return (
                    <Chip
                      key={st}
                      size="small"
                      clickable
                      label={st}
                      onClick={() => setStatusFilter(st)}
                      sx={{
                        height: 24,
                        borderRadius: R_CTRL,
                        fontSize: 11.5,
                        fontWeight: 700,
                        bgcolor: active ? meta.color : "#fff",
                        color: active ? "#fff" : "#475569",
                        border: `1px solid ${active ? meta.color : "#cbd5e1"}`,
                        "&:hover": { bgcolor: active ? meta.color : meta.bg },
                      }}
                    />
                  );
                })}
              </Stack>

              <Stack direction={{ xs: "column", sm: "row" }} spacing={1} alignItems={{ xs: "stretch", sm: "center" }}>
                <TextField
                  size="small"
                  select
                  label="Subject"
                  value={subjectFilter}
                  onChange={(e) => setSubjectFilter(e.target.value)}
                  sx={{ minWidth: 140, "& .MuiOutlinedInput-root": { borderRadius: R_CTRL, fontSize: 12.5, bgcolor: "#fff" } }}
                >
                  <MenuItem value="All">All Subjects</MenuItem>
                  {subjects.map((sub) => (
                    <MenuItem key={sub.id || sub.name} value={sub.id || sub.name}>
                      {sub.name}
                    </MenuItem>
                  ))}
                </TextField>

                <TextField
                  size="small"
                  placeholder="Search title, teacher..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Search sx={{ fontSize: 16, color: "#94a3b8" }} />
                      </InputAdornment>
                    ),
                  }}
                  sx={{ minWidth: 185, "& .MuiOutlinedInput-root": { borderRadius: R_CTRL, fontSize: 12.5, bgcolor: "#fff" } }}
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
                  <ToggleButton value="cards" aria-label="Cards View">
                    <GridViewOutlined sx={{ fontSize: 17 }} />
                  </ToggleButton>
                  <ToggleButton value="table" aria-label="Table View">
                    <TableRowsOutlined sx={{ fontSize: 17 }} />
                  </ToggleButton>
                </ToggleButtonGroup>
              </Stack>
            </Stack>
          )}

          <Divider sx={{ mb: 2, borderColor: "#f1f5f9" }} />

          {loading ? (
            <Stack alignItems="center" justifyContent="center" spacing={1.5} sx={{ py: 8 }}>
              <CircularProgress size={34} sx={{ color: "#ea580c" }} />
              <Typography sx={{ fontSize: 13, color: "#64748b", fontWeight: 500 }}>
                Loading your homework assignments from database...
              </Typography>
            </Stack>
          ) : filteredAssignments.length === 0 ? (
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
                No homework assigned
              </Typography>
              <Typography sx={{ fontSize: 12.5, color: "#94a3b8", maxWidth: 420 }}>
                {allAssignments.length === 0
                  ? "Any homework assigned by your teachers will appear here automatically with due dates and attachments."
                  : "No homework assignments match your current date, subject, status, or search filters."}
              </Typography>
              {hasActiveFilters && (
                <Button
                  size="small"
                  variant="outlined"
                  onClick={clearFilters}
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
                  <TableRow sx={{ background: "linear-gradient(90deg, #fff7ed 0%, #eef2ff 55%, #ecfdf5 100%)" }}>
                    {["Title", "Subject", "Teacher", "Assigned", "Due Date", "Marks", "Status", "Action"].map((h) => (
                      <TableCell key={h} sx={{ fontWeight: 800, fontSize: 11.5, color: "#334155", whiteSpace: "nowrap", py: 1.25 }}>
                        {h}
                      </TableCell>
                    ))}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredAssignments.map((hw) => {
                    const st = STATUS_META[hw.submissionStatus] || STATUS_META.Pending;
                    const dueLbl = getDueLabel(hw.daysRemaining, hw.submissionStatus);
                    return (
                      <TableRow key={hw.id} hover>
                        <TableCell sx={{ fontWeight: 700, fontSize: 12.5, color: "#0f172a", maxWidth: 260 }}>
                          {hw.title}
                          {hw.description && (
                            <Typography noWrap sx={{ fontSize: 11, color: "#64748b", maxWidth: 240 }}>
                              {hw.description}
                            </Typography>
                          )}
                        </TableCell>
                        <TableCell>
                          <Chip
                            size="small"
                            label={hw.subject?.name || "General"}
                            sx={{ height: 22, borderRadius: R_CTRL, fontSize: 11, fontWeight: 700, bgcolor: "#eef2ff", color: "#4f46e5", border: "1px solid #c7d2fe" }}
                          />
                        </TableCell>
                        <TableCell sx={{ fontSize: 12, color: "#475569" }}>{hw.teacherName || "—"}</TableCell>
                        <TableCell sx={{ fontSize: 12, color: "#475569", whiteSpace: "nowrap" }}>{formatDate(hw.homeworkDate)}</TableCell>
                        <TableCell sx={{ fontSize: 12, whiteSpace: "nowrap" }}>
                          <Typography sx={{ fontSize: 12, fontWeight: 600, color: "#1e293b" }}>
                            {formatDate(hw.submissionDate)}
                          </Typography>
                          {dueLbl && (
                            <Typography sx={{ fontSize: 10.5, fontWeight: 700, color: st.color }}>
                              {dueLbl}
                            </Typography>
                          )}
                        </TableCell>
                        <TableCell sx={{ fontSize: 12, fontWeight: 700, color: "#d97706" }}>
                          {hw.submissionStatus === "Evaluated"
                            ? `${hw.studentSubmission?.marks ?? 0}/${hw.studentSubmission?.maxMarks ?? (hw.marks || 100)}`
                            : hw.marks > 0 ? hw.marks : "—"}
                        </TableCell>
                        <TableCell>
                          <Chip
                            size="small"
                            label={st.label}
                            sx={{ height: 22, borderRadius: R_CTRL, fontWeight: 800, fontSize: 11, color: st.color, bgcolor: st.bg, border: `1px solid ${st.border}` }}
                          />
                        </TableCell>
                        <TableCell>
                          <Button
                            size="small"
                            variant={hw.submissionStatus === "Evaluated" ? "outlined" : "contained"}
                            onClick={() => openSubmitDialog(hw)}
                            disabled={hw.submissionStatus === "Evaluated"}
                            sx={{
                              borderRadius: R_CTRL,
                              textTransform: "none",
                              fontSize: 11,
                              fontWeight: 700,
                              py: 0.35,
                              ...(hw.submissionStatus !== "Evaluated"
                                ? { background: "linear-gradient(90deg, #4f46e5, #7c3aed)" }
                                : {}),
                            }}
                          >
                            {hw.submissionStatus === "Evaluated"
                              ? "Evaluated"
                              : hw.studentSubmission
                                ? "Update"
                                : "Submit"}
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </TableContainer>
          ) : (
            <Grid container spacing={2}>
              {filteredAssignments.map((hw, idx) => {
                const accent = ACCENT_PALETTE[idx % ACCENT_PALETTE.length];
                const st = STATUS_META[hw.submissionStatus] || STATUS_META.Pending;
                const dueLbl = getDueLabel(hw.daysRemaining, hw.submissionStatus);
                const imgAttach = isImageUrl(hw.attachment, hw.attachmentName);

                return (
                  <Grid item xs={12} md={6} key={hw.id}>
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
                              <Chip
                                size="small"
                                label={hw.subject?.name || "General"}
                                sx={{ height: 20, borderRadius: R_CTRL, fontSize: 10.5, fontWeight: 800, bgcolor: "#fff", color: accent.main, border: `1px solid ${accent.border}` }}
                              />
                              {hw.marks > 0 && (
                                <Chip
                                  size="small"
                                  icon={<StarBorderRounded sx={{ fontSize: "13px !important", color: "#d97706 !important" }} />}
                                  label={`${hw.marks} Marks`}
                                  sx={{ height: 20, borderRadius: R_CTRL, fontSize: 10.5, fontWeight: 700, bgcolor: "#fffbeb", color: "#b45309", border: "1px solid #fcd34d" }}
                                />
                              )}
                            </Stack>
                            <Typography sx={{ fontSize: 15, fontWeight: 800, color: "#0f172a", lineHeight: 1.3 }}>
                              {hw.title}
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
                        <Typography sx={{ fontSize: 12.5, color: "#334155", lineHeight: 1.55, whiteSpace: "pre-line", mb: 1.5 }}>
                          {hw.description || "No description provided."}
                        </Typography>

                        {/* Meta row */}
                        <Stack direction="row" spacing={1.5} flexWrap="wrap" useFlexGap sx={{ mb: 1.5 }}>
                          <Stack direction="row" spacing={0.5} alignItems="center">
                            <PersonOutline sx={{ fontSize: 15, color: "#64748b" }} />
                            <Typography sx={{ fontSize: 11.5, color: "#475569", fontWeight: 600 }}>
                              {hw.teacherName || "Teacher"}
                            </Typography>
                          </Stack>
                          <Stack direction="row" spacing={0.5} alignItems="center">
                            <CalendarTodayOutlined sx={{ fontSize: 14, color: "#4f46e5" }} />
                            <Typography sx={{ fontSize: 11.5, color: "#475569" }}>
                              Assigned: <b>{formatDate(hw.homeworkDate)}</b>
                            </Typography>
                          </Stack>
                          <Stack direction="row" spacing={0.5} alignItems="center">
                            <ScheduleOutlined sx={{ fontSize: 15, color: st.color }} />
                            <Typography sx={{ fontSize: 11.5, color: "#475569" }}>
                              Due: <b>{formatDate(hw.submissionDate)}</b>
                              {dueLbl ? <Box component="span" sx={{ color: st.color, fontWeight: 700, ml: 0.5 }}>({dueLbl})</Box> : null}
                            </Typography>
                          </Stack>
                        </Stack>

                        {/* Attachment */}
                        {hw.attachment && (
                          <Box sx={{ mb: 1.5 }}>
                            {imgAttach ? (
                              <Button
                                size="small"
                                variant="outlined"
                                startIcon={<AttachFileOutlined sx={{ fontSize: 15 }} />}
                                onClick={() => setImagePreview({ src: hw.attachment, name: hw.attachmentName || hw.title })}
                                sx={{ borderRadius: R_CTRL, textTransform: "none", fontSize: 11.5, fontWeight: 700, borderColor: accent.border, color: accent.main }}
                              >
                                View Attachment ({hw.attachmentName || "Image"})
                              </Button>
                            ) : (
                              <Button
                                size="small"
                                variant="outlined"
                                component="a"
                                href={hw.attachment}
                                target="_blank"
                                rel="noopener noreferrer"
                                startIcon={<AttachFileOutlined sx={{ fontSize: 15 }} />}
                                sx={{ borderRadius: R_CTRL, textTransform: "none", fontSize: 11.5, fontWeight: 700, borderColor: accent.border, color: accent.main }}
                              >
                                Open Attachment ({hw.attachmentName || "File"})
                              </Button>
                            )}
                          </Box>
                        )}

                        {/* Student submission / evaluation box */}
                        {hw.studentSubmission && (
                          <Box
                            sx={{
                              mb: 1.5,
                              p: 1.25,
                              borderRadius: R_CTRL,
                              bgcolor: hw.submissionStatus === "Evaluated" ? "#ecfdf5" : "#f0f9ff",
                              border: `1px solid ${hw.submissionStatus === "Evaluated" ? "#a7f3d0" : "#bae6fd"}`,
                            }}
                          >
                            <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 0.4 }}>
                              <Typography sx={{ fontSize: 10.5, fontWeight: 800, color: hw.submissionStatus === "Evaluated" ? "#047857" : "#0369a1", textTransform: "uppercase" }}>
                                {hw.submissionStatus === "Evaluated" ? "Teacher Evaluation" : "Your Submission"}
                              </Typography>
                              <Typography sx={{ fontSize: 10.5, color: "#64748b" }}>
                                {formatDate(hw.studentSubmission.submittedDate)}
                              </Typography>
                            </Stack>
                            {hw.studentSubmission.submissionText && (
                              <Typography sx={{ fontSize: 12, color: "#1e293b", mb: 0.4 }}>
                                {hw.studentSubmission.submissionText}
                              </Typography>
                            )}
                            {hw.studentSubmission.attachment && (
                              <Typography
                                component="a"
                                href={hw.studentSubmission.attachment}
                                target="_blank"
                                rel="noopener noreferrer"
                                sx={{ fontSize: 11.5, fontWeight: 700, color: "#0284c7", textDecoration: "none", "&:hover": { textDecoration: "underline" } }}
                              >
                                View submitted file/link
                              </Typography>
                            )}
                            {hw.submissionStatus === "Evaluated" && (
                              <Box sx={{ mt: 0.75, pt: 0.75, borderTop: "1px dashed #6ee7b7" }}>
                                <Typography sx={{ fontSize: 12, fontWeight: 800, color: "#047857" }}>
                                  Score: {hw.studentSubmission.marks} / {hw.studentSubmission.maxMarks}
                                </Typography>
                                {hw.studentSubmission.remarks && (
                                  <Typography sx={{ fontSize: 11.5, color: "#334155", mt: 0.25 }}>
                                    Remark: {hw.studentSubmission.remarks}
                                  </Typography>
                                )}
                              </Box>
                            )}
                          </Box>
                        )}

                        <Box sx={{ mt: "auto", pt: 0.5 }}>
                          {hw.submissionStatus === "Evaluated" ? (
                            <Chip
                              size="small"
                              icon={<CheckCircleOutline sx={{ fontSize: "15px !important" }} />}
                              label="Completed & Evaluated"
                              sx={{ borderRadius: R_CTRL, fontWeight: 700, fontSize: 11.5, bgcolor: "#d1fae5", color: "#047857", border: "1px solid #6ee7b7" }}
                            />
                          ) : (
                            <Tooltip title={hw.studentSubmission ? "Edit your answer or attach a new file" : "Submit your homework answer"}>
                              <Button
                                size="small"
                                variant="contained"
                                startIcon={<SendOutlined sx={{ fontSize: 14 }} />}
                                onClick={() => openSubmitDialog(hw)}
                                sx={{
                                  borderRadius: R_CTRL,
                                  textTransform: "none",
                                  fontWeight: 700,
                                  fontSize: 12,
                                  background: accent.grad,
                                  boxShadow: "none",
                                  "&:hover": { filter: "brightness(1.06)", boxShadow: `0 6px 14px ${alpha(accent.main, 0.28)}` },
                                }}
                              >
                                {hw.studentSubmission ? "Update Submission" : "Submit Homework"}
                              </Button>
                            </Tooltip>
                          )}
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

      {/* Submit Homework Dialog */}
      <Dialog
        open={Boolean(submitTarget)}
        onClose={closeSubmitDialog}
        maxWidth="sm"
        fullWidth
        PaperProps={{ sx: { borderRadius: R_MAIN } }}
      >
        <Box component="form" onSubmit={handleSubmitHomework}>
          <DialogTitle sx={{ py: 1.5, px: 2.5, bgcolor: "#eef2ff", borderBottom: "1px solid #c7d2fe" }}>
            <Stack direction="row" justifyContent="space-between" alignItems="center">
              <Stack direction="row" spacing={1} alignItems="center">
                <SendOutlined sx={{ fontSize: 19, color: "#4f46e5" }} />
                <Typography sx={{ fontWeight: 800, fontSize: 16, color: "#1e293b" }}>
                  {submitTarget?.studentSubmission ? "Update Homework Submission" : "Submit Homework"}
                </Typography>
              </Stack>
              <IconButton size="small" onClick={closeSubmitDialog} disabled={submitting}>
                <Close fontSize="small" />
              </IconButton>
            </Stack>
          </DialogTitle>
          <DialogContent sx={{ p: 2.5 }}>
            {submitTarget && (
              <Box sx={{ mb: 2, p: 1.25, borderRadius: R_CTRL, bgcolor: "#fff7ed", border: "1px solid #fed7aa" }}>
                <Typography sx={{ fontSize: 13.5, fontWeight: 800, color: "#0f172a" }}>
                  {submitTarget.title}
                </Typography>
                <Typography sx={{ fontSize: 11.5, color: "#9a3412", mt: 0.25 }}>
                  {submitTarget.subject?.name || "General"} • Due: {formatDate(submitTarget.submissionDate)}
                </Typography>
              </Box>
            )}

            {submitError && (
              <Alert severity="error" sx={{ mb: 1.75, borderRadius: R_CTRL }}>
                {submitError}
              </Alert>
            )}

            <Stack spacing={1.75}>
              <TextField
                label="Your Answer / Notes"
                multiline
                minRows={4}
                fullWidth
                value={submissionText}
                onChange={(e) => setSubmissionText(e.target.value)}
                placeholder="Write your homework answer or summary here..."
                sx={{ "& .MuiOutlinedInput-root": { borderRadius: R_CTRL, fontSize: 13 } }}
              />

              <Box>
                <Typography sx={{ fontSize: 12, fontWeight: 700, color: "#334155", mb: 0.75 }}>
                  Attach File (optional — max 5 MB)
                </Typography>
                <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
                  <Button
                    component="label"
                    size="small"
                    variant="outlined"
                    startIcon={<CloudUploadOutlined />}
                    sx={{ borderRadius: R_CTRL, textTransform: "none", fontWeight: 700 }}
                  >
                    Upload File
                    <input
                      type="file"
                      hidden
                      accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.ppt,.pptx,.txt,.xls,.xlsx,.csv,.zip"
                      onChange={handleFileChange}
                    />
                  </Button>
                  {attachmentFile && (
                    <Chip
                      size="small"
                      label={attachmentFile.name}
                      onDelete={() => setAttachmentFile(null)}
                      sx={{ borderRadius: R_CTRL, fontWeight: 600 }}
                    />
                  )}
                </Stack>
              </Box>

              <TextField
                label="Or Attachment Link (HTTP/HTTPS URL)"
                fullWidth
                size="small"
                value={attachmentUrl}
                onChange={(e) => setAttachmentUrl(e.target.value)}
                disabled={Boolean(attachmentFile)}
                placeholder="https://drive.google.com/..."
                sx={{ "& .MuiOutlinedInput-root": { borderRadius: R_CTRL, fontSize: 12.5 } }}
              />
            </Stack>
          </DialogContent>
          <DialogActions sx={{ px: 2.5, py: 1.5, borderTop: "1px solid #e2e8f0" }}>
            <Button onClick={closeSubmitDialog} disabled={submitting} sx={{ borderRadius: R_CTRL, textTransform: "none", fontWeight: 600 }}>
              Cancel
            </Button>
            <Button
              type="submit"
              variant="contained"
              disabled={submitting}
              startIcon={submitting ? <CircularProgress size={15} color="inherit" /> : <SendOutlined sx={{ fontSize: 15 }} />}
              sx={{
                borderRadius: R_CTRL,
                textTransform: "none",
                fontWeight: 700,
                background: "linear-gradient(90deg, #4f46e5, #7c3aed)",
              }}
            >
              {submitting ? "Submitting..." : submitTarget?.studentSubmission ? "Update Submission" : "Submit Homework"}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>

      {/* Image Lightbox */}
      <Dialog
        fullScreen
        open={Boolean(imagePreview)}
        onClose={() => setImagePreview(null)}
        PaperProps={{ sx: { bgcolor: "rgba(15, 23, 42, 0.96)", color: "#fff" } }}
      >
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            px: 2.5,
            py: 1.5,
            borderBottom: "1px solid rgba(255,255,255,0.12)",
          }}
        >
          <Typography sx={{ fontSize: 14, fontWeight: 700 }} noWrap>
            {imagePreview?.name || "Homework Attachment"}
          </Typography>
          <IconButton
            aria-label="Close preview"
            onClick={() => setImagePreview(null)}
            sx={{ color: "#fff", bgcolor: "rgba(255,255,255,0.14)", "&:hover": { bgcolor: "rgba(255,255,255,0.24)" } }}
          >
            <Close />
          </IconButton>
        </Box>
        <Box
          onClick={() => setImagePreview(null)}
          sx={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", p: 2, overflow: "auto" }}
        >
          {imagePreview?.src && (
            <Box
              component="img"
              src={imagePreview.src}
              alt={imagePreview.name || "Homework attachment"}
              onClick={(e) => e.stopPropagation()}
              sx={{ maxWidth: "100%", maxHeight: "calc(100vh - 88px)", objectFit: "contain", borderRadius: R_CTRL }}
            />
          )}
        </Box>
      </Dialog>

      <Snackbar
        open={toast.open}
        autoHideDuration={4000}
        onClose={() => setToast((prev) => ({ ...prev, open: false }))}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert
          severity={toast.severity}
          variant="filled"
          sx={{ borderRadius: R_CTRL }}
          onClose={() => setToast((prev) => ({ ...prev, open: false }))}
        >
          {toast.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}
