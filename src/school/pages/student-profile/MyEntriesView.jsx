import React, { useCallback, useEffect, useMemo, useState } from "react";
import axios from "axios";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  FormControl,
  Grid,
  IconButton,
  InputLabel,
  Link,
  MenuItem,
  Select,
  Snackbar,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import {
  Add as AddIcon,
  ArrowBack,
  BadgeOutlined,
  CheckCircleOutline,
  DeleteOutline,
  EditOutlined,
  EmojiEventsOutlined,
  InboxOutlined,
  InfoOutlined,
  LinkOutlined,
  ListAltOutlined,
  Refresh,
  SaveOutlined,
  ScheduleOutlined,
  SendOutlined,
} from "@mui/icons-material";
import { baseUrl } from "../../../environment";

const pad2 = (n) => String(Number(n) || 0).padStart(2, "0");

const fmtDate = (d) => {
  if (!d) return "-";
  const dt = new Date(d);
  if (Number.isNaN(dt.getTime())) return "-";
  return dt.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
};

const STATUS_META = {
  Draft: { color: "#475569", bg: "#f1f5f9", border: "#cbd5e1", gradient: "linear-gradient(135deg, #475569, #64748b)" },
  Submitted: { color: "#d97706", bg: "#fff7ed", border: "#fed7aa", gradient: "linear-gradient(135deg, #f59e0b, #f97316)" },
  Pending: { color: "#d97706", bg: "#fff7ed", border: "#fed7aa", gradient: "linear-gradient(135deg, #f59e0b, #f97316)" },
  Verified: { color: "#059669", bg: "#ecfdf5", border: "#a7f3d0", gradient: "linear-gradient(135deg, #059669, #14b8a6)" },
  Approved: { color: "#059669", bg: "#ecfdf5", border: "#a7f3d0", gradient: "linear-gradient(135deg, #059669, #14b8a6)" },
  "Sent Back": { color: "#9333ea", bg: "#faf5ff", border: "#d8b4fe", gradient: "linear-gradient(135deg, #9333ea, #c026d3)" },
  Rejected: { color: "#e11d48", bg: "#fff1f2", border: "#fecdd3", gradient: "linear-gradient(135deg, #e11d48, #f43f5e)" },
};

const EMPTY_FORM = {
  eventId: "",
  title: "",
  pillar: "",
  achievement: "",
  date: new Date().toISOString().slice(0, 10),
  evidenceUrl: "",
  description: "",
};

const authHeaders = () => {
  const token = localStorage.getItem("token");
  return { Authorization: token?.startsWith("Bearer ") ? token : `Bearer ${token || ""}` };
};

