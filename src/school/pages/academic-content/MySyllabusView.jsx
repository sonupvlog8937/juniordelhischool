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
  AttachFileOutlined,
  AutoStoriesOutlined,
  Close,
  DownloadOutlined,
  FolderOpenOutlined,
  FormatListBulleted,
  GridViewOutlined,
  InboxOutlined,
  LibraryBooksOutlined,
  MenuBookOutlined,
  OpenInNew,
  PersonOutline,
  PictureAsPdfOutlined,
  Refresh,
  Search,
  TableRowsOutlined,
  VisibilityOutlined,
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

const CATEGORY_META = {
  Syllabus: { color: "#ea580c", bg: "#fff7ed", border: "#fed7aa" },
  "Study Material": { color: "#4f46e5", bg: "#eef2ff", border: "#c7d2fe" },
  Resource: { color: "#059669", bg: "#ecfdf5", border: "#a7f3d0" },
};

const formatDate = (val) => {
  if (!val) return "—";
  const dt = new Date(val);
  if (Number.isNaN(dt.getTime())) return "—";
  return dt.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
};

const formatSize = (bytes) => {
  const b = Number(bytes) || 0;
  if (!b) return "";
  if (b < 1024) return `${b} B`;
  if (b < 1024 * 1024) return `${(b / 1024).toFixed(1)} KB`;
  return `${(b / (1024 * 1024)).toFixed(1)} MB`;
};

const authHeaders = () => {
  const token = localStorage.getItem("token") || "";
  return {
    Authorization: token.startsWith("Bearer ") ? token : `Bearer ${token}`,
  };
};

