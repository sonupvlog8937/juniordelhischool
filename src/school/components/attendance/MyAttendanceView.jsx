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
  FormControl,
  Grid,
  IconButton,
  MenuItem,
  Select,
  Stack,
  Tooltip,
  Typography,
} from "@mui/material";
import {
  CalendarTodayOutlined,
  CancelOutlined,
  CheckCircleOutline,
  EventBusyOutlined,
  LogoutOutlined,
  Refresh,
  ScheduleOutlined,
} from "@mui/icons-material";
import { baseUrl } from "../../../environment";

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
const MONTH_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const WEEKDAYS = ["MO", "TU", "WE", "TH", "FR", "SA", "SU"];
const WEEKDAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const pad2 = (n) => String(Number(n || 0)).padStart(2, "0");

const ordinal = (d) => {
  if (d > 3 && d < 21) return `${d}th`;
  switch (d % 10) {
    case 1: return `${d}st`;
    case 2: return `${d}nd`;
    case 3: return `${d}rd`;
    default: return `${d}th`;
  }
};

const STATUS_STYLE = {
  Present: { bg: "#dcfce7", color: "#15803d", dot: "#16a34a" },
  Late: { bg: "#d1fae5", color: "#047857", dot: "#10b981" },
  Absent: { bg: "#fee2e2", color: "#dc2626", dot: "#ef4444" },
  Leave: { bg: "#ffedd5", color: "#ea580c", dot: "#f97316" },
  "On Leave": { bg: "#ffedd5", color: "#ea580c", dot: "#f97316" },
  "Half Day": { bg: "#e0e7ff", color: "#4338ca", dot: "#6366f1" },
  Holiday: { bg: "#e0f2fe", color: "#0369a1", dot: "#0ea5e9" },
};

const LOG_FILTERS = [
  { key: "all", label: "All", color: "#4f46e5" },
  { key: "marked", label: "Marked Only", color: "#0284c7" },
  { key: "Present", label: "Present", color: "#059669" },
  { key: "Absent", label: "Absent", color: "#e11d48" },
  { key: "Leave", label: "Leave", color: "#ea580c" },
  { key: "Half Day", label: "Half Day", color: "#7c3aed" },
];

const getRingColor = (percentage, totalMarked) => {
  if (!totalMarked) return "#94a3b8";
  if (percentage >= 75) return "#059669";
  if (percentage >= 50) return "#f59e0b";
  return "#e11d48";
};

