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
  Stack,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
  Typography,
} from "@mui/material";
import { alpha } from "@mui/material/styles";
import {
  AccessTimeOutlined,
  BeachAccessOutlined,
  CalendarMonthOutlined,
  CelebrationOutlined,
  ChevronLeft,
  ChevronRight,
  Close,
  InboxOutlined,
  LocationOnOutlined,
  Refresh,
  SchoolOutlined,
  Search,
  ViewListOutlined,
} from "@mui/icons-material";
import { baseUrl } from "../../../environment";

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
const WEEKDAYS = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];

const TYPE_META = {
  Holiday: { label: "Holiday", color: "#dc2626", bg: "#fef2f2", border: "#fecaca", icon: BeachAccessOutlined },
  Event: { label: "Event", color: "#2563eb", bg: "#eff6ff", border: "#bfdbfe", icon: CelebrationOutlined },
  Exam: { label: "Exam", color: "#7c3aed", bg: "#f5f3ff", border: "#ddd6fe", icon: SchoolOutlined },
};

const pad = (n) => String(n).padStart(2, "0");
const toDateKey = (dt) => `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())}`;

const parseLocalDate = (val) => {
  if (!val) return null;
  const parts = String(val).slice(0, 10).split("-").map(Number);
  if (parts.length !== 3 || parts.some((n) => !Number.isFinite(n))) return null;
  const d = new Date(parts[0], parts[1] - 1, parts[2]);
  return d.getFullYear() === parts[0] && d.getMonth() === parts[1] - 1 && d.getDate() === parts[2] ? d : null;
};

const fmtLongDate = (dt) =>
  dt ? dt.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" }) : "";

const fmtShortDate = (str) => {
  const dt = parseLocalDate(str);
  return dt ? dt.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : str || "-";
};

const timeLabel = (e) => [e.startTime, e.endTime].filter(Boolean).join(" – ");

