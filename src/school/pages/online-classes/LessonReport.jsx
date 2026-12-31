import { useEffect, useMemo, useState } from "react";
import PropTypes from "prop-types";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  FormHelperText,
  Grid,
  IconButton,
  MenuItem,
  Select,
  Snackbar,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import {
  Add as AddIcon,
  AssignmentOutlined as ReportIcon,
  CalendarTodayOutlined as CalendarIcon,
  Close as CloseIcon,
  DeleteOutline as DeleteIcon,
  Download as DownloadIcon,
  EditOutlined as EditIcon,
  InboxOutlined as InboxIcon,
  Refresh as RefreshIcon,
  RestartAlt as ResetIcon,
  WarningAmberRounded as WarnIcon,
} from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import {
  clearOnlineClassNotice,
  createOnlineClass,
  deleteOnlineClass,
  fetchCourseOptions,
  fetchOnlineClass,
  updateOnlineClass,
} from "../../../state/onlineClassSlice";

const BRAND = "#4f46e5";
const BRAND_DARK = "#4338ca";
const INK = "#1e293b";
const MUTED = "#64748b";
const RADIUS = "3px";
const RESOURCE = "lesson-report";

const todayISO = () => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
};

const initialForm = {
  courseId: "",
  date: todayISO(),
  coordinatorId: "",
  classId: "",
  sectionId: "",
  subjectId: "",
  courseName: "",
  lessonName: "",
  remarks: "",
};

const TINTS = [
  { bg: "#eef2ff", fg: "#4338ca", bd: "#c7d2fe" },
  { bg: "#ecfdf5", fg: "#047857", bd: "#a7f3d0" },
  { bg: "#fffbeb", fg: "#b45309", bd: "#fde68a" },
  { bg: "#fff1f2", fg: "#be123c", bd: "#fecdd3" },
  { bg: "#f5f3ff", fg: "#6d28d9", bd: "#ddd6fe" },
  { bg: "#f0f9ff", fg: "#0369a1", bd: "#bae6fd" },
];

const tintFor = (text = "") => {
  let h = 0;
  for (const ch of String(text)) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return TINTS[h % TINTS.length];
};

const fieldSx = {
  "& .MuiOutlinedInput-root, &.MuiOutlinedInput-root": {
    borderRadius: RADIUS,
    fontSize: "12.5px",
    backgroundColor: "#ffffff",
    transition: "box-shadow .15s ease",
    "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: "#94a3b8" },
    "&.Mui-focused": { boxShadow: "0 0 0 3px rgba(79, 70, 229, 0.14)" },
    "&.Mui-focused .MuiOutlinedInput-notchedOutline, &.Mui-focused fieldset": { borderColor: BRAND },
  },
  "& .MuiFormHelperText-root": { fontSize: "11px", marginLeft: 0 },
};

const menuProps = {
  PaperProps: {
    sx: {
      borderRadius: RADIUS,
      mt: 0.5,
      maxHeight: 280,
      boxShadow: "0 6px 20px rgba(15, 23, 42, 0.12)",
      "& .MuiMenuItem-root": { fontSize: "12.5px", minHeight: 32 },
    },
  },
};

const placeholder = (text) => (
  <Typography sx={{ color: "#94a3b8", fontSize: "12.5px" }}>{text}</Typography>
);

const formatDate = (value) => {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
};