export default function MyEntriesView() {
  const [mode, setMode] = useState("list"); // "list" | "form"
  const [editingEntry, setEditingEntry] = useState(null);
  const [showCustomForm, setShowCustomForm] = useState(false);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState("");
  const [error, setError] = useState("");
  const [toast, setToast] = useState({ open: false, severity: "success", text: "" });

  const [entries, setEntries] = useState([]);
  const [meta, setMeta] = useState({
    student: null,
    pillars: [],
    openEvents: [],
    titles: [],
    statuses: ["Draft", "Submitted", "Verified", "Sent Back", "Rejected"],
    summary: { total: 0, submitted: 0, verified: 0 },
  });

  const [titleFilter, setTitleFilter] = useState("");
  const [pillarFilter, setPillarFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [form, setForm] = useState(EMPTY_FORM);

  const loadEntries = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    setError("");
    try {
      const res = await axios.get(`${baseUrl}/student-profile/my-entries`, { headers: authHeaders() });
      if (res.data?.success) {
        setEntries(Array.isArray(res.data.data) ? res.data.data : []);
        if (res.data.meta) setMeta(res.data.meta);
      } else {
        setError(res.data?.message || "Unable to load your profile entries.");
      }
    } catch (err) {
      setEntries([]);
      setError(err.response?.data?.message || "Unable to load your profile entries.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadEntries(false);
  }, [loadEntries]);

  const student = meta.student || {};
  const pillars = useMemo(() => meta.pillars || [], [meta]);
  const openEvents = useMemo(() => meta.openEvents || [], [meta]);
  const titles = useMemo(() => meta.titles || [], [meta]);
  const statuses = useMemo(() => meta.statuses || ["Draft", "Submitted", "Verified", "Sent Back", "Rejected"], [meta]);
  const summary = useMemo(
    () =>
      meta.summary || {
        total: entries.length,
        submitted: entries.filter((r) => ["Submitted", "Pending"].includes(r.status)).length,
        verified: entries.filter((r) => ["Verified", "Approved"].includes(r.status)).length,
      },
    [meta, entries]
  );

  const filtered = useMemo(() => {
    return entries.filter((r) => {
      const d = r.data || {};
      const entryTitle = d.eventName || d.title || "";
      const entryPillar = d.pillar || d.pillarName || "";
      if (titleFilter && entryTitle !== titleFilter) return false;
      if (pillarFilter && entryPillar !== pillarFilter) return false;
      if (statusFilter) {
        const norm = r.status === "Pending" ? "Submitted" : r.status === "Approved" ? "Verified" : r.status;
        if (norm !== statusFilter && r.status !== statusFilter) return false;
      }
      return true;
    });
  }, [entries, titleFilter, pillarFilter, statusFilter]);

  const openAdd = () => {
    setEditingEntry(null);
    setForm(EMPTY_FORM);
    setShowCustomForm(false);
    setMode("form");
  };

  const openEdit = (entry) => {
    const d = entry.data || {};
    setEditingEntry(entry);
    setForm({
      eventId: d.eventId || "",
      title: d.title || d.eventName || "",
      pillar: d.pillar || "",
      achievement: d.achievement || "",
      date: d.date ? String(d.date).slice(0, 10) : new Date().toISOString().slice(0, 10),
      evidenceUrl: d.evidenceUrl || "",
      description: d.description || "",
    });
    setShowCustomForm(true);
    setMode("form");
  };

  const handleSave = async (targetStatus) => {
    if (!form.eventId && !form.title.trim()) {
      setToast({ open: true, severity: "warning", text: "Please select an event or enter an activity title." });
      return;
    }
    setSaving(true);
    try {
      const payload = {
        ...form,
        title: form.title.trim(),
        status: targetStatus,
      };
      const res = editingEntry
        ? await axios.put(`${baseUrl}/student-profile/my-entries/${editingEntry._id}`, payload, { headers: authHeaders() })
        : await axios.post(`${baseUrl}/student-profile/my-entries`, payload, { headers: authHeaders() });

      if (res.data?.success) {
        setToast({ open: true, severity: "success", text: res.data.message || "Entry saved!" });
        setMode("list");
        setEditingEntry(null);
        setForm(EMPTY_FORM);
        loadEntries(true);
      }
    } catch (err) {
      setToast({ open: true, severity: "error", text: err.response?.data?.message || "Unable to save entry." });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (entry) => {
    if (!entry?._id) return;
    setDeletingId(entry._id);
    try {
      const res = await axios.delete(`${baseUrl}/student-profile/my-entries/${entry._id}`, { headers: authHeaders() });
      if (res.data?.success) {
        setToast({ open: true, severity: "success", text: res.data.message || "Entry deleted." });
        loadEntries(true);
      }
    } catch (err) {
      setToast({ open: true, severity: "error", text: err.response?.data?.message || "Unable to delete entry." });
    } finally {
      setDeletingId("");
    }
  };

  const summaryCards = [
    {
      key: "",
      label: "TOTAL",
      count: summary.total,
      gradient: "linear-gradient(135deg, #2563eb 0%, #4f46e5 100%)",
      shadow: "rgba(37, 99, 235, 0.3)",
      icon: ListAltOutlined,
    },
    {
      key: "Submitted",
      label: "SUBMITTED",
      count: summary.submitted,
      gradient: "linear-gradient(135deg, #f59e0b 0%, #f97316 100%)",
      shadow: "rgba(249, 115, 22, 0.3)",
      icon: ScheduleOutlined,
    },
    {
      key: "Verified",
      label: "VERIFIED",
      count: summary.verified,
      gradient: "linear-gradient(135deg, #059669 0%, #14b8a6 100%)",
      shadow: "rgba(5, 150, 105, 0.3)",
      icon: CheckCircleOutline,
    },
  ];

  const showEntryForm = Boolean(editingEntry) || openEvents.length > 0 || showCustomForm;

  return (
    <Box
      sx={{
        p: { xs: 1.5, md: 2.5 },
        minHeight: "calc(100vh - 64px)",
        background: "linear-gradient(180deg, #eff6ff 0%, #fdf2f8 48%, #fff7ed 100%)",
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
          background: "linear-gradient(120deg, #4f46e5 0%, #db2777 50%, #f97316 100%)",
          boxShadow: "0 12px 26px -12px rgba(219, 39, 119, 0.42)",
        }}
      >
        <Box sx={{ position: "absolute", right: -45, top: -55, width: 175, height: 175, borderRadius: "50%", bgcolor: "rgba(255,255,255,0.12)" }} />
        <Box sx={{ position: "absolute", right: 140, bottom: -65, width: 130, height: 130, borderRadius: "50%", bgcolor: "rgba(255,255,255,0.08)" }} />

        <CardContent sx={{ p: { xs: 2, md: 2.5 }, position: "relative" }}>
          <Stack
            direction={{ xs: "column", md: "row" }}
            justifyContent="space-between"
            alignItems={{ xs: "flex-start", md: "center" }}
            spacing={1.5}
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
                <BadgeOutlined sx={{ fontSize: 24, color: "#fff" }} />
              </Box>
              <Box>
                <Typography fontSize={10} fontWeight={700} sx={{ letterSpacing: 1.3, opacity: 0.88 }}>
                  STUDENT PORTFOLIO · MY ENTRIES
                </Typography>
                <Typography fontSize={{ xs: 19, md: 22 }} fontWeight={800} lineHeight={1.2}>
                  {mode === "form" ? (editingEntry ? "Edit Profile Entry" : "Add Profile Entry") : "My Profile Entries"}
                </Typography>
                <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap mt={0.5}>
                  {student.name ? (
                    <Chip size="small" label={student.name} sx={{ height: 20, borderRadius: "4px", bgcolor: "rgba(255,255,255,0.2)", color: "#fff", fontSize: 10.5, fontWeight: 700 }} />
                  ) : null}
                  {student.className ? (
                    <Chip size="small" label={`${student.className}${student.section ? ` - ${student.section}` : ""}`} sx={{ height: 20, borderRadius: "4px", bgcolor: "rgba(255,255,255,0.2)", color: "#fff", fontSize: 10.5, fontWeight: 700 }} />
                  ) : null}
                  {student.admissionNo ? (
                    <Chip size="small" label={`Adm: ${student.admissionNo}`} sx={{ height: 20, borderRadius: "4px", bgcolor: "rgba(15,23,42,0.22)", color: "#fff", fontSize: 10.5, fontWeight: 700 }} />
                  ) : null}
                </Stack>
              </Box>
            </Stack>

            <Stack direction="row" spacing={1} alignItems="center">
              {mode === "form" ? (
                <Button
                  size="small"
                  variant="outlined"
                  startIcon={<ArrowBack sx={{ fontSize: 16 }} />}
                  onClick={() => { setMode("list"); setEditingEntry(null); }}
                  sx={{
                    height: 34,
                    borderRadius: "4px",
                    textTransform: "none",
                    fontSize: 12,
                    fontWeight: 700,
                    color: "#fff",
                    borderColor: "rgba(255,255,255,0.5)",
                    bgcolor: "rgba(255,255,255,0.12)",
                    "&:hover": { borderColor: "#fff", bgcolor: "rgba(255,255,255,0.24)" },
                  }}
                >
                  Back to My Entries
                </Button>
              ) : (
                <>
                  <Tooltip title="Refresh">
                    <IconButton
                      size="small"
                      onClick={() => loadEntries(true)}
                      disabled={refreshing}
                      sx={{
                        color: "#fff",
                        bgcolor: "rgba(255,255,255,0.16)",
                        border: "1px solid rgba(255,255,255,0.4)",
                        borderRadius: "4px",
                        width: 34,
                        height: 34,
                        "&:hover": { bgcolor: "rgba(255,255,255,0.28)" },
                      }}
                    >
                      <Refresh sx={{ fontSize: 18 }} />
                    </IconButton>
                  </Tooltip>
                  <Button
                    variant="contained"
                    disableElevation
                    startIcon={<AddIcon sx={{ fontSize: 17 }} />}
                    onClick={openAdd}
                    sx={{
                      height: 34,
                      borderRadius: "4px",
                      textTransform: "none",
                      fontWeight: 800,
                      fontSize: 12.5,
                      px: 2,
                      bgcolor: "#fff",
                      color: "#db2777",
                      "&:hover": { bgcolor: "#fdf2f8" },
                    }}
                  >
                    Add Entry
                  </Button>
                </>
              )}
            </Stack>
          </Stack>
        </CardContent>
      </Card>

      {error ? (
        <Alert severity="error" sx={{ mb: 2, borderRadius: "4px", fontSize: 12.5 }}>
          {error}
        </Alert>
      ) : null}

      {mode === "form" ? (
        <Card elevation={0} sx={{ borderRadius: "6px", overflow: "hidden", border: "1px solid #e2e8f0", bgcolor: "#fff" }}>
          <Box sx={{ height: 4, background: "linear-gradient(90deg, #4f46e5, #db2777, #f97316, #10b981)" }} />
          <CardContent sx={{ p: { xs: 2, md: 2.5 } }}>
            <Stack direction="row" spacing={1} alignItems="center" mb={2}>
              <EmojiEventsOutlined sx={{ fontSize: 20, color: "#4f46e5" }} />
              <Typography fontSize={15} fontWeight={800} color="#1e293b">
                {editingEntry ? "Edit Profile Entry" : "Add Profile Entry"}
              </Typography>
            </Stack>

            {!showEntryForm ? (
              <Box>
                <Alert
                  severity="warning"
                  icon={<InfoOutlined />}
                  sx={{
                    borderRadius: "4px",
                    bgcolor: "#fff7ed",
                    border: "1px solid #fed7aa",
                    color: "#9a3412",
                    fontSize: 12.5,
                    mb: 2,
                  }}
                >
                  No events are currently open for entry. Please contact your mentor or admin if an event is missing.
                </Alert>
                <Button
                  variant="outlined"
                  startIcon={<AddIcon />}
                  onClick={() => setShowCustomForm(true)}
                  sx={{
                    borderRadius: "4px",
                    textTransform: "none",
                    fontSize: 12.5,
                    fontWeight: 700,
                    borderColor: "#4f46e5",
                    color: "#4f46e5",
                    "&:hover": { bgcolor: "#eef2ff" },
                  }}
                >
                  Add Custom Achievement / Activity Entry
                </Button>
              </Box>
            ) : (
              <Grid container spacing={2}>
                {openEvents.length > 0 && !editingEntry ? (
                  <Grid item xs={12} md={6}>
                    <FormControl fullWidth size="small">
                      <InputLabel sx={{ fontSize: 12.5 }}>Open Event (Optional)</InputLabel>
                      <Select
                        label="Open Event (Optional)"
                        value={form.eventId}
                        onChange={(e) => {
                          const id = e.target.value;
                          const found = openEvents.find((ev) => ev._id === id);
                          setForm((prev) => ({
                            ...prev,
                            eventId: id,
                            title: found ? found.eventName : prev.title,
                            pillar: found?.pillar || prev.pillar,
                          }));
                        }}
                        sx={{ borderRadius: "4px", fontSize: 12.5 }}
                      >
                        <MenuItem value="" sx={{ fontSize: 12.5 }}>Custom activity (not listed)</MenuItem>
                        {openEvents.map((ev) => (
                          <MenuItem key={ev._id} value={ev._id} sx={{ fontSize: 12.5 }}>
                            {ev.eventName}{ev.pillar ? ` · ${ev.pillar}` : ""}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </Grid>
                ) : null}

                <Grid item xs={12} md={openEvents.length > 0 && !editingEntry ? 6 : 6}>
                  <TextField
                    fullWidth
                    size="small"
                    required
                    label="Activity / Event Title"
                    value={form.title}
                    onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                    sx={{ "& .MuiOutlinedInput-root": { borderRadius: "4px", fontSize: 12.5 } }}
                    InputLabelProps={{ sx: { fontSize: 12.5 } }}
                  />
                </Grid>

                <Grid item xs={12} sm={6} md={4}>
                  <FormControl fullWidth size="small">
                    <InputLabel sx={{ fontSize: 12.5 }}>Pillar</InputLabel>
                    <Select
                      label="Pillar"
                      value={form.pillar}
                      onChange={(e) => setForm((p) => ({ ...p, pillar: e.target.value }))}
                      sx={{ borderRadius: "4px", fontSize: 12.5 }}
                    >
                      <MenuItem value="General" sx={{ fontSize: 12.5 }}>General</MenuItem>
                      {pillars.map((p) => (
                        <MenuItem key={p._id} value={p.name} sx={{ fontSize: 12.5 }}>
                          {p.name}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>

                <Grid item xs={12} sm={6} md={4}>
                  <TextField
                    fullWidth
                    size="small"
                    type="date"
                    label="Activity Date"
                    value={form.date}
                    onChange={(e) => setForm((p) => ({ ...p, date: e.target.value }))}
                    InputLabelProps={{ shrink: true, sx: { fontSize: 12.5 } }}
                    sx={{ "& .MuiOutlinedInput-root": { borderRadius: "4px", fontSize: 12.5 } }}
                  />
                </Grid>

                <Grid item xs={12} md={4}>
                  <TextField
                    fullWidth
                    size="small"
                    label="Achievement / Role"
                    placeholder="e.g. 1st Prize, Participant"
                    value={form.achievement}
                    onChange={(e) => setForm((p) => ({ ...p, achievement: e.target.value }))}
                    InputLabelProps={{ sx: { fontSize: 12.5 } }}
                    sx={{ "& .MuiOutlinedInput-root": { borderRadius: "4px", fontSize: 12.5 } }}
                  />
                </Grid>

                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    size="small"
                    label="Evidence / Certificate Link (Optional)"
                    placeholder="https://..."
                    value={form.evidenceUrl}
                    onChange={(e) => setForm((p) => ({ ...p, evidenceUrl: e.target.value }))}
                    InputLabelProps={{ sx: { fontSize: 12.5 } }}
                    sx={{ "& .MuiOutlinedInput-root": { borderRadius: "4px", fontSize: 12.5 } }}
                  />
                </Grid>

                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    multiline
                    minRows={3}
                    maxRows={6}
                    label="Description / Reflection"
                    placeholder="Describe your participation, role, or what you learned..."
                    value={form.description}
                    onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                    inputProps={{ maxLength: 600 }}
                    InputLabelProps={{ sx: { fontSize: 12.5 } }}
                    sx={{ "& .MuiOutlinedInput-root": { borderRadius: "4px", fontSize: 12.5 } }}
                  />
                  <Typography fontSize={10.5} color="#94a3b8" textAlign="right" mt={0.4}>
                    {form.description.length}/600
                  </Typography>
                </Grid>

                <Grid item xs={12}>
                  <Stack direction="row" justifyContent="flex-end" spacing={1} flexWrap="wrap" useFlexGap>
                    <Button
                      variant="outlined"
                      disabled={saving}
                      onClick={() => { setMode("list"); setEditingEntry(null); }}
                      sx={{ borderRadius: "4px", textTransform: "none", fontSize: 12.5, fontWeight: 600, color: "#475569", borderColor: "#cbd5e1" }}
                    >
                      Cancel
                    </Button>
                    <Button
                      variant="outlined"
                      startIcon={<SaveOutlined sx={{ fontSize: 16 }} />}
                      disabled={saving}
                      onClick={() => handleSave("Draft")}
                      sx={{ borderRadius: "4px", textTransform: "none", fontSize: 12.5, fontWeight: 700, color: "#4f46e5", borderColor: "#a5b4fc" }}
                    >
                      Save Draft
                    </Button>
                    <Button
                      variant="contained"
                      disableElevation
                      startIcon={<SendOutlined sx={{ fontSize: 15 }} />}
                      disabled={saving || (!form.eventId && !form.title.trim())}
                      onClick={() => handleSave("Submitted")}
                      sx={{
                        borderRadius: "4px",
                        textTransform: "none",
                        fontSize: 12.5,
                        fontWeight: 700,
                        px: 2.25,
                        background: "linear-gradient(90deg, #4f46e5 0%, #db2777 55%, #f97316 100%)",
                        "&.Mui-disabled": { background: "#e2e8f0", color: "#94a3b8" },
                      }}
                    >
                      {saving ? "Saving..." : "Submit Entry"}
                    </Button>
                  </Stack>
                </Grid>
              </Grid>
            )}
          </CardContent>
        </Card>
      ) : (
        <>
          {/* 3 Colorful Gradient Summary Cards */}
          <Grid container spacing={2} sx={{ mb: 2.25 }}>
            {summaryCards.map((c) => {
              const Icon = c.icon;
              const active = statusFilter === c.key && c.key !== "";
              return (
                <Grid item xs={12} sm={4} key={c.label}>
                  <Card
                    elevation={0}
                    onClick={() => setStatusFilter((prev) => (prev === c.key ? "" : c.key))}
                    sx={{
                      cursor: "pointer",
                      borderRadius: "6px",
                      color: "#fff",
                      background: c.gradient,
                      boxShadow: `0 10px 20px -10px ${c.shadow}`,
                      outline: active ? "2px solid #0f172a" : "none",
                      outlineOffset: 2,
                      transition: "transform 0.16s ease",
                      "&:hover": { transform: "translateY(-2px)" },
                    }}
                  >
                    <CardContent sx={{ p: 2, "&:last-child": { pb: 2 }, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <Box>
                        <Box sx={{ width: 32, height: 32, borderRadius: "4px", bgcolor: "rgba(255,255,255,0.22)", display: "grid", placeItems: "center", mb: 0.9 }}>
                          <Icon sx={{ fontSize: 18 }} />
                        </Box>
                        <Typography fontSize={10.5} fontWeight={800} letterSpacing={0.8} sx={{ opacity: 0.92 }}>
                          {c.label}
                        </Typography>
                      </Box>
                      <Typography fontSize={34} fontWeight={800} lineHeight={1}>
                        {pad2(c.count)}
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
              );
            })}
          </Grid>

          {/* Filter + Entries Card */}
          <Card elevation={0} sx={{ borderRadius: "6px", overflow: "hidden", border: "1px solid #e2e8f0", bgcolor: "#fff" }}>
            <Box sx={{ height: 4, background: "linear-gradient(90deg, #2563eb, #db2777, #f97316, #10b981)" }} />
            <CardContent sx={{ p: { xs: 1.75, md: 2.25 } }}>
              <Stack direction={{ xs: "column", sm: "row" }} spacing={1.25} alignItems={{ xs: "stretch", sm: "center" }} mb={2.25} flexWrap="wrap" useFlexGap>
                <FormControl size="small" sx={{ minWidth: { xs: "100%", sm: 180 } }}>
                  <InputLabel sx={{ fontSize: 12 }}>Title</InputLabel>
                  <Select
                    label="Title"
                    value={titleFilter}
                    onChange={(e) => setTitleFilter(e.target.value)}
                    sx={{ borderRadius: "4px", fontSize: 12 }}
                  >
                    <MenuItem value="" sx={{ fontSize: 12 }}>All Titles</MenuItem>
                    {titles.map((t) => <MenuItem key={t} value={t} sx={{ fontSize: 12 }}>{t}</MenuItem>)}
                  </Select>
                </FormControl>

                <FormControl size="small" sx={{ minWidth: { xs: "100%", sm: 180 } }}>
                  <InputLabel sx={{ fontSize: 12 }}>Filter by Pillar</InputLabel>
                  <Select
                    label="Filter by Pillar"
                    value={pillarFilter}
                    onChange={(e) => setPillarFilter(e.target.value)}
                    sx={{ borderRadius: "4px", fontSize: 12 }}
                  >
                    <MenuItem value="" sx={{ fontSize: 12 }}>All Pillars</MenuItem>
                    {pillars.map((p) => <MenuItem key={p._id} value={p.name} sx={{ fontSize: 12 }}>{p.name}</MenuItem>)}
                  </Select>
                </FormControl>

                <FormControl size="small" sx={{ minWidth: { xs: "100%", sm: 170 } }}>
                  <InputLabel sx={{ fontSize: 12 }}>Filter by Status</InputLabel>
                  <Select
                    label="Filter by Status"
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    sx={{ borderRadius: "4px", fontSize: 12 }}
                  >
                    <MenuItem value="" sx={{ fontSize: 12 }}>All Statuses</MenuItem>
                    {statuses.map((st) => <MenuItem key={st} value={st} sx={{ fontSize: 12 }}>{st}</MenuItem>)}
                  </Select>
                </FormControl>

                <Button
                  size="small"
                  variant="outlined"
                  onClick={() => { setTitleFilter(""); setPillarFilter(""); setStatusFilter(""); }}
                  sx={{ height: 36, borderRadius: "4px", textTransform: "none", fontSize: 12, fontWeight: 700, borderColor: "#cbd5e1", color: "#475569" }}
                >
                  Reset
                </Button>
              </Stack>

              {loading ? (
                <Box sx={{ display: "flex", justifyContent: "center", py: 5 }}>
                  <CircularProgress size={28} sx={{ color: "#4f46e5" }} />
                </Box>
              ) : filtered.length === 0 ? (
                <Box sx={{ textAlign: "center", py: 6, borderRadius: "4px", bgcolor: "#f8fafc", border: "1px dashed #cbd5e1" }}>
                  <InboxOutlined sx={{ fontSize: 48, color: "#94a3b8", mb: 1 }} />
                  <Typography fontSize={13.5} fontWeight={700} color="#475569">
                    No entries found
                  </Typography>
                  <Typography fontSize={12} color="#94a3b8" mt={0.25} mb={2}>
                    {titleFilter || pillarFilter || statusFilter
                      ? "Try clearing your filters to see all entries."
                      : "Start building your portfolio by adding your first achievement or activity."}
                  </Typography>
                  <Button
                    variant="contained"
                    disableElevation
                    startIcon={<AddIcon sx={{ fontSize: 16 }} />}
                    onClick={openAdd}
                    sx={{
                      borderRadius: "4px",
                      textTransform: "none",
                      fontSize: 12,
                      fontWeight: 700,
                      background: "linear-gradient(90deg, #4f46e5, #db2777, #f97316)",
                    }}
                  >
                    Add Entry
                  </Button>
                </Box>
              ) : (
                <Stack spacing={1.25}>
                  {filtered.map((entry) => {
                    const d = entry.data || {};
                    const stKey = STATUS_META[entry.status] ? entry.status : "Submitted";
                    const st = STATUS_META[stKey];
                    const isVerified = ["Verified", "Approved"].includes(entry.status);
                    return (
                      <Box
                        key={entry._id}
                        sx={{
                          p: 1.75,
                          borderRadius: "4px",
                          border: `1px solid ${st.border}`,
                          borderLeft: `4px solid ${st.color}`,
                          bgcolor: "#fff",
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: { xs: "flex-start", sm: "center" },
                          flexDirection: { xs: "column", sm: "row" },
                          gap: 1.5,
                          "&:hover": { bgcolor: st.bg },
                        }}
                      >
                        <Box sx={{ flex: 1, minWidth: 0 }}>
                          <Stack direction="row" spacing={0.75} alignItems="center" flexWrap="wrap" useFlexGap>
                            <Typography fontSize={13.5} fontWeight={800} color="#0f172a">
                              {d.eventName || d.title || "Untitled Entry"}
                            </Typography>
                            {d.pillar ? (
                              <Chip size="small" label={d.pillar} sx={{ height: 20, borderRadius: "4px", fontSize: 10.5, fontWeight: 700, bgcolor: "#eef2ff", color: "#4f46e5" }} />
                            ) : null}
                            {d.achievement ? (
                              <Chip size="small" label={d.achievement} sx={{ height: 20, borderRadius: "4px", fontSize: 10.5, fontWeight: 700, bgcolor: "#fef3c7", color: "#b45309" }} />
                            ) : null}
                          </Stack>
                          {d.description ? (
                            <Typography fontSize={12} color="#475569" mt={0.5}>
                              {d.description}
                            </Typography>
                          ) : null}
                          <Stack direction="row" spacing={1.5} alignItems="center" flexWrap="wrap" mt={0.6}>
                            <Typography fontSize={11} color="#64748b">
                              Date: {fmtDate(d.date || entry.createdAt)}
                            </Typography>
                            {d.evidenceUrl ? (
                              <Link href={d.evidenceUrl} target="_blank" rel="noreferrer" sx={{ display: "inline-flex", alignItems: "center", gap: 0.4, fontSize: 11, fontWeight: 700 }}>
                                <LinkOutlined sx={{ fontSize: 13 }} /> Evidence
                              </Link>
                            ) : null}
                            {d.reviewRemark ? (
                              <Typography fontSize={11} fontWeight={600} color={st.color}>
                                Remark: {d.reviewRemark}
                              </Typography>
                            ) : null}
                          </Stack>
                        </Box>

                        <Stack direction="row" spacing={0.75} alignItems="center">
                          <Chip
                            size="small"
                            label={stKey}
                            sx={{
                              height: 24,
                              minWidth: 78,
                              borderRadius: "4px",
                              fontSize: 11,
                              fontWeight: 700,
                              color: "#fff",
                              background: st.gradient,
                            }}
                          />
                          {!isVerified ? (
                            <>
                              <Tooltip title="Edit entry">
                                <IconButton size="small" onClick={() => openEdit(entry)} sx={{ borderRadius: "4px", bgcolor: "#eff6ff", color: "#2563eb", border: "1px solid #bfdbfe" }}>
                                  <EditOutlined sx={{ fontSize: 16 }} />
                                </IconButton>
                              </Tooltip>
                              <Tooltip title="Delete entry">
                                <IconButton size="small" disabled={deletingId === entry._id} onClick={() => handleDelete(entry)} sx={{ borderRadius: "4px", bgcolor: "#fff1f2", color: "#e11d48", border: "1px solid #fecdd3" }}>
                                  <DeleteOutline sx={{ fontSize: 16 }} />
                                </IconButton>
                              </Tooltip>
                            </>
                          ) : null}
                        </Stack>
                      </Box>
                    );
                  })}
                </Stack>
              )}
            </CardContent>
          </Card>
        </>
      )}

      <Snackbar open={toast.open} autoHideDuration={4000} onClose={() => setToast((p) => ({ ...p, open: false }))} anchorOrigin={{ vertical: "bottom", horizontal: "right" }}>
        <Alert severity={toast.severity} variant="filled" onClose={() => setToast((p) => ({ ...p, open: false }))} sx={{ borderRadius: "4px", fontSize: 12.5 }}>
          {toast.text}
        </Alert>
      </Snackbar>
    </Box>
  );
}
