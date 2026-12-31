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
  GlobalStyles,
  Grid,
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
  AccessTimeOutlined,
  CalendarMonthOutlined,
  CalendarTodayOutlined,
  GridViewOutlined,
  InboxOutlined,
  MeetingRoomOutlined,
  MenuBookOutlined,
  PersonOutline,
  PrintOutlined,
  Refresh,
  Search,
  TodayOutlined,
  ViewAgendaOutlined,
} from "@mui/icons-material";
import { baseUrl } from "../../../environment";

const R_MAIN = "6px";
const R_CTRL = "4px";

const SUBJECT_PALETTE = [
  { main: "#4f46e5", soft: "#eef2ff", border: "#c7d2fe" },
  { main: "#059669", soft: "#ecfdf5", border: "#a7f3d0" },
  { main: "#ea580c", soft: "#fff7ed", border: "#fed7aa" },
  { main: "#e11d48", soft: "#fff1f2", border: "#fecdd3" },
  { main: "#0284c7", soft: "#f0f9ff", border: "#bae6fd" },
  { main: "#7c3aed", soft: "#f5f3ff", border: "#ddd6fe" },
  { main: "#0d9488", soft: "#f0fdfa", border: "#99f6e4" },
  { main: "#d97706", soft: "#fffbeb", border: "#fcd34d" },
];

const authHeaders = () => {
  const token = localStorage.getItem("token") || "";
  return {
    Authorization: token.startsWith("Bearer ") ? token : `Bearer ${token}`,
  };
};