export default function MyAcademicCalendarView() {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [payload, setPayload] = useState(null);

  const [viewMode, setViewMode] = useState("calendar");
  const [scope, setScope] = useState("all"); // all | my_class
  const [hiddenTypes, setHiddenTypes] = useState([]);
  const [searchText, setSearchText] = useState("");
  const [selectedDay, setSelectedDay] = useState(null);

  const [cursor, setCursor] = useState(() => {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() };
  });

  const todayKey = useMemo(() => toDateKey(new Date()), []);

  const loadCalendar = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(`${baseUrl}/communicate/my-academic-calendar`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (res.data?.success && res.data?.data) {
        setPayload(res.data.data);
      } else {
        setError(res.data?.message || "Unable to load academic calendar.");
      }
    } catch (err) {
      setError(err?.response?.data?.message || "Unable to load academic calendar right now.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCalendar();
  }, [loadCalendar]);

  const student = useMemo(() => payload?.student || {}, [payload]);
  const rawEntries = useMemo(() => (Array.isArray(payload?.entries) ? payload.entries : []), [payload]);

  const visibleEntries = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    return rawEntries.filter((e) => {
      if (hiddenTypes.includes(e.type)) return false;
      if (scope === "my_class" && e.matchesMyClass === false) return false;
      if (q) {
        const hay = `${e.title || ""} ${e.description || ""} ${e.type || ""} ${e.location || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [rawEntries, hiddenTypes, scope, searchText]);

  // Map dateKey -> array of entries (spanning fromDate..toDate, capped safely at 62 days per item)
  const entriesByDate = useMemo(() => {
    const map = new Map();
    visibleEntries.forEach((entry) => {
      const from = parseLocalDate(entry.fromDate);
      const to = parseLocalDate(entry.toDate) || from;
      if (!from || !to) return;
      const iter = new Date(from);
      let guard = 0;
      while (iter <= to && guard < 62) {
        const key = toDateKey(iter);
        if (!map.has(key)) map.set(key, []);
        map.get(key).push(entry);
        iter.setDate(iter.getDate() + 1);
        guard += 1;
      }
    });
    return map;
  }, [visibleEntries]);

  // Build 42-cell (6 week) Monday-first grid for current cursor month
  const calendarCells = useMemo(() => {
    const first = new Date(cursor.year, cursor.month, 1);
    const monOffset = (first.getDay() + 6) % 7;
    const start = new Date(cursor.year, cursor.month, 1 - monOffset);
    const cells = [];
    for (let i = 0; i < 42; i += 1) {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      const key = toDateKey(d);
      const dayOfWeek = d.getDay();
      cells.push({
        date: d,
        key,
        inMonth: d.getMonth() === cursor.month,
        isWeekend: dayOfWeek === 0 || dayOfWeek === 6,
        isToday: key === todayKey,
        entries: entriesByDate.get(key) || [],
      });
    }
    return cells;
  }, [cursor, entriesByDate, todayKey]);

  // Monthly filtered entries (for KPI strip & List view)
  const monthEntries = useMemo(() => {
    const monthStart = `${cursor.year}-${pad(cursor.month + 1)}-01`;
    const lastDay = new Date(cursor.year, cursor.month + 1, 0).getDate();
    const monthEnd = `${cursor.year}-${pad(cursor.month + 1)}-${pad(lastDay)}`;
    return visibleEntries.filter((e) => {
      const f = String(e.fromDate || "").slice(0, 10);
      const t = String(e.toDate || e.fromDate || "").slice(0, 10);
      return f <= monthEnd && t >= monthStart;
    });
  }, [visibleEntries, cursor]);

  const monthStats = useMemo(
    () => ({
      total: monthEntries.length,
      holidays: monthEntries.filter((e) => e.type === "Holiday").length,
      events: monthEntries.filter((e) => e.type === "Event").length,
      exams: monthEntries.filter((e) => e.type === "Exam").length,
    }),
    [monthEntries]
  );

  const selectedDayEntries = useMemo(
    () => (selectedDay ? entriesByDate.get(toDateKey(selectedDay)) || [] : []),
    [selectedDay, entriesByDate]
  );

  const shiftMonth = (delta) => {
    setCursor((prev) => {
      const d = new Date(prev.year, prev.month + delta, 1);
      return { year: d.getFullYear(), month: d.getMonth() };
    });
  };

  const goToday = () => {
    const now = new Date();
    setCursor({ year: now.getFullYear(), month: now.getMonth() });
  };

  const toggleType = (type) => {
    setHiddenTypes((prev) => (prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type]));
  };

  const focusOnlyType = (type) => {
    if (type === "all") {
      setHiddenTypes([]);
      return;
    }
    const others = Object.keys(TYPE_META).filter((t) => t !== type);
    const alreadyFocused = hiddenTypes.length === others.length && others.every((o) => hiddenTypes.includes(o));
    setHiddenTypes(alreadyFocused ? [] : others);
  };

  const classSectionLabel = [student.className, student.section].filter(Boolean).join(" ");

  return (
    <Box sx={{ p: { xs: 1.5, sm: 2.5 }, maxWidth: 1400, mx: "auto" }}>
      {/* Multi-colorful Hero Banner */}
      <Box
        sx={{
          position: "relative",
          overflow: "hidden",
          borderRadius: "6px",
          p: { xs: 2, sm: 2.75 },
          mb: 2.5,
          color: "#fff",
          background: "linear-gradient(120deg, #4f46e5 0%, #7c3aed 52%, #db2777 100%)",
          boxShadow: "0 10px 26px rgba(79,70,229,0.24)",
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
            bgcolor: "rgba(56,189,248,0.2)",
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
                <CalendarMonthOutlined sx={{ fontSize: 20, color: "#fff" }} />
              </Box>
              <Typography sx={{ fontSize: { xs: "1.25rem", sm: "1.5rem" }, fontWeight: 800, letterSpacing: "-0.02em" }}>
                Academic Calendar
              </Typography>
              <Chip
                size="small"
                label={`${payload?.summary?.total || 0} scheduled`}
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
              View holidays, school events, and exam schedules together in one dynamic monthly calendar and agenda list.
            </Typography>
          </Box>

          <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
            <Button
              size="small"
              variant="contained"
              startIcon={<BeachAccessOutlined />}
              onClick={() => navigate("/school/communicate/holidays")}
              sx={{
                borderRadius: "4px",
                textTransform: "none",
                fontWeight: 700,
                bgcolor: "#ffffff",
                color: "#4f46e5",
                "&:hover": { bgcolor: "#eef2ff" },
              }}
            >
              Holidays
            </Button>
            <Button
              size="small"
              variant="outlined"
              startIcon={<CelebrationOutlined />}
              onClick={() => navigate("/school/communicate/events")}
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
              School Events
            </Button>
            <Tooltip title="Refresh Calendar">
              <IconButton
                size="small"
                onClick={loadCalendar}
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
            <Button color="inherit" size="small" onClick={loadCalendar}>
              Retry
            </Button>
          }
        >
          {error}
        </Alert>
      )}

      {loading ? (
        <Box sx={{ py: 10, display: "flex", flexDirection: "column", alignItems: "center", gap: 1.5 }}>
          <CircularProgress size={34} sx={{ color: "#4f46e5" }} />
          <Typography sx={{ color: "#64748b", fontWeight: 600, fontSize: "0.9rem" }}>
            Loading Academic Calendar...
          </Typography>
        </Box>
      ) : (
        <>
          {/* 4 Colorful Monthly KPI Cards */}
          <Grid container spacing={2} sx={{ mb: 2.5 }}>
            {[
              { key: "all", label: `${MONTHS[cursor.month]} Total`, value: monthStats.total, color: "#4f46e5", bg: "#eef2ff", border: "#c7d2fe", icon: <CalendarMonthOutlined sx={{ fontSize: 22, color: "#4f46e5" }} /> },
              { key: "Holiday", label: "Holidays", value: monthStats.holidays, color: "#dc2626", bg: "#fef2f2", border: "#fecaca", icon: <BeachAccessOutlined sx={{ fontSize: 22, color: "#dc2626" }} /> },
              { key: "Event", label: "Events", value: monthStats.events, color: "#2563eb", bg: "#eff6ff", border: "#bfdbfe", icon: <CelebrationOutlined sx={{ fontSize: 22, color: "#2563eb" }} /> },
              { key: "Exam", label: "Exams", value: monthStats.exams, color: "#7c3aed", bg: "#f5f3ff", border: "#ddd6fe", icon: <SchoolOutlined sx={{ fontSize: 22, color: "#7c3aed" }} /> },
            ].map((kpi) => (
              <Grid item xs={6} md={3} key={kpi.key}>
                <Card
                  onClick={() => focusOnlyType(kpi.key)}
                  sx={{
                    borderRadius: "6px",
                    cursor: "pointer",
                    border: `1px solid ${kpi.border}`,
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
                        <Typography sx={{ fontSize: "0.72rem", fontWeight: 700, color: "#475569", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                          {kpi.label}
                        </Typography>
                        <Typography sx={{ fontSize: "1.45rem", fontWeight: 800, color: kpi.color, mt: 0.25 }}>
                          {String(kpi.value).padStart(2, "0")}
                        </Typography>
                      </Box>
                      <Box sx={{ width: 40, height: 40, borderRadius: "4px", bgcolor: "#fff", border: `1px solid ${kpi.border}`, display: "grid", placeItems: "center" }}>
                        {kpi.icon}
                      </Box>
                    </Stack>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>

          {/* Main Calendar / List Card */}
          <Card
            sx={{
              borderRadius: "6px",
              border: "1px solid #e2e8f0",
              borderTop: "3px solid #4f46e5",
              boxShadow: "0 4px 18px rgba(15,23,42,0.05)",
            }}
          >
            <CardContent sx={{ p: { xs: 1.5, sm: 2.5 } }}>
              {/* Top Header Row: Title + Calendar / List Toggle */}
              <Stack
                direction={{ xs: "column", sm: "row" }}
                spacing={1.5}
                alignItems={{ xs: "flex-start", sm: "center" }}
                justifyContent="space-between"
                sx={{ mb: 1.75 }}
              >
                <Stack direction="row" spacing={1} alignItems="center">
                  <CalendarMonthOutlined sx={{ color: "#4f46e5", fontSize: 22 }} />
                  <Typography sx={{ fontSize: "1.08rem", fontWeight: 800, color: "#0f172a" }}>
                    Academic Calendar
                  </Typography>
                </Stack>

                <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
                  {classSectionLabel && (
                    <ToggleButtonGroup
                      size="small"
                      exclusive
                      value={scope}
                      onChange={(_, val) => {
                        if (val) setScope(val);
                      }}
                    >
                      <ToggleButton value="all" sx={{ borderRadius: "4px", textTransform: "none", fontSize: "0.74rem", fontWeight: 700, px: 1.25 }}>
                        All School
                      </ToggleButton>
                      <ToggleButton value="my_class" sx={{ borderRadius: "4px", textTransform: "none", fontSize: "0.74rem", fontWeight: 700, px: 1.25 }}>
                        My Class
                      </ToggleButton>
                    </ToggleButtonGroup>
                  )}

                  <ToggleButtonGroup
                    size="small"
                    exclusive
                    value={viewMode}
                    onChange={(_, val) => {
                      if (val) setViewMode(val);
                    }}
                  >
                    <ToggleButton value="calendar" sx={{ borderRadius: "4px", textTransform: "none", fontSize: "0.76rem", fontWeight: 700, px: 1.5 }}>
                      <CalendarMonthOutlined sx={{ fontSize: 16, mr: 0.5 }} /> Calendar
                    </ToggleButton>
                    <ToggleButton value="list" sx={{ borderRadius: "4px", textTransform: "none", fontSize: "0.76rem", fontWeight: 700, px: 1.5 }}>
                      <ViewListOutlined sx={{ fontSize: 16, mr: 0.5 }} /> List
                    </ToggleButton>
                  </ToggleButtonGroup>
                </Stack>
              </Stack>

              {/* Month Navigation + Color Legend Row */}
              <Stack
                direction={{ xs: "column", sm: "row" }}
                spacing={1.25}
                alignItems={{ xs: "flex-start", sm: "center" }}
                justifyContent="space-between"
                sx={{ mb: 2 }}
              >
                <Stack direction="row" spacing={0.75} alignItems="center">
                  <IconButton
                    size="small"
                    aria-label="Previous month"
                    onClick={() => shiftMonth(-1)}
                    sx={{ borderRadius: "4px", border: "1px solid #cbd5e1", width: 30, height: 30 }}
                  >
                    <ChevronLeft fontSize="small" />
                  </IconButton>
                  <Typography sx={{ minWidth: 138, textAlign: "center", fontWeight: 800, fontSize: "0.98rem", color: "#0f172a" }}>
                    {MONTHS[cursor.month]} {cursor.year}
                  </Typography>
                  <IconButton
                    size="small"
                    aria-label="Next month"
                    onClick={() => shiftMonth(1)}
                    sx={{ borderRadius: "4px", border: "1px solid #cbd5e1", width: 30, height: 30 }}
                  >
                    <ChevronRight fontSize="small" />
                  </IconButton>
                  <Button
                    size="small"
                    variant="outlined"
                    onClick={goToday}
                    sx={{
                      ml: 0.5,
                      borderRadius: "4px",
                      textTransform: "none",
                      fontWeight: 700,
                      fontSize: "0.76rem",
                      borderColor: "#cbd5e1",
                      color: "#334155",
                      minHeight: 30,
                    }}
                  >
                    Today
                  </Button>
                </Stack>

                {/* Interactive Legend Chips (matches screenshot: Holiday / Event / Exam) */}
                <Stack direction="row" spacing={1.25} alignItems="center" flexWrap="wrap" useFlexGap>
                  {Object.entries(TYPE_META).map(([type, meta]) => {
                    const hidden = hiddenTypes.includes(type);
                    return (
                      <Stack
                        key={type}
                        role="button"
                        tabIndex={0}
                        onClick={() => toggleType(type)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            toggleType(type);
                          }
                        }}
                        direction="row"
                        spacing={0.6}
                        alignItems="center"
                        sx={{
                          cursor: "pointer",
                          opacity: hidden ? 0.38 : 1,
                          px: 0.75,
                          py: 0.25,
                          borderRadius: "4px",
                          "&:hover": { bgcolor: alpha(meta.color, 0.08) },
                        }}
                      >
                        <Box sx={{ width: 9, height: 9, borderRadius: "2px", bgcolor: meta.color }} />
                        <Typography sx={{ fontSize: "0.76rem", fontWeight: 700, color: "#334155", textDecoration: hidden ? "line-through" : "none" }}>
                          {meta.label}
                        </Typography>
                      </Stack>
                    );
                  })}
                </Stack>
              </Stack>

              {viewMode === "calendar" ? (
                <Box sx={{ overflowX: "auto" }}>
                  <Box
                    sx={{
                      minWidth: 740,
                      border: "1px solid #e2e8f0",
                      borderRadius: "4px",
                      overflow: "hidden",
                    }}
                  >
                    {/* Weekday Headers */}
                    <Box
                      sx={{
                        display: "grid",
                        gridTemplateColumns: "repeat(7, minmax(0, 1fr))",
                        bgcolor: "#f8fafc",
                        borderBottom: "1px solid #e2e8f0",
                      }}
                    >
                      {WEEKDAYS.map((day, idx) => (
                        <Box
                          key={day}
                          sx={{
                            py: 1,
                            textAlign: "center",
                            fontSize: "0.72rem",
                            fontWeight: 800,
                            letterSpacing: "0.05em",
                            color: idx >= 5 ? "#dc2626" : "#475569",
                            borderRight: idx < 6 ? "1px solid #e2e8f0" : "none",
                          }}
                        >
                          {day}
                        </Box>
                      ))}
                    </Box>

                    {/* 6-Week Date Grid */}
                    <Box
                      sx={{
                        display: "grid",
                        gridTemplateColumns: "repeat(7, minmax(0, 1fr))",
                      }}
                    >
                      {calendarCells.map((cell, idx) => {
                        const shown = cell.entries.slice(0, 2);
                        const extra = cell.entries.length - shown.length;
                        const isLastRow = idx >= 35;
                        const isLastCol = idx % 7 === 6;

                        return (
                          <Box
                            key={cell.key}
                            onClick={() => setSelectedDay(cell.date)}
                            sx={{
                              minHeight: 108,
                              p: 0.75,
                              cursor: "pointer",
                              bgcolor: cell.isToday ? "#f5f3ff" : cell.inMonth ? "#ffffff" : "#f8fafc",
                              borderRight: isLastCol ? "none" : "1px solid #e2e8f0",
                              borderBottom: isLastRow ? "none" : "1px solid #e2e8f0",
                              display: "flex",
                              flexDirection: "column",
                              gap: 0.5,
                              transition: "background-color 0.14s ease",
                              "&:hover": { bgcolor: cell.isToday ? "#ede9fe" : "#f1f5f9" },
                            }}
                          >
                            {/* Day Number */}
                            <Box sx={{ display: "flex", justifyContent: "center", mb: 0.2 }}>
                              <Box
                                sx={{
                                  width: 24,
                                  height: 24,
                                  borderRadius: "50%",
                                  display: "grid",
                                  placeItems: "center",
                                  fontSize: "0.78rem",
                                  fontWeight: cell.isToday ? 800 : 600,
                                  bgcolor: cell.isToday ? "#4f46e5" : "transparent",
                                  color: cell.isToday
                                    ? "#ffffff"
                                    : !cell.inMonth
                                      ? "#cbd5e1"
                                      : cell.isWeekend
                                        ? "#dc2626"
                                        : "#334155",
                                }}
                              >
                                {cell.date.getDate()}
                              </Box>
                            </Box>

                            {/* Entry Pills inside cell */}
                            {shown.map((entry) => {
                              const meta = TYPE_META[entry.type] || TYPE_META.Event;
                              return (
                                <Box
                                  key={`${entry.id}-${cell.key}`}
                                  sx={{
                                    px: 0.7,
                                    py: 0.45,
                                    borderRadius: "4px",
                                    bgcolor: meta.bg,
                                    border: `1px solid ${meta.border}`,
                                    borderBottom: `2.5px solid ${meta.color}`,
                                    textAlign: "center",
                                  }}
                                >
                                  <Typography
                                    sx={{
                                      fontSize: "0.66rem",
                                      fontWeight: 700,
                                      color: "#0f172a",
                                      lineHeight: 1.2,
                                      display: "-webkit-box",
                                      WebkitLineClamp: 2,
                                      WebkitBoxOrient: "vertical",
                                      overflow: "hidden",
                                    }}
                                  >
                                    {entry.title}
                                  </Typography>
                                  <Typography sx={{ fontSize: "0.6rem", fontWeight: 700, color: meta.color, mt: 0.15 }}>
                                    {meta.label}
                                  </Typography>
                                </Box>
                              );
                            })}

                            {extra > 0 && (
                              <Typography
                                sx={{
                                  fontSize: "0.66rem",
                                  fontWeight: 800,
                                  color: "#4338ca",
                                  textAlign: "center",
                                  mt: "auto",
                                }}
                              >
                                +{extra} more
                              </Typography>
                            )}
                          </Box>
                        );
                      })}
                    </Box>
                  </Box>
                </Box>
              ) : (
                /* List View */
                <Box>
                  <TextField
                    size="small"
                    placeholder="Search schedule, exam, holiday, event..."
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
                      mb: 2,
                      maxWidth: 340,
                      width: "100%",
                      "& .MuiOutlinedInput-root": { borderRadius: "4px", fontSize: "0.82rem" },
                    }}
                  />

                  {monthEntries.length === 0 ? (
                    <Box sx={{ py: 7, textAlign: "center", display: "flex", flexDirection: "column", alignItems: "center" }}>
                      <Box sx={{ width: 58, height: 58, borderRadius: "6px", bgcolor: "#f1f5f9", border: "1px solid #e2e8f0", display: "grid", placeItems: "center", mb: 1 }}>
                        <InboxOutlined sx={{ fontSize: 30, color: "#94a3b8" }} />
                      </Box>
                      <Typography sx={{ fontSize: "0.92rem", fontWeight: 700, color: "#334155" }}>
                        Nothing scheduled for {MONTHS[cursor.month]} {cursor.year}
                      </Typography>
                    </Box>
                  ) : (
                    <Stack spacing={1.25}>
                      {monthEntries.map((entry, idx) => {
                        const meta = TYPE_META[entry.type] || TYPE_META.Event;
                        const IconComp = meta.icon;
                        const rangeText =
                          entry.toDate && entry.toDate !== entry.fromDate
                            ? `${fmtShortDate(entry.fromDate)} – ${fmtShortDate(entry.toDate)}`
                            : fmtShortDate(entry.fromDate);
                        return (
                          <Box
                            key={`${entry.id}-list-${idx}`}
                            sx={{
                              p: 1.5,
                              borderRadius: "4px",
                              bgcolor: "#fff",
                              border: "1px solid #e2e8f0",
                              borderLeft: `4px solid ${meta.color}`,
                              display: "flex",
                              flexDirection: { xs: "column", sm: "row" },
                              alignItems: { xs: "flex-start", sm: "center" },
                              justifyContent: "space-between",
                              gap: 1,
                            }}
                          >
                            <Box>
                              <Stack direction="row" spacing={0.75} alignItems="center" flexWrap="wrap" useFlexGap sx={{ mb: 0.4 }}>
                                <Chip
                                  size="small"
                                  icon={<IconComp sx={{ fontSize: "13px !important", color: `${meta.color} !important` }} />}
                                  label={meta.label}
                                  sx={{ borderRadius: "4px", height: 20, fontSize: "0.68rem", fontWeight: 700, bgcolor: meta.bg, color: meta.color, border: `1px solid ${meta.border}` }}
                                />
                                <Typography sx={{ fontSize: "0.74rem", fontWeight: 700, color: "#64748b" }}>
                                  {rangeText}
                                </Typography>
                                {timeLabel(entry) && (
                                  <Stack direction="row" spacing={0.4} alignItems="center">
                                    <AccessTimeOutlined sx={{ fontSize: 13, color: meta.color }} />
                                    <Typography sx={{ fontSize: "0.74rem", fontWeight: 600, color: meta.color }}>
                                      {timeLabel(entry)}
                                    </Typography>
                                  </Stack>
                                )}
                              </Stack>
                              <Typography sx={{ fontSize: "0.9rem", fontWeight: 800, color: "#0f172a" }}>
                                {entry.title}
                              </Typography>
                              {entry.description && (
                                <Typography sx={{ fontSize: "0.78rem", color: "#64748b", mt: 0.25 }}>
                                  {entry.description}
                                </Typography>
                              )}
                            </Box>
                          </Box>
                        );
                      })}
                    </Stack>
                  )}
                </Box>
              )}
            </CardContent>
          </Card>
        </>
      )}

      {/* Day Details Modal */}
      <Dialog
        open={Boolean(selectedDay)}
        onClose={() => setSelectedDay(null)}
        maxWidth="xs"
        fullWidth
        PaperProps={{ sx: { borderRadius: "6px", borderTop: "4px solid #4f46e5" } }}
      >
        <DialogTitle sx={{ pr: 6, pb: 1, fontWeight: 800, fontSize: "0.98rem", color: "#0f172a" }}>
          {fmtLongDate(selectedDay)}
          <IconButton size="small" onClick={() => setSelectedDay(null)} sx={{ position: "absolute", right: 12, top: 12, borderRadius: "4px" }}>
            <Close fontSize="small" />
          </IconButton>
        </DialogTitle>
        <Divider />
        <DialogContent sx={{ pt: 2 }}>
          {selectedDayEntries.length === 0 ? (
            <Typography sx={{ fontSize: "0.84rem", color: "#64748b", py: 1 }}>
              Nothing is scheduled for this day.
            </Typography>
          ) : (
            <Stack spacing={1.25}>
              {selectedDayEntries.map((entry, idx) => {
                const meta = TYPE_META[entry.type] || TYPE_META.Event;
                return (
                  <Box
                    key={`${entry.id}-dlg-${idx}`}
                    sx={{
                      p: 1.25,
                      borderRadius: "4px",
                      bgcolor: meta.bg,
                      border: `1px solid ${meta.border}`,
                      borderLeft: `4px solid ${meta.color}`,
                    }}
                  >
                    <Stack direction="row" justifyContent="space-between" alignItems="center" spacing={1}>
                      <Typography sx={{ fontSize: "0.86rem", fontWeight: 800, color: "#0f172a" }}>
                        {entry.title}
                      </Typography>
                      <Chip
                        size="small"
                        label={meta.label}
                        sx={{ borderRadius: "4px", height: 20, fontSize: "0.66rem", fontWeight: 700, bgcolor: "#fff", color: meta.color, border: `1px solid ${meta.border}` }}
                      />
                    </Stack>
                    {entry.description && (
                      <Typography sx={{ fontSize: "0.78rem", color: "#475569", mt: 0.4 }}>
                        {entry.description}
                      </Typography>
                    )}
                    {(timeLabel(entry) || entry.location) && (
                      <Stack direction="row" spacing={1.5} alignItems="center" flexWrap="wrap" sx={{ mt: 0.5 }}>
                        {timeLabel(entry) && (
                          <Stack direction="row" spacing={0.4} alignItems="center">
                            <AccessTimeOutlined sx={{ fontSize: 13, color: meta.color }} />
                            <Typography sx={{ fontSize: "0.72rem", fontWeight: 700, color: meta.color }}>
                              {timeLabel(entry)}
                            </Typography>
                          </Stack>
                        )}
                        {entry.location && (
                          <Stack direction="row" spacing={0.4} alignItems="center">
                            <LocationOnOutlined sx={{ fontSize: 13, color: "#64748b" }} />
                            <Typography sx={{ fontSize: "0.72rem", color: "#475569" }}>{entry.location}</Typography>
                          </Stack>
                        )}
                      </Stack>
                    )}
                  </Box>
                );
              })}
            </Stack>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button size="small" variant="outlined" onClick={() => setSelectedDay(null)} sx={{ borderRadius: "4px", textTransform: "none", fontWeight: 700 }}>
            Close
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
