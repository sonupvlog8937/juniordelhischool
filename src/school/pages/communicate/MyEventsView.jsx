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
  Divider,
  Grid,
  IconButton,
  InputAdornment,
  MenuItem,
  Select,
  Snackbar,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import { alpha } from "@mui/material/styles";
import {
  AccessTimeOutlined,
  CalendarMonthOutlined,
  CelebrationOutlined,
  CheckCircleOutline,
  Close,
  EventAvailableOutlined,
  FilterAltOffOutlined,
  GroupOutlined,
  InboxOutlined,
  LocationOnOutlined,
  NotificationsActiveOutlined,
  PersonOutline,
  Refresh,
  Search,
  StarOutlineOutlined,
  TodayOutlined,
} from "@mui/icons-material";
import { baseUrl } from "../../../environment";

const CATEGORY_META = {
  academic: { label: "Academic", color: "#4f46e5", bg: "#eef2ff", border: "#c7d2fe", grad: "linear-gradient(135deg,#4f46e5,#7c3aed)" },
  sports: { label: "Sports", color: "#ea580c", bg: "#fff7ed", border: "#fed7aa", grad: "linear-gradient(135deg,#f97316,#e11d48)" },
  cultural: { label: "Cultural", color: "#db2777", bg: "#fdf2f8", border: "#fbcfe8", grad: "linear-gradient(135deg,#db2777,#9333ea)" },
  workshop: { label: "Workshop", color: "#0284c7", bg: "#f0f9ff", border: "#bae6fd", grad: "linear-gradient(135deg,#0284c7,#0d9488)" },
  meeting: { label: "Meeting", color: "#0d9488", bg: "#f0fdfa", border: "#99f6e4", grad: "linear-gradient(135deg,#0d9488,#059669)" },
  holiday: { label: "Holiday", color: "#d97706", bg: "#fffbeb", border: "#fde68a", grad: "linear-gradient(135deg,#f59e0b,#ea580c)" },
  exam: { label: "Exam", color: "#e11d48", bg: "#fff1f2", border: "#fecdd3", grad: "linear-gradient(135deg,#e11d48,#be123c)" },
  school: { label: "School Event", color: "#7c3aed", bg: "#f5f3ff", border: "#ddd6fe", grad: "linear-gradient(135deg,#7c3aed,#4f46e5)" },
  other: { label: "Event", color: "#475569", bg: "#f1f5f9", border: "#cbd5e1", grad: "linear-gradient(135deg,#334155,#6366f1)" },
};

const getCatMeta = (cat) => CATEGORY_META[String(cat || "").toLowerCase()] || CATEGORY_META.school;

const PHASE_META = {
  ongoing: { label: "Ongoing", color: "#059669", bg: "#ecfdf5", border: "#a7f3d0" },
  upcoming: { label: "Upcoming", color: "#0284c7", bg: "#f0f9ff", border: "#bae6fd" },
  past: { label: "Past", color: "#64748b", bg: "#f1f5f9", border: "#cbd5e1" },
};

const fmtDate = (iso) => {
  if (!iso) return "";
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return "";
  return dt.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
};

const fmtDayMonth = (iso) => {
  if (!iso) return { day: "--", month: "---" };
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return { day: "--", month: "---" };
  return {
    day: String(dt.getDate()).padStart(2, "0"),
    month: dt.toLocaleDateString("en-IN", { month: "short" }).toUpperCase(),
  };
};

const phaseBadgeLabel = (ev) => {
  if (ev.phase === "ongoing") return "Ongoing";
  if (ev.phase === "past") return "Past";
  if (ev.daysUntil === 1) return "Tomorrow";
  if (typeof ev.daysUntil === "number" && ev.daysUntil > 1) return `In ${ev.daysUntil} days`;
  return "Upcoming";
};