export default function MySyllabusView() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [payload, setPayload] = useState(null);
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [subjectFilter, setSubjectFilter] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState("cards");
  const [detailItem, setDetailItem] = useState(null);

  const fetchSyllabus = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await axios.get(`${baseUrl}/academic-content-resource/my-syllabus`, {
        headers: authHeaders(),
      });
      if (res.data?.success) {
        setPayload(res.data.data || null);
      } else {
        setError(res.data?.message || "Unable to load syllabus.");
      }
    } catch (err) {
      setError(err?.response?.data?.message || err?.message || "Failed to load syllabus.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSyllabus();
  }, [fetchSyllabus]);

  const student = payload?.student || {};
  const summary = useMemo(() => payload?.summary || {}, [payload]);
  const subjects = useMemo(() => payload?.subjects || [], [payload]);
  const allItems = useMemo(() => payload?.items || [], [payload]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allItems.filter((item) => {
      if (categoryFilter !== "All" && item.category !== categoryFilter) return false;
      if (subjectFilter !== "All" && item.subject.toLowerCase() !== subjectFilter.toLowerCase()) return false;
      if (q) {
        const hay = [item.title, item.subject, item.contentType, item.source, item.description, item.teacherName]
          .map((v) => String(v || "").toLowerCase())
          .join(" ");
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [allItems, categoryFilter, searchQuery, subjectFilter]);

  const kpiCards = [
    {
      label: "TOTAL DOCUMENTS",
      value: summary.total || 0,
      sub: `${summary.totalFiles || 0} downloadable file${summary.totalFiles === 1 ? "" : "s"}`,
      icon: LibraryBooksOutlined,
      color: "#4f46e5",
      bg: "linear-gradient(135deg, #eef2ff 0%, #e0e7ff 100%)",
      border: "#c7d2fe",
    },
    {
      label: "SYLLABUS ITEMS",
      value: summary.syllabusCount || 0,
      sub: "Course plans & maps",
      icon: FormatListBulleted,
      color: "#ea580c",
      bg: "linear-gradient(135deg, #fff7ed 0%, #ffedd5 100%)",
      border: "#fed7aa",
    },
    {
      label: "STUDY MATERIALS",
      value: (summary.materialsCount || 0) + (summary.resourcesCount || 0),
      sub: "Notes, PDFs & resources",
      icon: AutoStoriesOutlined,
      color: "#059669",
      bg: "linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%)",
      border: "#a7f3d0",
    },
    {
      label: "SUBJECTS COVERED",
      value: summary.subjectsCount || 0,
      sub: subjects.length > 0 ? subjects.slice(0, 2).join(", ") : "Pending upload",
      icon: MenuBookOutlined,
      color: "#0284c7",
      bg: "linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%)",
      border: "#bae6fd",
    },
  ];

  const hasFilters = Boolean(categoryFilter !== "All" || subjectFilter !== "All" || searchQuery.trim());

  const clearFilters = () => {
    setCategoryFilter("All");
    setSubjectFilter("All");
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
        <Typography sx={{ fontSize: 12.5, fontWeight: 700, color: "#1e293b" }}>Syllabus</Typography>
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
              {student.name ? student.name.charAt(0).toUpperCase() : <FormatListBulleted />}
            </Avatar>
            <Box>
              <Typography variant="h5" sx={{ fontWeight: 800, fontSize: { xs: 20, md: 24 }, letterSpacing: "-0.02em" }}>
                Syllabus & Learning Resources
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
            onClick={fetchSyllabus}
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

      {/* Main Syllabus Card matching screenshot */}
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
            direction={{ xs: "column", md: "row" }}
            justifyContent="space-between"
            alignItems={{ xs: "flex-start", md: "center" }}
            spacing={1.5}
            sx={{ mb: allItems.length > 0 ? 1.5 : 1 }}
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
                <FormatListBulleted sx={{ fontSize: 19 }} />
              </Box>
              <Typography sx={{ fontSize: 17, fontWeight: 800, color: "#ea580c", letterSpacing: "-0.01em" }}>
                Syllabus
              </Typography>
              {filteredItems.length > 0 && (
                <Chip
                  size="small"
                  label={`${filteredItems.length} Item${filteredItems.length > 1 ? "s" : ""}`}
                  sx={{
                    height: 22,
                    borderRadius: R_CTRL,
                    bgcolor: "#fff7ed",
                    color: "#ea580c",
                    border: "1px solid #fed7aa",
                    fontSize: 11,
                    fontWeight: 700,
                  }}
                />
              )}
            </Stack>

            {allItems.length > 0 && (
              <Stack direction={{ xs: "column", sm: "row" }} spacing={1} alignItems={{ xs: "stretch", sm: "center" }} sx={{ width: { xs: "100%", md: "auto" } }}>
                <TextField
                  size="small"
                  select
                  label="Subject"
                  value={subjectFilter}
                  onChange={(e) => setSubjectFilter(e.target.value)}
                  sx={{ minWidth: 145, "& .MuiOutlinedInput-root": { borderRadius: R_CTRL, fontSize: 12.5 } }}
                >
                  <MenuItem value="All">All Subjects</MenuItem>
                  {subjects.map((sub) => (
                    <MenuItem key={sub} value={sub}>{sub}</MenuItem>
                  ))}
                </TextField>

                <TextField
                  size="small"
                  placeholder="Search title, topic, teacher..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Search sx={{ fontSize: 16, color: "#94a3b8" }} />
                      </InputAdornment>
                    ),
                  }}
                  sx={{ minWidth: 200, "& .MuiOutlinedInput-root": { borderRadius: R_CTRL, fontSize: 12.5 } }}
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
            )}
          </Stack>

          {/* Category Filter Chips when items exist */}
          {allItems.length > 0 && (
            <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap sx={{ mb: 2 }}>
              {["All", "Syllabus", "Study Material", "Resource"].map((cat) => {
                const active = categoryFilter === cat;
                const meta = CATEGORY_META[cat] || { color: "#4f46e5", bg: "#eef2ff", border: "#c7d2fe" };
                return (
                  <Chip
                    key={cat}
                    size="small"
                    clickable
                    label={cat}
                    onClick={() => setCategoryFilter(cat)}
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
          )}

          <Divider sx={{ mb: 2, borderColor: "#f1f5f9" }} />

          {loading ? (
            <Stack alignItems="center" justifyContent="center" spacing={1.5} sx={{ py: 8 }}>
              <CircularProgress size={34} sx={{ color: "#ea580c" }} />
              <Typography sx={{ fontSize: 13, color: "#64748b", fontWeight: 500 }}>
                Loading syllabus and resources from database...
              </Typography>
            </Stack>
          ) : filteredItems.length === 0 ? (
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
                No syllabus uploaded
              </Typography>
              <Typography sx={{ fontSize: 12.5, color: "#94a3b8", maxWidth: 420 }}>
                {allItems.length === 0
                  ? "Subject-wise syllabus PDFs, curriculum maps, and study materials uploaded by your teachers will appear here automatically."
                  : "No syllabus documents match your selected category, subject, or search filter."}
              </Typography>
              {hasFilters && (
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
                    {["Title", "Subject", "Category", "Source", "Uploaded", "Files", "Action"].map((h) => (
                      <TableCell key={h} sx={{ fontWeight: 800, fontSize: 11.5, color: "#334155", whiteSpace: "nowrap", py: 1.25 }}>
                        {h}
                      </TableCell>
                    ))}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredItems.map((item) => {
                    const cat = CATEGORY_META[item.category] || CATEGORY_META.Syllabus;
                    const primaryFile = item.files?.[0] || null;
                    return (
                      <TableRow key={item.id} hover>
                        <TableCell sx={{ fontWeight: 700, fontSize: 12.5, color: "#0f172a", maxWidth: 280 }}>
                          {item.title}
                          {item.description && (
                            <Typography noWrap sx={{ fontSize: 11, color: "#64748b", maxWidth: 260 }}>
                              {item.description}
                            </Typography>
                          )}
                        </TableCell>
                        <TableCell>
                          <Chip
                            size="small"
                            label={item.subject}
                            sx={{ height: 21, borderRadius: R_CTRL, fontSize: 11, fontWeight: 700, bgcolor: "#eef2ff", color: "#4f46e5", border: "1px solid #c7d2fe" }}
                          />
                        </TableCell>
                        <TableCell>
                          <Chip
                            size="small"
                            label={item.category}
                            sx={{ height: 21, borderRadius: R_CTRL, fontSize: 11, fontWeight: 700, color: cat.color, bgcolor: cat.bg, border: `1px solid ${cat.border}` }}
                          />
                        </TableCell>
                        <TableCell sx={{ fontSize: 12, color: "#64748b" }}>{item.source}</TableCell>
                        <TableCell sx={{ fontSize: 12, color: "#64748b", whiteSpace: "nowrap" }}>{formatDate(item.uploadedAt)}</TableCell>
                        <TableCell sx={{ fontSize: 12, fontWeight: 700, color: "#059669" }}>{item.files?.length || 0}</TableCell>
                        <TableCell>
                          <Stack direction="row" spacing={0.75}>
                            <Button
                              size="small"
                              variant="outlined"
                              startIcon={<VisibilityOutlined sx={{ fontSize: 14 }} />}
                              onClick={() => setDetailItem(item)}
                              sx={{ borderRadius: R_CTRL, textTransform: "none", fontSize: 11, fontWeight: 700, py: 0.3 }}
                            >
                              View
                            </Button>
                            {primaryFile && (
                              <Button
                                size="small"
                                variant="contained"
                                component="a"
                                href={primaryFile.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                startIcon={<DownloadOutlined sx={{ fontSize: 14 }} />}
                                sx={{ borderRadius: R_CTRL, textTransform: "none", fontSize: 11, fontWeight: 700, py: 0.3, bgcolor: "#4f46e5" }}
                              >
                                Open
                              </Button>
                            )}
                          </Stack>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </TableContainer>
          ) : (
            <Grid container spacing={2}>
              {filteredItems.map((item, idx) => {
                const accent = ACCENT_PALETTE[idx % ACCENT_PALETTE.length];
                const cat = CATEGORY_META[item.category] || CATEGORY_META.Syllabus;
                return (
                  <Grid item xs={12} md={6} key={item.id}>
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
                                label={item.subject}
                                sx={{ height: 20, borderRadius: R_CTRL, fontSize: 10.5, fontWeight: 800, bgcolor: "#fff", color: accent.main, border: `1px solid ${accent.border}` }}
                              />
                              <Chip
                                size="small"
                                label={item.contentType || item.source}
                                sx={{ height: 20, borderRadius: R_CTRL, fontSize: 10.5, fontWeight: 700, bgcolor: "#fff", color: "#475569", border: "1px solid #cbd5e1" }}
                              />
                            </Stack>
                            <Typography sx={{ fontSize: 15, fontWeight: 800, color: "#0f172a", lineHeight: 1.3 }}>
                              {item.title}
                            </Typography>
                          </Box>
                          <Chip
                            size="small"
                            label={item.category}
                            sx={{ height: 22, borderRadius: R_CTRL, fontWeight: 800, fontSize: 10.5, color: cat.color, bgcolor: cat.bg, border: `1px solid ${cat.border}`, flexShrink: 0 }}
                          />
                        </Stack>
                      </Box>

                      <CardContent sx={{ p: 2, flex: 1, display: "flex", flexDirection: "column" }}>
                        <Typography sx={{ fontSize: 12.5, color: "#334155", lineHeight: 1.55, mb: 1.25 }}>
                          {item.description || item.goals || "Click View Details to explore this syllabus document and attachments."}
                        </Typography>

                        <Stack direction="row" spacing={1.5} flexWrap="wrap" useFlexGap sx={{ mb: 1.25 }}>
                          <Stack direction="row" spacing={0.4} alignItems="center">
                            <FolderOpenOutlined sx={{ fontSize: 14, color: "#64748b" }} />
                            <Typography sx={{ fontSize: 11.5, color: "#64748b" }}>{item.source}</Typography>
                          </Stack>
                          {item.teacherName && (
                            <Stack direction="row" spacing={0.4} alignItems="center">
                              <PersonOutline sx={{ fontSize: 14, color: "#64748b" }} />
                              <Typography sx={{ fontSize: 11.5, color: "#64748b" }}>{item.teacherName}</Typography>
                            </Stack>
                          )}
                          <Typography sx={{ fontSize: 11.5, color: "#64748b" }}>
                            Updated: <b>{formatDate(item.uploadedAt)}</b>
                          </Typography>
                        </Stack>

                        {/* Attached files chips */}
                        {item.files?.length > 0 && (
                          <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap sx={{ mb: 1.5 }}>
                            {item.files.slice(0, 3).map((f, fIdx) => (
                              <Chip
                                key={`${item.id}-f-${fIdx}`}
                                size="small"
                                component="a"
                                href={f.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                clickable
                                icon={<PictureAsPdfOutlined sx={{ fontSize: "14px !important", color: `${accent.main} !important` }} />}
                                label={`${f.name}${f.size ? ` (${formatSize(f.size)})` : ""}`}
                                sx={{
                                  borderRadius: R_CTRL,
                                  fontSize: 11,
                                  fontWeight: 700,
                                  bgcolor: "#f8fafc",
                                  border: "1px solid #cbd5e1",
                                  color: "#1e293b",
                                  "&:hover": { bgcolor: accent.soft, borderColor: accent.border },
                                }}
                              />
                            ))}
                            {item.files.length > 3 && (
                              <Chip
                                size="small"
                                label={`+${item.files.length - 3} more`}
                                sx={{ borderRadius: R_CTRL, fontSize: 11, fontWeight: 700 }}
                              />
                            )}
                          </Stack>
                        )}

                        <Stack direction="row" spacing={1} sx={{ mt: "auto", pt: 0.5 }}>
                          <Button
                            size="small"
                            variant="outlined"
                            startIcon={<VisibilityOutlined sx={{ fontSize: 15 }} />}
                            onClick={() => setDetailItem(item)}
                            sx={{ borderRadius: R_CTRL, textTransform: "none", fontSize: 12, fontWeight: 700, borderColor: accent.border, color: accent.main }}
                          >
                            View Details
                          </Button>
                          {item.files?.[0]?.url && (
                            <Button
                              size="small"
                              variant="contained"
                              component="a"
                              href={item.files[0].url}
                              target="_blank"
                              rel="noopener noreferrer"
                              startIcon={<OpenInNew sx={{ fontSize: 14 }} />}
                              sx={{ borderRadius: R_CTRL, textTransform: "none", fontSize: 12, fontWeight: 700, background: accent.grad, boxShadow: "none" }}
                            >
                              Open File
                            </Button>
                          )}
                        </Stack>
                      </CardContent>
                    </Card>
                  </Grid>
                );
              })}
            </Grid>
          )}
        </CardContent>
      </Card>

      {/* Details Modal */}
      <Dialog
        open={Boolean(detailItem)}
        onClose={() => setDetailItem(null)}
        maxWidth="md"
        fullWidth
        PaperProps={{ sx: { borderRadius: R_MAIN } }}
      >
        <DialogTitle sx={{ py: 1.5, px: 2.5, bgcolor: "#fff7ed", borderBottom: "1px solid #fed7aa" }}>
          <Stack direction="row" justifyContent="space-between" alignItems="center">
            <Stack direction="row" spacing={1} alignItems="center">
              <MenuBookOutlined sx={{ color: "#ea580c" }} />
              <Typography sx={{ fontWeight: 800, fontSize: 16, color: "#0f172a" }}>
                {detailItem?.title}
              </Typography>
            </Stack>
            <IconButton size="small" onClick={() => setDetailItem(null)}>
              <Close fontSize="small" />
            </IconButton>
          </Stack>
        </DialogTitle>
        <DialogContent sx={{ p: 2.5 }}>
          {detailItem && (
            <Stack spacing={2}>
              <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap>
                <Chip size="small" label={detailItem.subject} sx={{ borderRadius: R_CTRL, fontWeight: 700, bgcolor: "#eef2ff", color: "#4f46e5" }} />
                <Chip size="small" label={detailItem.category} sx={{ borderRadius: R_CTRL, fontWeight: 700, bgcolor: "#fff7ed", color: "#ea580c" }} />
                <Chip size="small" label={detailItem.source} sx={{ borderRadius: R_CTRL, fontWeight: 600 }} />
                <Chip size="small" label={`Updated: ${formatDate(detailItem.uploadedAt)}`} sx={{ borderRadius: R_CTRL }} />
              </Stack>

              {detailItem.description && (
                <Box>
                  <Typography sx={{ fontSize: 11.5, fontWeight: 800, color: "#64748b", textTransform: "uppercase", mb: 0.4 }}>
                    Description
                  </Typography>
                  <Typography sx={{ fontSize: 13, color: "#334155", whiteSpace: "pre-line", lineHeight: 1.6 }}>
                    {detailItem.description}
                  </Typography>
                </Box>
              )}

              {detailItem.goals && (
                <Box sx={{ p: 1.5, borderRadius: R_CTRL, bgcolor: "#ecfdf5", border: "1px solid #a7f3d0" }}>
                  <Typography sx={{ fontSize: 11.5, fontWeight: 800, color: "#047857", textTransform: "uppercase", mb: 0.4 }}>
                    Learning Goals / Objectives
                  </Typography>
                  <Typography sx={{ fontSize: 13, color: "#1e293b", whiteSpace: "pre-line" }}>{detailItem.goals}</Typography>
                </Box>
              )}

              {detailItem.scopeAndSequence && (
                <Box sx={{ p: 1.5, borderRadius: R_CTRL, bgcolor: "#eef2ff", border: "1px solid #c7d2fe" }}>
                  <Typography sx={{ fontSize: 11.5, fontWeight: 800, color: "#4338ca", textTransform: "uppercase", mb: 0.4 }}>
                    Scope & Sequence / Chapters
                  </Typography>
                  <Typography sx={{ fontSize: 13, color: "#1e293b", whiteSpace: "pre-line" }}>{detailItem.scopeAndSequence}</Typography>
                </Box>
              )}

              {detailItem.files?.length > 0 && (
                <Box>
                  <Typography sx={{ fontSize: 11.5, fontWeight: 800, color: "#64748b", textTransform: "uppercase", mb: 0.75 }}>
                    Attachments ({detailItem.files.length})
                  </Typography>
                  <Stack spacing={0.75}>
                    {detailItem.files.map((f, i) => (
                      <Paper
                        key={`modal-file-${i}`}
                        elevation={0}
                        sx={{
                          p: 1.25,
                          borderRadius: R_CTRL,
                          border: "1px solid #cbd5e1",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          gap: 1,
                        }}
                      >
                        <Stack direction="row" spacing={1} alignItems="center" sx={{ minWidth: 0 }}>
                          <AttachFileOutlined sx={{ fontSize: 18, color: "#4f46e5" }} />
                          <Box sx={{ minWidth: 0 }}>
                            <Typography noWrap sx={{ fontSize: 12.5, fontWeight: 700, color: "#0f172a" }}>{f.name}</Typography>
                            {(f.type || f.size > 0) && (
                              <Typography sx={{ fontSize: 11, color: "#64748b" }}>
                                {[f.type, formatSize(f.size)].filter(Boolean).join(" • ")}
                              </Typography>
                            )}
                          </Box>
                        </Stack>
                        <Button
                          size="small"
                          variant="contained"
                          component="a"
                          href={f.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          startIcon={<OpenInNew sx={{ fontSize: 14 }} />}
                          sx={{ borderRadius: R_CTRL, textTransform: "none", fontWeight: 700, bgcolor: "#4f46e5", flexShrink: 0 }}
                        >
                          Open / Download
                        </Button>
                      </Paper>
                    ))}
                  </Stack>
                </Box>
              )}
            </Stack>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 2.5, py: 1.5, borderTop: "1px solid #e2e8f0" }}>
          <Button onClick={() => setDetailItem(null)} sx={{ borderRadius: R_CTRL, textTransform: "none", fontWeight: 700 }}>
            Close
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
