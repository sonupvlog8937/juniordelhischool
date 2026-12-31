import { useCallback, useEffect, useMemo, useState } from "react";
import PropTypes from "prop-types";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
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
  LinearProgress,
  Paper,
  Skeleton,
  Stack,
  Typography,
} from "@mui/material";
import { keyframes } from "@mui/system";

// Redux actions
import {
  fetchStaffDashboard,
  fetchStaffOverview,
  fetchStaffAttendance,
  fetchUpcomingEvents,
  fetchUpcomingHolidays,
  fetchRecentNotices,
} from "../../../state/staffDashboardSlice";
import { canAccessRoute } from "../../../utils/rbacUtils";

// Icons
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import AssignmentIcon from "@mui/icons-material/Assignment";
import BeachAccessIcon from "@mui/icons-material/BeachAccess";
import CakeIcon from "@mui/icons-material/Cake";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import CancelOutlinedIcon from "@mui/icons-material/CancelOutlined";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import ClassIcon from "@mui/icons-material/Class";
import EventAvailableIcon from "@mui/icons-material/EventAvailable";
import EventBusyIcon from "@mui/icons-material/EventBusy";
import EventIcon from "@mui/icons-material/Event";
import FactCheckIcon from "@mui/icons-material/FactCheck";
import GradingIcon from "@mui/icons-material/Grading";
import GroupsIcon from "@mui/icons-material/Groups";
import LibraryBooksIcon from "@mui/icons-material/LibraryBooks";
import LocationOnOutlinedIcon from "@mui/icons-material/LocationOnOutlined";
import MapOutlinedIcon from "@mui/icons-material/MapOutlined";
import MenuBookIcon from "@mui/icons-material/MenuBook";
import NotificationsActiveIcon from "@mui/icons-material/NotificationsActive";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import PersonOutlineIcon from "@mui/icons-material/PersonOutline";
import PsychologyIcon from "@mui/icons-material/Psychology";
import RefreshIcon from "@mui/icons-material/Refresh";
import ScheduleIcon from "@mui/icons-material/Schedule";
import SwapHorizIcon from "@mui/icons-material/SwapHoriz";
import VideocamIcon from "@mui/icons-material/Videocam";
import AccessTimeIcon from "@mui/icons-material/AccessTime";

/* ─── Design Tokens (matching SchoolDashboard index.jsx) ─── */
const R = "3px";
const LINE = "#e3e8f2";
const TEXT = "#1e293b";
const SOFT = "#475569";
const MUTED = "#64748b";
const FAINT = "#94a3b8";
const EASE = "cubic-bezier(.22,1,.36,1)";
const FONT = "'Plus Jakarta Sans','Inter',system-ui,sans-serif";

const C = {
  indigo: "#6366f1",
  violet: "#7c3aed",
  pink: "#ec4899",
  orange: "#f97316",
  amber: "#f59e0b",
  green: "#10b981",
  teal: "#0d9488",
  blue: "#3b82f6",
  cyan: "#06b6d4",
  red: "#ef4444",
  slate: "#64748b",
};

const fadeUp = keyframes`from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}`;
const flow = keyframes`0%{background-position:0% 50%}100%{background-position:100% 50%}`;
const pulseDot = keyframes`0%,100%{opacity:1;transform:scale(1)}50%{opacity:.55;transform:scale(.85)}`;
const NO_MOTION = {
  "@media (prefers-reduced-motion: reduce)": {
    animation: "none",
    transition: "none",
  },
};

const reveal = (i = 0) => ({
  animation: `${fadeUp} .38s ${EASE} ${Math.min(i * 40, 360)}ms backwards`,
  ...NO_MOTION,
});

const tint = (hex, a = 0.1) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
};

const getGreeting = () => {
  const h = new Date().getHours();
  if (h < 12) return "Good Morning";
  if (h < 17) return "Good Afternoon";
  return "Good Evening";
};

const formatDateShort = (dateValue) => {
  if (!dateValue) return "";
  const d = new Date(dateValue);
  if (Number.isNaN(d.getTime())) return String(dateValue);
  return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
};

const formatDayMonth = (dateValue) => {
  if (!dateValue) return { day: "--", month: "---" };
  const d = new Date(dateValue);
  if (Number.isNaN(d.getTime())) return { day: "--", month: "---" };
  return {
    day: String(d.getDate()).padStart(2, "0"),
    month: d.toLocaleDateString("en-US", { month: "short" }).toUpperCase(),
  };
};

const formatTime = (iso) => {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });
};

const formatDateTimeShort = (iso) => {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return String(iso);
  return d.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const getInitials = (firstName = "", lastName = "", fallback = "U") => {
  const initials = `${firstName?.charAt(0) || ""}${lastName?.charAt(0) || ""}`.toUpperCase();
  return initials || String(fallback).charAt(0).toUpperCase();
};

const ATTENDANCE_STATUS_COLOR = (status = "") => {
  const s = String(status || "").trim().toLowerCase();
  if (s === "present") return { bg: tint(C.green, 0.16), color: "#047857", label: "Present" };
  if (s === "absent") return { bg: tint(C.red, 0.16), color: "#b91c1c", label: "Absent" };
  if (s.includes("leave")) return { bg: tint(C.amber, 0.18), color: "#b45309", label: "On Leave" };
  if (s.includes("half")) return { bg: tint(C.orange, 0.16), color: "#c2410c", label: "Half Day" };
  if (s === "late") return { bg: tint(C.violet, 0.16), color: "#6d28d9", label: "Late" };
  return { bg: "rgba(255,255,255,0.2)", color: "#fff", label: "Not Marked" };
};

const QUICK_ACTIONS = [
  { label: "Mark Attendance", route: "/school/attendance", icon: FactCheckIcon, color: C.green },
  { label: "Curriculum Maps", route: "/school/curriculum/curriculum-maps", icon: MapOutlinedIcon, color: C.violet },
  { label: "Homework", route: "/school/communicate/homework", icon: MenuBookIcon, color: C.blue },
  { label: "Enter Marks", route: "/school/exam/marks", icon: GradingIcon, color: C.indigo },
  { label: "My Timetable", route: "/school/timetable/view-active-timetable", icon: ScheduleIcon, color: C.teal },
  { label: "Live Classes", route: "/school/online-classes/live-class", icon: VideocamIcon, color: C.cyan },
  { label: "Study Material", route: "/school/study-material/upload", icon: LibraryBooksIcon, color: C.pink },
  { label: "Behaviour Log", route: "/school/behaviour/quick-log", icon: PsychologyIcon, color: C.orange },
  { label: "Calendar", route: "/school/communicate/academic-calendar", icon: CalendarMonthIcon, color: C.slate },
  { label: "Circulars", route: "/school/communicate/circular", icon: NotificationsActiveIcon, color: C.red },
  { label: "Apply Leave", route: "/school/leave/apply-staff", icon: EventBusyIcon, color: C.amber },
];

const clickable = (onClick) =>
  onClick
    ? {
        role: "button",
        tabIndex: 0,
        onClick,
        onKeyDown: (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onClick();
          }
        },
      }
    : {};

/* ─── Reusable UI Blocks ─── */
function KpiCard({ icon: Icon, title, value, subtext, grad, onClick, delay = 0 }) {
  return (
    <Box
      {...clickable(onClick)}
      sx={{
        height: "100%",
        borderRadius: R,
        p: 1.5,
        color: "#fff",
        position: "relative",
        overflow: "hidden",
        cursor: onClick ? "pointer" : "default",
        background: `linear-gradient(135deg, ${grad[0]}, ${grad[1]})`,
        transition: `transform .2s ${EASE}, box-shadow .2s ${EASE}`,
        ...reveal(delay),
        "&::after": {
          content: '""',
          position: "absolute",
          right: -18,
          top: -24,
          width: 72,
          height: 72,
          borderRadius: "4px",
          transform: "rotate(28deg)",
          bgcolor: "rgba(255,255,255,0.14)",
          pointerEvents: "none",
        },
        "&:hover": {
          transform: onClick ? "translateY(-2px)" : "none",
          boxShadow: onClick ? `0 8px 20px ${tint(grad[0], 0.35)}` : "none",
        },
      }}
    >
      <Box sx={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 0.75, position: "relative" }}>
        <Avatar
          variant="rounded"
          sx={{ width: 30, height: 30, borderRadius: R, bgcolor: "rgba(255,255,255,0.22)", color: "#fff" }}
        >
          <Icon sx={{ fontSize: 17 }} />
        </Avatar>
        {onClick && <ArrowForwardIcon sx={{ fontSize: 13, opacity: 0.85, mt: 0.25 }} />}
      </Box>
      <Typography sx={{ fontSize: "20px", fontWeight: 800, lineHeight: 1.2, mt: 1, position: "relative" }}>
        {value}
      </Typography>
      <Typography noWrap sx={{ fontSize: "11px", fontWeight: 700, opacity: 0.95, position: "relative" }}>
        {title}
      </Typography>
      {subtext ? (
        <Typography noWrap sx={{ fontSize: "10px", opacity: 0.86, mt: 0.2, position: "relative" }}>
          {subtext}
        </Typography>
      ) : null}
    </Box>
  );
}
KpiCard.propTypes = {
  icon: PropTypes.elementType.isRequired,
  title: PropTypes.string.isRequired,
  value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
  subtext: PropTypes.string,
  grad: PropTypes.arrayOf(PropTypes.string).isRequired,
  onClick: PropTypes.func,
  delay: PropTypes.number,
};