export default function MyEventsView() {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [payload, setPayload] = useState(null);
  const [phaseFilter, setPhaseFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [searchText, setSearchText] = useState("");
  const [activeEvent, setActiveEvent] = useState(null);
  const [rsvpBusyId, setRsvpBusyId] = useState("");
  const [toast, setToast] = useState({ open: false, severity: "success", text: "" });

  const authHeaders = () => {
    const token = localStorage.getItem("token");
    return token ? { Authorization: `Bearer ${token}` } : {};
  };

  const loadEvents = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await axios.get(`${baseUrl}/communicate/my-events`, {
        headers: authHeaders(),
      });
      if (res.data?.success && res.data?.data) {
        setPayload(res.data.data);
      } else {
        setError(res.data?.message || "Unable to load school events.");
      }
    } catch (err) {
      setError(err?.response?.data?.message || "Unable to load school events right now.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadEvents();
  }, [loadEvents]);

  const student = useMemo(() => payload?.student || {}, [payload]);
  const summary = useMemo(() => payload?.summary || {}, [payload]);
  const allEvents = useMemo(() => (Array.isArray(payload?.events) ? payload.events : []), [payload]);
  const categories = useMemo(() => (Array.isArray(payload?.categories) ? payload.categories : []), [payload]);

  const filteredEvents = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    return allEvents.filter((ev) => {
      if (phaseFilter === "rsvp") {
        if (ev.myRsvp !== "going" && ev.myRsvp !== "interested") return false;
      } else if (phaseFilter !== "all" && ev.phase !== phaseFilter) {
        return false;
      }
      if (categoryFilter !== "all" && ev.category !== categoryFilter) return false;
      if (q) {
        const hay = `${ev.title || ""} ${ev.description || ""} ${ev.location || ""} ${ev.category || ""} ${ev.organizer || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [allEvents, phaseFilter, categoryFilter, searchText]);

  const hasFilter = phaseFilter !== "all" || categoryFilter !== "all" || Boolean(searchText.trim());
  const classSectionLabel = [student.className, student.section].filter(Boolean).join(" ");

  const resetFilters = () => {
    setPhaseFilter("all");
    setCategoryFilter("all");
    setSearchText("");
  };

  const handleRsvp = async (ev, nextStatus) => {
    setRsvpBusyId(ev._id);
    try {
      const statusToSave = ev.myRsvp === nextStatus ? "not_going" : nextStatus;
      const res = await axios.post(
        `${baseUrl}/communicate/my-events/${ev.source}/${ev.sourceId}/rsvp`,
        { rsvpStatus: statusToSave },
        { headers: authHeaders() }
      );
      if (res.data?.success && res.data?.data) {
        const { myRsvp, attendeeCount } = res.data.data;
        setPayload((prev) => {
          if (!prev) return prev;
          const nextEvents = (prev.events || []).map((item) =>
            item._id === ev._id ? { ...item, myRsvp, attendeeCount } : item
          );
          return {
            ...prev,
            events: nextEvents,
            summary: {
              ...prev.summary,
              going: nextEvents.filter((i) => i.myRsvp === "going" || i.myRsvp === "interested").length,
            },
          };
        });
        if (activeEvent?._id === ev._id) {
          setActiveEvent((prev) => (prev ? { ...prev, myRsvp, attendeeCount } : prev));
        }
        setToast({
          open: true,
          severity: "success",
          text: statusToSave === "not_going" ? "RSVP removed." : `Marked as ${statusToSave === "going" ? "Going" : "Interested"}!`,
        });
      }
    } catch (err) {
      setToast({ open: true, severity: "error", text: err?.response?.data?.message || "Unable to save RSVP." });
    } finally {
      setRsvpBusyId("");
    }
  };

  return (
    <Box sx={{ p: { xs: 1.5, sm: 2.5 }, maxWidth: 1360, mx: "auto" }}>
      {/* Multi-colorful Hero Banner */}
      <Box
        sx={{
          position: "relative",
          overflow: "hidden",
          borderRadius: "6px",
          p: { xs: 2, sm: 2.75 },
          mb: 2.5,
          color: "#fff",
          background: "linear-gradient(120deg, #7c3aed 0%, #db2777 52%, #ea580c 100%)",
          boxShadow: "0 10px 26px rgba(124,58,237,0.24)",
        }}
      >
        <Box
          sx={{
            position: "absolute",
            right: -36,
            top: -48,
            width: 185,
            height: 185,
            borderRadius: "50%",
            bgcolor: "rgba(255,255,255,0.12)",
            pointerEvents: "none",
          }}
        />
        <Box
          sx={{
            position: "absolute",
            right: 120,
            bottom: -58,
            width: 145,
            height: 145,
            borderRadius: "50%",
            bgcolor: "rgba(251,191,36,0.22)",
            pointerEvents: "none",
          }}
        />

        <Stack
          direction={{ xs: "column", md: "row" }}
          spacing={2}
          alignItems={{ xs: "flex-start", md: "center" }}
          justifyContent="space-between"
          sx={{ position: "relative", zIndex: 1 }}
        >
          <Box>
            <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap sx={{ mb: 0.75 }}>
              <Box
                sx={{
                  width: 34,
                  height: 34,
                  borderRadius: "4px",
                  bgcolor: "rgba(255,255,255,0.2)",
                  display: "grid",
                  placeItems: "center",
                }}
              >
                <CelebrationOutlined sx={{ fontSize: 20, color: "#fff" }} />
              </Box>
              <Typography sx={{ fontSize: { xs: "1.25rem", sm: "1.5rem" }, fontWeight: 800, letterSpacing: "-0.02em" }}>
                School Events
              </Typography>
              <Chip
                size="small"
                label={`${summary.total || 0} event${summary.total === 1 ? "" : "s"}`}
                sx={{
                  borderRadius: "4px",
                  bgcolor: "rgba(255,255,255,0.22)",
                  border: "1px solid rgba(255,255,255,0.35)",
                  color: "#fff",
                  fontWeight: 700,
                  height: 22,
                }}
              />
              {classSectionLabel && (
                <Chip
                  size="small"
                  label={classSectionLabel}
                  sx={{
                    borderRadius: "4px",
                    bgcolor: "rgba(15,23,42,0.25)",
                    border: "1px solid rgba(255,255,255,0.28)",
                    color: "#fff",
                    fontWeight: 700,
                    height: 22,
                  }}
                />
              )}
            </Stack>
            <Typography sx={{ fontSize: "0.86rem", color: "rgba(255,255,255,0.92)", maxWidth: 640 }}>
              Explore upcoming school celebrations, competitions, workshops, and RSVP right from your student portal.
            </Typography>
          </Box>

          <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
            <Button
              size="small"
              variant="contained"
              startIcon={<NotificationsActiveOutlined />}
              onClick={() => navigate("/school/communicate/circular")}
              sx={{
                borderRadius: "4px",
                textTransform: "none",
                fontWeight: 700,
                bgcolor: "#ffffff",
                color: "#7c3aed",
                "&:hover": { bgcolor: "#f5f3ff" },
              }}
            >
              Notifications
            </Button>
            <Button
              size="small"
              variant="outlined"
              startIcon={<CalendarMonthOutlined />}
              onClick={() => navigate("/school/communicate/academic-calendar")}
              sx={{
                borderRadius: "4px",
                textTransform: "none",
                fontWeight: 700,
                color: "#fff",
                borderColor: "rgba(255,255,255,0.45)",
                bgcolor: "rgba(255,255,255,0.12)",
                "&:hover": { borderColor: "#fff", bgcolor: "rgba(255,255,255,0.22)" },
              }}
            >
              Calendar
            </Button>
            <Button
              size="small"
              variant="outlined"
              startIcon={<TodayOutlined />}
              onClick={() => navigate("/school/communicate/holidays")}
              sx={{
                borderRadius: "4px",
                textTransform: "none",
                fontWeight: 700,
                color: "#fff",
                borderColor: "rgba(255,255,255,0.45)",
                bgcolor: "rgba(255,255,255,0.12)",
                "&:hover": { borderColor: "#fff", bgcolor: "rgba(255,255,255,0.22)" },
              }}
            >
              Holidays
            </Button>
            <Tooltip title="Refresh Events">
              <IconButton
                size="small"
                onClick={loadEvents}
                sx={{
                  borderRadius: "4px",
                  color: "#fff",
                  border: "1px solid rgba(255,255,255,0.4)",
                  bgcolor: "rgba(255,255,255,0.12)",
                  "&:hover": { bgcolor: "rgba(255,255,255,0.24)" },
                }}
              >
                <Refresh fontSize="small" />
              </IconButton>
            </Tooltip>
          </Stack>
        </Stack>
      </Box>

      {error && (
        <Alert
          severity="error"
          sx={{ mb: 2, borderRadius: "4px" }}
          action={
            <Button color="inherit" size="small" onClick={loadEvents}>
              Retry
            </Button>
          }
        >
          {error}
        </Alert>
      )}

      {loading ? (
        <Box sx={{ py: 10, display: "flex", flexDirection: "column", alignItems: "center", gap: 1.5 }}>
          <CircularProgress size={34} sx={{ color: "#7c3aed" }} />
          <Typography sx={{ color: "#64748b", fontWeight: 600, fontSize: "0.9rem" }}>
            Loading School Events...
          </Typography>
        </Box>
      ) : (
        <>
          {/* 4 Clickable Colorful KPI Cards */}
          <Grid container spacing={2} sx={{ mb: 2.5 }}>
            {[
              {
                key: "all",
                label: "Total Events",
                value: summary.total || 0,
                color: "#7c3aed",
                bg: "#f5f3ff",
                border: "#ddd6fe",
                icon: <CelebrationOutlined sx={{ fontSize: 22, color: "#7c3aed" }} />,
              },
              {
                key: "ongoing",
                label: "Ongoing Now",
                value: summary.ongoing || 0,
                color: "#059669",
                bg: "#ecfdf5",
                border: "#a7f3d0",
                icon: <EventAvailableOutlined sx={{ fontSize: 22, color: "#059669" }} />,
              },
              {
                key: "upcoming",
                label: "Upcoming",
                value: summary.upcoming || 0,
                color: "#0284c7",
                bg: "#f0f9ff",
                border: "#bae6fd",
                icon: <CalendarMonthOutlined sx={{ fontSize: 22, color: "#0284c7" }} />,
              },
              {
                key: "rsvp",
                label: "My RSVPs",
                value: summary.going || 0,
                color: "#ea580c",
                bg: "#fff7ed",
                border: "#fed7aa",
                icon: <CheckCircleOutline sx={{ fontSize: 22, color: "#ea580c" }} />,
              },
            ].map((kpi) => {
              const active = phaseFilter === kpi.key;
              return (
                <Grid item xs={6} md={3} key={kpi.key}>
                  <Card
                    role="button"
                    tabIndex={0}
                    onClick={() => setPhaseFilter((prev) => (prev === kpi.key ? "all" : kpi.key))}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setPhaseFilter((prev) => (prev === kpi.key ? "all" : kpi.key));
                      }
                    }}
                    sx={{
                      borderRadius: "6px",
                      cursor: "pointer",
                      border: active ? `2px solid ${kpi.color}` : `1px solid ${kpi.border}`,
                      borderLeft: `4px solid ${kpi.color}`,
                      bgcolor: kpi.bg,
                      boxShadow: "0 2px 10px rgba(15,23,42,0.04)",
                      transition: "all 0.16s ease",
                      "&:hover": { transform: "translateY(-1px)" },
                    }}
                  >
                    <CardContent sx={{ p: 1.75, "&:last-child": { pb: 1.75 } }}>
                      <Stack direction="row" justifyContent="space-between" alignItems="center" spacing={1}>
                        <Box>
                          <Typography
                            sx={{
                              fontSize: "0.72rem",
                              fontWeight: 700,
                              color: "#475569",
                              textTransform: "uppercase",
                              letterSpacing: "0.05em",
                            }}
                          >
                            {kpi.label}
                          </Typography>
                          <Typography sx={{ fontSize: "1.45rem", fontWeight: 800, color: kpi.color, mt: 0.25 }}>
                            {String(kpi.value).padStart(2, "0")}
                          </Typography>
                        </Box>
                        <Box
                          sx={{
                            width: 40,
                            height: 40,
                            borderRadius: "4px",
                            bgcolor: "#fff",
                            border: `1px solid ${kpi.border}`,
                            display: "grid",
                            placeItems: "center",
                          }}
                        >
                          {kpi.icon}
                        </Box>
                      </Stack>
                    </CardContent>
                  </Card>
                </Grid>
              );
            })}
          </Grid>

          {/* Main School Events Card */}
          <Card
            sx={{
              borderRadius: "6px",
              border: "1px solid #e2e8f0",
              borderTop: "3px solid #ea580c",
              boxShadow: "0 4px 18px rgba(15,23,42,0.05)",
            }}
          >
            <CardContent sx={{ p: { xs: 1.75, sm: 2.5 } }}>
              {/* Card Header */}
              <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 2 }}>
                <Stack direction="row" spacing={1} alignItems="center">
                  <CalendarMonthOutlined sx={{ color: "#ea580c", fontSize: 22 }} />
                  <Typography sx={{ fontSize: "1.05rem", fontWeight: 800, color: "#0f172a" }}>
                    School Events
                  </Typography>
                </Stack>
                <Typography sx={{ fontSize: "0.82rem", fontWeight: 600, color: "#64748b" }}>
                  {filteredEvents.length} {filteredEvents.length === 1 ? "event" : "events"}
                </Typography>
              </Stack>

              {/* Filter Toolbar */}
              <Stack
                direction={{ xs: "column", lg: "row" }}
                spacing={1.5}
                alignItems={{ xs: "stretch", lg: "center" }}
                justifyContent="space-between"
                sx={{
                  p: 1.25,
                  mb: 2.5,
                  borderRadius: "4px",
                  bgcolor: "#f8fafc",
                  border: "1px solid #e2e8f0",
                }}
              >
                <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap>
                  {[
                    { key: "all", label: "All", color: "#334155" },
                    { key: "ongoing", label: "Ongoing", color: "#059669" },
                    { key: "upcoming", label: "Upcoming", color: "#0284c7" },
                    { key: "past", label: "Past", color: "#64748b" },
                    { key: "rsvp", label: "My RSVPs", color: "#ea580c" },
                  ].map((chip) => {
                    const active = phaseFilter === chip.key;
                    return (
                      <Chip
                        key={chip.key}
                        size="small"
                        label={chip.label}
                        clickable
                        onClick={() => setPhaseFilter(chip.key)}
                        sx={{
                          borderRadius: "4px",
                          fontWeight: 700,
                          fontSize: "0.75rem",
                          height: 28,
                          bgcolor: active ? chip.color : "#fff",
                          color: active ? "#fff" : "#334155",
                          border: `1px solid ${active ? chip.color : "#cbd5e1"}`,
                          "&:hover": { bgcolor: active ? chip.color : alpha(chip.color, 0.08) },
                        }}
                      />
                    );
                  })}
                </Stack>

                <Stack direction={{ xs: "column", sm: "row" }} spacing={1} alignItems={{ xs: "stretch", sm: "center" }}>
                  <TextField
                    size="small"
                    placeholder="Search events, venue, category..."
                    value={searchText}
                    onChange={(e) => setSearchText(e.target.value)}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <Search sx={{ fontSize: 18, color: "#64748b" }} />
                        </InputAdornment>
                      ),
                    }}
                    sx={{
                      minWidth: { sm: 230 },
                      bgcolor: "#fff",
                      "& .MuiOutlinedInput-root": { borderRadius: "4px", fontSize: "0.82rem" },
                    }}
                  />
                  {categories.length > 0 && (
                    <Select
                      size="small"
                      value={categoryFilter}
                      onChange={(e) => setCategoryFilter(e.target.value)}
                      sx={{
                        minWidth: 140,
                        borderRadius: "4px",
                        fontSize: "0.82rem",
                        fontWeight: 600,
                        bgcolor: "#fff",
                      }}
                    >
                      <MenuItem value="all">All Categories</MenuItem>
                      {categories.map((cat) => (
                        <MenuItem key={cat} value={cat}>
                          {getCatMeta(cat).label}
                        </MenuItem>
                      ))}
                    </Select>
                  )}
                  {hasFilter && (
                    <Button
                      size="small"
                      variant="outlined"
                      startIcon={<FilterAltOffOutlined />}
                      onClick={resetFilters}
                      sx={{ borderRadius: "4px", textTransform: "none", fontWeight: 700, borderColor: "#cbd5e1", color: "#475569" }}
                    >
                      Reset
                    </Button>
                  )}
                </Stack>
              </Stack>

              {/* Empty State OR Colorful Event Cards */}
              {filteredEvents.length === 0 ? (
                <Box
                  sx={{
                    py: 8,
                    px: 2,
                    textAlign: "center",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Box
                    sx={{
                      width: 64,
                      height: 64,
                      borderRadius: "6px",
                      bgcolor: "#f1f5f9",
                      border: "1px solid #e2e8f0",
                      display: "grid",
                      placeItems: "center",
                      mb: 1.5,
                    }}
                  >
                    <InboxOutlined sx={{ fontSize: 34, color: "#94a3b8" }} />
                  </Box>
                  <Typography sx={{ fontSize: "0.95rem", fontWeight: 700, color: "#334155" }}>
                    No events
                  </Typography>
                  <Typography sx={{ fontSize: "0.8rem", color: "#64748b", mt: 0.4 }}>
                    {hasFilter
                      ? "No events match your current filters."
                      : "Upcoming school events and celebrations will appear here automatically."}
                  </Typography>
                  {hasFilter && (
                    <Button
                      size="small"
                      variant="outlined"
                      onClick={resetFilters}
                      sx={{ mt: 1.75, borderRadius: "4px", textTransform: "none", fontWeight: 700 }}
                    >
                      Clear Filters
                    </Button>
                  )}
                </Box>
              ) : (
                <Grid container spacing={2}>
                  {filteredEvents.map((ev) => {
                    const cat = getCatMeta(ev.category);
                    const pm = PHASE_META[ev.phase] || PHASE_META.upcoming;
                    const dm = fmtDayMonth(ev.fromDate);
                    const isBusy = rsvpBusyId === ev._id;
                    const dateRange =
                      ev.fromDate && ev.toDate && fmtDate(ev.fromDate) !== fmtDate(ev.toDate)
                        ? `${fmtDate(ev.fromDate)} – ${fmtDate(ev.toDate)}`
                        : fmtDate(ev.fromDate);

                    return (
                      <Grid item xs={12} sm={6} lg={4} key={ev._id}>
                        <Card
                          sx={{
                            borderRadius: "6px",
                            border: "1px solid #e2e8f0",
                            height: "100%",
                            display: "flex",
                            flexDirection: "column",
                            overflow: "hidden",
                            transition: "all 0.18s ease",
                            "&:hover": {
                              transform: "translateY(-2px)",
                              boxShadow: `0 10px 24px ${alpha(cat.color, 0.16)}`,
                              borderColor: alpha(cat.color, 0.5),
                            },
                          }}
                        >
                          {/* Top Visual Banner / Image */}
                          <Box
                            sx={{
                              position: "relative",
                              height: 132,
                              background: ev.image ? `#0f172a url("${ev.image}") center/cover no-repeat` : cat.grad,
                              p: 1.5,
                              display: "flex",
                              alignItems: "flex-start",
                              justifyContent: "space-between",
                            }}
                          >
                            {ev.image && (
                              <Box
                                sx={{
                                  position: "absolute",
                                  inset: 0,
                                  background: "linear-gradient(180deg, rgba(15,23,42,0.35) 0%, rgba(15,23,42,0.55) 100%)",
                                }}
                              />
                            )}
                            <Box
                              sx={{
                                position: "relative",
                                zIndex: 1,
                                bgcolor: "#ffffff",
                                borderRadius: "4px",
                                px: 1.1,
                                py: 0.5,
                                textAlign: "center",
                                minWidth: 50,
                                boxShadow: "0 2px 8px rgba(0,0,0,0.16)",
                              }}
                            >
                              <Typography sx={{ fontSize: "1.05rem", fontWeight: 800, color: cat.color, lineHeight: 1.1 }}>
                                {dm.day}
                              </Typography>
                              <Typography sx={{ fontSize: "0.62rem", fontWeight: 800, color: "#475569", letterSpacing: "0.06em" }}>
                                {dm.month}
                              </Typography>
                            </Box>

                            <Chip
                              size="small"
                              label={phaseBadgeLabel(ev)}
                              sx={{
                                position: "relative",
                                zIndex: 1,
                                borderRadius: "4px",
                                height: 22,
                                fontSize: "0.68rem",
                                fontWeight: 800,
                                bgcolor: pm.bg,
                                color: pm.color,
                                border: `1px solid ${pm.border}`,
                              }}
                            />
                          </Box>

                          <CardContent sx={{ p: 1.75, flex: 1, display: "flex", flexDirection: "column" }}>
                            <Stack direction="row" spacing={0.75} alignItems="center" flexWrap="wrap" useFlexGap sx={{ mb: 0.75 }}>
                              <Chip
                                size="small"
                                label={cat.label}
                                sx={{
                                  borderRadius: "4px",
                                  height: 20,
                                  fontSize: "0.68rem",
                                  fontWeight: 700,
                                  bgcolor: cat.bg,
                                  color: cat.color,
                                  border: `1px solid ${cat.border}`,
                                }}
                              />
                              {ev.noOfDays > 1 && (
                                <Chip
                                  size="small"
                                  label={`${ev.noOfDays} days`}
                                  sx={{ borderRadius: "4px", height: 20, fontSize: "0.68rem", fontWeight: 600, bgcolor: "#f1f5f9", color: "#334155" }}
                                />
                              )}
                              {ev.attendeeCount > 0 && (
                                <Chip
                                  size="small"
                                  icon={<GroupOutlined sx={{ fontSize: "13px !important" }} />}
                                  label={ev.attendeeCount}
                                  sx={{ borderRadius: "4px", height: 20, fontSize: "0.68rem", fontWeight: 700, bgcolor: "#f8fafc", color: "#475569" }}
                                />
                              )}
                            </Stack>

                            <Typography sx={{ fontWeight: 800, fontSize: "0.98rem", color: "#0f172a", lineHeight: 1.3 }}>
                              {ev.title}
                            </Typography>

                            <Stack spacing={0.4} sx={{ mt: 0.75 }}>
                              <Stack direction="row" spacing={0.6} alignItems="center">
                                <CalendarMonthOutlined sx={{ fontSize: 14, color: "#64748b" }} />
                                <Typography sx={{ fontSize: "0.74rem", color: "#475569", fontWeight: 500 }}>
                                  {dateRange || "Date TBA"}
                                  {ev.time ? ` · ${ev.time}` : ""}
                                </Typography>
                              </Stack>
                              {ev.location && (
                                <Stack direction="row" spacing={0.6} alignItems="center">
                                  <LocationOnOutlined sx={{ fontSize: 14, color: "#64748b" }} />
                                  <Typography sx={{ fontSize: "0.74rem", color: "#475569", fontWeight: 500 }}>
                                    {ev.location}
                                  </Typography>
                                </Stack>
                              )}
                            </Stack>

                            {ev.description && (
                              <Typography
                                sx={{
                                  fontSize: "0.8rem",
                                  color: "#64748b",
                                  mt: 0.85,
                                  lineHeight: 1.45,
                                  display: "-webkit-box",
                                  WebkitLineClamp: 2,
                                  WebkitBoxOrient: "vertical",
                                  overflow: "hidden",
                                }}
                              >
                                {ev.description}
                              </Typography>
                            )}

                            <Box sx={{ mt: "auto", pt: 1.5 }}>
                              <Divider sx={{ mb: 1.25 }} />
                              <Stack direction="row" spacing={0.75} alignItems="center" justifyContent="space-between">
                                <Stack direction="row" spacing={0.6}>
                                  <Button
                                    size="small"
                                    disabled={isBusy || ev.phase === "past"}
                                    variant={ev.myRsvp === "going" ? "contained" : "outlined"}
                                    startIcon={<CheckCircleOutline sx={{ fontSize: "14px !important" }} />}
                                    onClick={() => handleRsvp(ev, "going")}
                                    sx={{
                                      borderRadius: "4px",
                                      textTransform: "none",
                                      fontSize: "0.72rem",
                                      fontWeight: 700,
                                      px: 1,
                                      py: 0.35,
                                      ...(ev.myRsvp === "going"
                                        ? { bgcolor: "#059669", color: "#fff", "&:hover": { bgcolor: "#047857" } }
                                        : { borderColor: "#a7f3d0", color: "#059669" }),
                                    }}
                                  >
                                    Going
                                  </Button>
                                  <Button
                                    size="small"
                                    disabled={isBusy || ev.phase === "past"}
                                    variant={ev.myRsvp === "interested" ? "contained" : "outlined"}
                                    startIcon={<StarOutlineOutlined sx={{ fontSize: "14px !important" }} />}
                                    onClick={() => handleRsvp(ev, "interested")}
                                    sx={{
                                      borderRadius: "4px",
                                      textTransform: "none",
                                      fontSize: "0.72rem",
                                      fontWeight: 700,
                                      px: 1,
                                      py: 0.35,
                                      ...(ev.myRsvp === "interested"
                                        ? { bgcolor: "#ea580c", color: "#fff", "&:hover": { bgcolor: "#c2410c" } }
                                        : { borderColor: "#fed7aa", color: "#ea580c" }),
                                    }}
                                  >
                                    Interested
                                  </Button>
                                </Stack>

                                <Button
                                  size="small"
                                  onClick={() => setActiveEvent(ev)}
                                  sx={{
                                    borderRadius: "4px",
                                    textTransform: "none",
                                    fontSize: "0.72rem",
                                    fontWeight: 700,
                                    color: cat.color,
                                  }}
                                >
                                  Details
                                </Button>
                              </Stack>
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
        </>
      )}

      {/* Event Details Dialog */}
      <Dialog
        open={Boolean(activeEvent)}
        onClose={() => setActiveEvent(null)}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: "6px",
            overflow: "hidden",
            borderTop: `4px solid ${getCatMeta(activeEvent?.category).color}`,
          },
        }}
      >
        {activeEvent && (() => {
          const cat = getCatMeta(activeEvent.category);
          const pm = PHASE_META[activeEvent.phase] || PHASE_META.upcoming;
          const dateRange =
            activeEvent.fromDate && activeEvent.toDate && fmtDate(activeEvent.fromDate) !== fmtDate(activeEvent.toDate)
              ? `${fmtDate(activeEvent.fromDate)} – ${fmtDate(activeEvent.toDate)}`
              : fmtDate(activeEvent.fromDate);

          return (
            <>
              <Box
                sx={{
                  position: "relative",
                  height: activeEvent.image ? 190 : 100,
                  background: activeEvent.image ? `#0f172a url("${activeEvent.image}") center/cover no-repeat` : cat.grad,
                  p: 2,
                  display: "flex",
                  alignItems: "flex-end",
                }}
              >
                <Box
                  sx={{
                    position: "absolute",
                    inset: 0,
                    background: "linear-gradient(180deg, rgba(15,23,42,0.18) 0%, rgba(15,23,42,0.72) 100%)",
                  }}
                />
                <IconButton
                  size="small"
                  onClick={() => setActiveEvent(null)}
                  sx={{
                    position: "absolute",
                    right: 12,
                    top: 12,
                    borderRadius: "4px",
                    bgcolor: "rgba(255,255,255,0.22)",
                    color: "#fff",
                    "&:hover": { bgcolor: "rgba(255,255,255,0.35)" },
                  }}
                >
                  <Close fontSize="small" />
                </IconButton>
                <Box sx={{ position: "relative", zIndex: 1 }}>
                  <Stack direction="row" spacing={0.75} sx={{ mb: 0.75 }}>
                    <Chip size="small" label={cat.label} sx={{ borderRadius: "4px", height: 20, fontSize: "0.68rem", fontWeight: 700, bgcolor: "#fff", color: cat.color }} />
                    <Chip size="small" label={phaseBadgeLabel(activeEvent)} sx={{ borderRadius: "4px", height: 20, fontSize: "0.68rem", fontWeight: 700, bgcolor: pm.bg, color: pm.color }} />
                  </Stack>
                  <Typography sx={{ fontWeight: 800, fontSize: "1.2rem", color: "#fff" }}>
                    {activeEvent.title}
                  </Typography>
                </Box>
              </Box>
              <DialogTitle sx={{ display: "none" }}>{activeEvent.title}</DialogTitle>
              <DialogContent sx={{ pt: 2.25 }}>
                <Stack spacing={1} sx={{ mb: 2, p: 1.5, borderRadius: "4px", bgcolor: "#f8fafc", border: "1px solid #e2e8f0" }}>
                  <Stack direction="row" spacing={1} alignItems="center">
                    <CalendarMonthOutlined sx={{ fontSize: 17, color: cat.color }} />
                    <Typography sx={{ fontSize: "0.84rem", fontWeight: 600, color: "#1e293b" }}>
                      {dateRange || "Date TBA"}
                      {activeEvent.noOfDays > 1 ? ` (${activeEvent.noOfDays} days)` : ""}
                    </Typography>
                  </Stack>
                  {activeEvent.time && (
                    <Stack direction="row" spacing={1} alignItems="center">
                      <AccessTimeOutlined sx={{ fontSize: 17, color: cat.color }} />
                      <Typography sx={{ fontSize: "0.84rem", color: "#334155" }}>{activeEvent.time}</Typography>
                    </Stack>
                  )}
                  {activeEvent.location && (
                    <Stack direction="row" spacing={1} alignItems="center">
                      <LocationOnOutlined sx={{ fontSize: 17, color: cat.color }} />
                      <Typography sx={{ fontSize: "0.84rem", color: "#334155" }}>{activeEvent.location}</Typography>
                    </Stack>
                  )}
                  {activeEvent.organizer && (
                    <Stack direction="row" spacing={1} alignItems="center">
                      <PersonOutline sx={{ fontSize: 17, color: cat.color }} />
                      <Typography sx={{ fontSize: "0.84rem", color: "#334155" }}>Organizer: {activeEvent.organizer}</Typography>
                    </Stack>
                  )}
                </Stack>
                <Typography sx={{ fontSize: "0.88rem", color: "#334155", lineHeight: 1.65, whiteSpace: "pre-line" }}>
                  {activeEvent.description || "No additional details provided for this event."}
                </Typography>
              </DialogContent>
              <DialogActions sx={{ px: 3, pb: 2, justifyContent: "space-between", flexWrap: "wrap", gap: 1 }}>
                <Stack direction="row" spacing={1}>
                  {activeEvent.phase !== "past" && (
                    <>
                      <Button
                        size="small"
                        disabled={rsvpBusyId === activeEvent._id}
                        variant={activeEvent.myRsvp === "going" ? "contained" : "outlined"}
                        startIcon={<CheckCircleOutline />}
                        onClick={() => handleRsvp(activeEvent, "going")}
                        sx={{
                          borderRadius: "4px",
                          textTransform: "none",
                          fontWeight: 700,
                          ...(activeEvent.myRsvp === "going"
                            ? { bgcolor: "#059669", color: "#fff" }
                            : { borderColor: "#059669", color: "#059669" }),
                        }}
                      >
                        Going
                      </Button>
                      <Button
                        size="small"
                        disabled={rsvpBusyId === activeEvent._id}
                        variant={activeEvent.myRsvp === "interested" ? "contained" : "outlined"}
                        startIcon={<StarOutlineOutlined />}
                        onClick={() => handleRsvp(activeEvent, "interested")}
                        sx={{
                          borderRadius: "4px",
                          textTransform: "none",
                          fontWeight: 700,
                          ...(activeEvent.myRsvp === "interested"
                            ? { bgcolor: "#ea580c", color: "#fff" }
                            : { borderColor: "#ea580c", color: "#ea580c" }),
                        }}
                      >
                        Interested
                      </Button>
                    </>
                  )}
                </Stack>
                <Button size="small" variant="outlined" onClick={() => setActiveEvent(null)} sx={{ borderRadius: "4px", textTransform: "none", fontWeight: 700 }}>
                  Close
                </Button>
              </DialogActions>
            </>
          );
        })()}
      </Dialog>

      <Snackbar
        open={toast.open}
        autoHideDuration={3500}
        onClose={() => setToast((p) => ({ ...p, open: false }))}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert severity={toast.severity} variant="filled" onClose={() => setToast((p) => ({ ...p, open: false }))} sx={{ borderRadius: "4px" }}>
          {toast.text}
        </Alert>
      </Snackbar>
    </Box>
  );
}