const csvEscape = (value) => {
  const s = String(value ?? "");
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

function Tag({ text, tint }) {
  if (!text) return <span>-</span>;
  const t = tint || tintFor(text);
  return (
    <Box
      component="span"
      sx={{
        display: "inline-block",
        px: 0.9,
        py: 0.15,
        fontSize: "11.5px",
        fontWeight: 500,
        lineHeight: 1.6,
        borderRadius: RADIUS,
        backgroundColor: t.bg,
        color: t.fg,
        border: `1px solid ${t.bd}`,
        whiteSpace: "nowrap",
      }}
    >
      {text}
    </Box>
  );
}
Tag.propTypes = {
  text: PropTypes.string,
  tint: PropTypes.shape({
    bg: PropTypes.string,
    fg: PropTypes.string,
    bd: PropTypes.string,
  }),
};

function Initial({ name }) {
  const t = tintFor(name);
  return (
    <Box
      sx={{
        width: 22,
        height: 22,
        display: "grid",
        placeItems: "center",
        borderRadius: RADIUS,
        fontSize: "11px",
        fontWeight: 700,
        backgroundColor: t.bg,
        color: t.fg,
        border: `1px solid ${t.bd}`,
        flexShrink: 0,
      }}
    >
      {String(name || "?").trim().charAt(0).toUpperCase()}
    </Box>
  );
}
Initial.propTypes = {
  name: PropTypes.string,
};

function StatTile({ label, value, color, bg }) {
  return (
    <Box
      sx={{
        flex: "1 1 120px",
        minWidth: 110,
        px: 1.5,
        py: 1,
        borderRadius: RADIUS,
        backgroundColor: bg,
        borderLeft: `3px solid ${color}`,
      }}
    >
      <Typography sx={{ fontSize: "11px", color: MUTED }}>{label}</Typography>
      <Typography sx={{ fontSize: "18px", fontWeight: 700, color, lineHeight: 1.25 }}>{value}</Typography>
    </Box>
  );
}
StatTile.propTypes = {
  label: PropTypes.string.isRequired,
  value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
  color: PropTypes.string.isRequired,
  bg: PropTypes.string.isRequired,
};

function FieldLabel({ required, children }) {
  return (
    <Typography sx={{ fontSize: "12px", fontWeight: 600, color: "#334155", mb: 0.5 }}>
      {required ? (
        <Box component="span" sx={{ color: "#e11d48", mr: 0.4 }}>
          *
        </Box>
      ) : null}
      {children}
    </Typography>
  );
}
FieldLabel.propTypes = {
  required: PropTypes.bool,
  children: PropTypes.node,
};

export default function LessonReport() {
  const dispatch = useDispatch();
  const {
    recordsByResource = {},
    options = { classes: [], sections: [], subjects: [], coordinators: [], courses: [], currentUserCoordinatorId: "" },
    optionsLoading = false,
    loading = false,
    saving = false,
    error = null,
    success = null,
  } = useSelector((state) => state.onlineClass || {});

  const records = useMemo(() => recordsByResource[RESOURCE] || [], [recordsByResource]);
  const coordinators = options.coordinators || [];
  const classes = options.classes || [];
  const sections = options.sections || [];
  const subjects = options.subjects || [];
  const courses = options.courses || [];
  const currentUserCoordinatorId = options.currentUserCoordinatorId || "";

  const emptyFilters = {
    startDate: "",
    endDate: "",
    coordinatorId: "",
    classId: "",
    sectionId: "",
  };
  const [filters, setFilters] = useState(emptyFilters);
  const [scopeFilter, setScopeFilter] = useState("all");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    dispatch(fetchOnlineClass(RESOURCE));
    dispatch(fetchCourseOptions());
  }, [dispatch]);

  const stats = useMemo(() => {
    const uniq = (key) =>
      new Set(records.map((r) => (r.data || {})[key]).filter(Boolean)).size;
    const mine = currentUserCoordinatorId
      ? records.filter((r) => String(r.data?.coordinatorId || "") === String(currentUserCoordinatorId)).length
      : 0;
    return {
      total: records.length,
      mine,
      coordinators: uniq("coordinatorName"),
      classes: uniq("className"),
      courses: uniq("courseName"),
    };
  }, [records, currentUserCoordinatorId]);

  const visibleRecords = useMemo(() => {
    if (scopeFilter === "mine" && currentUserCoordinatorId) {
      return records.filter(
        (r) => String(r.data?.coordinatorId || "") === String(currentUserCoordinatorId)
      );
    }
    return records;
  }, [records, scopeFilter, currentUserCoordinatorId]);

  const handleRefresh = () => {
    dispatch(fetchOnlineClass(RESOURCE));
    dispatch(fetchCourseOptions());
  };

  const handleSearch = (e) => {
    if (e?.preventDefault) e.preventDefault();
    const params = {};
    if (filters.startDate) params.startDate = filters.startDate;
    if (filters.endDate) params.endDate = filters.endDate;
    if (filters.coordinatorId) params.coordinatorId = filters.coordinatorId;
    if (filters.classId) params.classId = filters.classId;
    if (filters.sectionId) params.sectionId = filters.sectionId;
    dispatch(fetchOnlineClass({ resource: RESOURCE, params }));
  };

  const handleReset = () => {
    setFilters(emptyFilters);
    setScopeFilter("all");
    dispatch(fetchOnlineClass(RESOURCE));
  };

  const hasFilters = Object.values(filters).some(Boolean) || scopeFilter !== "all";

  const handleExportCsv = () => {
    if (!visibleRecords.length) return;
    const headers = ["S.No", "Course Coordinator", "Date", "Class", "Section", "Subject", "Course Name", "Lesson Name", "Remarks"];
    const lines = [
      headers.map(csvEscape).join(","),
      ...visibleRecords.map((record, idx) => {
        const d = record.data || {};
        return [
          idx + 1,
          d.coordinatorName || "",
          formatDate(d.date || record.createdAt),
          d.className || "",
          d.sectionName || "",
          d.subjectName || "",
          d.courseName || "",
          d.lessonName || "",
          d.remarks || "",
        ].map(csvEscape).join(",");
      }),
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `lesson-report-${todayISO()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const openAddModal = () => {
    setEditingRecord(null);
    setForm({
      ...initialForm,
      date: todayISO(),
      coordinatorId: currentUserCoordinatorId || "",
    });
    setErrors({});
    setModalOpen(true);
  };

  const openEditModal = (record) => {
    const data = record.data || {};
    setEditingRecord(record);
    setForm({
      courseId: data.courseId || "",
      date: data.date ? String(data.date).slice(0, 10) : todayISO(),
      coordinatorId: data.coordinatorId || "",
      classId: data.classId || "",
      sectionId: data.sectionId || "",
      subjectId: data.subjectId || "",
      courseName: data.courseName || "",
      lessonName: data.lessonName || "",
      remarks: data.remarks || "",
    });
    setErrors({});
    setModalOpen(true);
  };

  const closeModal = () => {
    if (saving) return;
    setModalOpen(false);
    setEditingRecord(null);
    setForm(initialForm);
    setErrors({});
  };

  const handleCourseSelect = (courseId) => {
    const selected = courses.find((c) => c._id === courseId);
    if (!selected) {
      setForm((prev) => ({ ...prev, courseId: "" }));
      return;
    }
    setForm((prev) => ({
      ...prev,
      courseId: selected._id,
      courseName: selected.courseName || prev.courseName,
      classId: selected.classId || prev.classId,
      sectionId: (Array.isArray(selected.sectionIds) && selected.sectionIds[0]) || prev.sectionId,
      subjectId: selected.subjectId || prev.subjectId,
      coordinatorId: selected.coordinatorId || prev.coordinatorId,
    }));
    setErrors((prev) => ({
      ...prev,
      courseName: "",
      classId: "",
      subjectId: "",
      coordinatorId: "",
    }));
  };

  const clearError = (key) => {
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: "" }));
  };

  const validate = () => {
    const next = {};
    if (!form.date) next.date = "Date is required";
    if (!form.coordinatorId) next.coordinatorId = "Course coordinator is required";
    if (!form.classId) next.classId = "Class is required";
    if (!form.subjectId) next.subjectId = "Subject is required";
    if (!form.courseName.trim()) next.courseName = "Course name is required";
    if (!form.lessonName.trim()) next.lessonName = "Lesson name is required";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    const selectedCoord = coordinators.find((c) => c._id === form.coordinatorId);
    const selectedClass = classes.find((c) => c._id === form.classId);
    const selectedSection = sections.find((s) => s._id === form.sectionId);
    const selectedSubject = subjects.find((s) => s._id === form.subjectId);

    const payload = {
      courseId: form.courseId,
      courseName: form.courseName.trim(),
      lessonName: form.lessonName.trim(),
      date: form.date,
      coordinatorId: form.coordinatorId,
      coordinatorName: selectedCoord?.label || selectedCoord?.name || "",
      classId: form.classId,
      className: selectedClass?.class_text || "",
      sectionId: form.sectionId,
      sectionName: selectedSection?.name || "",
      subjectId: form.subjectId,
      subjectName: selectedSubject?.subject_name || "",
      remarks: form.remarks.trim(),
      status: "Active",
    };

    const result = editingRecord?._id
      ? await dispatch(updateOnlineClass({ resource: RESOURCE, id: editingRecord._id, data: payload }))
      : await dispatch(createOnlineClass({ resource: RESOURCE, data: payload }));

    if (!result.error) {
      closeModal();
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget?._id) return;
    await dispatch(deleteOnlineClass({ resource: RESOURCE, id: deleteTarget._id }));
    setDeleteTarget(null);
  };

  const dateInputSx = (hasValue) => ({
    border: "none",
    outline: "none",
    fontSize: "12px",
    color: hasValue ? INK : "#94a3b8",
    width: "100%",
    background: "transparent",
    fontFamily: "inherit",
  });

  const primaryBtnSx = {
    backgroundImage: "linear-gradient(135deg, #4f46e5 0%, #0ea5e9 100%)",
    "&:hover": {
      backgroundImage: "linear-gradient(135deg, #4338ca 0%, #0284c7 100%)",
      transform: "translateY(-1px)",
      boxShadow: "0 4px 12px rgba(79,70,229,0.28)",
    },
    textTransform: "none",
    fontWeight: 600,
    fontSize: "12.5px",
    borderRadius: RADIUS,
    boxShadow: "none",
    transition: "all .15s ease",
  };

  return (
    <Box sx={{ p: { xs: 1.5, md: 2.5 }, backgroundColor: "#f4f6fb", minHeight: "calc(100vh - 64px)" }}>
      <Card
        elevation={0}
        sx={{
          borderRadius: "4px",
          border: "1px solid #e2e8f0",
          boxShadow: "0 1px 3px rgba(15, 23, 42, 0.05)",
          overflow: "hidden",
        }}
      >
        <Box sx={{ height: 3, background: `linear-gradient(90deg, ${BRAND}, #f59e0b, #0d9488, #4f46e5)` }} />

        <CardContent sx={{ p: { xs: 2, md: 2.5 } }}>
          {/* Header */}
          <Stack
            direction={{ xs: "column", sm: "row" }}
            justifyContent="space-between"
            alignItems={{ xs: "flex-start", sm: "center" }}
            spacing={1.5}
            sx={{ mb: 2 }}
          >
            <Stack direction="row" alignItems="center" spacing={1.25}>
              <Box
                sx={{
                  width: 34,
                  height: 34,
                  display: "grid",
                  placeItems: "center",
                  color: "#ffffff",
                  borderRadius: RADIUS,
                  background: `linear-gradient(135deg, ${BRAND}, ${BRAND}cc)`,
                }}
              >
                <ReportIcon sx={{ fontSize: 19 }} />
              </Box>
              <Box>
                <Typography sx={{ fontSize: "15px", fontWeight: 700, color: INK, lineHeight: 1.25 }}>
                  Lesson Report
                </Typography>
                <Typography sx={{ fontSize: "11.5px", color: MUTED }}>
                  Log and track lessons taught across classes, subjects, and courses
                </Typography>
              </Box>
            </Stack>

            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
              <Button
                variant="outlined"
                startIcon={<DownloadIcon sx={{ fontSize: 16 }} />}
                onClick={handleExportCsv}
                disabled={visibleRecords.length === 0}
                sx={{
                  textTransform: "none",
                  fontSize: "12px",
                  fontWeight: 600,
                  borderRadius: RADIUS,
                  borderColor: "#c7d2fe",
                  color: BRAND,
                  "&:hover": { borderColor: BRAND, backgroundColor: "#eef2ff" },
                }}
              >
                Export CSV
              </Button>
              <Button
                variant="outlined"
                startIcon={<RefreshIcon sx={{ fontSize: 16 }} />}
                onClick={handleRefresh}
                disabled={loading || optionsLoading}
                sx={{
                  textTransform: "none",
                  fontSize: "12px",
                  fontWeight: 600,
                  borderRadius: RADIUS,
                  borderColor: "#cbd5e1",
                  color: "#475569",
                  "&:hover": { borderColor: "#94a3b8", backgroundColor: "#f8fafc" },
                }}
              >
                Refresh
              </Button>
              <Button
                variant="contained"
                startIcon={<AddIcon sx={{ fontSize: 17 }} />}
                onClick={openAddModal}
                sx={{ ...primaryBtnSx, px: 2, py: 0.7 }}
              >
                Log Lesson
              </Button>
            </Stack>
          </Stack>

          {/* Summary */}
          <Stack direction="row" flexWrap="wrap" useFlexGap spacing={1.25} sx={{ mb: 1.75 }}>
            <StatTile label="Lessons" value={stats.total} color="#4f46e5" bg="#eef2ff" />
            {currentUserCoordinatorId ? (
              <StatTile label="My Lessons" value={stats.mine} color="#2563eb" bg="#eff6ff" />
            ) : null}
            <StatTile label="Coordinators" value={stats.coordinators} color="#0d9488" bg="#f0fdfa" />
            <StatTile label="Classes" value={stats.classes} color="#d97706" bg="#fffbeb" />
            <StatTile label="Courses" value={stats.courses} color="#e11d48" bg="#fff1f2" />
          </Stack>

          {/* Scope Toggle (All vs My Lessons) */}
          {currentUserCoordinatorId ? (
            <Stack direction="row" spacing={1} sx={{ mb: 1.5 }}>
              {[
                { key: "all", label: `All Lessons (${stats.total})` },
                { key: "mine", label: `My Lessons (${stats.mine})` },
              ].map((pill) => {
                const active = scopeFilter === pill.key;
                return (
                  <Button
                    key={pill.key}
                    size="small"
                    onClick={() => setScopeFilter(pill.key)}
                    sx={{
                      textTransform: "none",
                      fontSize: "12px",
                      fontWeight: 600,
                      borderRadius: RADIUS,
                      px: 1.5,
                      py: 0.4,
                      border: `1px solid ${active ? BRAND : "#cbd5e1"}`,
                      bgcolor: active ? BRAND : "#fff",
                      color: active ? "#fff" : "#475569",
                      "&:hover": {
                        borderColor: BRAND,
                        bgcolor: active ? BRAND_DARK : "#eef2ff",
                      },
                    }}
                  >
                    {pill.label}
                  </Button>
                );
              })}
            </Stack>
          ) : null}

          {/* Filters */}
          <Box
            sx={{
              p: 1.5,
              mb: 2,
              borderRadius: RADIUS,
              backgroundColor: "#f8fafc",
              border: "1px solid #eef2f7",
            }}
          >
            <Grid container spacing={1.25} alignItems="center" component="form" onSubmit={handleSearch}>
              <Grid item xs={12} md={3.4}>
                <Stack
                  direction="row"
                  alignItems="center"
                  spacing={0.75}
                  sx={{
                    border: "1px solid #cbd5e1",
                    borderRadius: RADIUS,
                    px: 1.25,
                    height: 36,
                    backgroundColor: "#ffffff",
                    transition: "box-shadow .15s ease",
                    "&:hover": { borderColor: "#94a3b8" },
                    "&:focus-within": { borderColor: BRAND, boxShadow: "0 0 0 3px rgba(79, 70, 229, 0.14)" },
                  }}
                >
                  <Box
                    component="input"
                    type="date"
                    aria-label="Start date"
                    value={filters.startDate}
                    onChange={(e) => setFilters((prev) => ({ ...prev, startDate: e.target.value }))}
                    sx={dateInputSx(filters.startDate)}
                  />
                  <Typography sx={{ color: "#94a3b8", fontSize: "12px" }}>~</Typography>
                  <Box
                    component="input"
                    type="date"
                    aria-label="End date"
                    value={filters.endDate}
                    onChange={(e) => setFilters((prev) => ({ ...prev, endDate: e.target.value }))}
                    sx={dateInputSx(filters.endDate)}
                  />
                  <CalendarIcon sx={{ fontSize: 15, color: BRAND, flexShrink: 0 }} />
                </Stack>
              </Grid>

              <Grid item xs={12} sm={6} md={2.4}>
                <FormControl fullWidth size="small" sx={fieldSx}>
                  <Select
                    displayEmpty
                    MenuProps={menuProps}
                    value={filters.coordinatorId}
                    onChange={(e) => setFilters((prev) => ({ ...prev, coordinatorId: e.target.value }))}
                    renderValue={(val) => {
                      if (!val) return placeholder("Select Coordinator");
                      return coordinators.find((c) => c._id === val)?.label || val;
                    }}
                  >
                    <MenuItem value="">All coordinators</MenuItem>
                    {coordinators.map((coord) => (
                      <MenuItem key={coord._id} value={coord._id}>
                        {coord.label}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12} sm={6} md={1.9}>
                <FormControl fullWidth size="small" sx={fieldSx}>
                  <Select
                    displayEmpty
                    MenuProps={menuProps}
                    value={filters.classId}
                    onChange={(e) => setFilters((prev) => ({ ...prev, classId: e.target.value }))}
                    renderValue={(val) => {
                      if (!val) return placeholder("Class");
                      return classes.find((c) => c._id === val)?.class_text || val;
                    }}
                  >
                    <MenuItem value="">All classes</MenuItem>
                    {classes.map((cls) => (
                      <MenuItem key={cls._id} value={cls._id}>
                        {cls.class_text}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12} sm={6} md={1.9}>
                <FormControl fullWidth size="small" sx={fieldSx}>
                  <Select
                    displayEmpty
                    MenuProps={menuProps}
                    value={filters.sectionId}
                    onChange={(e) => setFilters((prev) => ({ ...prev, sectionId: e.target.value }))}
                    renderValue={(val) => {
                      if (!val) return placeholder("Section");
                      return sections.find((s) => s._id === val)?.name || val;
                    }}
                  >
                    <MenuItem value="">All sections</MenuItem>
                    {sections.map((sec) => (
                      <MenuItem key={sec._id} value={sec._id}>
                        {sec.name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12} sm={6} md={2.4}>
                <Stack direction="row" spacing={1}>
                  <Button
                    fullWidth
                    type="submit"
                    variant="contained"
                    disabled={loading}
                    sx={{ ...primaryBtnSx, height: 36 }}
                  >
                    Search
                  </Button>
                  <Button
                    onClick={handleReset}
                    disabled={loading || !hasFilters}
                    variant="outlined"
                    aria-label="Reset filters"
                    sx={{
                      height: 36,
                      minWidth: 40,
                      px: 0,
                      borderRadius: RADIUS,
                      borderColor: "#cbd5e1",
                      color: MUTED,
                      "&:hover": { borderColor: BRAND, color: BRAND, backgroundColor: "#eef2ff" },
                    }}
                  >
                    <ResetIcon sx={{ fontSize: 18 }} />
                  </Button>
                </Stack>
              </Grid>
            </Grid>
          </Box>

          {/* Table */}
          <TableContainer
            sx={{
              border: "1px solid #e2e8f0",
              borderRadius: RADIUS,
              overflowX: "auto",
            }}
          >
            <Table size="small" sx={{ minWidth: 900 }}>
              <TableHead>
                <TableRow
                  sx={{
                    backgroundColor: "#eef2ff",
                    "& th": {
                      fontWeight: 600,
                      fontSize: "12px",
                      color: "#3730a3",
                      py: 1.25,
                      borderBottom: "1px solid #c7d2fe",
                      whiteSpace: "nowrap",
                    },
                  }}
                >
                  <TableCell sx={{ width: 56 }}>S.no</TableCell>
                  <TableCell>Course Coordinator</TableCell>
                  <TableCell>Date</TableCell>
                  <TableCell>Class</TableCell>
                  <TableCell>Subject</TableCell>
                  <TableCell>Course Name</TableCell>
                  <TableCell>Lesson Name</TableCell>
                  <TableCell sx={{ width: 92 }}>Action</TableCell>
                </TableRow>
              </TableHead>

              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={8} align="center" sx={{ py: 7 }}>
                      <CircularProgress size={26} sx={{ color: BRAND }} />
                    </TableCell>
                  </TableRow>
                ) : visibleRecords.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} align="center" sx={{ py: 7, borderBottom: "none" }}>
                      <Stack alignItems="center" spacing={0.75}>
                        <InboxIcon sx={{ fontSize: 40, color: "#c7d2fe" }} />
                        <Typography sx={{ color: INK, fontSize: "13px", fontWeight: 600 }}>
                          {hasFilters ? "No lessons match these filters" : "No Data"}
                        </Typography>
                        <Typography sx={{ color: MUTED, fontSize: "12px" }}>
                          {hasFilters
                            ? "Try a different date range or clear the filters."
                            : "Log your first taught lesson to start tracking."}
                        </Typography>
                        {!hasFilters ? (
                          <Button
                            variant="contained"
                            startIcon={<AddIcon sx={{ fontSize: 17 }} />}
                            onClick={openAddModal}
                            sx={{ ...primaryBtnSx, mt: 0.75 }}
                          >
                            Log Lesson
                          </Button>
                        ) : null}
                      </Stack>
                    </TableCell>
                  </TableRow>
                ) : (
                  visibleRecords.map((record, index) => {
                    const data = record.data || {};
                    return (
                      <TableRow
                        key={record._id || index}
                        hover
                        sx={{
                          transition: "background-color .12s ease",
                          "&:hover": { backgroundColor: "#fafbff" },
                          "& td": {
                            fontSize: "12.5px",
                            color: INK,
                            py: 1.1,
                            borderBottom: "1px solid #f1f5f9",
                          },
                        }}
                      >
                        <TableCell sx={{ color: MUTED }}>{index + 1}</TableCell>
                        <TableCell>
                          {data.coordinatorName ? (
                            <Stack direction="row" alignItems="center" spacing={0.9}>
                              <Initial name={data.coordinatorName} />
                              <span>{data.coordinatorName}</span>
                            </Stack>
                          ) : (
                            "-"
                          )}
                        </TableCell>
                        <TableCell sx={{ color: "#475569", whiteSpace: "nowrap" }}>
                          {formatDate(data.date || record.createdAt)}
                        </TableCell>
                        <TableCell>
                          <Tag
                            text={[data.className, data.sectionName ? `(${data.sectionName})` : ""].filter(Boolean).join(" ")}
                            tint={TINTS[0]}
                          />
                        </TableCell>
                        <TableCell>
                          <Tag text={data.subjectName} tint={TINTS[1]} />
                        </TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>{data.courseName || "-"}</TableCell>
                        <TableCell sx={{ color: "#334155" }}>
                          <Typography sx={{ fontSize: "12.5px", fontWeight: 600, color: INK }}>
                            {data.lessonName || "-"}
                          </Typography>
                          {data.remarks ? (
                            <Typography sx={{ fontSize: "11px", color: MUTED }}>
                              {data.remarks}
                            </Typography>
                          ) : null}
                        </TableCell>
                        <TableCell>
                          <Stack direction="row" spacing={0.5}>
                            <Tooltip title="Edit lesson">
                              <IconButton
                                size="small"
                                onClick={() => openEditModal(record)}
                                aria-label="Edit lesson"
                                sx={{
                                  borderRadius: RADIUS,
                                  color: BRAND,
                                  backgroundColor: "#eef2ff",
                                  "&:hover": { backgroundColor: "#e0e7ff" },
                                }}
                              >
                                <EditIcon sx={{ fontSize: 16 }} />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Delete lesson">
                              <IconButton
                                size="small"
                                onClick={() => setDeleteTarget(record)}
                                aria-label="Delete lesson"
                                sx={{
                                  borderRadius: RADIUS,
                                  color: "#e11d48",
                                  backgroundColor: "#fff1f2",
                                  "&:hover": { backgroundColor: "#ffe4e6" },
                                }}
                              >
                                <DeleteIcon sx={{ fontSize: 16 }} />
                              </IconButton>
                            </Tooltip>
                          </Stack>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>

      {/* Log / Edit Lesson Dialog */}
      <Dialog
        open={modalOpen}
        onClose={closeModal}
        fullWidth
        maxWidth="sm"
        PaperProps={{
          sx: {
            borderRadius: "4px",
            overflow: "hidden",
            boxShadow: "0 12px 32px rgba(15, 23, 42, 0.18)",
          },
        }}
      >
        <Box sx={{ height: 3, background: `linear-gradient(90deg, ${BRAND}, #f59e0b, #0d9488, #4f46e5)` }} />
        <form onSubmit={handleSubmit}>
          <DialogTitle
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              py: 1.5,
              px: 2.5,
              fontSize: "14.5px",
              fontWeight: 700,
              color: INK,
              borderBottom: "1px solid #f1f5f9",
            }}
          >
            {editingRecord ? "Edit Lesson Report" : "Log Taught Lesson"}
            <IconButton size="small" onClick={closeModal} aria-label="Close" sx={{ color: MUTED, borderRadius: RADIUS }}>
              <CloseIcon sx={{ fontSize: 18 }} />
            </IconButton>
          </DialogTitle>

          <DialogContent sx={{ px: 2.5, pt: 2.25, pb: 1 }}>
            <Grid container spacing={1.75} sx={{ pt: 0.5 }}>
              {/* Optional linked Course */}
              <Grid item xs={12} sm={8}>
                <FieldLabel>Select Course (optional — auto-fills details)</FieldLabel>
                <FormControl fullWidth size="small" sx={fieldSx}>
                  <Select
                    displayEmpty
                    MenuProps={menuProps}
                    value={form.courseId}
                    onChange={(e) => handleCourseSelect(e.target.value)}
                    renderValue={(val) => {
                      if (!val) return placeholder(optionsLoading ? "Loading courses..." : "Choose an existing course");
                      const c = courses.find((item) => item._id === val);
                      return c ? `${c.courseName}${c.className ? ` (${c.className})` : ""}` : val;
                    }}
                  >
                    <MenuItem value="">None (enter manually)</MenuItem>
                    {courses.map((course) => (
                      <MenuItem key={course._id} value={course._id}>
                        {course.courseName}
                        {course.className ? ` — ${course.className}` : ""}
                        {course.subjectName ? ` · ${course.subjectName}` : ""}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>

              {/* Date */}
              <Grid item xs={12} sm={4}>
                <FieldLabel required>Date</FieldLabel>
                <TextField
                  fullWidth
                  size="small"
                  type="date"
                  value={form.date}
                  onChange={(e) => {
                    setForm((prev) => ({ ...prev, date: e.target.value }));
                    clearError("date");
                  }}
                  error={Boolean(errors.date)}
                  helperText={errors.date}
                  sx={fieldSx}
                />
              </Grid>

              {/* Coordinator */}
              <Grid item xs={12} sm={6}>
                <FieldLabel required>Course Coordinator</FieldLabel>
                <FormControl fullWidth size="small" error={Boolean(errors.coordinatorId)} sx={fieldSx}>
                  <Select
                    displayEmpty
                    MenuProps={menuProps}
                    value={form.coordinatorId}
                    onChange={(e) => {
                      setForm((prev) => ({ ...prev, coordinatorId: e.target.value }));
                      clearError("coordinatorId");
                    }}
                    renderValue={(val) => {
                      if (!val) return placeholder(optionsLoading ? "Loading coordinators..." : "Select coordinator");
                      return coordinators.find((c) => c._id === val)?.label || val;
                    }}
                  >
                    {coordinators.map((coord) => (
                      <MenuItem key={coord._id} value={coord._id}>
                        {coord.label}
                      </MenuItem>
                    ))}
                  </Select>
                  {errors.coordinatorId ? <FormHelperText>{errors.coordinatorId}</FormHelperText> : null}
                </FormControl>
              </Grid>

              {/* Subject */}
              <Grid item xs={12} sm={6}>
                <FieldLabel required>Subject</FieldLabel>
                <FormControl fullWidth size="small" error={Boolean(errors.subjectId)} sx={fieldSx}>
                  <Select
                    displayEmpty
                    MenuProps={menuProps}
                    value={form.subjectId}
                    onChange={(e) => {
                      setForm((prev) => ({ ...prev, subjectId: e.target.value }));
                      clearError("subjectId");
                    }}
                    renderValue={(val) => {
                      if (!val) return placeholder(optionsLoading ? "Loading subjects..." : "Select subject");
                      return subjects.find((s) => s._id === val)?.subject_name || val;
                    }}
                  >
                    {subjects.map((sub) => (
                      <MenuItem key={sub._id} value={sub._id}>
                        {sub.subject_name}
                      </MenuItem>
                    ))}
                  </Select>
                  {errors.subjectId ? <FormHelperText>{errors.subjectId}</FormHelperText> : null}
                </FormControl>
              </Grid>

              {/* Class */}
              <Grid item xs={12} sm={6}>
                <FieldLabel required>Class</FieldLabel>
                <FormControl fullWidth size="small" error={Boolean(errors.classId)} sx={fieldSx}>
                  <Select
                    displayEmpty
                    MenuProps={menuProps}
                    value={form.classId}
                    onChange={(e) => {
                      setForm((prev) => ({ ...prev, classId: e.target.value }));
                      clearError("classId");
                    }}
                    renderValue={(val) => {
                      if (!val) return placeholder(optionsLoading ? "Loading classes..." : "Select class");
                      return classes.find((c) => c._id === val)?.class_text || val;
                    }}
                  >
                    {classes.map((cls) => (
                      <MenuItem key={cls._id} value={cls._id}>
                        {cls.class_text}
                      </MenuItem>
                    ))}
                  </Select>
                  {errors.classId ? <FormHelperText>{errors.classId}</FormHelperText> : null}
                </FormControl>
              </Grid>

              {/* Section */}
              <Grid item xs={12} sm={6}>
                <FieldLabel>Section</FieldLabel>
                <FormControl fullWidth size="small" sx={fieldSx}>
                  <Select
                    displayEmpty
                    MenuProps={menuProps}
                    value={form.sectionId}
                    onChange={(e) => setForm((prev) => ({ ...prev, sectionId: e.target.value }))}
                    renderValue={(val) => {
                      if (!val) return placeholder("Select section");
                      return sections.find((s) => s._id === val)?.name || val;
                    }}
                  >
                    <MenuItem value="">All / None</MenuItem>
                    {sections.map((sec) => (
                      <MenuItem key={sec._id} value={sec._id}>
                        {sec.name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>

              {/* Course Name */}
              <Grid item xs={12} sm={6}>
                <FieldLabel required>Course Name</FieldLabel>
                <TextField
                  fullWidth
                  size="small"
                  placeholder="e.g. Algebra Basics"
                  value={form.courseName}
                  onChange={(e) => {
                    setForm((prev) => ({ ...prev, courseName: e.target.value }));
                    clearError("courseName");
                  }}
                  error={Boolean(errors.courseName)}
                  helperText={errors.courseName}
                  sx={fieldSx}
                />
              </Grid>

              {/* Lesson Name */}
              <Grid item xs={12} sm={6}>
                <FieldLabel required>Lesson Name</FieldLabel>
                <TextField
                  fullWidth
                  size="small"
                  placeholder="e.g. Linear Equations Intro"
                  value={form.lessonName}
                  onChange={(e) => {
                    setForm((prev) => ({ ...prev, lessonName: e.target.value }));
                    clearError("lessonName");
                  }}
                  error={Boolean(errors.lessonName)}
                  helperText={errors.lessonName}
                  sx={fieldSx}
                />
              </Grid>

              {/* Remarks */}
              <Grid item xs={12}>
                <FieldLabel>Remarks / Notes</FieldLabel>
                <TextField
                  fullWidth
                  multiline
                  rows={2}
                  size="small"
                  placeholder="Optional summary of topics covered or homework given"
                  value={form.remarks}
                  onChange={(e) => setForm((prev) => ({ ...prev, remarks: e.target.value }))}
                  sx={fieldSx}
                />
              </Grid>
            </Grid>
          </DialogContent>

          <DialogActions sx={{ px: 2.5, py: 1.75 }}>
            <Button
              onClick={closeModal}
              disabled={saving}
              sx={{ textTransform: "none", fontSize: "12.5px", color: MUTED, borderRadius: RADIUS }}
            >
              Cancel
            </Button>
            <Button type="submit" variant="contained" disabled={saving} sx={{ ...primaryBtnSx, px: 2.5 }}>
              {saving ? "Saving..." : editingRecord ? "Update Lesson" : "Save Lesson"}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        maxWidth="xs"
        fullWidth
        PaperProps={{ sx: { borderRadius: "4px", overflow: "hidden" } }}
      >
        <Box sx={{ height: 3, backgroundColor: "#e11d48" }} />
        <DialogTitle sx={{ display: "flex", alignItems: "center", gap: 1, fontSize: "14.5px", fontWeight: 700, py: 1.75 }}>
          <WarnIcon sx={{ fontSize: 20, color: "#e11d48" }} />
          Delete Lesson Report
        </DialogTitle>
        <DialogContent sx={{ pb: 1 }}>
          <Typography sx={{ fontSize: "12.5px", color: "#475569" }}>
            Are you sure you want to delete{" "}
            <strong>{deleteTarget?.data?.lessonName || deleteTarget?.data?.courseName || "this lesson report"}</strong>? This cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button
            onClick={() => setDeleteTarget(null)}
            sx={{ textTransform: "none", fontSize: "12.5px", color: MUTED, borderRadius: RADIUS }}
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={handleConfirmDelete}
            sx={{
              textTransform: "none",
              fontSize: "12.5px",
              fontWeight: 600,
              boxShadow: "none",
              borderRadius: RADIUS,
              backgroundColor: "#e11d48",
              "&:hover": { backgroundColor: "#be123c" },
            }}
          >
            Delete
          </Button>
        </DialogActions>
      </Dialog>

      {/* Notifications */}
      <Snackbar
        open={Boolean(error)}
        autoHideDuration={4000}
        onClose={() => dispatch(clearOnlineClassNotice())}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert
          severity="error"
          onClose={() => dispatch(clearOnlineClassNotice())}
          variant="filled"
          sx={{ borderRadius: RADIUS, fontSize: "12.5px" }}
        >
          {error}
        </Alert>
      </Snackbar>

      <Snackbar
        open={Boolean(success)}
        autoHideDuration={3000}
        onClose={() => dispatch(clearOnlineClassNotice())}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert
          severity="success"
          onClose={() => dispatch(clearOnlineClassNotice())}
          variant="filled"
          sx={{ borderRadius: RADIUS, fontSize: "12.5px" }}
        >
          {success}
        </Alert>
      </Snackbar>
    </Box>
  );
}