function Panel({ icon: Icon, color, title, count, actionLabel, onAction, headerRight, delay = 0, children }) {
  return (
    <Card
      elevation={0}
      sx={{
        height: "100%",
        borderRadius: R,
        border: `1px solid ${LINE}`,
        borderTop: `3px solid ${color}`,
        bgcolor: "#fff",
        display: "flex",
        flexDirection: "column",
        transition: `box-shadow .2s ${EASE}`,
        "&:hover": { boxShadow: `0 6px 18px ${tint(color, 0.12)}` },
        ...reveal(delay),
      }}
    >
      <CardContent sx={{ p: 1.75, "&:last-child": { pb: 1.75 }, flex: 1, display: "flex", flexDirection: "column" }}>
        <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 1, mb: 1.35, flexWrap: "wrap" }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 0.9, minWidth: 0 }}>
            <Box
              sx={{
                width: 26,
                height: 26,
                borderRadius: R,
                display: "grid",
                placeItems: "center",
                bgcolor: tint(color, 0.14),
                color,
                flexShrink: 0,
              }}
            >
              <Icon sx={{ fontSize: 16 }} />
            </Box>
            <Typography noWrap sx={{ fontSize: "13px", fontWeight: 800, color: TEXT }}>
              {title}
            </Typography>
            {typeof count === "number" && count > 0 ? (
              <Box
                sx={{
                  px: 0.75,
                  py: 0.1,
                  borderRadius: R,
                  bgcolor: tint(color, 0.12),
                  color,
                  fontSize: "10px",
                  fontWeight: 800,
                }}
              >
                {count}
              </Box>
            ) : null}
          </Box>
          <Box sx={{ display: "flex", alignItems: "center", gap: 0.8 }}>
            {headerRight}
            {actionLabel && onAction ? (
              <Box
                {...clickable(onAction)}
                sx={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 0.3,
                  px: 0.75,
                  py: 0.25,
                  borderRadius: R,
                  color,
                  fontSize: "10.5px",
                  fontWeight: 700,
                  cursor: "pointer",
                  "&:hover": { bgcolor: tint(color, 0.12) },
                }}
              >
                {actionLabel} <ArrowForwardIcon sx={{ fontSize: 12 }} />
              </Box>
            ) : null}
          </Box>
        </Box>
        <Box sx={{ flex: 1 }}>{children}</Box>
      </CardContent>
    </Card>
  );
}
Panel.propTypes = {
  icon: PropTypes.elementType.isRequired,
  color: PropTypes.string.isRequired,
  title: PropTypes.string.isRequired,
  count: PropTypes.number,
  actionLabel: PropTypes.string,
  onAction: PropTypes.func,
  headerRight: PropTypes.node,
  delay: PropTypes.number,
  children: PropTypes.node,
};

function EmptyState({ icon: Icon, title, subtitle }) {
  return (
    <Box sx={{ textAlign: "center", py: 3, px: 1.5, color: FAINT }}>
      <Icon sx={{ fontSize: 30, opacity: 0.45, mb: 0.6 }} />
      <Typography sx={{ fontSize: "12px", fontWeight: 600, color: MUTED }}>{title}</Typography>
      {subtitle ? (
        <Typography sx={{ fontSize: "10.5px", color: FAINT, mt: 0.3 }}>{subtitle}</Typography>
      ) : null}
    </Box>
  );
}
EmptyState.propTypes = {
  icon: PropTypes.elementType.isRequired,
  title: PropTypes.string.isRequired,
  subtitle: PropTypes.string,
};

function DateBadge({ date, color }) {
  const { day, month } = formatDayMonth(date);
  return (
    <Box
      sx={{
        width: 40,
        minWidth: 40,
        py: 0.45,
        textAlign: "center",
        borderRadius: R,
        bgcolor: tint(color, 0.12),
        border: `1px solid ${tint(color, 0.22)}`,
      }}
    >
      <Typography sx={{ fontSize: "14px", fontWeight: 800, color, lineHeight: 1.05 }}>{day}</Typography>
      <Typography sx={{ fontSize: "9px", fontWeight: 700, color, letterSpacing: "0.4px", mt: 0.1 }}>{month}</Typography>
    </Box>
  );
}
DateBadge.propTypes = {
  date: PropTypes.oneOfType([PropTypes.string, PropTypes.instanceOf(Date)]),
  color: PropTypes.string.isRequired,
};

function AttTile({ icon: Icon, value, label, color, dark, bg }) {
  return (
    <Paper
      elevation={0}
      sx={{
        p: 1.15,
        textAlign: "center",
        borderRadius: R,
        bgcolor: bg,
        border: `1px solid ${tint(color, 0.25)}`,
        borderTop: `3px solid ${color}`,
      }}
    >
      <Icon sx={{ color, fontSize: 18, mb: 0.2 }} />
      <Typography sx={{ fontSize: "17px", fontWeight: 800, color, lineHeight: 1.15 }}>{value}</Typography>
      <Typography sx={{ fontSize: "9.5px", fontWeight: 700, color: dark, letterSpacing: "0.4px" }}>{label}</Typography>
    </Paper>
  );
}
AttTile.propTypes = {
  icon: PropTypes.elementType.isRequired,
  value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
  label: PropTypes.string.isRequired,
  color: PropTypes.string.isRequired,
  dark: PropTypes.string.isRequired,
  bg: PropTypes.string.isRequired,
};