export default function MyClassTimetableView() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [payload, setPayload] = useState(null);
  const [viewMode, setViewMode] = useState("grid");
  const [selectedSubject, setSelectedSubject] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDay, setSelectedDay] = useState("");

  const fetchTimetable = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await axios.get(`${baseUrl}/student-timetable/my`, {
        headers: authHeaders(),
      });
      if (res.data?.success) {
        setPayload(res.data.data || null);
      } else {
        setError(res.data?.message || "Unable to load your class timetable.");
      }
    } catch (err) {
      setError(err?.response?.data?.message || err?.message || "Failed to load timetable.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTimetable();
  }, [fetchTimetable]);

  const student = payload?.student || {};
  const classTeacher = payload?.classTeacher || "";
  const configName = payload?.configName || "";
  const workingDays = useMemo(() => payload?.workingDays || [], [payload]);
  const periods = useMemo(() => payload?.periods || [], [payload]);
  const allSlots = useMemo(() => payload?.slots || [], [payload]);
  const subjects = useMemo(() => payload?.subjects || [], [payload]);
  const summary = useMemo(() => payload?.summary || {}, [payload]);

  const todayName = useMemo(
    () => summary.todayDayName || new Date().toLocaleDateString("en-US", { weekday: "long" }),
    [summary]
  );

  useEffect(() => {
    if (!selectedDay && workingDays.length > 0) {
      const foundToday = workingDays.find((d) => d.toLowerCase() === todayName.toLowerCase());
      setSelectedDay(foundToday || workingDays[0]);
    }
  }, [selectedDay, todayName, workingDays]);

  const subjectColorMap = useMemo(() => {
    const map = new Map();
    subjects.forEach((sub, idx) => {
      map.set(sub.toLowerCase(), SUBJECT_PALETTE[idx % SUBJECT_PALETTE.length]);
    });
    return map;
  }, [subjects]);

  const getColorForSubject = useCallback(
    (subjectName) => subjectColorMap.get(String(subjectName || "").toLowerCase()) || SUBJECT_PALETTE[0],
    [subjectColorMap]
  );

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const matchesFilter = useCallback(
    (slot) => {
      if (!slot) return false;
      if (selectedSubject !== "All" && slot.subject.toLowerCase() !== selectedSubject.toLowerCase()) {
        return false;
      }
      if (normalizedQuery) {
        const hay = `${slot.subject} ${slot.teacher} ${slot.room}`.toLowerCase();
        if (!hay.includes(normalizedQuery)) return false;
      }
      return true;
    },
    [normalizedQuery, selectedSubject]
  );

  const slotLookup = useMemo(() => {
    const map = new Map();
    allSlots.forEach((slot) => {
      const key = `${String(slot.day || "").toLowerCase()}||${slot.periodNumber}`;
      if (!map.has(key)) map.set(key, slot);
    });
    return map;
  }, [allSlots]);

  const isTodayColumn = (day) => String(day || "").toLowerCase() === todayName.toLowerCase();

  const dayScheduleRows = useMemo(() => {
    const targetDay = String(selectedDay || workingDays[0] || todayName).toLowerCase();
    return periods.map((period) => {
      const slot = slotLookup.get(`${targetDay}||${period.order}`) || null;
      return {
        period,
        slot,
        isMatch: slot ? matchesFilter(slot) : false,
      };
    });
  }, [matchesFilter, periods, selectedDay, slotLookup, todayName, workingDays]);

  const kpiCards = [
    {
      label: "TODAY'S PERIODS",
      value: summary.todayPeriods || 0,
      sub: todayName,
      icon: TodayOutlined,
      color: "#4f46e5",
      bg: "linear-gradient(135deg, #eef2ff 0%, #e0e7ff 100%)",
      border: "#c7d2fe",
    },
    {
      label: "WEEKLY CLASSES",
      value: summary.totalWeeklyPeriods || 0,
      sub: workingDays.length > 0 ? `${workingDays.length} working days` : "Schedule pending",
      icon: CalendarMonthOutlined,
      color: "#059669",
      bg: "linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%)",
      border: "#a7f3d0",
    },
    {
      label: "TOTAL SUBJECTS",
      value: summary.uniqueSubjects || 0,
      sub: subjects.length > 0 ? "Active this session" : "Not assigned yet",
      icon: MenuBookOutlined,
      color: "#ea580c",
      bg: "linear-gradient(135deg, #fff7ed 0%, #ffedd5 100%)",
      border: "#fed7aa",
    },
    {
      label: "CLASS TEACHER",
      value: classTeacher || (student.className ? `Class ${student.className}` : "—"),
      sub: student.section ? `Section ${student.section}` : "Homeroom mentor",
      icon: PersonOutline,
      color: "#0284c7",
      bg: "linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%)",
      border: "#bae6fd",
      compact: true,
    },
  ];

  const handlePrint = () => {
    window.print();
  };

  return (
    <Box sx={{ p: { xs: 1.5, md: 2.5 }, maxWidth: 1440, mx: "auto" }}>
      <GlobalStyles
        styles={{
          "@media print": {
            "body *": { visibility: "hidden" },
            ".timetable-print-area, .timetable-print-area *": { visibility: "visible" },
            ".timetable-print-area": {
              position: "absolute",
              left: 0,
              top: 0,
              width: "100%",
              padding: "12px",
              background: "#fff",
            },
            ".no-print": { display: "none !important" },
          },
        }}
      />

      {/* Breadcrumb matching screenshot */}
      <Stack className="no-print" direction="row" spacing={0.75} alignItems="center" sx={{ mb: 1.5 }}>
        <Typography
          sx={{ fontSize: 12.5, color: "#64748b", cursor: "pointer", "&:hover": { color: "#4f46e5" } }}
          onClick={() => navigate("/school")}
        >
          Home
        </Typography>
        <Typography sx={{ fontSize: 12.5, color: "#94a3b8" }}>/</Typography>
        <Typography sx={{ fontSize: 12.5, color: "#64748b" }}>Academic</Typography>
        <Typography sx={{ fontSize: 12.5, color: "#94a3b8" }}>/</Typography>
        <Typography sx={{ fontSize: 12.5, fontWeight: 700, color: "#1e293b" }}>Timetable</Typography>
      </Stack>

      {/* Vibrant Hero Banner */}
      <Box
        className="no-print"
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
            right: -36,
            top: -36,
            width: 175,
            height: 175,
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
              {student.name ? student.name.charAt(0).toUpperCase() : <AccessTimeOutlined />}
            </Avatar>
            <Box>
              <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
                <Typography variant="h5" sx={{ fontWeight: 800, fontSize: { xs: 20, md: 24 }, letterSpacing: "-0.02em" }}>
                  Class Timetable
                </Typography>
                {configName && (
                  <Chip
                    size="small"
                    label={configName}
                    sx={{
                      height: 22,
                      borderRadius: R_CTRL,
                      bgcolor: "rgba(255,255,255,0.22)",
                      color: "#fff",
                      fontSize: 11,
                      fontWeight: 700,
                      border: "1px solid rgba(255,255,255,0.35)",
                    }}
                  />
                )}
              </Stack>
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

          <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
            <Button
              size="small"
              variant="contained"
              startIcon={<PrintOutlined sx={{ fontSize: 16 }} />}
              onClick={handlePrint}
              disabled={allSlots.length === 0}
              sx={{
                borderRadius: R_CTRL,
                textTransform: "none",
                fontWeight: 700,
                bgcolor: "#fff",
                color: "#4f46e5",
                "&:hover": { bgcolor: "#f1f5f9" },
                "&.Mui-disabled": { bgcolor: "rgba(255,255,255,0.45)", color: "rgba(255,255,255,0.9)" },
              }}
            >
              Print / PDF
            </Button>
            <Button
              size="small"
              variant="outlined"
              startIcon={<Refresh sx={{ fontSize: 16 }} />}
              onClick={fetchTimetable}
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
        </Stack>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2, borderRadius: R_CTRL }} onClose={() => setError("")}>
          {error}
        </Alert>
      )}

      {/* 4 Multi-Colorful KPI Cards */}
      <Grid container spacing={1.5} className="no-print" sx={{ mb: 2 }}>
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
                      <Typography
                        noWrap
                        sx={{
                          fontSize: card.compact ? 18 : 24,
                          fontWeight: 800,
                          color: "#0f172a",
                          lineHeight: 1.25,
                          mt: 0.4,
                        }}
                      >
                        {card.value}
                      </Typography>
                      <Typography noWrap sx={{ fontSize: 11.5, color: "#475569", fontWeight: 500, mt: 0.3 }}>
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

      {/* Main Class Timetable Card matching screenshot */}
      <Card
        elevation={0}
        className="timetable-print-area"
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
            sx={{ mb: allSlots.length > 0 ? 1.75 : 1 }}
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
                <AccessTimeOutlined sx={{ fontSize: 19 }} />
              </Box>
              <Typography sx={{ fontSize: 17, fontWeight: 800, color: "#ea580c", letterSpacing: "-0.01em" }}>
                Class Timetable
              </Typography>
              {student.className && allSlots.length > 0 && (
                <Chip
                  size="small"
                  label={`${student.className}${student.section ? ` - ${student.section}` : ""}`}
                  sx={{
                    height: 22,
                    borderRadius: R_CTRL,
                    bgcolor: "#eef2ff",
                    color: "#4f46e5",
                    border: "1px solid #c7d2fe",
                    fontWeight: 700,
                    fontSize: 11,
                  }}
                />
              )}
            </Stack>

            {allSlots.length > 0 && (
              <Stack className="no-print" direction={{ xs: "column", sm: "row" }} spacing={1} alignItems={{ xs: "stretch", sm: "center" }} sx={{ width: { xs: "100%", md: "auto" } }}>
                <TextField
                  size="small"
                  select
                  label="Subject"
                  value={selectedSubject}
                  onChange={(e) => setSelectedSubject(e.target.value)}
                  sx={{ minWidth: 145, "& .MuiOutlinedInput-root": { borderRadius: R_CTRL, fontSize: 12.5 } }}
                >
                  <MenuItem value="All">All Subjects</MenuItem>
                  {subjects.map((sub) => (
                    <MenuItem key={sub} value={sub}>{sub}</MenuItem>
                  ))}
                </TextField>

                <TextField
                  size="small"
                  placeholder="Search subject, teacher..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Search sx={{ fontSize: 16, color: "#94a3b8" }} />
                      </InputAdornment>
                    ),
                  }}
                  sx={{ minWidth: 195, "& .MuiOutlinedInput-root": { borderRadius: R_CTRL, fontSize: 12.5 } }}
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
                      px: 1.25,
                      py: 0.65,
                      textTransform: "none",
                      fontSize: 11.5,
                      fontWeight: 700,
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
                  <ToggleButton value="grid">
                    <GridViewOutlined sx={{ fontSize: 16, mr: 0.5 }} />
                    Weekly Grid
                  </ToggleButton>
                  <ToggleButton value="day">
                    <ViewAgendaOutlined sx={{ fontSize: 16, mr: 0.5 }} />
                    Day Schedule
                  </ToggleButton>
                </ToggleButtonGroup>
              </Stack>
            )}
          </Stack>

          {/* Subject Color Legend when slots exist */}
          {allSlots.length > 0 && subjects.length > 0 && (
            <Stack className="no-print" direction="row" spacing={0.75} flexWrap="wrap" useFlexGap sx={{ mb: 1.75 }}>
              <Chip
                size="small"
                clickable
                label="All"
                onClick={() => setSelectedSubject("All")}
                sx={{
                  height: 22,
                  borderRadius: R_CTRL,
                  fontSize: 11,
                  fontWeight: 700,
                  bgcolor: selectedSubject === "All" ? "#1e293b" : "#f1f5f9",
                  color: selectedSubject === "All" ? "#fff" : "#475569",
                  border: "1px solid #cbd5e1",
                }}
              />
              {subjects.map((sub) => {
                const c = getColorForSubject(sub);
                const active = selectedSubject.toLowerCase() === sub.toLowerCase();
                return (
                  <Chip
                    key={`legend-${sub}`}
                    size="small"
                    clickable
                    label={sub}
                    onClick={() => setSelectedSubject(active ? "All" : sub)}
                    sx={{
                      height: 22,
                      borderRadius: R_CTRL,
                      fontSize: 11,
                      fontWeight: 700,
                      bgcolor: active ? c.main : c.soft,
                      color: active ? "#fff" : c.main,
                      border: `1px solid ${active ? c.main : c.border}`,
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
                Loading your class timetable from database...
              </Typography>
            </Stack>
          ) : allSlots.length === 0 ? (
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
                Timetable not available
              </Typography>
              <Typography sx={{ fontSize: 12.5, color: "#94a3b8", maxWidth: 420 }}>
                Your class timetable will appear here as soon as the school administrator publishes the schedule for your class and section.
              </Typography>
            </Stack>
          ) : viewMode === "grid" ? (
            /* Weekly Grid View */
            <TableContainer component={Paper} elevation={0} sx={{ borderRadius: R_CTRL, border: "1px solid #e2e8f0", overflowX: "auto" }}>
              <Table size="small" sx={{ minWidth: 820, tableLayout: "fixed" }}>
                <TableHead>
                  <TableRow>
                    <TableCell
                      sx={{
                        width: 128,
                        fontWeight: 800,
                        fontSize: 11.5,
                        color: "#334155",
                        bgcolor: "#f8fafc",
                        borderRight: "1px solid #e2e8f0",
                        borderBottom: "2px solid #cbd5e1",
                        py: 1.4,
                      }}
                    >
                      Period / Day
                    </TableCell>
                    {workingDays.map((day) => {
                      const today = isTodayColumn(day);
                      return (
                        <TableCell
                          key={day}
                          align="center"
                          sx={{
                            fontWeight: 800,
                            fontSize: 12,
                            py: 1.25,
                            color: today ? "#fff" : "#1e293b",
                            background: today
                              ? "linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)"
                              : "linear-gradient(180deg, #f8fafc 0%, #f1f5f9 100%)",
                            borderRight: "1px solid #e2e8f0",
                            borderBottom: today ? "2px solid #4338ca" : "2px solid #cbd5e1",
                          }}
                        >
                          <Stack direction="row" spacing={0.5} justifyContent="center" alignItems="center">
                            <span>{day}</span>
                            {today && (
                              <Chip
                                size="small"
                                label="Today"
                                sx={{
                                  height: 17,
                                  borderRadius: R_CTRL,
                                  fontSize: 9.5,
                                  fontWeight: 800,
                                  bgcolor: "rgba(255,255,255,0.25)",
                                  color: "#fff",
                                }}
                              />
                            )}
                          </Stack>
                        </TableCell>
                      );
                    })}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {periods.map((period) => (
                    <TableRow key={period.id || period.order}>
                      <TableCell
                        sx={{
                          bgcolor: period.isBreak ? "#fffbeb" : "#f8fafc",
                          borderRight: "1px solid #e2e8f0",
                          borderBottom: "1px solid #e2e8f0",
                          py: 1.25,
                          verticalAlign: "middle",
                        }}
                      >
                        <Typography sx={{ fontSize: 12, fontWeight: 800, color: period.isBreak ? "#b45309" : "#0f172a" }}>
                          {period.label}
                        </Typography>
                        {(period.startTime || period.endTime) && (
                          <Typography sx={{ fontSize: 10.5, color: "#64748b", mt: 0.25 }}>
                            {[period.startTime, period.endTime].filter(Boolean).join(" - ")}
                          </Typography>
                        )}
                      </TableCell>

                      {period.isBreak ? (
                        <TableCell
                          colSpan={workingDays.length}
                          align="center"
                          sx={{
                            bgcolor: "#fffbeb",
                            borderBottom: "1px solid #fde68a",
                            py: 1,
                          }}
                        >
                          <Typography sx={{ fontSize: 12, fontWeight: 700, color: "#b45309", letterSpacing: "0.06em", textTransform: "uppercase" }}>
                            {period.label}
                          </Typography>
                        </TableCell>
                      ) : (
                        workingDays.map((day) => {
                          const slot = slotLookup.get(`${day.toLowerCase()}||${period.order}`) || null;
                          const today = isTodayColumn(day);
                          const color = slot ? getColorForSubject(slot.subject) : null;
                          const highlighted = slot ? matchesFilter(slot) : false;

                          return (
                            <TableCell
                              key={`${day}-${period.order}`}
                              sx={{
                                p: 0.85,
                                borderRight: "1px solid #e2e8f0",
                                borderBottom: "1px solid #e2e8f0",
                                bgcolor: today ? alpha("#4f46e5", 0.03) : "#fff",
                                verticalAlign: "top",
                              }}
                            >
                              {slot ? (
                                <Box
                                  sx={{
                                    p: 1,
                                    borderRadius: R_CTRL,
                                    bgcolor: color.soft,
                                    border: `1px solid ${color.border}`,
                                    borderLeft: `3px solid ${color.main}`,
                                    opacity: highlighted ? 1 : 0.28,
                                    transition: "opacity .18s ease, transform .15s ease",
                                    "&:hover": { transform: "translateY(-1px)" },
                                    height: "100%",
                                  }}
                                >
                                  <Typography sx={{ fontSize: 12, fontWeight: 800, color: color.main, lineHeight: 1.25 }}>
                                    {slot.subject}
                                  </Typography>
                                  {slot.teacher && (
                                    <Stack direction="row" spacing={0.4} alignItems="center" sx={{ mt: 0.4 }}>
                                      <PersonOutline sx={{ fontSize: 12, color: "#64748b" }} />
                                      <Typography noWrap sx={{ fontSize: 10.5, color: "#475569", fontWeight: 500 }}>
                                        {slot.teacher}
                                      </Typography>
                                    </Stack>
                                  )}
                                  {slot.room && (
                                    <Stack direction="row" spacing={0.4} alignItems="center" sx={{ mt: 0.25 }}>
                                      <MeetingRoomOutlined sx={{ fontSize: 12, color: "#64748b" }} />
                                      <Typography noWrap sx={{ fontSize: 10, color: "#64748b", fontWeight: 600 }}>
                                        {slot.room}
                                      </Typography>
                                    </Stack>
                                  )}
                                </Box>
                              ) : (
                                <Box sx={{ py: 1.75, textAlign: "center" }}>
                                  <Typography sx={{ fontSize: 11, color: "#cbd5e1" }}>—</Typography>
                                </Box>
                              )}
                            </TableCell>
                          );
                        })
                      )}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          ) : (
            /* Day Schedule Timeline View */
            <Box>
              <Stack className="no-print" direction="row" spacing={0.75} flexWrap="wrap" useFlexGap sx={{ mb: 2 }}>
                {workingDays.map((day, dIdx) => {
                  const active = String(selectedDay).toLowerCase() === day.toLowerCase();
                  const today = isTodayColumn(day);
                  const dColor = SUBJECT_PALETTE[dIdx % SUBJECT_PALETTE.length];
                  return (
                    <Button
                      key={`day-tab-${day}`}
                      size="small"
                      variant={active ? "contained" : "outlined"}
                      startIcon={today ? <CalendarTodayOutlined sx={{ fontSize: 13 }} /> : undefined}
                      onClick={() => setSelectedDay(day)}
                      sx={{
                        borderRadius: R_CTRL,
                        textTransform: "none",
                        fontWeight: 700,
                        fontSize: 12,
                        bgcolor: active ? dColor.main : "#fff",
                        color: active ? "#fff" : "#475569",
                        borderColor: active ? dColor.main : "#cbd5e1",
                        "&:hover": { bgcolor: active ? dColor.main : dColor.soft, borderColor: dColor.main },
                      }}
                    >
                      {day}{today ? " (Today)" : ""}
                    </Button>
                  );
                })}
              </Stack>

              <Stack spacing={1.25}>
                {dayScheduleRows.map(({ period, slot, isMatch }) => {
                  if (period.isBreak) {
                    return (
                      <Box
                        key={`day-break-${period.order}`}
                        sx={{
                          p: 1.25,
                          borderRadius: R_CTRL,
                          bgcolor: "#fffbeb",
                          border: "1px dashed #fcd34d",
                          textAlign: "center",
                        }}
                      >
                        <Typography sx={{ fontSize: 12, fontWeight: 800, color: "#b45309", letterSpacing: "0.04em" }}>
                          {period.label}
                          {(period.startTime || period.endTime)
                            ? ` • ${[period.startTime, period.endTime].filter(Boolean).join(" - ")}`
                            : ""}
                        </Typography>
                      </Box>
                    );
                  }
                  const color = slot ? getColorForSubject(slot.subject) : null;
                  return (
                    <Paper
                      key={`day-row-${period.order}`}
                      elevation={0}
                      sx={{
                        p: 1.5,
                        borderRadius: R_CTRL,
                        border: `1px solid ${slot ? color.border : "#e2e8f0"}`,
                        borderLeft: `4px solid ${slot ? color.main : "#cbd5e1"}`,
                        bgcolor: slot ? color.soft : "#f8fafc",
                        opacity: !slot || isMatch ? 1 : 0.35,
                      }}
                    >
                      <Stack
                        direction={{ xs: "column", sm: "row" }}
                        spacing={1.25}
                        alignItems={{ xs: "flex-start", sm: "center" }}
                        justifyContent="space-between"
                      >
                        <Stack direction="row" spacing={1.5} alignItems="center">
                          <Box
                            sx={{
                              minWidth: 96,
                              px: 1.1,
                              py: 0.6,
                              borderRadius: R_CTRL,
                              bgcolor: "#fff",
                              border: `1px solid ${slot ? color.border : "#cbd5e1"}`,
                              textAlign: "center",
                            }}
                          >
                            <Typography sx={{ fontSize: 11.5, fontWeight: 800, color: slot ? color.main : "#64748b" }}>
                              {period.label}
                            </Typography>
                            {(period.startTime || period.endTime) && (
                              <Typography sx={{ fontSize: 10, color: "#64748b" }}>
                                {[period.startTime, period.endTime].filter(Boolean).join(" - ")}
                              </Typography>
                            )}
                          </Box>

                          <Box>
                            <Typography sx={{ fontSize: 14.5, fontWeight: 800, color: slot ? "#0f172a" : "#94a3b8" }}>
                              {slot ? slot.subject : "Free Period"}
                            </Typography>
                            {slot?.teacher && (
                              <Stack direction="row" spacing={0.5} alignItems="center" sx={{ mt: 0.25 }}>
                                <PersonOutline sx={{ fontSize: 14, color: "#64748b" }} />
                                <Typography sx={{ fontSize: 12, color: "#475569", fontWeight: 500 }}>
                                  {slot.teacher}
                                </Typography>
                              </Stack>
                            )}
                          </Box>
                        </Stack>

                        <Stack direction="row" spacing={0.75} alignItems="center">
                          {slot?.room && (
                            <Chip
                              size="small"
                              icon={<MeetingRoomOutlined sx={{ fontSize: "13px !important" }} />}
                              label={slot.room}
                              sx={{ height: 22, borderRadius: R_CTRL, bgcolor: "#fff", fontSize: 11, fontWeight: 700 }}
                            />
                          )}
                          {slot?.type && slot.type.toLowerCase() !== "class" && (
                            <Chip
                              size="small"
                              label={slot.type}
                              sx={{
                                height: 22,
                                borderRadius: R_CTRL,
                                bgcolor: color.main,
                                color: "#fff",
                                fontSize: 10.5,
                                fontWeight: 700,
                                textTransform: "capitalize",
                              }}
                            />
                          )}
                        </Stack>
                      </Stack>
                    </Paper>
                  );
                })}
              </Stack>
            </Box>
          )}
        </CardContent>
      </Card>
    </Box>
  );
}
