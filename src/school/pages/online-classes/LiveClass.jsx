import { useEffect, useMemo, useState } from "react";
import PropTypes from "prop-types";
import {
  Alert,
  Box,
  Button,
  Checkbox,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  ListItemText,
  MenuItem,
  Pagination,
  Snackbar,
  Stack,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tabs,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import {
  ArrowBack as ArrowBackIcon,
  CheckCircleOutline as CheckIcon,
  ContentCopy as CopyIcon,
  DeleteOutline as DeleteIcon,
  EditOutlined as EditIcon,
  EventAvailableOutlined as ScheduledIcon,
  InboxOutlined as InboxIcon,
  MailOutline as InviteIcon,
  OpenInNew as OpenInNewIcon,
  Refresh as RefreshIcon,
  VideocamOutlined as VideocamIcon,
} from "@mui/icons-material";
import { keyframes } from "@mui/system";
import { useDispatch, useSelector } from "react-redux";
import {
  clearOnlineClassNotice,
  createOnlineClass,
  deleteOnlineClass,
  fetchCourseOptions,
  fetchOnlineClass,
  updateOnlineClass,
} from "../../../state/onlineClassSlice";

const ACCENT = "#ef5a29";
const INDIGO = "#4f46e5";
const RESOURCE = "live-class";
const RADIUS = "3px";
const GRADIENT = "linear-gradient(100deg, #4f46e5, #7c3aed 55%, #db2777)";
const EXTERNAL = "External link (Zoom / Google Meet)";
const CLASS_TYPES = [
  EXTERNAL,
  "Secure broadcast (teacher video)",
  "Interactive meeting (RealtimeKit)",
];

const pulseDot = keyframes`0%,100%{opacity:1;transform:scale(1)}50%{opacity:.45;transform:scale(.82)}`;

const BADGE = {
  "Live Now": ["#dc2626", "#fee2e2"],
  Scheduled: ["#047857", "#d1fae5"],
  Inactive: ["#b91c1c", "#fee2e2"],
  Expired: ["#475569", "#e2e8f0"],
};

const initialForm = {
  meetingName: "",
  classType: EXTERNAL,
  meetingLink: "",
  startDateTime: "",
  endDateTime: "",
  coordinatorIds: [],
  classId: "",
  subjectId: "",
  sectionIds: [],
  isActive: true,
};

const fieldSx = {
  "& .MuiOutlinedInput-root": {
    borderRadius: RADIUS,
    fontSize: "12.5px",
    backgroundColor: "#fff",
    "&.Mui-focused fieldset": { borderColor: INDIGO },
  },
  "& .MuiInputLabel-root": { fontSize: "13px" },
};

const btnSx = {
  textTransform: "none",
  fontSize: "12px",
  fontWeight: 600,
  borderRadius: RADIUS,
  boxShadow: "none",
};

const solid = (color) => ({
  ...btnSx,
  backgroundImage:
    color === INDIGO
      ? "linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)"
      : `linear-gradient(135deg, ${color}, ${color}dd)`,
  color: "#fff",
  "&:hover": {
    filter: "brightness(1.04)",
    transform: "translateY(-1px)",
    boxShadow: "0 4px 10px rgba(15,23,42,0.18)",
  },
});

const soft = (color) => ({
  ...btnSx,
  color,
  bgcolor: `${color}14`,
  minWidth: 0,
  px: 1.15,
  "&:hover": { bgcolor: `${color}26` },
});

const panelSx = {
  bgcolor: "#fff",
  border: "1px solid #e2e8f0",
  borderRadius: RADIUS,
  p: { xs: 1.5, md: 2 },
};

const toDateTimeLocal = (value) => {
  const d = new Date(value || "");
  if (Number.isNaN(d.getTime())) return "";
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 16);
};

const isExpired = (data = {}) =>
  Boolean(data.endDateTime) && new Date(data.endDateTime).getTime() < Date.now();

const isLiveNow = (data = {}, status = "Active") => {
  if (data.isActive === false || status === "Inactive") return false;
  const now = Date.now();
  const start = data.startDateTime ? new Date(data.startDateTime).getTime() : 0;
  const end = data.endDateTime ? new Date(data.endDateTime).getTime() : 0;
  return Boolean(start && end && start <= now && end >= now);
};

const formatScheduleDate = (iso) => {
  if (!iso) return "-";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "-";
  return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
};

const formatScheduleTime = (iso) => {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
};