export default function StaffDashboard() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const {
    user,
    overview,
    attendance,
    events,
    holidays,
    notices,
    loading,
    overviewLoading,
    attendanceLoading,
    eventsLoading,
    holidaysLoading,
    noticesLoading,
    overviewError,
    lastUpdated,
  } = useSelector((state) => state.staffDashboard);

  const { myPermissions, catalog } = useSelector((state) => state.rbac || {});

  const [selectedDay, setSelectedDay] = useState("TODAY");

  const loadAll = useCallback(() => {
    dispatch(fetchStaffDashboard());
    dispatch(fetchStaffOverview());
    dispatch(fetchStaffAttendance());
    dispatch(fetchUpcomingEvents());
    dispatch(fetchUpcomingHolidays());
    dispatch(fetchRecentNotices(6));
  }, [dispatch]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const isRefreshing =
    loading || overviewLoading || attendanceLoading || eventsLoading || holidaysLoading || noticesLoading;

  const isTeacherView = Boolean(
    overview?.isTeacherRole ||
      user?.isTeacherRole ||
      String(user?.role || "").toUpperCase().includes("TEACHER")
  );

  const assignedClasses = overview?.assignedClasses || [];
  const todaySchedule = useMemo(() => overview?.todaySchedule || [], [overview?.todaySchedule]);
  const fullWeekSchedule = useMemo(() => overview?.fullWeekSchedule || {}, [overview?.fullWeekSchedule]);
  const workingDays = overview?.workingDays || ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const todayDay = overview?.todayDay || new Date().toLocaleDateString("en-US", { weekday: "long" });
  const studentAttendanceToday = overview?.studentAttendanceToday || {
    present: 0,
    absent: 0,
    late: 0,
    halfDay: 0,
    totalMarked: 0,
    totalStudents: 0,
    attendanceMarkedToday: false,
    rate: 0,
  };
  const homeworkStats = overview?.homeworkStats || { totalActive: 0, dueToday: 0, pendingEvaluation: 0 };
  const recentHomework = overview?.recentHomework || [];
  const upcomingExams = overview?.upcomingExams || [];
  const leaveSummary = overview?.leaveSummary || {
    pending: 0,
    approved: 0,
    rejected: 0,
    usedDays: 0,
    allowedDays: 0,
    recentLeaves: [],
  };
  const liveClasses = overview?.liveClasses || [];
  const upcomingBirthdays = overview?.upcomingBirthdays || [];
  const birthdayScope = overview?.birthdayScope || "school";
  const schoolSummary = overview?.schoolSummary || { totalClasses: 0, totalStudents: 0 };
  const kpis = overview?.kpis || {};

  const activeSlots = useMemo(() => {
    if (selectedDay === "TODAY") return todaySchedule;
    return fullWeekSchedule[selectedDay] || [];
  }, [selectedDay, todaySchedule, fullWeekSchedule]);

  const allowedQuickActions = useMemo(() => {
    if (!myPermissions) return QUICK_ACTIONS;
    const filtered = QUICK_ACTIONS.filter((item) => canAccessRoute(myPermissions, item.route, catalog));
    return filtered.length > 0 ? filtered : QUICK_ACTIONS.filter((a) => a.route === "/school/communicate/circular");
  }, [myPermissions, catalog]);

  const todayAttBadge = ATTENDANCE_STATUS_COLOR(attendance?.todayStatus);
  const attRingColor =
    (attendance?.percentage || 0) >= 80
      ? C.green
      : (attendance?.percentage || 0) >= 60
        ? C.amber
        : (attendance?.total || 0) === 0
          ? C.slate
          : C.red;

  const isClassTeacherOfAny = assignedClasses.some((c) => c.isClassTeacher);
  const nextExam = upcomingExams[0] || null;
  const fullName = [user?.firstName, user?.lastName].filter(Boolean).join(" ").trim() || "Staff Member";
  const todayFormatted = new Date().toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  const kpiCards = isTeacherView
    ? [
        {
          icon: ScheduleIcon,
          title: "Today's Classes",
          value: kpis.todayClassesCount ?? todaySchedule.length,
          subtext: `${kpis.weeklyPeriodsCount ?? overview?.weeklyPeriodsCount ?? 0} periods / week`,
          grad: ["#4f46e5", "#7c3aed"],
          onClick: () => navigate("/school/timetable/view-active-timetable"),
        },
        {
          icon: ClassIcon,
          title: "My Classes",
          value: kpis.assignedClassesCount ?? assignedClasses.length,
          subtext: `${kpis.subjectsCount ?? 0} subject${(kpis.subjectsCount ?? 0) === 1 ? "" : "s"}`,
          grad: ["#0ea5e9", "#2563eb"],
          onClick: () => navigate("/school/curriculum/curriculum-maps"),
        },
        {
          icon: GroupsIcon,
          title: "My Students",
          value: kpis.myStudentsCount ?? 0,
          subtext: studentAttendanceToday.attendanceMarkedToday
            ? `${studentAttendanceToday.rate}% present today`
            : "Attendance pending",
          grad: ["#10b981", "#059669"],
          onClick: () => navigate("/school/students/current"),
        },
        {
          icon: EventAvailableIcon,
          title: "My Attendance",
          value: `${attendance?.percentage || 0}%`,
          subtext: `${attendance?.present || 0}P · ${attendance?.absent || 0}A · ${attendance?.leave || 0}L`,
          grad: ["#0d9488", "#06b6d4"],
          onClick: () => navigate("/school/myprofile"),
        },
        {
          icon: AssignmentIcon,
          title: "Active Homework",
          value: homeworkStats.totalActive || 0,
          subtext:
            homeworkStats.pendingEvaluation > 0
              ? `${homeworkStats.pendingEvaluation} to review`
              : `${homeworkStats.dueToday || 0} due today`,
          grad: ["#ec4899", "#f43f5e"],
          onClick: () => navigate("/school/communicate/homework"),
        },
        {
          icon: GradingIcon,
          title: "Upcoming Exams",
          value: upcomingExams.length,
          subtext: nextExam ? `Next: ${formatDateShort(nextExam.date)}` : "None scheduled",
          grad: ["#f59e0b", "#f97316"],
          onClick: () => navigate("/school/exam/marks"),
        },
      ]
    : [
        {
          icon: EventAvailableIcon,
          title: "My Attendance",
          value: `${attendance?.percentage || 0}%`,
          subtext: attendance?.monthLabel || "This Month",
          grad: ["#10b981", "#0d9488"],
          onClick: () => navigate("/school/myprofile"),
        },
        {
          icon: CheckCircleOutlineIcon,
          title: "Present Days",
          value: attendance?.present || 0,
          subtext: `${attendance?.total || 0} working days`,
          grad: ["#4f46e5", "#7c3aed"],
          onClick: () => navigate("/school/myprofile"),
        },
        {
          icon: EventBusyIcon,
          title: "Pending Leaves",
          value: leaveSummary.pending || 0,
          subtext: `${leaveSummary.approved || 0} approved`,
          grad: ["#f59e0b", "#f97316"],
          onClick: () => navigate("/school/leave/apply-staff"),
        },
        {
          icon: EventIcon,
          title: "Upcoming Events",
          value: events?.length || 0,
          subtext: events?.[0] ? formatDateShort(events[0].date) : "No events",
          grad: ["#0ea5e9", "#2563eb"],
          onClick: () => navigate("/school/communicate/events"),
        },
        {
          icon: BeachAccessIcon,
          title: "Holidays",
          value: holidays?.length || 0,
          subtext: holidays?.[0] ? formatDateShort(holidays[0].date) : "No holidays",
          grad: ["#ec4899", "#f43f5e"],
          onClick: () => navigate("/school/communicate/holidays"),
        },
        {
          icon: NotificationsActiveIcon,
          title: "Notices",
          value: notices?.length || 0,
          subtext: "Latest circulars",
          grad: ["#6366f1", "#8b5cf6"],
          onClick: () => navigate("/school/communicate/circular"),
        },
      ];

  return (
    <Box
      sx={{
        minHeight: "100vh",
        p: { xs: 1.5, md: 2.25 },
        background: `radial-gradient(850px 380px at 0% 0%, ${tint(C.indigo, 0.11)}, transparent 60%),
          radial-gradient(750px 360px at 100% 0%, ${tint(C.pink, 0.1)}, transparent 60%),
          radial-gradient(700px 420px at 50% 100%, ${tint(C.green, 0.08)}, transparent 60%), #f4f6fb`,
        fontFamily: FONT,
        "& *": { fontFamily: "inherit !important" },
      }}
    >
      <GlobalStyles
        styles={{
          "@import":
            "url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap')",
        }}
      />

      {/* ─── Hero Header ─── */}
      <Card
        elevation={0}
        sx={{
          mb: 2,
          borderRadius: R,
          overflow: "hidden",
          position: "relative",
          color: "#fff",
          background: `linear-gradient(120deg, #4f46e5 0%, #7c3aed 40%, #ec4899 80%, #f97316 100%)`,
          backgroundSize: "240% 240%",
          animation: `${fadeUp} .35s ${EASE} backwards, ${flow} 16s linear infinite alternate`,
          boxShadow: "0 8px 24px rgba(99, 102, 241, 0.25)",
          ...NO_MOTION,
        }}
      >
        <Box
          sx={{
            position: "absolute",
            top: -36,
            right: 170,
            width: 96,
            height: 96,
            bgcolor: "rgba(255,255,255,0.1)",
            transform: "rotate(28deg)",
            borderRadius: "4px",
            pointerEvents: "none",
          }}
        />
        <Box
          sx={{
            position: "absolute",
            bottom: -42,
            right: -18,
            width: 112,
            height: 112,
            bgcolor: "rgba(255,255,255,0.09)",
            transform: "rotate(28deg)",
            borderRadius: "4px",
            pointerEvents: "none",
          }}
        />

        <CardContent sx={{ position: "relative", p: { xs: 1.75, md: 2.25 }, "&:last-child": { pb: { xs: 1.75, md: 2.25 } } }}>
          <Stack
            direction={{ xs: "column", md: "row" }}
            justifyContent="space-between"
            alignItems={{ xs: "flex-start", md: "center" }}
            spacing={1.5}
          >
            <Stack direction="row" spacing={1.75} alignItems="center" sx={{ minWidth: 0 }}>
              <Avatar
                src={user?.image_url || undefined}
                alt={fullName}
                sx={{
                  width: 54,
                  height: 54,
                  bgcolor: "rgba(255,255,255,0.22)",
                  color: "#fff",
                  fontSize: "19px",
                  fontWeight: 800,
                  border: "2px solid rgba(255,255,255,0.55)",
                  flexShrink: 0,
                }}
              >
                {getInitials(user?.firstName, user?.lastName, fullName)}
              </Avatar>
              <Box sx={{ minWidth: 0 }}>
                <Typography sx={{ fontSize: { xs: "16px", md: "19px" }, fontWeight: 800, lineHeight: 1.2 }}>
                  {getGreeting()}, {fullName}
                </Typography>
                <Stack direction="row" flexWrap="wrap" gap={0.6} sx={{ mt: 0.6 }}>
                  <Chip
                    size="small"
                    label={user?.role || "STAFF"}
                    sx={{
                      height: 20,
                      fontSize: "9.5px",
                      fontWeight: 800,
                      letterSpacing: "0.5px",
                      bgcolor: "rgba(255,255,255,0.24)",
                      color: "#fff",
                      borderRadius: R,
                    }}
                  />
                  {isClassTeacherOfAny ? (
                    <Chip
                      size="small"
                      label="CLASS TEACHER"
                      sx={{
                        height: 20,
                        fontSize: "9.5px",
                        fontWeight: 800,
                        bgcolor: "rgba(16,185,129,0.35)",
                        color: "#fff",
                        borderRadius: R,
                      }}
                    />
                  ) : null}
                  {user?.qualification ? (
                    <Chip
                      size="small"
                      label={user.qualification}
                      sx={{
                        height: 20,
                        fontSize: "9.5px",
                        fontWeight: 600,
                        bgcolor: "rgba(255,255,255,0.16)",
                        color: "#fff",
                        borderRadius: R,
                      }}
                    />
                  ) : null}
                  {user?.department ? (
                    <Chip
                      size="small"
                      label={user.department}
                      sx={{
                        height: 20,
                        fontSize: "9.5px",
                        fontWeight: 600,
                        bgcolor: "rgba(255,255,255,0.16)",
                        color: "#fff",
                        borderRadius: R,
                      }}
                    />
                  ) : null}
                  {overview?.activeSession ? (
                    <Chip
                      size="small"
                      label={`Session ${overview.activeSession}`}
                      sx={{
                        height: 20,
                        fontSize: "9.5px",
                        fontWeight: 700,
                        bgcolor: "rgba(255,255,255,0.2)",
                        color: "#fff",
                        borderRadius: R,
                      }}
                    />
                  ) : null}
                  <Chip
                    size="small"
                    label={`Today: ${todayAttBadge.label}`}
                    sx={{
                      height: 20,
                      fontSize: "9.5px",
                      fontWeight: 800,
                      bgcolor: attendance?.todayStatus ? "rgba(255,255,255,0.92)" : "rgba(255,255,255,0.18)",
                      color: attendance?.todayStatus ? todayAttBadge.color : "#fff",
                      borderRadius: R,
                    }}
                  />
                </Stack>
                <Typography sx={{ fontSize: "11px", opacity: 0.9, mt: 0.55 }}>
                  {user?.school_name || "School ERP"}
                  {user?.designation && user.designation.toUpperCase() !== String(user?.role || "").toUpperCase()
                    ? ` · ${user.designation}`
                    : ""}
                  {user?.employeeCode ? ` · ID: ${user.employeeCode}` : ""}
                </Typography>

                {/* Preserve student/parent context strip when viewed by portal accounts */}
                {user?.studentDetails ? (
                  <Stack direction="row" flexWrap="wrap" gap={0.6} sx={{ mt: 0.85 }}>
                    {user.studentDetails.admissionNo ? (
                      <Chip
                        size="small"
                        label={`Adm No: ${user.studentDetails.admissionNo}`}
                        sx={{ height: 20, fontSize: "10px", fontWeight: 600, bgcolor: "rgba(255,255,255,0.22)", color: "#fff", borderRadius: R }}
                      />
                    ) : null}
                    {user.studentDetails.className ? (
                      <Chip
                        size="small"
                        label={`Class: ${user.studentDetails.className}`}
                        sx={{ height: 20, fontSize: "10px", fontWeight: 600, bgcolor: "rgba(255,255,255,0.22)", color: "#fff", borderRadius: R }}
                      />
                    ) : null}
                    {user.studentDetails.rollNumber ? (
                      <Chip
                        size="small"
                        label={`Roll No: ${user.studentDetails.rollNumber}`}
                        sx={{ height: 20, fontSize: "10px", fontWeight: 600, bgcolor: "rgba(255,255,255,0.22)", color: "#fff", borderRadius: R }}
                      />
                    ) : null}
                  </Stack>
                ) : null}
              </Box>
            </Stack>

            <Stack direction="row" flexWrap="wrap" alignItems="center" gap={0.85}>
              <Box
                sx={{
                  px: 1.1,
                  py: 0.5,
                  borderRadius: R,
                  bgcolor: "rgba(255,255,255,0.18)",
                  border: "1px solid rgba(255,255,255,0.3)",
                  fontSize: "11px",
                  fontWeight: 600,
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 0.5,
                }}
              >
                <CalendarMonthIcon sx={{ fontSize: 14 }} />
                {todayFormatted}
              </Box>
              <Button
                size="small"
                startIcon={<PersonOutlineIcon sx={{ fontSize: 15 }} />}
                onClick={() => navigate("/school/myprofile")}
                sx={{
                  color: "#fff",
                  textTransform: "none",
                  fontSize: "11px",
                  fontWeight: 700,
                  borderRadius: R,
                  bgcolor: "rgba(255,255,255,0.18)",
                  border: "1px solid rgba(255,255,255,0.38)",
                  "&:hover": { bgcolor: "rgba(255,255,255,0.3)" },
                }}
              >
                My Profile
              </Button>
              <Button
                size="small"
                disabled={isRefreshing}
                startIcon={<RefreshIcon sx={{ fontSize: 15 }} />}
                onClick={loadAll}
                sx={{
                  color: "#fff",
                  textTransform: "none",
                  fontSize: "11px",
                  fontWeight: 700,
                  borderRadius: R,
                  bgcolor: "rgba(255,255,255,0.22)",
                  border: "1px solid rgba(255,255,255,0.45)",
                  "&:hover": { bgcolor: "rgba(255,255,255,0.34)" },
                  "&.Mui-disabled": { color: "rgba(255,255,255,0.75)" },
                }}
              >
                Refresh
              </Button>
              {lastUpdated ? (
                <Typography sx={{ fontSize: "10px", opacity: 0.85 }}>
                  Updated {formatTime(lastUpdated)}
                </Typography>
              ) : null}
            </Stack>
          </Stack>
        </CardContent>
        {isRefreshing && (
          <LinearProgress
            sx={{
              height: 2.5,
              bgcolor: "rgba(255,255,255,0.25)",
              "& .MuiLinearProgress-bar": { bgcolor: "#fff" },
            }}
          />
        )}
      </Card>

      {overviewError ? (
        <Alert severity="warning" sx={{ mb: 2, borderRadius: R, fontSize: "12px" }}>
          Some live teaching metrics could not be loaded: {overviewError}
        </Alert>
      ) : null}

      {/* ─── 6 KPI Summary Cards ─── */}
      <Grid container spacing={1.5} sx={{ mb: 2 }}>
        {kpiCards.map((card, idx) => (
          <Grid item xs={6} sm={4} md={2} key={card.title}>
            <KpiCard {...card} delay={idx} />
          </Grid>
        ))}
      </Grid>

      {/* ─── Quick Actions Strip ─── */}
      <Box sx={{ mb: 2, ...reveal(2) }}>
        <Typography sx={{ fontSize: "11.5px", fontWeight: 800, color: SOFT, mb: 0.85, letterSpacing: "0.3px", textTransform: "uppercase" }}>
          Quick Actions
        </Typography>
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "repeat(2, minmax(0, 1fr))",
              sm: "repeat(5, minmax(0, 1fr))",
              lg: `repeat(${Math.min(Math.max(allowedQuickActions.length, 4), 10)}, minmax(0, 1fr))`,
            },
            gap: 1,
          }}
        >
          {allowedQuickActions.map((item) => {
            const Icon = item.icon;
            return (
              <Paper
                key={item.label}
                elevation={0}
                {...clickable(() => navigate(item.route))}
                sx={{
                  p: 1.1,
                  borderRadius: R,
                  border: `1px solid ${LINE}`,
                  bgcolor: "#fff",
                  cursor: "pointer",
                  textAlign: "center",
                  transition: `transform .18s ${EASE}, box-shadow .18s ${EASE}, border-color .18s ${EASE}`,
                  "&:hover": {
                    transform: "translateY(-2px)",
                    borderColor: tint(item.color, 0.5),
                    boxShadow: `0 6px 14px ${tint(item.color, 0.16)}`,
                  },
                }}
              >
                <Box
                  sx={{
                    width: 30,
                    height: 30,
                    mx: "auto",
                    mb: 0.55,
                    borderRadius: R,
                    display: "grid",
                    placeItems: "center",
                    bgcolor: tint(item.color, 0.13),
                    color: item.color,
                  }}
                >
                  <Icon sx={{ fontSize: 17 }} />
                </Box>
                <Typography noWrap sx={{ fontSize: "10.5px", fontWeight: 700, color: TEXT }}>
                  {item.label}
                </Typography>
              </Paper>
            );
          })}
        </Box>
      </Box>

      {/* ─── Primary Academic Row (Teacher View) ─── */}
      {isTeacherView ? (
        <Grid container spacing={2} sx={{ mb: 2 }}>
          {/* Today's Schedule & Weekly Timetable */}
          <Grid item xs={12} md={7}>
            <Panel
              icon={ScheduleIcon}
              color={C.indigo}
              title={selectedDay === "TODAY" ? `Today's Schedule (${todayDay})` : `${selectedDay} Timetable`}
              count={activeSlots.length}
              actionLabel="Full Timetable"
              onAction={() => navigate("/school/timetable/view-active-timetable")}
              delay={3}
              headerRight={
                <Stack direction="row" spacing={0.4} flexWrap="wrap">
                  <Chip
                    size="small"
                    label="Today"
                    onClick={() => setSelectedDay("TODAY")}
                    sx={{
                      height: 20,
                      fontSize: "9.5px",
                      fontWeight: 700,
                      borderRadius: R,
                      cursor: "pointer",
                      bgcolor: selectedDay === "TODAY" ? C.indigo : tint(C.indigo, 0.08),
                      color: selectedDay === "TODAY" ? "#fff" : C.indigo,
                    }}
                  />
                  {workingDays.slice(0, 6).map((day) => (
                    <Chip
                      key={day}
                      size="small"
                      label={day.slice(0, 3)}
                      onClick={() => setSelectedDay(day)}
                      sx={{
                        height: 20,
                        fontSize: "9.5px",
                        fontWeight: 700,
                        borderRadius: R,
                        cursor: "pointer",
                        bgcolor: selectedDay === day ? C.indigo : "#f1f5f9",
                        color: selectedDay === day ? "#fff" : SOFT,
                      }}
                    />
                  ))}
                </Stack>
              }
            >
              {overviewLoading && !overview ? (
                <Stack spacing={1}>
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} variant="rounded" height={50} sx={{ borderRadius: R }} />
                  ))}
                </Stack>
              ) : activeSlots.length > 0 ? (
                <Stack spacing={0.9}>
                  {activeSlots.map((slot) => (
                    <Paper
                      key={slot._id}
                      elevation={0}
                      sx={{
                        p: 1.15,
                        borderRadius: R,
                        border: `1px solid ${slot.isSubstitution ? tint(C.amber, 0.45) : LINE}`,
                        borderLeft: `3px solid ${slot.isSubstitution ? C.amber : C.indigo}`,
                        bgcolor: slot.isSubstitution ? tint(C.amber, 0.07) : "#f8fafc",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: 1.25,
                        flexWrap: "wrap",
                      }}
                    >
                      <Stack direction="row" spacing={1.1} alignItems="center" sx={{ minWidth: 0 }}>
                        <Box
                          sx={{
                            px: 0.85,
                            py: 0.4,
                            borderRadius: R,
                            bgcolor: slot.isSubstitution ? C.amber : C.indigo,
                            color: "#fff",
                            fontSize: "10.5px",
                            fontWeight: 800,
                            minWidth: 46,
                            textAlign: "center",
                          }}
                        >
                          {slot.periodLabel}
                        </Box>
                        <Box sx={{ minWidth: 0 }}>
                          <Stack direction="row" spacing={0.6} alignItems="center" flexWrap="wrap">
                            <Typography sx={{ fontSize: "12.5px", fontWeight: 700, color: TEXT }}>
                              {slot.subject}
                            </Typography>
                            {slot.isSubstitution ? (
                              <Chip
                                size="small"
                                icon={<SwapHorizIcon sx={{ fontSize: 12 }} />}
                                label={`Substitution · Covering ${slot.coveringFor}`}
                                sx={{
                                  height: 19,
                                  fontSize: "9.5px",
                                  fontWeight: 700,
                                  bgcolor: tint(C.amber, 0.2),
                                  color: "#b45309",
                                  borderRadius: R,
                                }}
                              />
                            ) : null}
                          </Stack>
                          <Typography sx={{ fontSize: "10.5px", color: MUTED }}>
                            {[slot.className, slot.sectionName ? `Sec ${slot.sectionName}` : ""].filter(Boolean).join(" · ") || "Class"}
                          </Typography>
                        </Box>
                      </Stack>
                      {slot.startTime || slot.endTime ? (
                        <Box
                          sx={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 0.4,
                            px: 0.85,
                            py: 0.3,
                            borderRadius: R,
                            bgcolor: "#fff",
                            border: `1px solid ${LINE}`,
                            fontSize: "10.5px",
                            fontWeight: 600,
                            color: SOFT,
                          }}
                        >
                          <AccessTimeIcon sx={{ fontSize: 13, color: C.indigo }} />
                          {[slot.startTime, slot.endTime].filter(Boolean).join(" - ")}
                        </Box>
                      ) : null}
                    </Paper>
                  ))}
                </Stack>
              ) : (
                <EmptyState
                  icon={ScheduleIcon}
                  title={
                    selectedDay === "TODAY"
                      ? `No classes scheduled for ${todayDay}`
                      : `No classes scheduled for ${selectedDay}`
                  }
                  subtitle="Assign timetable slots in Academic Management to see your daily schedule here."
                />
              )}
            </Panel>
          </Grid>

          {/* My Classes & Today's Student Attendance */}
          <Grid item xs={12} md={5}>
            <Panel
              icon={ClassIcon}
              color={C.blue}
              title="My Classes & Student Attendance"
              count={assignedClasses.length}
              actionLabel="Mark Attendance"
              onAction={() => navigate("/school/attendance")}
              delay={4}
            >
              {overviewLoading && !overview ? (
                <Stack spacing={1}>
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} variant="rounded" height={60} sx={{ borderRadius: R }} />
                  ))}
                </Stack>
              ) : assignedClasses.length > 0 ? (
                <Stack spacing={1}>
                  {assignedClasses.map((cls) => (
                    <Paper
                      key={cls.classId}
                      elevation={0}
                      sx={{
                        p: 1.15,
                        borderRadius: R,
                        border: `1px solid ${LINE}`,
                        borderLeft: `3px solid ${cls.isClassTeacher ? C.green : C.blue}`,
                        bgcolor: "#f8fafc",
                      }}
                    >
                      <Stack direction="row" justifyContent="space-between" alignItems="center" spacing={1}>
                        <Box sx={{ minWidth: 0 }}>
                          <Stack direction="row" spacing={0.6} alignItems="center" flexWrap="wrap">
                            <Typography sx={{ fontSize: "12.5px", fontWeight: 700, color: TEXT }}>
                              {cls.className}
                              {cls.sections?.length ? ` (${cls.sections.join(", ")})` : ""}
                            </Typography>
                            {cls.isClassTeacher ? (
                              <Chip
                                size="small"
                                label="Class Teacher"
                                sx={{
                                  height: 18,
                                  fontSize: "9px",
                                  fontWeight: 800,
                                  bgcolor: tint(C.green, 0.16),
                                  color: "#047857",
                                  borderRadius: R,
                                }}
                              />
                            ) : null}
                          </Stack>
                          <Typography noWrap sx={{ fontSize: "10.5px", color: MUTED, mt: 0.2 }}>
                            {cls.studentCount} students
                            {cls.subjects?.length ? ` · ${cls.subjects.slice(0, 3).join(", ")}` : ""}
                          </Typography>
                        </Box>
                        {cls.markedToday ? (
                          <Chip
                            size="small"
                            label={`${cls.attendanceRate}%`}
                            sx={{
                              height: 22,
                              fontSize: "10.5px",
                              fontWeight: 800,
                              borderRadius: R,
                              bgcolor: tint(cls.attendanceRate >= 75 ? C.green : C.amber, 0.16),
                              color: cls.attendanceRate >= 75 ? "#047857" : "#b45309",
                            }}
                          />
                        ) : (
                          <Button
                            size="small"
                            variant="outlined"
                            onClick={() => navigate("/school/attendance")}
                            sx={{
                              minWidth: 0,
                              px: 0.9,
                              py: 0.2,
                              fontSize: "10px",
                              fontWeight: 700,
                              textTransform: "none",
                              borderRadius: R,
                              borderColor: tint(C.blue, 0.45),
                              color: C.blue,
                            }}
                          >
                            Mark
                          </Button>
                        )}
                      </Stack>
                      <Box sx={{ mt: 0.75 }}>
                        <LinearProgress
                          variant="determinate"
                          value={cls.markedToday ? cls.attendanceRate : 0}
                          sx={{
                            height: 5,
                            borderRadius: R,
                            bgcolor: "#e2e8f0",
                            "& .MuiLinearProgress-bar": {
                              bgcolor: cls.attendanceRate >= 75 ? C.green : C.amber,
                              borderRadius: R,
                            },
                          }}
                        />
                        <Typography sx={{ fontSize: "9.5px", color: FAINT, mt: 0.3 }}>
                          {cls.markedToday
                            ? `${cls.presentToday} Present · ${cls.absentToday} Absent${cls.lateToday ? ` · ${cls.lateToday} Late` : ""}`
                            : "Today's attendance not marked yet"}
                        </Typography>
                      </Box>
                    </Paper>
                  ))}
                </Stack>
              ) : (
                <EmptyState
                  icon={ClassIcon}
                  title="No classes mapped to your profile yet"
                  subtitle={`School currently has ${schoolSummary.totalClasses} active classes and ${schoolSummary.totalStudents} students.`}
                />
              )}
            </Panel>
          </Grid>
        </Grid>
      ) : null}

      {/* ─── Attendance & Homework Row ─── */}
      <Grid container spacing={2} sx={{ mb: 2 }}>
        <Grid item xs={12} md={isTeacherView ? 5 : 12}>
          <Panel
            icon={EventAvailableIcon}
            color={C.green}
            title={`This Month's Attendance${attendance?.monthLabel ? ` · ${attendance.monthLabel}` : ""}`}
            actionLabel="History"
            onAction={() => navigate("/school/myprofile")}
            delay={5}
          >
            {attendanceLoading ? (
              <Box sx={{ display: "flex", justifyContent: "center", py: 5 }}>
                <CircularProgress size={30} sx={{ color: C.green }} />
              </Box>
            ) : (
              <>
                <Box sx={{ display: "flex", justifyContent: "center", mb: 1.75 }}>
                  <Box sx={{ position: "relative", display: "inline-flex" }}>
                    <CircularProgress
                      variant="determinate"
                      value={100}
                      size={122}
                      thickness={4.5}
                      sx={{ color: "#e5e7eb", position: "absolute" }}
                    />
                    <CircularProgress
                      variant="determinate"
                      value={attendance?.percentage || 0}
                      size={122}
                      thickness={4.5}
                      sx={{
                        color: attRingColor,
                        "& .MuiCircularProgress-circle": { strokeLinecap: "round" },
                      }}
                    />
                    <Box
                      sx={{
                        inset: 0,
                        position: "absolute",
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <Typography sx={{ fontSize: "24px", fontWeight: 800, color: attRingColor, lineHeight: 1 }}>
                        {attendance?.percentage || 0}%
                      </Typography>
                      <Typography sx={{ fontSize: "9px", fontWeight: 700, color: MUTED, mt: 0.4, letterSpacing: "0.5px" }}>
                        {attendance?.total || 0} DAYS MARKED
                      </Typography>
                    </Box>
                  </Box>
                </Box>

                <Grid container spacing={1}>
                  <Grid item xs={4}>
                    <AttTile
                      icon={CheckCircleOutlineIcon}
                      value={attendance?.present || 0}
                      label="PRESENT"
                      color={C.green}
                      dark="#047857"
                      bg="#ecfdf5"
                    />
                  </Grid>
                  <Grid item xs={4}>
                    <AttTile
                      icon={CancelOutlinedIcon}
                      value={attendance?.absent || 0}
                      label="ABSENT"
                      color={C.red}
                      dark="#b91c1c"
                      bg="#fef2f2"
                    />
                  </Grid>
                  <Grid item xs={4}>
                    <AttTile
                      icon={BeachAccessIcon}
                      value={attendance?.leave || 0}
                      label="LEAVE"
                      color={C.amber}
                      dark="#b45309"
                      bg="#fffbeb"
                    />
                  </Grid>
                </Grid>

                {(attendance?.halfDay > 0 || attendance?.late > 0 || attendance?.todayCheckIn) ? (
                  <Stack direction="row" flexWrap="wrap" gap={0.6} sx={{ mt: 1 }}>
                    {attendance?.halfDay > 0 ? (
                      <Chip
                        size="small"
                        label={`Half Day: ${attendance.halfDay}`}
                        sx={{ height: 20, fontSize: "10px", fontWeight: 700, bgcolor: tint(C.orange, 0.14), color: "#c2410c", borderRadius: R }}
                      />
                    ) : null}
                    {attendance?.late > 0 ? (
                      <Chip
                        size="small"
                        label={`Late: ${attendance.late}`}
                        sx={{ height: 20, fontSize: "10px", fontWeight: 700, bgcolor: tint(C.violet, 0.14), color: "#6d28d9", borderRadius: R }}
                      />
                    ) : null}
                    {attendance?.todayCheckIn ? (
                      <Chip
                        size="small"
                        label={`Check-in: ${attendance.todayCheckIn}${attendance.todayCheckOut ? ` · Out: ${attendance.todayCheckOut}` : ""}`}
                        sx={{ height: 20, fontSize: "10px", fontWeight: 600, bgcolor: "#f1f5f9", color: SOFT, borderRadius: R }}
                      />
                    ) : null}
                  </Stack>
                ) : null}

                <Divider sx={{ my: 1.35 }} />

                <Stack direction="row" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={0.75}>
                  <Box>
                    <Typography sx={{ fontSize: "10.5px", fontWeight: 800, color: SOFT }}>
                      LEAVE BALANCE & REQUESTS
                    </Typography>
                    <Typography sx={{ fontSize: "10.5px", color: MUTED, mt: 0.2 }}>
                      {leaveSummary.pending} Pending · {leaveSummary.approved} Approved
                      {leaveSummary.allowedDays > 0
                        ? ` · ${leaveSummary.usedDays}/${leaveSummary.allowedDays} days used`
                        : leaveSummary.usedDays > 0
                          ? ` · ${leaveSummary.usedDays} days used`
                          : ""}
                    </Typography>
                  </Box>
                  <Button
                    size="small"
                    onClick={() => navigate("/school/leave/apply-staff")}
                    sx={{
                      fontSize: "10.5px",
                      fontWeight: 700,
                      textTransform: "none",
                      borderRadius: R,
                      color: C.teal,
                      bgcolor: tint(C.teal, 0.1),
                      "&:hover": { bgcolor: tint(C.teal, 0.18) },
                    }}
                  >
                    Apply Leave
                  </Button>
                </Stack>
                {leaveSummary.recentLeaves?.[0] ? (
                  <Box
                    sx={{
                      mt: 0.85,
                      px: 1,
                      py: 0.65,
                      borderRadius: R,
                      bgcolor: "#f8fafc",
                      border: `1px solid ${LINE}`,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 1,
                    }}
                  >
                    <Typography noWrap sx={{ fontSize: "10.5px", color: SOFT }}>
                      Latest: <strong>{leaveSummary.recentLeaves[0].leaveType}</strong> ({leaveSummary.recentLeaves[0].fromDate || "-"})
                    </Typography>
                    <Chip
                      size="small"
                      label={leaveSummary.recentLeaves[0].status}
                      sx={{
                        height: 18,
                        fontSize: "9.5px",
                        fontWeight: 700,
                        borderRadius: R,
                        bgcolor: tint(
                          leaveSummary.recentLeaves[0].status === "Approved"
                            ? C.green
                            : leaveSummary.recentLeaves[0].status === "Rejected"
                              ? C.red
                              : C.amber,
                          0.16
                        ),
                        color:
                          leaveSummary.recentLeaves[0].status === "Approved"
                            ? "#047857"
                            : leaveSummary.recentLeaves[0].status === "Rejected"
                              ? "#b91c1c"
                              : "#b45309",
                      }}
                    />
                  </Box>
                ) : null}
              </>
            )}
          </Panel>
        </Grid>

        {isTeacherView ? (
          <Grid item xs={12} md={7}>
            <Panel
              icon={MenuBookIcon}
              color={C.pink}
              title="Recent Homework & Submissions"
              count={recentHomework.length}
              actionLabel="Manage"
              onAction={() => navigate("/school/communicate/homework")}
              delay={6}
              headerRight={
                <Stack direction="row" spacing={0.6}>
                  <Chip
                    size="small"
                    label={`${homeworkStats.dueToday || 0} Due Today`}
                    sx={{ height: 20, fontSize: "9.5px", fontWeight: 700, bgcolor: tint(C.amber, 0.16), color: "#b45309", borderRadius: R }}
                  />
                  {homeworkStats.pendingEvaluation > 0 ? (
                    <Chip
                      size="small"
                      label={`${homeworkStats.pendingEvaluation} To Review`}
                      sx={{ height: 20, fontSize: "9.5px", fontWeight: 700, bgcolor: tint(C.pink, 0.16), color: "#be185d", borderRadius: R }}
                    />
                  ) : null}
                </Stack>
              }
            >
              {overviewLoading && !overview ? (
                <Stack spacing={1}>
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} variant="rounded" height={54} sx={{ borderRadius: R }} />
                  ))}
                </Stack>
              ) : recentHomework.length > 0 ? (
                <Stack spacing={0.9}>
                  {recentHomework.map((hw) => {
                    const badgeColor = hw.isDueToday ? C.amber : hw.isOverdue ? C.red : C.green;
                    const badgeLabel = hw.isDueToday ? "Due Today" : hw.isOverdue ? "Overdue" : hw.status;
                    return (
                      <Paper
                        key={hw._id}
                        elevation={0}
                        sx={{
                          p: 1.15,
                          borderRadius: R,
                          border: `1px solid ${LINE}`,
                          borderLeft: `3px solid ${C.pink}`,
                          bgcolor: "#fdf2f82e",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          gap: 1.25,
                          flexWrap: "wrap",
                        }}
                      >
                        <Box sx={{ minWidth: 0, flex: 1 }}>
                          <Stack direction="row" spacing={0.6} alignItems="center" flexWrap="wrap">
                            <Typography noWrap sx={{ fontSize: "12.5px", fontWeight: 700, color: TEXT }}>
                              {hw.title}
                            </Typography>
                            <Chip
                              size="small"
                              label={badgeLabel}
                              sx={{
                                height: 18,
                                fontSize: "9px",
                                fontWeight: 800,
                                borderRadius: R,
                                bgcolor: tint(badgeColor, 0.16),
                                color: badgeColor,
                              }}
                            />
                          </Stack>
                          <Typography noWrap sx={{ fontSize: "10.5px", color: MUTED, mt: 0.2 }}>
                            {[hw.subjectName, hw.className, hw.sectionName ? `Sec ${hw.sectionName}` : ""]
                              .filter(Boolean)
                              .join(" · ") || "General"}
                            {hw.submissionDate ? ` · Due ${formatDateShort(hw.submissionDate)}` : ""}
                          </Typography>
                        </Box>
                        <Stack direction="row" spacing={0.6} alignItems="center">
                          <Chip
                            size="small"
                            label={`${hw.submittedCount} Submitted`}
                            sx={{ height: 20, fontSize: "9.5px", fontWeight: 700, bgcolor: tint(C.blue, 0.12), color: C.blue, borderRadius: R }}
                          />
                          {hw.pendingReviewCount > 0 ? (
                            <Chip
                              size="small"
                              label={`${hw.pendingReviewCount} Pending`}
                              sx={{ height: 20, fontSize: "9.5px", fontWeight: 700, bgcolor: tint(C.orange, 0.14), color: "#c2410c", borderRadius: R }}
                            />
                          ) : null}
                        </Stack>
                      </Paper>
                    );
                  })}
                </Stack>
              ) : (
                <EmptyState
                  icon={MenuBookIcon}
                  title="No homework assigned yet"
                  subtitle="Assign homework from Homework Updates to track student submissions here."
                />
              )}
            </Panel>
          </Grid>
        ) : null}
      </Grid>

      {/* ─── Exams, Events & Holidays Row ─── */}
      <Grid container spacing={2} sx={{ mb: 2 }}>
        <Grid item xs={12} md={4}>
          <Panel
            icon={GradingIcon}
            color={C.violet}
            title="Upcoming Exams"
            count={upcomingExams.length}
            actionLabel="Marks"
            onAction={() => navigate("/school/exam/marks")}
            delay={7}
          >
            {overviewLoading && !overview ? (
              <Stack spacing={1}>
                {[1, 2].map((i) => (
                  <Skeleton key={i} variant="rounded" height={48} sx={{ borderRadius: R }} />
                ))}
              </Stack>
            ) : upcomingExams.length > 0 ? (
              <Stack spacing={0.9}>
                {upcomingExams.map((exam) => (
                  <Box
                    key={exam._id}
                    sx={{
                      display: "flex",
                      gap: 1.1,
                      alignItems: "center",
                      p: 0.9,
                      borderRadius: R,
                      border: `1px solid ${exam.isMyClass ? tint(C.violet, 0.35) : LINE}`,
                      bgcolor: exam.isMyClass ? tint(C.violet, 0.05) : "#f8fafc",
                    }}
                  >
                    <DateBadge date={exam.date} color={C.violet} />
                    <Box sx={{ minWidth: 0, flex: 1 }}>
                      <Stack direction="row" spacing={0.5} alignItems="center" flexWrap="wrap">
                        <Typography noWrap sx={{ fontSize: "12px", fontWeight: 700, color: TEXT }}>
                          {exam.subject || exam.examName}
                        </Typography>
                        {exam.isMyClass ? (
                          <Chip
                            size="small"
                            label="My Class"
                            sx={{ height: 17, fontSize: "8.5px", fontWeight: 800, bgcolor: tint(C.violet, 0.16), color: C.violet, borderRadius: R }}
                          />
                        ) : null}
                      </Stack>
                      <Typography noWrap sx={{ fontSize: "10.5px", color: MUTED }}>
                        {[exam.examName, exam.className, exam.section ? `Sec ${exam.section}` : ""].filter(Boolean).join(" · ")}
                      </Typography>
                      {exam.startTime ? (
                        <Typography sx={{ fontSize: "9.5px", color: FAINT }}>
                          {exam.startTime}{exam.endTime ? ` - ${exam.endTime}` : ""}
                        </Typography>
                      ) : null}
                    </Box>
                  </Box>
                ))}
              </Stack>
            ) : (
              <EmptyState icon={GradingIcon} title="No upcoming exams" subtitle="Scheduled examinations will appear here." />
            )}
          </Panel>
        </Grid>

        <Grid item xs={12} md={4}>
          <Panel
            icon={EventIcon}
            color={C.blue}
            title="Upcoming Events"
            count={events?.length || 0}
            actionLabel="All Events"
            onAction={() => navigate("/school/communicate/events")}
            delay={8}
          >
            {eventsLoading ? (
              <Stack spacing={1}>
                {[1, 2].map((i) => (
                  <Skeleton key={i} variant="rounded" height={48} sx={{ borderRadius: R }} />
                ))}
              </Stack>
            ) : events && events.length > 0 ? (
              <Stack spacing={0.9}>
                {events.map((event, idx) => (
                  <Box
                    key={event._id || idx}
                    sx={{
                      display: "flex",
                      gap: 1.1,
                      alignItems: "center",
                      p: 0.9,
                      borderRadius: R,
                      border: `1px solid ${LINE}`,
                      bgcolor: "#f8fafc",
                    }}
                  >
                    <DateBadge date={event.date} color={C.blue} />
                    <Box sx={{ minWidth: 0, flex: 1 }}>
                      <Typography noWrap sx={{ fontSize: "12px", fontWeight: 700, color: TEXT }}>
                        {event.title}
                      </Typography>
                      <Stack direction="row" flexWrap="wrap" gap={0.8} sx={{ mt: 0.2 }}>
                        {event.category ? (
                          <Typography sx={{ fontSize: "10px", fontWeight: 600, color: C.blue, textTransform: "capitalize" }}>
                            {event.category}
                          </Typography>
                        ) : null}
                        {event.time ? (
                          <Typography sx={{ fontSize: "10px", color: MUTED, display: "inline-flex", alignItems: "center", gap: 0.25 }}>
                            <AccessTimeIcon sx={{ fontSize: 11 }} /> {event.time}
                          </Typography>
                        ) : null}
                        {event.location ? (
                          <Typography noWrap sx={{ fontSize: "10px", color: MUTED, display: "inline-flex", alignItems: "center", gap: 0.25 }}>
                            <LocationOnOutlinedIcon sx={{ fontSize: 11 }} /> {event.location}
                          </Typography>
                        ) : null}
                      </Stack>
                    </Box>
                  </Box>
                ))}
              </Stack>
            ) : (
              <EmptyState icon={EventIcon} title="No upcoming events" subtitle="School events added in Communication Hub appear here." />
            )}
          </Panel>
        </Grid>

        <Grid item xs={12} md={4}>
          <Panel
            icon={BeachAccessIcon}
            color={C.amber}
            title="Upcoming Holidays"
            count={holidays?.length || 0}
            actionLabel="View All"
            onAction={() => navigate("/school/communicate/holidays")}
            delay={9}
          >
            {holidaysLoading ? (
              <Stack spacing={1}>
                {[1, 2].map((i) => (
                  <Skeleton key={i} variant="rounded" height={48} sx={{ borderRadius: R }} />
                ))}
              </Stack>
            ) : holidays && holidays.length > 0 ? (
              <Stack spacing={0.9}>
                {holidays.map((holiday, idx) => (
                  <Box
                    key={holiday._id || idx}
                    sx={{
                      display: "flex",
                      gap: 1.1,
                      alignItems: "center",
                      p: 0.9,
                      borderRadius: R,
                      border: `1px solid ${tint(C.amber, 0.3)}`,
                      bgcolor: "#fffbeb80",
                    }}
                  >
                    <DateBadge date={holiday.date} color={C.amber} />
                    <Box sx={{ minWidth: 0, flex: 1 }}>
                      <Typography noWrap sx={{ fontSize: "12px", fontWeight: 700, color: TEXT }}>
                        {holiday.title}
                      </Typography>
                      <Typography sx={{ fontSize: "10.5px", color: MUTED }}>
                        {holiday.endDate && holiday.endDate !== holiday.date
                          ? `${formatDateShort(holiday.date)} - ${formatDateShort(holiday.endDate)}`
                          : formatDateShort(holiday.date)}
                      </Typography>
                      {holiday.description ? (
                        <Typography noWrap sx={{ fontSize: "9.5px", color: FAINT }}>
                          {holiday.description}
                        </Typography>
                      ) : null}
                    </Box>
                  </Box>
                ))}
              </Stack>
            ) : (
              <EmptyState icon={BeachAccessIcon} title="No upcoming holidays" subtitle="Declared holidays will be listed here." />
            )}
          </Panel>
        </Grid>
      </Grid>

      {/* ─── Communication & Campus Life Row ─── */}
      <Grid container spacing={2}>
        <Grid item xs={12} md={8}>
          <Panel
            icon={NotificationsActiveIcon}
            color={C.pink}
            title="Notices & Circulars"
            count={notices?.length || 0}
            actionLabel="All Circulars"
            onAction={() => navigate("/school/communicate/circular")}
            delay={10}
          >
            {noticesLoading ? (
              <Stack spacing={1}>
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} variant="rounded" height={54} sx={{ borderRadius: R }} />
                ))}
              </Stack>
            ) : notices && notices.length > 0 ? (
              <Stack spacing={0.9}>
                {notices.map((notice, idx) => {
                  const isCircular = notice.type === "circular";
                  return (
                    <Paper
                      key={notice._id || idx}
                      elevation={0}
                      sx={{
                        p: 1.2,
                        borderRadius: R,
                        border: `1px solid ${LINE}`,
                        borderLeft: `3px solid ${isCircular ? C.teal : C.pink}`,
                        bgcolor: isCircular ? tint(C.teal, 0.04) : tint(C.pink, 0.04),
                      }}
                    >
                      <Stack direction="row" justifyContent="space-between" alignItems="center" spacing={1} sx={{ mb: 0.3 }}>
                        <Stack direction="row" spacing={0.6} alignItems="center" sx={{ minWidth: 0 }}>
                          <Chip
                            size="small"
                            label={isCircular ? "CIRCULAR" : "NOTICE"}
                            sx={{
                              height: 18,
                              fontSize: "9px",
                              fontWeight: 800,
                              borderRadius: R,
                              bgcolor: tint(isCircular ? C.teal : C.pink, 0.16),
                              color: isCircular ? C.teal : C.pink,
                            }}
                          />
                          <Typography noWrap sx={{ fontSize: "12.5px", fontWeight: 700, color: TEXT }}>
                            {notice.title}
                          </Typography>
                        </Stack>
                        <Typography sx={{ fontSize: "10px", color: FAINT, flexShrink: 0 }}>
                          {formatDateShort(notice.createdAt || notice.date)}
                        </Typography>
                      </Stack>
                      <Typography sx={{ fontSize: "11.5px", color: SOFT, lineHeight: 1.45 }}>
                        {notice.description || notice.message}
                      </Typography>
                    </Paper>
                  );
                })}
              </Stack>
            ) : (
              <EmptyState icon={NotificationsActiveIcon} title="No notices or circulars" subtitle="Announcements for staff and teachers will show here." />
            )}
          </Panel>
        </Grid>

        <Grid item xs={12} md={4}>
          <Stack spacing={2} sx={{ height: "100%" }}>
            {/* Live / Upcoming Virtual Classes */}
            <Panel
              icon={VideocamIcon}
              color={C.cyan}
              title="Live Classes"
              count={liveClasses.length}
              actionLabel="Open"
              onAction={() => navigate("/school/online-classes/live-class")}
              delay={11}
            >
              {liveClasses.length > 0 ? (
                <Stack spacing={0.85}>
                  {liveClasses.map((lc) => (
                    <Box
                      key={lc._id}
                      sx={{
                        p: 0.95,
                        borderRadius: R,
                        border: `1px solid ${lc.isLiveNow ? tint(C.red, 0.4) : LINE}`,
                        bgcolor: lc.isLiveNow ? tint(C.red, 0.05) : "#f8fafc",
                      }}
                    >
                      <Stack direction="row" justifyContent="space-between" alignItems="center" spacing={0.75}>
                        <Stack direction="row" spacing={0.6} alignItems="center" sx={{ minWidth: 0 }}>
                          {lc.isLiveNow ? (
                            <Box
                              sx={{
                                width: 8,
                                height: 8,
                                borderRadius: "50%",
                                bgcolor: C.red,
                                animation: `${pulseDot} 1.4s ease-in-out infinite`,
                                flexShrink: 0,
                              }}
                            />
                          ) : null}
                          <Typography noWrap sx={{ fontSize: "11.5px", fontWeight: 700, color: TEXT }}>
                            {lc.meetingName}
                          </Typography>
                        </Stack>
                        {lc.meetingLink ? (
                          <Box
                            component="a"
                            href={lc.meetingLink}
                            target="_blank"
                            rel="noreferrer"
                            sx={{ color: C.cyan, display: "inline-flex" }}
                          >
                            <OpenInNewIcon sx={{ fontSize: 14 }} />
                          </Box>
                        ) : null}
                      </Stack>
                      <Typography noWrap sx={{ fontSize: "10px", color: MUTED, mt: 0.25 }}>
                        {[lc.subjectName, lc.className, lc.sectionName ? `Sec ${lc.sectionName}` : ""]
                          .filter(Boolean)
                          .join(" · ")}
                      </Typography>
                      <Typography sx={{ fontSize: "9.5px", color: lc.isLiveNow ? C.red : FAINT, fontWeight: lc.isLiveNow ? 700 : 500, mt: 0.15 }}>
                        {lc.isLiveNow ? "LIVE NOW" : formatDateTimeShort(lc.startDateTime)}
                      </Typography>
                    </Box>
                  ))}
                </Stack>
              ) : (
                <EmptyState icon={VideocamIcon} title="No live classes scheduled" />
              )}
            </Panel>

            {/* Student Birthdays */}
            <Panel
              icon={CakeIcon}
              color={C.orange}
              title={birthdayScope === "my_classes" ? "My Class Birthdays" : "Upcoming Birthdays"}
              count={upcomingBirthdays.length}
              delay={12}
            >
              {upcomingBirthdays.length > 0 ? (
                <Stack spacing={0.8}>
                  {upcomingBirthdays.map((b) => (
                    <Box
                      key={b.studentId}
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: 1,
                        p: 0.8,
                        borderRadius: R,
                        border: `1px solid ${b.isToday ? tint(C.orange, 0.45) : LINE}`,
                        bgcolor: b.isToday ? tint(C.orange, 0.08) : "#f8fafc",
                      }}
                    >
                      <Avatar
                        src={b.photo || undefined}
                        sx={{ width: 30, height: 30, bgcolor: tint(C.orange, 0.2), color: C.orange, fontSize: "11.5px", fontWeight: 800 }}
                      >
                        {String(b.name || "S").charAt(0).toUpperCase()}
                      </Avatar>
                      <Box sx={{ minWidth: 0, flex: 1 }}>
                        <Typography noWrap sx={{ fontSize: "11.5px", fontWeight: 700, color: TEXT }}>
                          {b.name}
                        </Typography>
                        <Typography noWrap sx={{ fontSize: "10px", color: MUTED }}>
                          {[b.class, b.section ? `Sec ${b.section}` : ""].filter(Boolean).join(" · ") || "Student"}
                        </Typography>
                      </Box>
                      <Chip
                        size="small"
                        label={b.isToday ? "Today!" : formatDateShort(b.date).replace(/ \d{4}$/, "")}
                        sx={{
                          height: 19,
                          fontSize: "9.5px",
                          fontWeight: 800,
                          borderRadius: R,
                          bgcolor: b.isToday ? C.orange : tint(C.orange, 0.14),
                          color: b.isToday ? "#fff" : "#c2410c",
                        }}
                      />
                    </Box>
                  ))}
                </Stack>
              ) : (
                <EmptyState icon={CakeIcon} title="No upcoming birthdays" />
              )}
            </Panel>
          </Stack>
        </Grid>
      </Grid>
    </Box>
  );
}
