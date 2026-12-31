import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import {
  Alert,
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
  Grid,
  IconButton,
  Snackbar,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import {
  Add as AddIcon,
  CalendarMonthOutlined,
  CancelOutlined,
  CheckCircleOutline,
  Close as CloseIcon,
  DeleteOutline,
  InboxOutlined,
  LogoutOutlined,
  Refresh,
  ScheduleOutlined,
} from "@mui/icons-material";
import { baseUrl } from "../../../environment";

const pad2 = (n) => String(Number(n || 0)).padStart(2, "0");

const formatDate = (iso) => {
  if (!iso) return "-";
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return "-";
  return dt.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
};

const calcDays = (from, to) => {
  if (!from || !to) return 0;
  const fd = new Date(`${from}T00:00:00`);
  const td = new Date(`${to}T00:00:00`);
  if (Number.isNaN(fd.getTime()) || Number.isNaN(td.getTime()) || td < fd) return 0;
  return Math.max(1, Math.round((td - fd) / (1000 * 60 * 60 * 24)) + 1);
};

const LEAVE_TYPES = [
  { value: "General", color: "#4f46e5", bg: "#eef2ff" },
  { value: "Sick / Medical", color: "#e11d48", bg: "#fff1f2" },
  { value: "Family Function", color: "#9333ea", bg: "#faf5ff" },
  { value: "Out of Station", color: "#0284c7", bg: "#f0f9ff" },
  { value: "Personal", color: "#0d9488", bg: "#f0fdfa" },
];

const STATUS_META = {
  Pending: {
    color: "#d97706",
    bg: "#fffbeb",
    border: "#fde68a",
    gradient: "linear-gradient(135deg, #f59e0b 0%, #f97316 100%)",
    shadow: "rgba(249, 115, 22, 0.28)",
    icon: ScheduleOutlined,
  },
  Approved: {
    color: "#059669",
    bg: "#ecfdf5",
    border: "#a7f3d0",
    gradient: "linear-gradient(135deg, #059669 0%, #14b8a6 100%)",
    shadow: "rgba(5, 150, 105, 0.28)",
    icon: CheckCircleOutline,
  },
  Rejected: {
    color: "#e11d48",
    bg: "#fff1f2",
    border: "#fecdd3",
    gradient: "linear-gradient(135deg, #e11d48 0%, #f43f5e 100%)",
    shadow: "rgba(225, 29, 72, 0.28)",
    icon: CancelOutlined,
  },
};

const FILTER_TABS = [
  { key: "All", label: "All Applications", color: "#4f46e5" },
  { key: "Pending", label: "Pending", color: "#ea580c" },
  { key: "Approved", label: "Approved", color: "#059669" },
  { key: "Rejected", label: "Rejected", color: "#e11d48" },
];

const authHeaders = () => {
  const token = localStorage.getItem("token");
  return {
    Authorization: token?.startsWith("Bearer ") ? token : `Bearer ${token || ""}`,
  };
};

export default function StudentLeaveApplicationsView() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [leaves, setLeaves] = useState([]);
  const [activeFilter, setActiveFilter] = useState("All");

  const [modalOpen, setModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [cancellingId, setCancellingId] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [leaveType, setLeaveType] = useState("General");
  const [reason, setReason] = useState("");
  const [toast, setToast] = useState({ open: false, severity: "success", text: "" });

  const loadLeaves = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    setLoadError("");
    try {
      const res = await axios.get(`${baseUrl}/student-info/student-leave/records`, {
        params: { limit: 100 },
        headers: authHeaders(),
      });
      if (res.data?.success) {
        const payload = res.data.data;
        const list = Array.isArray(payload)
          ? payload
          : Array.isArray(payload?.records)
            ? payload.records
            : [];
        setLeaves(list);
      } else {
        setLoadError(res.data?.message || "Unable to load leave applications.");
      }
    } catch (err) {
      setLeaves([]);
      setLoadError(err.response?.data?.message || "Unable to load leave applications from server.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadLeaves(false);
  }, [loadLeaves]);

  const counts = useMemo(() => {
    let pending = 0;
    let approved = 0;
    let rejected = 0;
    let totalDays = 0;
    for (const l of leaves) {
      const st = String(l.status || "Pending").toLowerCase();
      if (st === "approved") {
        approved += 1;
        totalDays += Number(l.days || 1);
      } else if (st === "rejected") {
        rejected += 1;
      } else {
        pending += 1;
      }
    }
    return { pending, approved, rejected, totalDays };
  }, [leaves]);

  const filteredLeaves = useMemo(() => {
    if (activeFilter === "All") return leaves;
    return leaves.filter((l) => String(l.status || "Pending").toLowerCase() === activeFilter.toLowerCase());
  }, [leaves, activeFilter]);

  const previewDays = calcDays(fromDate, toDate);

  const resetModal = () => {
    setFromDate("");
    setToDate("");
    setLeaveType("General");
    setReason("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!fromDate || !toDate || !reason.trim()) {
      setToast({ open: true, severity: "warning", text: "Please fill From Date, To Date, and Reason." });
      return;
    }
    if (toDate < fromDate) {
      setToast({ open: true, severity: "warning", text: "To Date must be on or after From Date." });
      return;
    }

    setSubmitting(true);
    try {
      const res = await axios.post(
        `${baseUrl}/student-info/student-leave/apply`,
        {
          from_date: fromDate,
          to_date: toDate,
          leave_type: leaveType,
          reason: reason.trim(),
        },
        { headers: authHeaders() }
      );
      if (res.data?.success) {
        setToast({ open: true, severity: "success", text: res.data.message || "Leave applied successfully!" });
        setModalOpen(false);
        resetModal();
        loadLeaves(true);
      }
    } catch (err) {
      setToast({
        open: true,
        severity: "error",
        text: err.response?.data?.message || "Unable to submit leave application.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancelLeave = async (leave) => {
    if (!leave?._id) return;
    setCancellingId(leave._id);
    try {
      const res = await axios.delete(`${baseUrl}/student-info/student-leave/${leave._id}`, {
        headers: authHeaders(),
      });
      if (res.data?.success) {
        setToast({ open: true, severity: "success", text: res.data.message || "Leave application cancelled." });
        loadLeaves(true);
      }
    } catch (err) {
      setToast({
        open: true,
        severity: "error",
        text: err.response?.data?.message || "Unable to cancel leave application.",
      });
    } finally {
      setCancellingId("");
    }
  };

  const summaryCards = [
    { key: "Pending", label: "PENDING", count: counts.pending, ...STATUS_META.Pending },
    { key: "Approved", label: "APPROVED", count: counts.approved, ...STATUS_META.Approved },
    { key: "Rejected", label: "REJECTED", count: counts.rejected, ...STATUS_META.Rejected },
  ];

  const getTypeStyle = (typeName) =>
    LEAVE_TYPES.find((t) => t.value.toLowerCase() === String(typeName || "").toLowerCase()) || LEAVE_TYPES[0];

  return (
    <Box
      sx={{
        p: { xs: 1.5, md: 2.5 },
        minHeight: "calc(100vh - 64px)",
        background: "linear-gradient(180deg, #fff7ed 0%, #fdf2f8 45%, #eff6ff 100%)",
      }}
    >
      {/* Multi-Colorful Hero Header */}
      <Card
        elevation={0}
        sx={{
          mb: 2.25,
          borderRadius: "6px",
          position: "relative",
          overflow: "hidden",
          color: "#fff",
          background: "linear-gradient(120deg, #7c3aed 0%, #ec4899 48%, #f97316 100%)",
          boxShadow: "0 12px 28px -12px rgba(236, 72, 153, 0.45)",
        }}
      >
        <Box sx={{ position: "absolute", right: -40, top: -50, width: 170, height: 170, borderRadius: "50%", bgcolor: "rgba(255,255,255,0.12)" }} />
        <Box sx={{ position: "absolute", right: 140, bottom: -65, width: 130, height: 130, borderRadius: "50%", bgcolor: "rgba(255,255,255,0.08)" }} />

        <CardContent sx={{ p: { xs: 2, md: 2.5 }, position: "relative" }}>
          <Stack
            direction={{ xs: "column", md: "row" }}
            justifyContent="space-between"
            alignItems={{ xs: "flex-start", md: "center" }}
            spacing={2}
          >
            <Stack direction="row" spacing={1.5} alignItems="center">
              <Box
                sx={{
                  width: 48,
                  height: 48,
                  borderRadius: "5px",
                  bgcolor: "rgba(255,255,255,0.2)",
                  border: "1px solid rgba(255,255,255,0.35)",
                  display: "grid",
                  placeItems: "center",
                }}
              >
                <LogoutOutlined sx={{ fontSize: 24, color: "#fff" }} />
              </Box>
              <Box>
                <Typography fontSize={10} fontWeight={700} sx={{ letterSpacing: 1.3, opacity: 0.88 }}>
                  ATTENDANCE &amp; LEAVE · STUDENT PORTAL
                </Typography>
                <Typography fontSize={{ xs: 19, md: 22 }} fontWeight={800} lineHeight={1.2}>
                  Leave Applications
                </Typography>
                <Typography fontSize={12} sx={{ opacity: 0.9, mt: 0.2 }}>
                  Apply for leave and track approval status in real time
                </Typography>
              </Box>
            </Stack>

            <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
              <Button
                size="small"
                variant="outlined"
                startIcon={<CalendarMonthOutlined sx={{ fontSize: 16 }} />}
                onClick={() => navigate("/school/attendance")}
                sx={{
                  borderRadius: "4px",
                  textTransform: "none",
                  fontSize: 12,
                  fontWeight: 700,
                  px: 1.75,
                  color: "#fff",
                  borderColor: "rgba(255,255,255,0.5)",
                  bgcolor: "rgba(255,255,255,0.12)",
                  "&:hover": { borderColor: "#fff", bgcolor: "rgba(255,255,255,0.24)" },
                }}
              >
                My Attendance
              </Button>
              <Tooltip title="Refresh">
                <IconButton
                  size="small"
                  onClick={() => loadLeaves(true)}
                  disabled={refreshing}
                  sx={{
                    color: "#fff",
                    bgcolor: "rgba(255,255,255,0.14)",
                    border: "1px solid rgba(255,255,255,0.4)",
                    borderRadius: "4px",
                    "&:hover": { bgcolor: "rgba(255,255,255,0.26)" },
                  }}
                >
                  <Refresh sx={{ fontSize: 18 }} />
                </IconButton>
              </Tooltip>
              <Button
                variant="contained"
                disableElevation
                startIcon={<AddIcon sx={{ fontSize: 17 }} />}
                onClick={() => setModalOpen(true)}
                sx={{
                  borderRadius: "4px",
                  textTransform: "none",
                  fontWeight: 800,
                  fontSize: 12.5,
                  px: 2.25,
                  py: 0.75,
                  bgcolor: "#fff",
                  color: "#7c3aed",
                  "&:hover": { bgcolor: "#fdf4ff", transform: "translateY(-1px)" },
                }}
              >
                Apply Leave
              </Button>
            </Stack>
          </Stack>
        </CardContent>
      </Card>

      {loadError ? (
        <Alert severity="error" sx={{ mb: 2, borderRadius: "4px", fontSize: 12.5 }}>
          {loadError}
        </Alert>
      ) : null}

      {/* 3 Colorful Gradient Summary Cards */}
      <Grid container spacing={2} sx={{ mb: 2.5 }}>
        {summaryCards.map((c) => {
          const Icon = c.icon;
          const active = activeFilter === c.key;
          return (
            <Grid item xs={12} sm={4} key={c.key}>
              <Card
                elevation={0}
                onClick={() => setActiveFilter((prev) => (prev === c.key ? "All" : c.key))}
                sx={{
                  cursor: "pointer",
                  borderRadius: "6px",
                  color: "#fff",
                  background: c.gradient,
                  boxShadow: `0 10px 22px -10px ${c.shadow}`,
                  outline: active ? "3px solid #1e293b" : "none",
                  outlineOffset: 2,
                  transition: "transform 0.16s ease, box-shadow 0.16s ease",
                  "&:hover": { transform: "translateY(-3px)", boxShadow: `0 14px 28px -10px ${c.shadow}` },
                }}
              >
                <CardContent sx={{ p: 2.25, "&:last-child": { pb: 2.25 }, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <Box>
                    <Box
                      sx={{
                        width: 34,
                        height: 34,
                        borderRadius: "4px",
                        bgcolor: "rgba(255,255,255,0.22)",
                        display: "grid",
                        placeItems: "center",
                        mb: 1,
                      }}
                    >
                      <Icon sx={{ fontSize: 19, color: "#fff" }} />
                    </Box>
                    <Typography fontSize={11} fontWeight={800} letterSpacing={0.9} sx={{ opacity: 0.94 }}>
                      {c.label}
                    </Typography>
                  </Box>
                  <Typography fontSize={36} fontWeight={800} lineHeight={1}>
                    {pad2(c.count)}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          );
        })}
      </Grid>

      {/* Applications Container */}
      <Card
        elevation={0}
        sx={{
          borderRadius: "6px",
          overflow: "hidden",
          border: "1px solid #e2e8f0",
          bgcolor: "#fff",
          boxShadow: "0 4px 18px -10px rgba(15,23,42,0.1)",
        }}
      >
        <Box sx={{ height: 4, background: "linear-gradient(90deg, #7c3aed, #ec4899, #f97316, #10b981)" }} />
        <CardContent sx={{ p: { xs: 2, md: 2.5 } }}>
          {/* Filter Bar */}
          <Stack
            direction={{ xs: "column", sm: "row" }}
            justifyContent="space-between"
            alignItems={{ xs: "flex-start", sm: "center" }}
            spacing={1.25}
            mb={2}
          >
            <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap>
              {FILTER_TABS.map((tab) => {
                const active = activeFilter === tab.key;
                return (
                  <Chip
                    key={tab.key}
                    clickable
                    label={tab.label}
                    onClick={() => setActiveFilter(tab.key)}
                    sx={{
                      height: 28,
                      fontSize: 11.5,
                      fontWeight: active ? 700 : 600,
                      borderRadius: "4px",
                      bgcolor: active ? tab.color : "#f1f5f9",
                      color: active ? "#fff" : "#475569",
                      "&:hover": { bgcolor: active ? tab.color : "#e2e8f0" },
                    }}
                  />
                );
              })}
            </Stack>
            <Chip
              size="small"
              label={`Approved Days: ${counts.totalDays}`}
              sx={{ bgcolor: "#ecfdf5", color: "#047857", fontWeight: 700, fontSize: 11 }}
            />
          </Stack>

          {loading ? (
            <Box sx={{ display: "flex", justifyContent: "center", py: 5 }}>
              <CircularProgress size={28} sx={{ color: "#7c3aed" }} />
            </Box>
          ) : filteredLeaves.length === 0 ? (
            <Box
              sx={{
                textAlign: "center",
                py: 6,
                borderRadius: "6px",
                background: "linear-gradient(135deg, #faf5ff 0%, #fff7ed 100%)",
                border: "1px dashed #cbd5e1",
              }}
            >
              <InboxOutlined sx={{ fontSize: 48, color: "#a78bfa", mb: 1 }} />
              <Typography fontSize={14} fontWeight={700} color="#334155">
                No leave applications
              </Typography>
              <Typography fontSize={12} color="#64748b" mt={0.35} mb={2}>
                {activeFilter === "All"
                  ? "Click \"Apply Leave\" whenever you need to submit a leave request."
                  : `You have no ${activeFilter.toLowerCase()} leave applications.`}
              </Typography>
              <Button
                variant="contained"
                disableElevation
                startIcon={<AddIcon sx={{ fontSize: 16 }} />}
                onClick={() => setModalOpen(true)}
                sx={{
                  borderRadius: "4px",
                  textTransform: "none",
                  fontWeight: 700,
                  fontSize: 12.5,
                  background: "linear-gradient(90deg, #7c3aed, #ec4899, #f97316)",
                }}
              >
                Apply for Leave
              </Button>
            </Box>
          ) : (
            <Stack spacing={1.25}>
              {filteredLeaves.map((l) => {
                const stKey = STATUS_META[l.status] ? l.status : "Pending";
                const meta = STATUS_META[stKey];
                const typeStyle = getTypeStyle(l.leave_type);
                const isPending = stKey === "Pending";
                return (
                  <Box
                    key={l._id}
                    sx={{
                      p: 2,
                      borderRadius: "4px",
                      border: `1px solid ${meta.border}`,
                      borderLeft: `5px solid ${meta.color}`,
                      bgcolor: "#fff",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: { xs: "flex-start", sm: "center" },
                      flexDirection: { xs: "column", sm: "row" },
                      gap: 1.5,
                      transition: "all 0.16s ease",
                      "&:hover": { bgcolor: meta.bg, transform: "translateX(2px)" },
                    }}
                  >
                    <Box sx={{ minWidth: 0, flex: 1 }}>
                      <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
                        <Typography fontSize={13.5} fontWeight={800} color="#1e293b">
                          {formatDate(l.from_date)} – {formatDate(l.to_date)}
                        </Typography>
                        <Chip
                          size="small"
                          label={`${l.days || 1} day${(l.days || 1) > 1 ? "s" : ""}`}
                          sx={{ height: 20, fontSize: 10.5, fontWeight: 700, bgcolor: "#f1f5f9", color: "#334155" }}
                        />
                        <Chip
                          size="small"
                          label={l.leave_type || "General"}
                          sx={{ height: 20, fontSize: 10.5, fontWeight: 700, bgcolor: typeStyle.bg, color: typeStyle.color }}
                        />
                      </Stack>
                      <Typography fontSize={12.5} color="#475569" mt={0.6}>
                        {l.reason}
                      </Typography>
                      <Stack direction="row" spacing={1.5} flexWrap="wrap" mt={0.6}>
                        <Typography fontSize={11} color="#94a3b8">
                          Applied on: {formatDate(l.appliedOn || l.createdAt)}
                        </Typography>
                        {l.remarks ? (
                          <Typography fontSize={11} fontWeight={600} color={meta.color}>
                            Remark: {l.remarks}
                          </Typography>
                        ) : null}
                      </Stack>
                    </Box>

                    <Stack direction="row" spacing={1} alignItems="center">
                      <Chip
                        size="small"
                        label={stKey}
                        sx={{
                          height: 25,
                          minWidth: 82,
                          fontSize: 11.5,
                          fontWeight: 700,
                          borderRadius: "4px",
                          color: "#fff",
                          background: meta.gradient,
                        }}
                      />
                      {isPending ? (
                        <Tooltip title="Cancel pending leave">
                          <IconButton
                            size="small"
                            disabled={cancellingId === l._id}
                            onClick={() => handleCancelLeave(l)}
                            sx={{
                              color: "#e11d48",
                              bgcolor: "#fff1f2",
                              border: "1px solid #fecdd3",
                              borderRadius: "4px",
                              "&:hover": { bgcolor: "#ffe4e6" },
                            }}
                          >
                            <DeleteOutline sx={{ fontSize: 17 }} />
                          </IconButton>
                        </Tooltip>
                      ) : null}
                    </Stack>
                  </Box>
                );
              })}
            </Stack>
          )}
        </CardContent>
      </Card>

      {/* Apply for Leave Modal */}
      <Dialog
        open={modalOpen}
        onClose={() => !submitting && setModalOpen(false)}
        maxWidth="xs"
        fullWidth
        PaperProps={{ sx: { borderRadius: "6px", overflow: "hidden" } }}
      >
        <Box sx={{ height: 5, background: "linear-gradient(90deg, #7c3aed, #ec4899, #f97316, #10b981)" }} />
        <DialogTitle sx={{ px: 2.5, py: 1.75, borderBottom: "1px solid #f1f5f9", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <Typography fontSize={16} fontWeight={800} color="#1e293b">
            Apply for Leave
          </Typography>
          <IconButton size="small" onClick={() => !submitting && setModalOpen(false)}>
            <CloseIcon sx={{ fontSize: 19 }} />
          </IconButton>
        </DialogTitle>
        <form onSubmit={handleSubmit}>
          <DialogContent sx={{ p: 2.5 }}>
            <Grid container spacing={1.5} sx={{ mb: 1.75 }}>
              <Grid item xs={6}>
                <Typography fontSize={12} fontWeight={700} color="#334155" mb={0.6}>
                  <span style={{ color: "#ef4444" }}>*</span> From Date
                </Typography>
                <TextField
                  type="date"
                  fullWidth
                  size="small"
                  required
                  value={fromDate}
                  onChange={(e) => {
                    setFromDate(e.target.value);
                    if (toDate && e.target.value > toDate) setToDate(e.target.value);
                  }}
                  InputLabelProps={{ shrink: true }}
                  sx={{ "& .MuiOutlinedInput-root": { borderRadius: "4px", fontSize: 12.5 } }}
                />
              </Grid>
              <Grid item xs={6}>
                <Typography fontSize={12} fontWeight={700} color="#334155" mb={0.6}>
                  <span style={{ color: "#ef4444" }}>*</span> To Date
                </Typography>
                <TextField
                  type="date"
                  fullWidth
                  size="small"
                  required
                  value={toDate}
                  inputProps={{ min: fromDate || undefined }}
                  onChange={(e) => setToDate(e.target.value)}
                  InputLabelProps={{ shrink: true }}
                  sx={{ "& .MuiOutlinedInput-root": { borderRadius: "4px", fontSize: 12.5 } }}
                />
              </Grid>
            </Grid>

            {previewDays > 0 ? (
              <Chip
                size="small"
                label={`Duration: ${previewDays} day${previewDays > 1 ? "s" : ""}`}
                sx={{ mb: 1.75, bgcolor: "#eef2ff", color: "#4f46e5", fontWeight: 700, fontSize: 11.5 }}
              />
            ) : null}

            <Typography fontSize={12} fontWeight={700} color="#334155" mb={0.7}>
              Leave Type
            </Typography>
            <Stack direction="row" spacing={0.7} flexWrap="wrap" useFlexGap sx={{ mb: 2 }}>
              {LEAVE_TYPES.map((t) => {
                const selected = leaveType === t.value;
                return (
                  <Chip
                    key={t.value}
                    size="small"
                    clickable
                    label={t.value}
                    onClick={() => setLeaveType(t.value)}
                    sx={{
                      fontSize: 11,
                      fontWeight: selected ? 700 : 600,
                      borderRadius: "4px",
                      bgcolor: selected ? t.color : t.bg,
                      color: selected ? "#fff" : t.color,
                      border: `1px solid ${selected ? t.color : "transparent"}`,
                    }}
                  />
                );
              })}
            </Stack>

            <Typography fontSize={12} fontWeight={700} color="#334155" mb={0.6}>
              <span style={{ color: "#ef4444" }}>*</span> Reason
            </Typography>
            <TextField
              fullWidth
              multiline
              minRows={3}
              maxRows={5}
              required
              placeholder="Enter reason for leave..."
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              inputProps={{ maxLength: 500 }}
              sx={{ "& .MuiOutlinedInput-root": { borderRadius: "4px", fontSize: 12.5 } }}
            />
            <Typography fontSize={10.5} color="#94a3b8" textAlign="right" mt={0.4}>
              {reason.length}/500
            </Typography>
          </DialogContent>
          <DialogActions sx={{ px: 2.5, py: 1.75, borderTop: "1px solid #f1f5f9", gap: 1 }}>
            <Button
              variant="outlined"
              disabled={submitting}
              onClick={() => setModalOpen(false)}
              sx={{ borderRadius: "4px", textTransform: "none", fontSize: 12.5, fontWeight: 600, color: "#475569", borderColor: "#cbd5e1" }}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="contained"
              disableElevation
              disabled={submitting || !fromDate || !toDate || !reason.trim()}
              sx={{
                borderRadius: "4px",
                textTransform: "none",
                fontSize: 12.5,
                fontWeight: 700,
                px: 2.5,
                background: "linear-gradient(90deg, #7c3aed 0%, #ec4899 50%, #f97316 100%)",
                "&.Mui-disabled": { background: "#e2e8f0", color: "#94a3b8" },
              }}
            >
              {submitting ? "Submitting..." : "Submit"}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      <Snackbar
        open={toast.open}
        autoHideDuration={4000}
        onClose={() => setToast((p) => ({ ...p, open: false }))}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert
          severity={toast.severity}
          variant="filled"
          onClose={() => setToast((p) => ({ ...p, open: false }))}
          sx={{ borderRadius: "4px", fontSize: 12.5 }}
        >
          {toast.text}
        </Alert>
      </Snackbar>
    </Box>
  );
}