export default function MyAttendanceView() {
  const navigate = useNavigate();
  const now = new Date();
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [studentInfo, setStudentInfo] = useState(null);
  const [records, setRecords] = useState([]);
  const [summary, setSummary] = useState({
    present: 0,
    absent: 0,
    leave: 0,
    halfDay: 0,
    late: 0,
    holiday: 0,
    totalMarked: 0,
    percentage: 0,
  });
  const [ytd, setYtd] = useState({
    present: 0,
    absent: 0,
    halfDay: 0,
    totalMarked: 0,
    percentage: 0,
  });
  const [selectedDay, setSelectedDay] = useState(null);
  const [logFilter, setLogFilter] = useState("all");

  const years = useMemo(() => {
    const cur = new Date().getFullYear();
    return [cur - 2, cur - 1, cur, cur + 1];
  }, []);

  const loadAttendance = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    setError("");
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(`${baseUrl}/attendance/my-monthly`, {
        params: { month, year },
        headers: {
          Authorization: token?.startsWith("Bearer ") ? token : `Bearer ${token || ""}`,
        },
      });
      if (res.data?.success) {
        const d = res.data.data || {};
        setStudentInfo(d.student || null);
        setRecords(d.records || []);
        setSummary(
          d.summary || {
            present: 0,
            absent: 0,
            leave: 0,
            halfDay: 0,
            late: 0,
            holiday: 0,
            totalMarked: 0,
            percentage: 0,
          }
        );
        setYtd(
          d.ytd || {
            present: 0,
            absent: 0,
            halfDay: 0,
            totalMarked: 0,
            percentage: 0,
          }
        );
      } else {
        setError(res.data?.message || "Unable to load attendance.");
      }
    } catch (err) {
      setRecords([]);
      setError(err.response?.data?.message || "Unable to load attendance from server.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [month, year]);

  useEffect(() => {
    setSelectedDay(null);
    loadAttendance(false);
  }, [loadAttendance]);

  const recordByDay = useMemo(() => {
    const map = new Map();
    for (const r of records) {
      map.set(r.day, r);
    }
    return map;
  }, [records]);

  const daysInMonth = useMemo(() => new Date(year, month, 0).getDate(), [month, year]);

  const calendarCells = useMemo(() => {
    const firstWeekday = (new Date(year, month - 1, 1).getDay() + 6) % 7; // Monday = 0
    const cells = [];
    for (let i = 0; i < firstWeekday; i += 1) cells.push(null);
    for (let d = 1; d <= daysInMonth; d += 1) cells.push(d);
    return cells;
  }, [daysInMonth, month, year]);

  const isCurrentMonth = now.getFullYear() === year && now.getMonth() + 1 === month;
  const todayDay = now.getDate();

  const statCards = [
    {
      label: "PRESENT",
      filterKey: "Present",
      value: summary.present,
      gradient: "linear-gradient(135deg, #059669 0%, #10b981 100%)",
      shadow: "rgba(5, 150, 105, 0.28)",
      icon: CheckCircleOutline,
    },
    {
      label: "ABSENT",
      filterKey: "Absent",
      value: summary.absent,
      gradient: "linear-gradient(135deg, #e11d48 0%, #f43f5e 100%)",
      shadow: "rgba(225, 29, 72, 0.28)",
      icon: CancelOutlined,
    },
    {
      label: "LEAVE",
      filterKey: "Leave",
      value: summary.leave,
      gradient: "linear-gradient(135deg, #f59e0b 0%, #f97316 100%)",
      shadow: "rgba(249, 115, 22, 0.28)",
      icon: LogoutOutlined,
    },
    {
      label: "HALF DAY",
      filterKey: "Half Day",
      value: summary.halfDay,
      gradient: "linear-gradient(135deg, #4f46e5 0%, #8b5cf6 100%)",
      shadow: "rgba(79, 70, 229, 0.28)",
      icon: ScheduleOutlined,
    },
  ];

  const ringColor = getRingColor(summary.percentage || 0, summary.totalMarked || 0);

  const visibleDays = useMemo(() => {
    const allDays = Array.from({ length: daysInMonth }, (_, i) => i + 1);
    if (selectedDay) return [selectedDay];
    if (logFilter === "all") return allDays;
    if (logFilter === "marked") return allDays.filter((d) => Boolean(recordByDay.get(d)?.status));
    if (logFilter === "Present") {
      return allDays.filter((d) => ["Present", "Late"].includes(recordByDay.get(d)?.status));
    }
    if (logFilter === "Leave") {
      return allDays.filter((d) => ["Leave", "On Leave"].includes(recordByDay.get(d)?.status));
    }
    return allDays.filter((d) => recordByDay.get(d)?.status === logFilter);
  }, [daysInMonth, selectedDay, logFilter, recordByDay]);

  return (
    <Box
      sx={{
        p: { xs: 1.5, md: 2.5 },
        minHeight: "calc(100vh - 64px)",
        background: "linear-gradient(180deg, #f5f3ff 0%, #f0f9ff 48%, #fff7ed 100%)",
      }}
    >
      {/* Multi-Colorful Hero Banner */}
      <Card
        elevation={0}
        sx={{
          mb: 2.25,
          borderRadius: "6px",
          position: "relative",
          overflow: "hidden",
          color: "#fff",
          background: "linear-gradient(120deg, #4f46e5 0%, #0ea5e9 48%, #10b981 100%)",
          boxShadow: "0 12px 28px -12px rgba(14, 165, 233, 0.45)",
        }}
      >
        <Box sx={{ position: "absolute", right: -45, top: -55, width: 180, height: 180, borderRadius: "50%", bgcolor: "rgba(255,255,255,0.12)" }} />
        <Box sx={{ position: "absolute", right: 150, bottom: -65, width: 130, height: 130, borderRadius: "50%", bgcolor: "rgba(255,255,255,0.08)" }} />

        <CardContent sx={{ p: { xs: 2, md: 2.5 }, position: "relative" }}>
          <Stack
            direction={{ xs: "column", md: "row" }}
            justifyContent="space-between"
            alignItems={{ xs: "flex-start", md: "center" }}
            spacing={1.75}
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
                <CalendarTodayOutlined sx={{ fontSize: 23, color: "#fff" }} />
              </Box>
              <Box>
                <Typography fontSize={10} fontWeight={700} sx={{ letterSpacing: 1.3, opacity: 0.88 }}>
                  ATTENDANCE &amp; LEAVE · STUDENT PORTAL
                </Typography>
                <Typography fontSize={{ xs: 19, md: 22 }} fontWeight={800} lineHeight={1.2}>
                  My Attendance
                </Typography>
                <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap mt={0.5}>
                  {studentInfo?.name ? (
                    <Chip size="small" label={studentInfo.name} sx={{ height: 20, bgcolor: "rgba(255,255,255,0.2)", color: "#fff", fontSize: 10.5, fontWeight: 700 }} />
                  ) : null}
                  {studentInfo?.className ? (
                    <Chip size="small" label={studentInfo.className} sx={{ height: 20, bgcolor: "rgba(255,255,255,0.2)", color: "#fff", fontSize: 10.5, fontWeight: 700 }} />
                  ) : null}
                  {studentInfo?.admissionNo ? (
                    <Chip size="small" label={`Adm: ${studentInfo.admissionNo}`} sx={{ height: 20, bgcolor: "rgba(15,23,42,0.22)", color: "#fff", fontSize: 10.5, fontWeight: 700 }} />
                  ) : null}
                </Stack>
              </Box>
            </Stack>

            <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
              <FormControl size="small" sx={{ minWidth: 120 }}>
                <Select
                  value={month}
                  onChange={(e) => setMonth(Number(e.target.value))}
                  sx={{
                    height: 34,
                    fontSize: 12.5,
                    fontWeight: 600,
                    borderRadius: "4px",
                    bgcolor: "rgba(255,255,255,0.92)",
                    color: "#0f172a",
                  }}
                >
                  {MONTHS.map((m, idx) => (
                    <MenuItem key={m} value={idx + 1} sx={{ fontSize: 12.5 }}>
                      {m}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              <FormControl size="small" sx={{ minWidth: 84 }}>
                <Select
                  value={year}
                  onChange={(e) => setYear(Number(e.target.value))}
                  sx={{
                    height: 34,
                    fontSize: 12.5,
                    fontWeight: 600,
                    borderRadius: "4px",
                    bgcolor: "rgba(255,255,255,0.92)",
                    color: "#0f172a",
                  }}
                >
                  {years.map((y) => (
                    <MenuItem key={y} value={y} sx={{ fontSize: 12.5 }}>
                      {y}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              <Button
                size="small"
                variant="contained"
                disableElevation
                startIcon={<EventBusyOutlined sx={{ fontSize: 15 }} />}
                onClick={() => navigate("/school/leave/apply")}
                sx={{
                  height: 34,
                  textTransform: "none",
                  fontSize: 12,
                  fontWeight: 700,
                  borderRadius: "4px",
                  px: 1.75,
                  bgcolor: "#fff",
                  color: "#4f46e5",
                  "&:hover": { bgcolor: "#eef2ff" },
                }}
              >
                Apply Leave
              </Button>
              <Tooltip title="Refresh attendance">
                <IconButton
                  size="small"
                  onClick={() => loadAttendance(true)}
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
            </Stack>
          </Stack>
        </CardContent>
      </Card>

      {error ? (
        <Alert severity="error" sx={{ mb: 2, borderRadius: "4px", fontSize: 12.5 }}>
          {error}
        </Alert>
      ) : null}

      {/* Colorful Summary Row */}
      <Grid container spacing={2} sx={{ mb: 2.5 }}>
        <Grid item xs={12} md={8}>
          <Grid container spacing={1.5}>
            {statCards.map((c) => {
              const Icon = c.icon;
              const active = !selectedDay && logFilter === c.filterKey;
              return (
                <Grid item xs={6} key={c.label}>
                  <Card
                    elevation={0}
                    onClick={() => {
                      setSelectedDay(null);
                      setLogFilter((prev) => (prev === c.filterKey ? "all" : c.filterKey));
                    }}
                    sx={{
                      cursor: "pointer",
                      p: 2,
                      borderRadius: "6px",
                      background: c.gradient,
                      color: "#fff",
                      boxShadow: `0 10px 20px -10px ${c.shadow}`,
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      minHeight: 88,
                      outline: active ? "3px solid #0f172a" : "none",
                      outlineOffset: 2,
                      transition: "all 0.16s ease",
                      "&:hover": { transform: "translateY(-2px)", boxShadow: `0 14px 26px -10px ${c.shadow}` },
                    }}
                  >
                    <Box>
                      <Box
                        sx={{
                          width: 30,
                          height: 30,
                          borderRadius: "4px",
                          bgcolor: "rgba(255,255,255,0.22)",
                          color: "#fff",
                          display: "grid",
                          placeItems: "center",
                          mb: 0.75,
                        }}
                      >
                        <Icon sx={{ fontSize: 17 }} />
                      </Box>
                      <Typography fontSize={10.5} fontWeight={800} letterSpacing={0.6} sx={{ opacity: 0.94 }}>
                        {c.label}
                      </Typography>
                    </Box>
                    <Typography fontSize={32} fontWeight={800} lineHeight={1}>
                      {pad2(c.value)}
                    </Typography>
                  </Card>
                </Grid>
              );
            })}
          </Grid>
        </Grid>

        <Grid item xs={12} md={4}>
          <Card
            elevation={0}
            sx={{
              height: "100%",
              minHeight: 188,
              borderRadius: "6px",
              overflow: "hidden",
              border: "1px solid #e2e8f0",
              bgcolor: "#fff",
              display: "flex",
              flexDirection: "column",
              boxShadow: "0 6px 18px -10px rgba(15,23,42,0.1)",
            }}
          >
            <Box sx={{ height: 4, background: "linear-gradient(90deg, #059669, #f59e0b, #e11d48, #6366f1)" }} />
            <Box sx={{ flex: 1, p: 2, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
              <Typography fontSize={10.5} fontWeight={800} color="#64748b" letterSpacing={0.8} mb={1}>
                ATTENDANCE
              </Typography>
              <Box sx={{ position: "relative", display: "inline-flex" }}>
                <CircularProgress
                  variant="determinate"
                  value={100}
                  size={96}
                  thickness={4.6}
                  sx={{ color: "#e2e8f0", position: "absolute" }}
                />
                <CircularProgress
                  variant="determinate"
                  value={Math.min(100, Math.max(0, summary.percentage || 0))}
                  size={96}
                  thickness={4.6}
                  sx={{ color: ringColor }}
                />
                <Box
                  sx={{
                    inset: 0,
                    position: "absolute",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Typography fontSize={16} fontWeight={800} color={ringColor}>
                    {(summary.percentage || 0).toFixed(1)}%
                  </Typography>
                </Box>
              </Box>
              <Typography fontSize={11.5} color="#64748b" fontWeight={600} mt={1}>
                {summary.present} of {summary.totalMarked} days marked
              </Typography>
              {ytd.totalMarked > 0 ? (
                <Chip
                  size="small"
                  label={`Year ${year}: ${ytd.percentage.toFixed(1)}% (${ytd.present}/${ytd.totalMarked})`}
                  sx={{ mt: 0.8, height: 21, fontSize: 10.5, fontWeight: 700, bgcolor: "#eef2ff", color: "#4f46e5" }}
                />
              ) : null}
            </Box>
          </Card>
        </Grid>
      </Grid>

      {/* Monthly Overview Calendar */}
      <Card
        elevation={0}
        sx={{
          mb: 2.5,
          borderRadius: "6px",
          overflow: "hidden",
          border: "1px solid #e2e8f0",
          bgcolor: "#fff",
          boxShadow: "0 6px 18px -10px rgba(15,23,42,0.08)",
        }}
      >
        <Box sx={{ height: 4, background: "linear-gradient(90deg, #4f46e5, #0ea5e9, #10b981, #f59e0b, #ec4899)" }} />
        <CardContent sx={{ p: 2.25 }}>
          <Stack direction="row" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={1} mb={1.5}>
            <Typography fontSize={14} fontWeight={800} color="#1e293b">
              Monthly Overview — {MONTHS[month - 1]} {year}
            </Typography>
            <Stack direction="row" spacing={1.5} alignItems="center">
              {[
                { label: "P", color: "#16a34a" },
                { label: "A", color: "#ef4444" },
                { label: "L", color: "#f97316" },
                { label: "H", color: "#6366f1" },
                ...(summary.holiday > 0 ? [{ label: "Hol", color: "#0ea5e9" }] : []),
              ].map((leg) => (
                <Stack key={leg.label} direction="row" spacing={0.5} alignItems="center">
                  <Box sx={{ width: 8, height: 8, borderRadius: "50%", bgcolor: leg.color }} />
                  <Typography fontSize={11.5} color="#475569" fontWeight={700}>
                    {leg.label}
                  </Typography>
                </Stack>
              ))}
            </Stack>
          </Stack>

          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: "repeat(7, 1fr)",
              gap: 0.75,
              textAlign: "center",
            }}
          >
            {WEEKDAYS.map((wd) => (
              <Typography key={wd} fontSize={11} fontWeight={800} color="#6366f1" py={0.5}>
                {wd}
              </Typography>
            ))}
            {calendarCells.map((day, idx) => {
              if (!day) return <Box key={`empty-${idx}`} />;
              const rec = recordByDay.get(day);
              const status = rec?.status;
              const st = status ? STATUS_STYLE[status] : null;
              const isToday = isCurrentMonth && day === todayDay;
              const isSelected = selectedDay === day;
              return (
                <Box
                  key={day}
                  sx={{
                    py: 0.65,
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                  }}
                >
                  <Tooltip title={rec?.note ? `${status}: ${rec.note}` : status || "Not marked"}>
                    <Box
                      onClick={() => setSelectedDay((prev) => (prev === day ? null : day))}
                      sx={{
                        cursor: "pointer",
                        width: 32,
                        height: 32,
                        borderRadius: "4px",
                        display: "grid",
                        placeItems: "center",
                        fontSize: 12.5,
                        fontWeight: isToday || isSelected || st ? 800 : 500,
                        background: isToday ? "linear-gradient(135deg, #4f46e5, #7c3aed)" : st ? st.bg : "#f8fafc",
                        color: isToday ? "#fff" : st ? st.color : "#334155",
                        border: isToday ? "none" : st ? `1px solid ${st.dot}44` : "1px solid transparent",
                        outline: isSelected ? "2px solid #0f172a" : "none",
                        outlineOffset: 2,
                        transition: "transform 0.14s ease",
                        "&:hover": { transform: "scale(1.12)" },
                      }}
                    >
                      {day}
                    </Box>
                  </Tooltip>
                </Box>
              );
            })}
          </Box>
        </CardContent>
      </Card>

      {/* Daily Log */}
      <Card
        elevation={0}
        sx={{
          borderRadius: "6px",
          overflow: "hidden",
          border: "1px solid #e2e8f0",
          bgcolor: "#fff",
          boxShadow: "0 6px 18px -10px rgba(15,23,42,0.08)",
        }}
      >
        <Box sx={{ height: 4, background: "linear-gradient(90deg, #f97316, #ec4899, #7c3aed)" }} />
        <CardContent sx={{ p: 2.25 }}>
          <Stack
            direction={{ xs: "column", sm: "row" }}
            justifyContent="space-between"
            alignItems={{ xs: "flex-start", sm: "center" }}
            spacing={1}
            mb={1.5}
          >
            <Stack direction="row" spacing={1} alignItems="center">
              <Typography fontSize={12} fontWeight={800} color="#1e293b" letterSpacing={0.6}>
                DAILY LOG
              </Typography>
              {selectedDay ? (
                <Chip
                  size="small"
                  label={`${ordinal(selectedDay)} ${MONTH_SHORT[month - 1]} ×`}
                  onClick={() => setSelectedDay(null)}
                  sx={{ height: 22, fontSize: 11, fontWeight: 700, bgcolor: "#e0e7ff", color: "#4338ca" }}
                />
              ) : null}
            </Stack>
            <Stack direction="row" spacing={0.6} flexWrap="wrap" useFlexGap>
              {LOG_FILTERS.map((f) => {
                const active = !selectedDay && logFilter === f.key;
                return (
                  <Chip
                    key={f.key}
                    size="small"
                    clickable
                    label={f.label}
                    onClick={() => {
                      setSelectedDay(null);
                      setLogFilter(f.key);
                    }}
                    sx={{
                      height: 25,
                      fontSize: 11,
                      fontWeight: active ? 700 : 600,
                      borderRadius: "4px",
                      bgcolor: active ? f.color : "#f1f5f9",
                      color: active ? "#fff" : "#475569",
                      "&:hover": { bgcolor: active ? f.color : "#e2e8f0" },
                    }}
                  />
                );
              })}
            </Stack>
          </Stack>

          {loading ? (
            <Box sx={{ display: "flex", justifyContent: "center", py: 4 }}>
              <CircularProgress size={26} sx={{ color: "#4f46e5" }} />
            </Box>
          ) : visibleDays.length === 0 ? (
            <Box sx={{ py: 3.5, textAlign: "center", border: "1px dashed #cbd5e1", borderRadius: "4px", bgcolor: "#f8fafc" }}>
              <Typography fontSize={12.5} color="#64748b">
                No attendance entries match this filter.
              </Typography>
            </Box>
          ) : (
            <Box sx={{ border: "1px solid #e2e8f0", borderRadius: "4px", overflow: "hidden" }}>
              {visibleDays.map((day, idx) => {
                const rec = recordByDay.get(day);
                const status = rec?.status;
                const st = status ? STATUS_STYLE[status] : null;
                const weekdayName = WEEKDAY_NAMES[new Date(year, month - 1, day).getDay()];
                return (
                  <Stack
                    key={day}
                    direction="row"
                    justifyContent="space-between"
                    alignItems="center"
                    sx={{
                      px: 2,
                      py: 1.15,
                      borderBottom: idx === visibleDays.length - 1 ? "none" : "1px solid #f1f5f9",
                      borderLeft: `4px solid ${st ? st.dot : "#e2e8f0"}`,
                      bgcolor: selectedDay === day ? "#f5f3ff" : "#fff",
                      "&:hover": { bgcolor: st ? st.bg : "#f8fafc" },
                    }}
                  >
                    <Box>
                      <Stack direction="row" spacing={1} alignItems="center">
                        <Typography fontSize={12.5} color="#1e293b" fontWeight={700}>
                          {ordinal(day)} {MONTH_SHORT[month - 1]}
                        </Typography>
                        <Typography fontSize={11} color="#64748b" fontWeight={600}>
                          {weekdayName}
                        </Typography>
                      </Stack>
                      {rec?.note ? (
                        <Typography fontSize={11} color="#64748b">
                          {rec.note}
                        </Typography>
                      ) : null}
                    </Box>
                    {st ? (
                      <Chip
                        size="small"
                        label={status}
                        sx={{
                          height: 24,
                          minWidth: 74,
                          fontSize: 11,
                          fontWeight: 700,
                          bgcolor: st.bg,
                          color: st.color,
                          border: `1px solid ${st.dot}33`,
                          borderRadius: "4px",
                        }}
                      />
                    ) : (
                      <Chip
                        size="small"
                        label="-"
                        sx={{
                          height: 24,
                          minWidth: 46,
                          fontSize: 11,
                          bgcolor: "#f1f5f9",
                          color: "#94a3b8",
                          borderRadius: "4px",
                        }}
                      />
                    )}
                  </Stack>
                );
              })}
            </Box>
          )}
        </CardContent>
      </Card>
    </Box>
  );
}
