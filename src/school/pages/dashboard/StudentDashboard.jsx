import React, { useCallback, useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import {
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Grid,
  IconButton,
  Stack,
  Tooltip,
  Typography,
} from "@mui/material";
import {
  AccountBalanceWalletOutlined,
  AssignmentOutlined,
  CalendarTodayOutlined,
  CelebrationOutlined,
  DescriptionOutlined,
  EmojiEventsOutlined,
  EventAvailableOutlined,
  EventBusyOutlined,
  EventNoteOutlined,
  MenuBookOutlined,
  NotificationsNoneOutlined,
  PaymentOutlined,
  PersonOutline,
  QuizOutlined,
  Refresh,
  ScheduleOutlined,
  SchoolOutlined,
} from "@mui/icons-material";
import { AuthContext } from "../../../context/AuthContext";
import { baseUrl } from "../../../environment";

const QUICK_ACTIONS = [
  {
    label: "Results",
    route: "/school/exam/report-card",
    icon: EmojiEventsOutlined,
    color: "#ea580c",
    gradient: "linear-gradient(135deg, #f97316 0%, #fb923c 100%)",
    tint: "#fff7ed",
    border: "#fed7aa",
  },
  {
    label: "Homework",
    route: "/school/communicate/homework",
    icon: MenuBookOutlined,
    color: "#2563eb",
    gradient: "linear-gradient(135deg, #2563eb 0%, #38bdf8 100%)",
    tint: "#eff6ff",
    border: "#bfdbfe",
    countKey: "homework",
  },
  {
    label: "Attendance",
    route: "/school/attendance",
    icon: EventAvailableOutlined,
    color: "#059669",
    gradient: "linear-gradient(135deg, #059669 0%, #34d399 100%)",
    tint: "#ecfdf5",
    border: "#a7f3d0",
    countKey: "attendancePct",
  },
  {
    label: "Timetable",
    route: "/school/academics/student-timetable",
    icon: ScheduleOutlined,
    color: "#d97706",
    gradient: "linear-gradient(135deg, #d97706 0%, #fbbf24 100%)",
    tint: "#fffbeb",
    border: "#fde68a",
  },
  {
    label: "Payments",
    route: "/school/fees/overview",
    icon: PaymentOutlined,
    color: "#e11d48",
    gradient: "linear-gradient(135deg, #e11d48 0%, #fb7185 100%)",
    tint: "#fff1f2",
    border: "#fecdd3",
  },
  {
    label: "My Tests",
    route: "/school/exam/online-exam",
    icon: QuizOutlined,
    color: "#7c3aed",
    gradient: "linear-gradient(135deg, #7c3aed 0%, #a78bfa 100%)",
    tint: "#f5f3ff",
    border: "#ddd6fe",
  },
  {
    label: "Exams",
    route: "/school/exam/schedule",
    icon: DescriptionOutlined,
    color: "#9333ea",
    gradient: "linear-gradient(135deg, #9333ea 0%, #e879f9 100%)",
    tint: "#faf5ff",
    border: "#e9d5ff",
    countKey: "exams",
  },
  {
    label: "Syllabus",
    route: "/school/curriculum/resource-library",
    icon: AssignmentOutlined,
    color: "#db2777",
    gradient: "linear-gradient(135deg, #db2777 0%, #f472b6 100%)",
    tint: "#fdf2f8",
    border: "#fbcfe8",
  },
  {
    label: "Leave",
    route: "/school/leave/apply",
    icon: EventBusyOutlined,
    color: "#0d9488",
    gradient: "linear-gradient(135deg, #0d9488 0%, #2dd4bf 100%)",
    tint: "#f0fdfa",
    border: "#99f6e4",
  },
  {
    label: "Events",
    route: "/school/communicate/events",
    icon: CelebrationOutlined,
    color: "#ea580c",
    gradient: "linear-gradient(135deg, #ea580c 0%, #facc15 100%)",
    tint: "#fff7ed",
    border: "#fed7aa",
    countKey: "events",
  },
  {
    label: "Holidays",
    route: "/school/communicate/holidays",
    icon: CalendarTodayOutlined,
    color: "#ca8a04",
    gradient: "linear-gradient(135deg, #eab308 0%, #84cc16 100%)",
    tint: "#fefce8",
    border: "#fef08a",
    countKey: "holidays",
  },
  {
    label: "Notices",
    route: "/school/communicate/circular",
    icon: NotificationsNoneOutlined,
    color: "#4f46e5",
    gradient: "linear-gradient(135deg, #4f46e5 0%, #06b6d4 100%)",
    tint: "#eef2ff",
    border: "#c7d2fe",
    countKey: "notices",
  },
  {
    label: "My Profile",
    route: "/school/myprofile",
    icon: PersonOutline,
    color: "#0284c7",
    gradient: "linear-gradient(135deg, #0f172a 0%, #0284c7 100%)",
    tint: "#f0f9ff",
    border: "#bae6fd",
  },
];

function formatShortDate(iso) {
  if (!iso) return "";
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return "";
  return dt.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

function getGreeting() {
  const hr = new Date().getHours();
  if (hr < 12) return "Good morning";
  if (hr < 17) return "Good afternoon";
  return "Good evening";
}

export default function StudentDashboard() {
  const navigate = useNavigate();
  const { user } = useContext(AuthContext) || {};
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [data, setData] = useState(null);

  const loadDashboard = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(`${baseUrl}/dashboard/student-dashboard`, {
        headers: {
          Authorization: token?.startsWith("Bearer ") ? token : `Bearer ${token || ""}`,
        },
      });
      if (res.data?.success) {
        setData(res.data.data);
      }
    } catch {
      // Keep fallback state when API is temporarily unavailable
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard(false);
  }, [loadDashboard]);

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "60vh" }}>
        <CircularProgress sx={{ color: "#7c3aed" }} />
      </Box>
    );
  }

  const student = data?.student || {};
  const school = data?.school || {};
  const totalFeeDue = Number(data?.totalFeeDue || 0);
  const totalFeePaid = Number(data?.totalFeePaid || 0);
  const attendance = data?.attendance || { present: 0, absent: 0, leave: 0, total: 0, percentage: 0 };
  const recentHomework = data?.recentHomework || [];
  const upcomingEvents = data?.upcomingEvents || [];
  const upcomingHolidays = data?.upcomingHolidays || [];
  const notices = data?.notices || [];
  const upcomingExams = data?.upcomingExams || [];

  const displayName = student.name || user?.name || user?.username || "Student";
  const initials = displayName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("") || "S";

  const counts = {
    homework: recentHomework.length || 0,
    events: upcomingEvents.length || 0,
    holidays: upcomingHolidays.length || 0,
    notices: notices.length || 0,
    exams: upcomingExams.length || 0,
    attendancePct: attendance.total > 0 ? `${attendance.percentage}%` : null,
  };

  const kpiCards = [
    {
      title: "This Month Attendance",
      value: `${attendance.percentage || 0}%`,
      subtitle: `${attendance.present || 0} P · ${attendance.absent || 0} A · ${attendance.leave || 0} L`,
      gradient: "linear-gradient(135deg, #059669 0%, #0d9488 100%)",
      shadow: "rgba(5, 150, 105, 0.25)",
      icon: EventAvailableOutlined,
      route: "/school/attendance",
    },
    {
      title: "Recent Homework",
      value: recentHomework.length,
      subtitle: recentHomework.length === 1 ? "1 active task" : `${recentHomework.length} active tasks`,
      gradient: "linear-gradient(135deg, #2563eb 0%, #06b6d4 100%)",
      shadow: "rgba(37, 99, 235, 0.25)",
      icon: MenuBookOutlined,
      route: "/school/communicate/homework",
    },
    {
      title: "Exams & Events",
      value: upcomingExams.length + upcomingEvents.length,
      subtitle: `${upcomingExams.length} exams · ${upcomingEvents.length} events`,
      gradient: "linear-gradient(135deg, #7c3aed 0%, #ec4899 100%)",
      shadow: "rgba(124, 58, 237, 0.25)",
      icon: EventNoteOutlined,
      route: "/school/exam/schedule",
    },
    {
      title: "Fee Summary",
      value: `₹ ${totalFeeDue.toLocaleString("en-IN")}`,
      subtitle: `Paid: ₹ ${totalFeePaid.toLocaleString("en-IN")}`,
      gradient: "linear-gradient(135deg, #f59e0b 0%, #e11d48 100%)",
      shadow: "rgba(225, 29, 72, 0.25)",
      icon: AccountBalanceWalletOutlined,
      route: "/school/fees/overview",
    },
  ];

  const feedSections = [
    {
      title: "Recent Homework",
      route: "/school/communicate/homework",
      items: recentHomework,
      emptyText: "No homework assigned yet",
      color: "#2563eb",
      gradient: "linear-gradient(90deg, #2563eb, #38bdf8)",
      bg: "#eff6ff",
      icon: MenuBookOutlined,
      renderItem: (hw) => (
        <Box key={hw._id} sx={{ py: 0.9, px: 1, mb: 0.6, borderRadius: "8px", bgcolor: "#f8fafc", borderLeft: "3px solid #2563eb" }}>
          <Typography fontSize={12.5} fontWeight={700} color="#1e293b" noWrap>
            {hw.title || hw.subject || "Homework"}
          </Typography>
          <Typography fontSize={11} color="#64748b">
            {[hw.subject && hw.subject !== hw.title ? hw.subject : "", hw.dueDate ? `Due: ${formatShortDate(hw.dueDate)}` : formatShortDate(hw.createdAt)]
              .filter(Boolean)
              .join(" · ")}
          </Typography>
        </Box>
      ),
    },
    {
      title: "Upcoming Events",
      route: "/school/communicate/events",
      items: upcomingEvents,
      emptyText: "No upcoming events",
      color: "#ea580c",
      gradient: "linear-gradient(90deg, #f97316, #facc15)",
      bg: "#fff7ed",
      icon: CelebrationOutlined,
      renderItem: (ev) => (
        <Box key={ev._id} sx={{ py: 0.9, px: 1, mb: 0.6, borderRadius: "8px", bgcolor: "#fffaf5", borderLeft: "3px solid #f97316" }}>
          <Typography fontSize={12.5} fontWeight={700} color="#1e293b" noWrap>
            {ev.title}
          </Typography>
          <Typography fontSize={11} color="#64748b">
            {[formatShortDate(ev.startDate), ev.location].filter(Boolean).join(" · ")}
          </Typography>
        </Box>
      ),
    },
    {
      title: "Upcoming Holidays",
      route: "/school/communicate/holidays",
      items: upcomingHolidays,
      emptyText: "No upcoming holidays",
      color: "#059669",
      gradient: "linear-gradient(90deg, #059669, #34d399)",
      bg: "#ecfdf5",
      icon: CalendarTodayOutlined,
      renderItem: (hol) => (
        <Box key={hol._id} sx={{ py: 0.9, px: 1, mb: 0.6, borderRadius: "8px", bgcolor: "#f0fdf9", borderLeft: "3px solid #10b981" }}>
          <Typography fontSize={12.5} fontWeight={700} color="#1e293b" noWrap>
            {hol.title}
          </Typography>
          <Typography fontSize={11} color="#64748b">
            {formatShortDate(hol.startDate)}
          </Typography>
        </Box>
      ),
    },
    {
      title: "Notices & Circulars",
      route: "/school/communicate/circular",
      items: notices,
      emptyText: "No notices posted",
      color: "#4f46e5",
      gradient: "linear-gradient(90deg, #4f46e5, #a855f7)",
      bg: "#eef2ff",
      icon: NotificationsNoneOutlined,
      renderItem: (n) => (
        <Box key={n._id} sx={{ py: 0.9, px: 1, mb: 0.6, borderRadius: "8px", bgcolor: "#f5f3ff", borderLeft: "3px solid #6366f1" }}>
          <Typography fontSize={12.5} fontWeight={700} color="#1e293b" noWrap>
            {n.title}
          </Typography>
          <Typography fontSize={11} color="#64748b">
            {formatShortDate(n.createdAt)}
          </Typography>
        </Box>
      ),
    },
  ];

  return (
    <Box
      sx={{
        p: { xs: 1.5, md: 2.5 },
        minHeight: "calc(100vh - 64px)",
        background: "linear-gradient(180deg, #f5f3ff 0%, #f0f9ff 45%, #fff7ed 100%)",
      }}
    >
      {/* Multi-Colorful Welcome Banner */}
      <Card
        elevation={0}
        sx={{
          mb: 2.5,
          borderRadius: "14px",
          position: "relative",
          overflow: "hidden",
          background: "linear-gradient(120deg, #4f46e5 0%, #9333ea 38%, #ec4899 72%, #f97316 100%)",
          color: "#fff",
          boxShadow: "0 14px 30px -10px rgba(124, 58, 237, 0.45)",
        }}
      >
        <Box sx={{ position: "absolute", right: -45, top: -55, width: 190, height: 190, borderRadius: "50%", bgcolor: "rgba(255,255,255,0.12)" }} />
        <Box sx={{ position: "absolute", right: 150, bottom: -75, width: 150, height: 150, borderRadius: "50%", bgcolor: "rgba(255,255,255,0.09)" }} />
        <Box sx={{ position: "absolute", left: "40%", top: -40, width: 100, height: 100, borderRadius: "50%", bgcolor: "rgba(255,255,255,0.07)" }} />

        <CardContent sx={{ p: { xs: 2.25, md: 3 }, position: "relative" }}>
          <Stack
            direction={{ xs: "column", md: "row" }}
            justifyContent="space-between"
            alignItems={{ xs: "flex-start", md: "center" }}
            spacing={2}
          >
            <Stack direction="row" spacing={2} alignItems="center">
              <Avatar
                src={student.photo || undefined}
                sx={{
                  width: 64,
                  height: 64,
                  bgcolor: "rgba(255,255,255,0.22)",
                  color: "#fff",
                  fontWeight: 800,
                  fontSize: 22,
                  border: "3px solid rgba(255,255,255,0.65)",
                  boxShadow: "0 8px 18px rgba(15,23,42,0.22)",
                }}
              >
                {initials}
              </Avatar>
              <Box>
                <Typography fontSize={10.5} fontWeight={700} sx={{ letterSpacing: 1.4, opacity: 0.88 }}>
                  {getGreeting().toUpperCase()} · STUDENT PORTAL
                </Typography>
                <Typography fontSize={{ xs: 20, md: 24 }} fontWeight={800} lineHeight={1.2} sx={{ mt: 0.25 }}>
                  Welcome, {displayName}
                </Typography>
                <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap sx={{ mt: 0.9 }}>
                  {student.className ? (
                    <Chip size="small" icon={<SchoolOutlined sx={{ fontSize: 14, color: "#fff !important" }} />} label={student.className} sx={{ bgcolor: "rgba(255,255,255,0.2)", color: "#fff", fontWeight: 600, fontSize: 11 }} />
                  ) : null}
                  {student.admissionNo ? (
                    <Chip size="small" label={`Adm: ${student.admissionNo}`} sx={{ bgcolor: "rgba(255,255,255,0.2)", color: "#fff", fontWeight: 600, fontSize: 11 }} />
                  ) : null}
                  {student.rollNumber ? (
                    <Chip size="small" label={`Roll: ${student.rollNumber}`} sx={{ bgcolor: "rgba(255,255,255,0.2)", color: "#fff", fontWeight: 600, fontSize: 11 }} />
                  ) : null}
                  {school.name ? (
                    <Chip size="small" label={school.name} sx={{ bgcolor: "rgba(15,23,42,0.24)", color: "#fff", fontWeight: 600, fontSize: 11 }} />
                  ) : null}
                </Stack>
              </Box>
            </Stack>

            <Stack direction="row" spacing={1.25} alignItems="center" flexWrap="wrap">
              <Box
                onClick={() => navigate("/school/attendance")}
                sx={{
                  cursor: "pointer",
                  px: 2.2,
                  py: 1.15,
                  borderRadius: "10px",
                  bgcolor: "rgba(255,255,255,0.18)",
                  border: "1px solid rgba(255,255,255,0.34)",
                  textAlign: "center",
                  minWidth: 115,
                  transition: "all 0.2s ease",
                  "&:hover": { bgcolor: "rgba(255,255,255,0.28)", transform: "translateY(-2px)" },
                }}
              >
                <Typography fontSize={9.5} fontWeight={700} sx={{ letterSpacing: 0.8, opacity: 0.92 }}>
                  ATTENDANCE
                </Typography>
                <Typography fontSize={20} fontWeight={800}>
                  {attendance.percentage || 0}%
                </Typography>
              </Box>

              <Box
                onClick={() => navigate("/school/fees/overview")}
                sx={{
                  cursor: "pointer",
                  px: 2.2,
                  py: 1.15,
                  borderRadius: "10px",
                  bgcolor: "rgba(255,255,255,0.18)",
                  border: "1px solid rgba(255,255,255,0.34)",
                  textAlign: "center",
                  minWidth: 135,
                  transition: "all 0.2s ease",
                  "&:hover": { bgcolor: "rgba(255,255,255,0.28)", transform: "translateY(-2px)" },
                }}
              >
                <Typography fontSize={9.5} fontWeight={700} sx={{ letterSpacing: 0.8, opacity: 0.92 }}>
                  TOTAL FEE DUE
                </Typography>
                <Typography fontSize={20} fontWeight={800}>
                  ₹ {totalFeeDue.toLocaleString("en-IN")}
                </Typography>
              </Box>

              <Tooltip title="Refresh dashboard">
                <IconButton
                  onClick={() => loadDashboard(true)}
                  disabled={refreshing}
                  sx={{
                    color: "#fff",
                    bgcolor: "rgba(255,255,255,0.18)",
                    border: "1px solid rgba(255,255,255,0.34)",
                    "&:hover": { bgcolor: "rgba(255,255,255,0.3)" },
                  }}
                >
                  <Refresh sx={{ fontSize: 20 }} />
                </IconButton>
              </Tooltip>
            </Stack>
          </Stack>
        </CardContent>
      </Card>

      {/* Vibrant KPI Row */}
      <Grid container spacing={1.75} sx={{ mb: 2.75 }}>
        {kpiCards.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <Grid item xs={12} sm={6} md={3} key={kpi.title}>
              <Card
                elevation={0}
                onClick={() => navigate(kpi.route)}
                sx={{
                  cursor: "pointer",
                  borderRadius: "12px",
                  color: "#fff",
                  background: kpi.gradient,
                  boxShadow: `0 10px 22px -10px ${kpi.shadow}`,
                  transition: "transform 0.18s ease, box-shadow 0.18s ease",
                  "&:hover": { transform: "translateY(-3px)", boxShadow: `0 14px 28px -10px ${kpi.shadow}` },
                }}
              >
                <CardContent sx={{ p: 2, "&:last-child": { pb: 2 } }}>
                  <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
                    <Box>
                      <Typography fontSize={11} fontWeight={700} sx={{ opacity: 0.9, letterSpacing: 0.3 }}>
                        {kpi.title}
                      </Typography>
                      <Typography fontSize={24} fontWeight={800} lineHeight={1.25} mt={0.35}>
                        {kpi.value}
                      </Typography>
                      <Typography fontSize={11.5} sx={{ opacity: 0.88, mt: 0.3 }}>
                        {kpi.subtitle}
                      </Typography>
                    </Box>
                    <Box
                      sx={{
                        width: 42,
                        height: 42,
                        borderRadius: "10px",
                        bgcolor: "rgba(255,255,255,0.22)",
                        display: "grid",
                        placeItems: "center",
                      }}
                    >
                      <Icon sx={{ fontSize: 22, color: "#fff" }} />
                    </Box>
                  </Stack>
                </CardContent>
              </Card>
            </Grid>
          );
        })}
      </Grid>

      {/* Multi-Colorful Quick Actions — All 13 Student Modules */}
      <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1.25}>
        <Stack direction="row" spacing={1} alignItems="center">
          <Box sx={{ width: 5, height: 18, borderRadius: "4px", background: "linear-gradient(180deg, #4f46e5, #ec4899, #f97316)" }} />
          <Typography fontSize={15} fontWeight={800} color="#1e293b">
            Quick Actions &amp; Student Modules
          </Typography>
        </Stack>
        <Chip size="small" label={`${QUICK_ACTIONS.length} Modules`} sx={{ bgcolor: "#eef2ff", color: "#4f46e5", fontWeight: 700, fontSize: 11 }} />
      </Stack>

      <Grid container spacing={1.5} sx={{ mb: 2.75 }}>
        {QUICK_ACTIONS.map((item) => {
          const Icon = item.icon;
          const badgeVal = item.countKey ? counts[item.countKey] : null;
          return (
            <Grid item xs={6} sm={4} md={2} key={item.label}>
              <Card
                elevation={0}
                onClick={() => navigate(item.route)}
                sx={{
                  cursor: "pointer",
                  position: "relative",
                  overflow: "hidden",
                  borderRadius: "12px",
                  border: `1px solid ${item.border}`,
                  bgcolor: "#fff",
                  transition: "transform 0.18s ease, box-shadow 0.18s ease, border-color 0.18s ease",
                  "&:hover": {
                    transform: "translateY(-4px)",
                    boxShadow: `0 12px 24px -12px ${item.color}66`,
                    borderColor: item.color,
                    bgcolor: item.tint,
                  },
                }}
              >
                <Box sx={{ height: 4, width: "100%", background: item.gradient }} />
                {badgeVal !== null && badgeVal !== 0 ? (
                  <Chip
                    size="small"
                    label={badgeVal}
                    sx={{
                      position: "absolute",
                      top: 10,
                      right: 8,
                      height: 18,
                      fontSize: 10,
                      fontWeight: 800,
                      color: "#fff",
                      background: item.gradient,
                    }}
                  />
                ) : null}
                <CardContent sx={{ p: 1.9, "&:last-child": { pb: 1.9 }, textAlign: "center" }}>
                  <Box
                    sx={{
                      width: 46,
                      height: 46,
                      mx: "auto",
                      mb: 1.1,
                      borderRadius: "12px",
                      display: "grid",
                      placeItems: "center",
                      background: item.gradient,
                      color: "#fff",
                      boxShadow: `0 6px 14px -4px ${item.color}66`,
                    }}
                  >
                    <Icon sx={{ fontSize: 23 }} />
                  </Box>
                  <Typography fontSize={12.5} fontWeight={700} color="#1e293b">
                    {item.label}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          );
        })}
      </Grid>

      {/* Upcoming Exams Strip (when scheduled) */}
      {upcomingExams.length > 0 ? (
        <Card
          elevation={0}
          sx={{
            mb: 2.5,
            borderRadius: "12px",
            border: "1px solid #e9d5ff",
            overflow: "hidden",
            bgcolor: "#fff",
          }}
        >
          <Box sx={{ height: 4, background: "linear-gradient(90deg, #7c3aed, #ec4899, #f97316)" }} />
          <CardContent sx={{ p: 2 }}>
            <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1.25}>
              <Typography fontSize={13.5} fontWeight={800} color="#581c87">
                Upcoming Exams Schedule
              </Typography>
              <Button size="small" onClick={() => navigate("/school/exam/schedule")} sx={{ textTransform: "none", fontWeight: 700, fontSize: 11.5, color: "#7c3aed" }}>
                View Full Schedule
              </Button>
            </Stack>
            <Grid container spacing={1.25}>
              {upcomingExams.map((ex, idx) => (
                <Grid item xs={12} sm={6} md={2.4} key={`${ex.scheduleId}-${ex.subject}-${idx}`}>
                  <Box sx={{ p: 1.25, borderRadius: "8px", bgcolor: "#faf5ff", border: "1px solid #e9d5ff" }}>
                    <Typography fontSize={12} fontWeight={700} color="#581c87" noWrap>
                      {ex.subject || ex.examName}
                    </Typography>
                    <Typography fontSize={11} color="#7e22ce" noWrap>
                      {ex.examName}
                    </Typography>
                    <Typography fontSize={10.5} color="#64748b" mt={0.3}>
                      {formatShortDate(ex.date)}{ex.startTime ? ` · ${ex.startTime}` : ""}
                    </Typography>
                  </Box>
                </Grid>
              ))}
            </Grid>
          </CardContent>
        </Card>
      ) : null}

      {/* Colorful Bottom Feed Cards */}
      <Grid container spacing={2}>
        {feedSections.map((section) => {
          const Icon = section.icon;
          return (
            <Grid item xs={12} sm={6} md={3} key={section.title}>
              <Card
                elevation={0}
                sx={{
                  borderRadius: "12px",
                  overflow: "hidden",
                  border: `1px solid ${section.color}28`,
                  bgcolor: "#fff",
                  height: "100%",
                  boxShadow: "0 4px 16px -8px rgba(15,23,42,0.08)",
                }}
              >
                <Box sx={{ height: 4, background: section.gradient }} />
                <CardContent sx={{ p: 2 }}>
                  <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1.25}>
                    <Stack direction="row" spacing={0.9} alignItems="center">
                      <Box
                        sx={{
                          width: 28,
                          height: 28,
                          borderRadius: "8px",
                          display: "grid",
                          placeItems: "center",
                          bgcolor: section.bg,
                          color: section.color,
                        }}
                      >
                        <Icon sx={{ fontSize: 16 }} />
                      </Box>
                      <Typography fontSize={13} fontWeight={800} color="#1e293b">
                        {section.title}
                      </Typography>
                    </Stack>
                    <Button
                      size="small"
                      onClick={() => navigate(section.route)}
                      sx={{
                        textTransform: "none",
                        fontSize: 11.5,
                        fontWeight: 700,
                        p: 0,
                        minWidth: "auto",
                        color: section.color,
                      }}
                    >
                      View All
                    </Button>
                  </Stack>
                  {section.items.length === 0 ? (
                    <Box sx={{ py: 3, textAlign: "center", borderRadius: "8px", bgcolor: section.bg }}>
                      <Typography fontSize={12} color={section.color} fontWeight={500} sx={{ opacity: 0.78 }}>
                        {section.emptyText}
                      </Typography>
                    </Box>
                  ) : (
                    <Box>{section.items.map(section.renderItem)}</Box>
                  )}
                </CardContent>
              </Card>
            </Grid>
          );
        })}
      </Grid>
    </Box>
  );
}