const shortClassType = (classType = "") => {
  if (classType.includes("Zoom")) return "Zoom / Meet";
  if (classType.includes("broadcast")) return "Broadcast";
  if (classType.includes("RealtimeKit")) return "Interactive";
  return classType;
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
      <Typography sx={{ fontSize: "11px", color: "#64748b" }}>{label}</Typography>
      <Typography sx={{ fontSize: "18px", fontWeight: 700, color, lineHeight: 1.25 }}>
        {value}
      </Typography>
    </Box>
  );
}
StatTile.propTypes = {
  label: PropTypes.string.isRequired,
  value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
  color: PropTypes.string.isRequired,
  bg: PropTypes.string.isRequired,
};

export default function LiveClass() {
  const dispatch = useDispatch();
  const {
    recordsByResource = {},
    options = { classes: [], subjects: [], sections: [], coordinators: [], courses: [], currentUserCoordinatorId: "" },
    optionsLoading = false,
    loading = false,
    saving = false,
    error = null,
    success = null,
  } = useSelector((state) => state.onlineClass || {});

  const records = useMemo(() => recordsByResource[RESOURCE] || [], [recordsByResource]);
  const {
    classes = [],
    subjects = [],
    sections = [],
    coordinators = [],
    courses = [],
    currentUserCoordinatorId = "",
  } = options;

  const [view, setView] = useState("list");
  const [activeTab, setActiveTab] = useState("scheduled");
  const [scopeFilter, setScopeFilter] = useState("all");
  const [filters, setFilters] = useState({ classId: "", from: "", to: "" });
  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(25);
  const [editingRecord, setEditingRecord] = useState(null);
  const [selectedCourseId, setSelectedCourseId] = useState("");
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [inviteTarget, setInviteTarget] = useState(null);
  const [copiedMode, setCopiedMode] = useState("");

  useEffect(() => {
    dispatch(fetchOnlineClass(RESOURCE));
    dispatch(fetchCourseOptions());
  }, [dispatch]);

  const scopedRecords = useMemo(() => {
    if (scopeFilter === "mine" && currentUserCoordinatorId) {
      return records.filter(
        ({ data = {} }) =>
          Array.isArray(data.coordinatorIds) &&
          data.coordinatorIds.map(String).includes(String(currentUserCoordinatorId))
      );
    }
    return records;
  }, [records, scopeFilter, currentUserCoordinatorId]);

  const stats = useMemo(() => {
    const liveNow = records.filter((r) => isLiveNow(r.data, r.status)).length;
    const scheduled = scopedRecords.filter((r) => !isExpired(r.data)).length;
    const completed = scopedRecords.filter((r) => isExpired(r.data)).length;
    const mine = currentUserCoordinatorId
      ? records.filter(
          ({ data = {} }) =>
            Array.isArray(data.coordinatorIds) &&
            data.coordinatorIds.map(String).includes(String(currentUserCoordinatorId))
        ).length
      : 0;
    return { liveNow, scheduled, completed, mine, total: records.length };
  }, [records, scopedRecords, currentUserCoordinatorId]);

  const filtered = useMemo(
    () =>
      scopedRecords
        .filter(({ data = {} }) => {
          if (isExpired(data) !== (activeTab === "completed")) return false;
          if (filters.classId && String(data.classId) !== String(filters.classId)) return false;
          const start = data.startDateTime ? new Date(data.startDateTime).getTime() : 0;
          if (filters.from && start < new Date(`${filters.from}T00:00:00`).getTime()) return false;
          if (filters.to && start > new Date(`${filters.to}T23:59:59.999`).getTime()) return false;
          return true;
        })
        .sort((a, b) => {
          const liveDiff = Number(isLiveNow(b.data, b.status)) - Number(isLiveNow(a.data, a.status));
          if (liveDiff !== 0) return liveDiff;
          const aMs = new Date(a.data?.startDateTime || 0).getTime();
          const bMs = new Date(b.data?.startDateTime || 0).getTime();
          return activeTab === "completed" ? bMs - aMs : aMs - bMs;
        }),
    [scopedRecords, activeTab, filters]
  );

  const totalPages = Math.max(1, Math.ceil(filtered.length / rowsPerPage));
  const currentPage = Math.min(page, totalPages);
  const rows = filtered.slice((currentPage - 1) * rowsPerPage, currentPage * rowsPerPage);
  const hasFilters = Boolean(filters.classId || filters.from || filters.to || scopeFilter !== "all");

  const handleRefresh = () => {
    dispatch(fetchOnlineClass(RESOURCE));
    dispatch(fetchCourseOptions());
  };

  const setFilter = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setPage(1);
  };
  const setValue = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: "" }));
  };

  const openForm = (record = null) => {
    const data = record?.data || {};
    setEditingRecord(record);
    setSelectedCourseId("");
    setForm(
      !record
        ? {
            ...initialForm,
            coordinatorIds: currentUserCoordinatorId ? [currentUserCoordinatorId] : [],
          }
        : {
            meetingName: data.meetingName || "",
            classType: data.classType || EXTERNAL,
            meetingLink: data.meetingLink || "",
            startDateTime: toDateTimeLocal(data.startDateTime),
            endDateTime: toDateTimeLocal(data.endDateTime),
            coordinatorIds: Array.isArray(data.coordinatorIds) ? data.coordinatorIds : [],
            classId: data.classId || "",
            subjectId: data.subjectId || "",
            sectionIds: Array.isArray(data.sectionIds) ? data.sectionIds : [],
            isActive:
              typeof data.isActive === "boolean" ? data.isActive : record.status !== "Inactive",
          }
    );
    setErrors({});
    setView("form");
  };

  const handleCourseQuickFill = (courseId) => {
    setSelectedCourseId(courseId);
    const course = courses.find((c) => c._id === courseId);
    if (!course) return;
    setForm((prev) => ({
      ...prev,
      meetingName: prev.meetingName || `${course.courseName} Live Class`,
      classId: course.classId || prev.classId,
      subjectId: course.subjectId || prev.subjectId,
      sectionIds:
        Array.isArray(course.sectionIds) && course.sectionIds.length
          ? course.sectionIds
          : prev.sectionIds,
      coordinatorIds: course.coordinatorId
        ? [...new Set([...(prev.coordinatorIds || []), course.coordinatorId])]
        : prev.coordinatorIds,
    }));
    setErrors((prev) => ({
      ...prev,
      classId: "",
      subjectId: "",
      sectionIds: "",
      coordinatorIds: "",
    }));
  };

  const validate = () => {
    const next = {};
    if (!form.meetingName.trim()) next.meetingName = "Meeting Name is required";
    if (form.classType === EXTERNAL && !form.meetingLink.trim())
      next.meetingLink = "Meeting Link is required";
    if (!form.startDateTime) next.startDateTime = "Meeting Date Time is required";
    if (!form.endDateTime) next.endDateTime = "Meeting End Date Time is required";
    else if (form.startDateTime && new Date(form.endDateTime) < new Date(form.startDateTime))
      next.endDateTime = "End time cannot be before start time";
    if (!form.coordinatorIds.length) next.coordinatorIds = "Select at least one coordinator";
    if (!form.classId) next.classId = "For Class is required";
    if (!form.subjectId) next.subjectId = "Subject is required";
    if (!form.sectionIds.length) next.sectionIds = "Please select For Section!";
    setErrors(next);
    return !Object.keys(next).length;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    const data = {
      ...form,
      meetingName: form.meetingName.trim(),
      meetingLink: form.meetingLink.trim(),
      coordinatorNames: coordinators
        .filter((c) => form.coordinatorIds.includes(c._id))
        .map((c) => c.label || c.name),
      className: classes.find((c) => c._id === form.classId)?.class_text || "",
      subjectName: subjects.find((s) => s._id === form.subjectId)?.subject_name || "",
      sectionNames: sections.filter((s) => form.sectionIds.includes(s._id)).map((s) => s.name),
      status: form.isActive ? "Active" : "Inactive",
    };
    const result = await dispatch(
      editingRecord?._id
        ? updateOnlineClass({ resource: RESOURCE, id: editingRecord._id, data })
        : createOnlineClass({ resource: RESOURCE, data })
    );
    if (!result.error) {
      setView("list");
      setEditingRecord(null);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget?._id) return;
    await dispatch(deleteOnlineClass({ resource: RESOURCE, id: deleteTarget._id }));
    setDeleteTarget(null);
  };

  const handleCopy = (mode) => {
    const d = inviteTarget?.data || {};
    const text =
      mode === "full"
        ? [
            `Online Class: ${d.meetingName || "-"}`,
            d.subjectName ? `Subject: ${d.subjectName}` : "",
            d.className
              ? `Class: ${d.className}${d.sectionNames?.length ? ` (${d.sectionNames.join(", ")})` : ""}`
              : "",
            d.startDateTime
              ? `Time: ${formatScheduleDate(d.startDateTime)} ${formatScheduleTime(d.startDateTime)}`
              : "",
            d.meetingLink ? `Join Link: ${d.meetingLink}` : "",
          ]
            .filter(Boolean)
            .join("\n")
        : d.meetingLink || window.location.href;
    navigator.clipboard?.writeText(text);
    setCopiedMode(mode);
    setTimeout(() => setCopiedMode(""), 2000);
  };

  const field = (key, label, extra = {}) => ({
    fullWidth: true,
    size: "small",
    label,
    required: true,
    sx: fieldSx,
    value: form[key],
    onChange: (e) => setValue(key, e.target.value),
    error: Boolean(errors[key]),
    helperText: errors[key],
    ...extra,
  });

  const multi = (list, getLabel) => ({
    multiple: true,
    renderValue: (ids) =>
      ids
        .map((id) => {
          const item = list.find((x) => x._id === id);
          return item ? getLabel(item) : id;
        })
        .join(", "),
  });

  const clearNotice = () => dispatch(clearOnlineClassNotice());
  const dialogProps = { maxWidth: "xs", fullWidth: true, PaperProps: { sx: { borderRadius: RADIUS } } };

  return (
    <Box sx={{ p: { xs: 1.5, md: 2.5 }, bgcolor: "#f4f6fb", minHeight: "calc(100vh - 64px)" }}>
      <Stack
        direction={{ xs: "column", sm: "row" }}
        justifyContent="space-between"
        alignItems={{ xs: "flex-start", sm: "center" }}
        spacing={1.5}
        sx={{ p: 2, mb: 1.75, borderRadius: RADIUS, color: "#fff", background: GRADIENT }}
      >
        <Stack direction="row" spacing={1.25} alignItems="center">
          <Box
            sx={{
              width: 36,
              height: 36,
              borderRadius: RADIUS,
              display: "grid",
              placeItems: "center",
              bgcolor: "rgba(255,255,255,0.22)",
            }}
          >
            <VideocamIcon sx={{ fontSize: 20 }} />
          </Box>
          <Box>
            <Typography sx={{ fontSize: "15.5px", fontWeight: 700, lineHeight: 1.2 }}>
              {view === "list"
                ? "Online Classes"
                : editingRecord
                  ? "Edit Online Class"
                  : "Add Online Class"}
            </Typography>
            <Typography sx={{ fontSize: "11.5px", opacity: 0.9 }}>
              {view === "list"
                ? "Schedule, manage, and launch live online sessions from the database"
                : "Fields marked with * are required"}
            </Typography>
          </Box>
        </Stack>
        <Stack direction="row" spacing={1}>
          {view === "list" ? (
            <>
              <Button
                startIcon={<RefreshIcon sx={{ fontSize: 16 }} />}
                onClick={handleRefresh}
                disabled={loading || optionsLoading}
                sx={{
                  ...btnSx,
                  color: "#fff",
                  bgcolor: "rgba(255,255,255,0.18)",
                  border: "1px solid rgba(255,255,255,0.4)",
                  "&:hover": { bgcolor: "rgba(255,255,255,0.28)" },
                }}
              >
                Refresh
              </Button>
              <Button
                onClick={() => openForm()}
                sx={{
                  ...btnSx,
                  bgcolor: ACCENT,
                  color: "#fff",
                  px: 2,
                  "&:hover": { bgcolor: "#d9481a" },
                }}
              >
                + Add Online Class
              </Button>
            </>
          ) : (
            <Button
              startIcon={<ArrowBackIcon sx={{ fontSize: 16 }} />}
              onClick={() => setView("list")}
              sx={{
                ...btnSx,
                color: "#fff",
                bgcolor: "rgba(255,255,255,0.18)",
                border: "1px solid rgba(255,255,255,0.4)",
                "&:hover": { bgcolor: "rgba(255,255,255,0.28)" },
              }}
            >
              Back to List
            </Button>
          )}
        </Stack>
      </Stack>

      {view === "list" ? (
        <Box sx={panelSx}>
          {/* Live KPI Summary Tiles */}
          <Stack direction="row" flexWrap="wrap" useFlexGap spacing={1.25} sx={{ mb: 1.75 }}>
            <StatTile label="Live Now" value={stats.liveNow} color="#dc2626" bg="#fef2f2" />
            <StatTile label="Scheduled" value={stats.scheduled} color="#059669" bg="#ecfdf5" />
            <StatTile label="Completed" value={stats.completed} color="#475569" bg="#f1f5f9" />
            {currentUserCoordinatorId ? (
              <StatTile label="My Classes" value={stats.mine} color={INDIGO} bg="#eef2ff" />
            ) : null}
          </Stack>

          {/* Scope Toggle (All vs My Classes) */}
          {currentUserCoordinatorId ? (
            <Stack direction="row" spacing={1} sx={{ mb: 1.25 }}>
              {[
                { key: "all", label: `All Online Classes (${stats.total})` },
                { key: "mine", label: `My Classes (${stats.mine})` },
              ].map((pill) => {
                const active = scopeFilter === pill.key;
                return (
                  <Button
                    key={pill.key}
                    size="small"
                    onClick={() => {
                      setScopeFilter(pill.key);
                      setPage(1);
                    }}
                    sx={{
                      ...btnSx,
                      px: 1.5,
                      py: 0.4,
                      border: `1px solid ${active ? INDIGO : "#cbd5e1"}`,
                      bgcolor: active ? INDIGO : "#fff",
                      color: active ? "#fff" : "#475569",
                      "&:hover": {
                        borderColor: INDIGO,
                        bgcolor: active ? "#4338ca" : "#eef2ff",
                      },
                    }}
                  >
                    {pill.label}
                  </Button>
                );
              })}
            </Stack>
          ) : null}

          <Stack
            direction={{ xs: "column", md: "row" }}
            justifyContent="space-between"
            alignItems={{ xs: "stretch", md: "center" }}
            spacing={1.25}
            sx={{ mb: 1.5, borderBottom: "1px solid #e2e8f0", pb: 1 }}
          >
            <Tabs
              value={activeTab}
              onChange={(_, value) => {
                setActiveTab(value);
                setPage(1);
              }}
              sx={{
                minHeight: 36,
                "& .MuiTab-root": {
                  textTransform: "none",
                  fontSize: "12.5px",
                  fontWeight: 600,
                  minHeight: 36,
                  py: 0.5,
                },
                "& .Mui-selected": { color: `${ACCENT} !important` },
                "& .MuiTabs-indicator": { bgcolor: ACCENT },
              }}
            >
              <Tab
                value="scheduled"
                icon={<ScheduledIcon sx={{ fontSize: 16 }} />}
                iconPosition="start"
                label={`Scheduled (${stats.scheduled})`}
              />
              <Tab
                value="completed"
                icon={<CheckIcon sx={{ fontSize: 16 }} />}
                iconPosition="start"
                label={`Completed (${stats.completed})`}
              />
            </Tabs>

            <Stack direction={{ xs: "column", sm: "row" }} spacing={1} alignItems="center">
              <TextField
                select
                size="small"
                value={filters.classId}
                sx={{ ...fieldSx, minWidth: 160 }}
                onChange={(e) => setFilter("classId", e.target.value)}
                SelectProps={{ displayEmpty: true }}
              >
                <MenuItem value="">All classes</MenuItem>
                {classes.map((c) => (
                  <MenuItem key={c._id} value={c._id}>
                    {c.class_text}
                  </MenuItem>
                ))}
              </TextField>
              <TextField
                type="date"
                size="small"
                label="From"
                InputLabelProps={{ shrink: true }}
                sx={fieldSx}
                value={filters.from}
                onChange={(e) => setFilter("from", e.target.value)}
              />
              <TextField
                type="date"
                size="small"
                label="To"
                InputLabelProps={{ shrink: true }}
                sx={fieldSx}
                value={filters.to}
                onChange={(e) => setFilter("to", e.target.value)}
              />
              {hasFilters ? (
                <Button
                  sx={soft("#db2777")}
                  onClick={() => {
                    setFilters({ classId: "", from: "", to: "" });
                    setScopeFilter("all");
                    setPage(1);
                  }}
                >
                  Clear
                </Button>
              ) : null}
            </Stack>
          </Stack>

          <TableContainer sx={{ border: "1px solid #e2e8f0", borderRadius: RADIUS }}>
            <Table size="small" sx={{ minWidth: 880, "& td, & th": { fontSize: "12.5px" } }}>
              <TableHead sx={{ bgcolor: "#eef2ff" }}>
                <TableRow>
                  {["Class Name", "Status", "Class", "Coordinator", "Scheduled At", "Actions"].map(
                    (h) => (
                      <TableCell key={h} sx={{ fontWeight: 700, color: "#3730a3", py: 1.25 }}>
                        {h}
                      </TableCell>
                    )
                  )}
                </TableRow>
              </TableHead>
              <TableBody>
                {loading || !rows.length ? (
                  <TableRow>
                    <TableCell colSpan={6} align="center" sx={{ py: 7, color: "#64748b" }}>
                      {loading ? (
                        <CircularProgress size={28} sx={{ color: INDIGO }} />
                      ) : (
                        <Stack alignItems="center" spacing={0.75}>
                          <InboxIcon sx={{ fontSize: 38, color: "#cbd5e1" }} />
                          <Typography sx={{ fontSize: "13px", fontWeight: 600, color: "#475569" }}>
                            No Data
                          </Typography>
                          <Typography sx={{ fontSize: "11.5px", color: "#94a3b8" }}>
                            {activeTab === "scheduled"
                              ? "Schedule an online class to share live links with students."
                              : "Completed classes will appear here after their end time."}
                          </Typography>
                          {activeTab === "scheduled" && !hasFilters ? (
                            <Button
                              onClick={() => openForm()}
                              sx={{ ...solid(ACCENT), mt: 0.75, px: 2 }}
                            >
                              + Add Online Class
                            </Button>
                          ) : null}
                        </Stack>
                      )}
                    </TableCell>
                  </TableRow>
                ) : (
                  rows.map((record, index) => {
                    const data = record.data || {};
                    const live = isLiveNow(data, record.status);
                    const expired = isExpired(data);
                    const inactive = data.isActive === false || record.status === "Inactive";
                    const badge = inactive
                      ? "Inactive"
                      : live
                        ? "Live Now"
                        : expired
                          ? "Expired"
                          : "Scheduled";
                    const canJoin = Boolean(data.meetingLink) && !expired && !inactive;

                    return (
                      <TableRow key={record._id || index} hover>
                        <TableCell sx={{ borderLeft: `3px solid ${BADGE[badge][0]}` }}>
                          <Typography sx={{ fontSize: "12.5px", fontWeight: 700, color: "#1e293b" }}>
                            {data.meetingName || "-"}
                          </Typography>
                          <Stack direction="row" spacing={0.6} alignItems="center" flexWrap="wrap" sx={{ mt: 0.25 }}>
                            {data.subjectName ? (
                              <Typography sx={{ fontSize: "11px", fontWeight: 600, color: "#7c3aed" }}>
                                {data.subjectName}
                              </Typography>
                            ) : null}
                            {data.classType ? (
                              <Chip
                                size="small"
                                label={shortClassType(data.classType)}
                                sx={{
                                  height: 18,
                                  fontSize: "9.5px",
                                  fontWeight: 600,
                                  borderRadius: RADIUS,
                                  bgcolor: "#f1f5f9",
                                  color: "#475569",
                                }}
                              />
                            ) : null}
                          </Stack>
                        </TableCell>
                        <TableCell>
                          <Stack
                            direction="row"
                            spacing={0.6}
                            alignItems="center"
                            sx={{
                              display: "inline-flex",
                              px: 1,
                              py: 0.35,
                              borderRadius: RADIUS,
                              fontSize: "11px",
                              fontWeight: 700,
                              color: BADGE[badge][0],
                              bgcolor: BADGE[badge][1],
                            }}
                          >
                            {live ? (
                              <Box
                                sx={{
                                  width: 7,
                                  height: 7,
                                  borderRadius: "50%",
                                  bgcolor: "#dc2626",
                                  animation: `${pulseDot} 1.3s ease-in-out infinite`,
                                }}
                              />
                            ) : null}
                            <span>{badge}</span>
                          </Stack>
                        </TableCell>
                        <TableCell>
                          <Typography sx={{ fontSize: "12.5px", fontWeight: 600 }}>
                            {data.className || "-"}
                          </Typography>
                          {data.sectionNames?.length ? (
                            <Typography sx={{ fontSize: "10.5px", color: "#64748b" }}>
                              Sec: {data.sectionNames.join(", ")}
                            </Typography>
                          ) : null}
                        </TableCell>
                        <TableCell>{data.coordinatorNames?.join(", ") || "-"}</TableCell>
                        <TableCell>
                          <Box sx={{ fontWeight: 600 }}>{formatScheduleDate(data.startDateTime)}</Box>
                          <Box sx={{ fontSize: "11px", color: "#64748b" }}>
                            {formatScheduleTime(data.startDateTime)}
                            {data.endDateTime ? ` - ${formatScheduleTime(data.endDateTime)}` : ""}
                          </Box>
                        </TableCell>
                        <TableCell>
                          <Stack direction="row" spacing={0.6} flexWrap="wrap" useFlexGap>
                            {canJoin ? (
                              <Button
                                size="small"
                                component="a"
                                href={data.meetingLink}
                                target="_blank"
                                rel="noreferrer"
                                startIcon={<OpenInNewIcon sx={{ fontSize: 13 }} />}
                                sx={solid(live ? "#dc2626" : "#059669")}
                              >
                                Join
                              </Button>
                            ) : null}
                            <Tooltip title="Edit">
                              <Button
                                size="small"
                                startIcon={<EditIcon sx={{ fontSize: 14 }} />}
                                sx={soft("#2563eb")}
                                onClick={() => openForm(record)}
                              >
                                Edit
                              </Button>
                            </Tooltip>
                            <Tooltip title="Delete">
                              <Button
                                size="small"
                                startIcon={<DeleteIcon sx={{ fontSize: 14 }} />}
                                sx={soft("#dc2626")}
                                onClick={() => setDeleteTarget(record)}
                              >
                                Delete
                              </Button>
                            </Tooltip>
                            <Tooltip title="Invite link">
                              <Button
                                size="small"
                                startIcon={<InviteIcon sx={{ fontSize: 14 }} />}
                                sx={soft("#059669")}
                                onClick={() => setInviteTarget(record)}
                              >
                                Invite
                              </Button>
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

          {filtered.length > 0 ? (
            <Stack
              direction="row"
              justifyContent="flex-end"
              alignItems="center"
              flexWrap="wrap"
              useFlexGap
              spacing={1.5}
              sx={{ mt: 1.5 }}
            >
              <Typography sx={{ fontSize: "12px", color: "#64748b" }}>
                {(currentPage - 1) * rowsPerPage + 1}-
                {Math.min(currentPage * rowsPerPage, filtered.length)} of {filtered.length} classes
              </Typography>
              <Pagination
                count={totalPages}
                page={currentPage}
                onChange={(_, v) => setPage(v)}
                size="small"
                shape="rounded"
                color="secondary"
              />
              <TextField
                select
                size="small"
                sx={fieldSx}
                value={rowsPerPage}
                onChange={(e) => {
                  setRowsPerPage(Number(e.target.value));
                  setPage(1);
                }}
              >
                {[10, 25, 50].map((n) => (
                  <MenuItem key={n} value={n}>
                    {n} / page
                  </MenuItem>
                ))}
              </TextField>
            </Stack>
          ) : null}
        </Box>
      ) : (
        <Box
          component="form"
          noValidate
          onSubmit={handleSubmit}
          sx={{ ...panelSx, borderTop: `3px solid ${ACCENT}` }}
        >
          {/* Optional Quick-fill from Course */}
          {!editingRecord && courses.length > 0 ? (
            <Box
              sx={{
                mb: 2,
                p: 1.5,
                borderRadius: RADIUS,
                bgcolor: "#f8fafc",
                border: "1px dashed #cbd5e1",
              }}
            >
              <TextField
                select
                fullWidth
                size="small"
                label="Quick-fill from Course (optional)"
                sx={fieldSx}
                value={selectedCourseId}
                onChange={(e) => handleCourseQuickFill(e.target.value)}
              >
                <MenuItem value="">None (enter manually)</MenuItem>
                {courses.map((course) => (
                  <MenuItem key={course._id} value={course._id}>
                    {course.courseName}
                    {course.className ? ` — ${course.className}` : ""}
                    {course.subjectName ? ` · ${course.subjectName}` : ""}
                  </MenuItem>
                ))}
              </TextField>
            </Box>
          ) : null}

          <Box
            sx={{
              display: "grid",
              gap: 2,
              gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
              pt: 0.5,
            }}
          >
            <TextField {...field("meetingName", "Meeting Name", { placeholder: "e.g. Maths Live Doubt Session" })} />
            <TextField {...field("classType", "Class Type", { select: true, required: false })}>
              {CLASS_TYPES.map((t) => (
                <MenuItem key={t} value={t}>
                  {t}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              {...field("meetingLink", "Meeting Link", {
                required: form.classType === EXTERNAL,
                placeholder:
                  form.classType === EXTERNAL
                    ? "https://meet.google.com/... or Zoom link"
                    : "Optional link",
              })}
            />
            <TextField
              {...field("startDateTime", "Meeting Date Time", {
                type: "datetime-local",
                InputLabelProps: { shrink: true },
              })}
            />
            <TextField
              {...field("endDateTime", "Meeting End Date Time", {
                type: "datetime-local",
                InputLabelProps: { shrink: true },
              })}
            />
            <TextField
              {...field("coordinatorIds", "Meeting Coordinator", {
                select: true,
                helperText:
                  errors.coordinatorIds || (optionsLoading ? "Loading staff..." : undefined),
                SelectProps: multi(coordinators, (c) => c.label || c.name),
              })}
            >
              {coordinators.map((c) => (
                <MenuItem key={c._id} value={c._id}>
                  <Checkbox size="small" checked={form.coordinatorIds.includes(c._id)} />
                  <ListItemText primary={c.label || c.name} />
                </MenuItem>
              ))}
            </TextField>
            <TextField
              {...field("classId", "For Class", {
                select: true,
                helperText: errors.classId || (optionsLoading ? "Loading classes..." : undefined),
              })}
            >
              {classes.map((c) => (
                <MenuItem key={c._id} value={c._id}>
                  {c.class_text}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              {...field("subjectId", "Subject", {
                select: true,
                helperText: errors.subjectId || (optionsLoading ? "Loading subjects..." : undefined),
              })}
            >
              {subjects.map((s) => (
                <MenuItem key={s._id} value={s._id}>
                  {s.subject_name}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              {...field("sectionIds", "For Section", {
                select: true,
                helperText: errors.sectionIds || (optionsLoading ? "Loading sections..." : undefined),
                SelectProps: multi(sections, (s) => s.name),
              })}
            >
              {sections.map((s) => (
                <MenuItem key={s._id} value={s._id}>
                  <Checkbox size="small" checked={form.sectionIds.includes(s._id)} />
                  <ListItemText primary={s.name} />
                </MenuItem>
              ))}
            </TextField>
            <FormControlLabel
              label={<Typography sx={{ fontSize: "12.5px", fontWeight: 600 }}>Status (Active)</Typography>}
              control={
                <Checkbox
                  size="small"
                  checked={form.isActive}
                  onChange={(e) => setValue("isActive", e.target.checked)}
                  sx={{ "&.Mui-checked": { color: ACCENT } }}
                />
              }
            />
          </Box>
          <Stack direction="row" justifyContent="flex-end" spacing={1} sx={{ mt: 2.5 }}>
            <Button sx={soft("#475569")} disabled={saving} onClick={() => setView("list")}>
              Cancel
            </Button>
            <Button
              type="submit"
              variant="contained"
              disabled={saving}
              sx={{ ...solid(ACCENT), px: 3 }}
            >
              {saving ? "Submitting..." : editingRecord ? "Update" : "Submit"}
            </Button>
          </Stack>
        </Box>
      )}

      {/* Invite Dialog */}
      <Dialog {...dialogProps} open={Boolean(inviteTarget)} onClose={() => setInviteTarget(null)}>
        <DialogTitle sx={{ fontSize: "14px", fontWeight: 700, color: "#059669" }}>
          Class Invite
        </DialogTitle>
        <DialogContent>
          <Stack spacing={1} sx={{ mb: 1.5 }}>
            <Typography sx={{ fontSize: "13px", fontWeight: 700, color: "#1e293b" }}>
              {inviteTarget?.data?.meetingName || "Online Class"}
            </Typography>
            <Typography sx={{ fontSize: "11.5px", color: "#64748b" }}>
              {[
                inviteTarget?.data?.subjectName,
                inviteTarget?.data?.className,
                inviteTarget?.data?.sectionNames?.length
                  ? `Sec ${inviteTarget.data.sectionNames.join(", ")}`
                  : "",
              ]
                .filter(Boolean)
                .join(" · ")}
            </Typography>
            {inviteTarget?.data?.startDateTime ? (
              <Typography sx={{ fontSize: "11.5px", color: "#475569" }}>
                Scheduled: {formatScheduleDate(inviteTarget.data.startDateTime)}{" "}
                {formatScheduleTime(inviteTarget.data.startDateTime)}
              </Typography>
            ) : null}
          </Stack>
          <TextField
            fullWidth
            size="small"
            sx={fieldSx}
            InputProps={{ readOnly: true }}
            value={inviteTarget?.data?.meetingLink || "No external meeting link provided"}
          />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2, gap: 0.75, flexWrap: "wrap" }}>
          <Button sx={soft("#475569")} onClick={() => setInviteTarget(null)}>
            Close
          </Button>
          <Button
            variant="outlined"
            startIcon={<CopyIcon sx={{ fontSize: 15 }} />}
            sx={{ ...btnSx, borderColor: "#059669", color: "#059669" }}
            onClick={() => handleCopy("full")}
          >
            {copiedMode === "full" ? "Copied Details!" : "Copy Invite"}
          </Button>
          <Button
            variant="contained"
            startIcon={<CopyIcon sx={{ fontSize: 15 }} />}
            sx={solid("#059669")}
            onClick={() => handleCopy("link")}
          >
            {copiedMode === "link" ? "Link Copied!" : "Copy Link"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog {...dialogProps} open={Boolean(deleteTarget)} onClose={() => setDeleteTarget(null)}>
        <DialogTitle sx={{ fontSize: "14px", fontWeight: 700, color: "#dc2626" }}>
          Delete Online Class
        </DialogTitle>
        <DialogContent>
          <Typography sx={{ fontSize: "12.5px" }}>
            Are you sure you want to delete{" "}
            <strong>{deleteTarget?.data?.meetingName || "this online class"}</strong>?
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button sx={soft("#475569")} onClick={() => setDeleteTarget(null)}>
            Cancel
          </Button>
          <Button variant="contained" sx={solid("#dc2626")} onClick={handleDelete}>
            Delete
          </Button>
        </DialogActions>
      </Dialog>

      {[
        ["error", error, 4000],
        ["success", success, 3000],
      ].map(([severity, message, duration]) => (
        <Snackbar
          key={severity}
          open={Boolean(message)}
          autoHideDuration={duration}
          onClose={clearNotice}
          anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        >
          <Alert severity={severity} variant="filled" onClose={clearNotice} sx={{ borderRadius: RADIUS }}>
            {message}
          </Alert>
        </Snackbar>
      ))}
    </Box>
  );
}
