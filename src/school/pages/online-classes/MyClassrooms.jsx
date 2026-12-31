import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Grid,
  IconButton,
  InputAdornment,
  Snackbar,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import {
  AccessTime as ClockIcon,
  BadgeOutlined as StaffIcon,
  GroupsOutlined as GroupsIcon,
  InboxOutlined as InboxIcon,
  Refresh as RefreshIcon,
  Search as SearchIcon,
  Videocam as VideoIcon,
} from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import {
  clearOnlineClassNotice,
  clearSessionDetails,
  fetchLiveSessionDetails,
  fetchOnlineClass,
  prepareClassroomSession,
} from "../../../state/onlineClassSlice";
import BroadcastRoomView from "./BroadcastRoomView";

const ACCENT = "#ef5a29";
const INDIGO = "#4f46e5";
const INK = "#1e293b";
const MUTED = "#64748b";
const RADIUS = "3px";
const RESOURCE = "my-classrooms";

const getTodayISO = () => {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().split("T")[0];
};

const formatCardDate = (isoDate) => {
  if (!isoDate) return "";
  const d = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(d.getTime())) return isoDate;
  return d.toLocaleDateString("en-GB", { weekday: "short", day: "2-digit", month: "short" });
};

const formatDisplayDate = (isoDate) => {
  if (!isoDate) return "";
  const d = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(d.getTime())) return isoDate;
  return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
};

const formatTimeShort = (value) => {
  if (!value) return "-";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "-";
  return d.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: true }).toLowerCase();
};

export default function MyClassrooms() {
  const dispatch = useDispatch();
  const {
    recordsByResource = {},
    myClassroomScheduled = [],
    preparingClassroom = false,
    loading = false,
    error = null,
    success = null,
  } = useSelector((state) => state.onlineClass || {});

  const classrooms = useMemo(() => recordsByResource[RESOURCE] || [], [recordsByResource]);

  const [selectedDate, setSelectedDate] = useState(getTodayISO());
  const [showAllDates, setShowAllDates] = useState(false);
  const [search, setSearch] = useState("");
  const [activeRoomId, setActiveRoomId] = useState("");
  const [startingKey, setStartingKey] = useState("");

  const loadData = useCallback(() => {
    dispatch(
      fetchOnlineClass({
        resource: RESOURCE,
        params: {
          date: selectedDate,
          showAllDates: showAllDates ? "true" : "false",
          ...(search.trim() ? { search: search.trim() } : {}),
        },
      })
    );
  }, [dispatch, selectedDate, showAllDates, search]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleStartClass = async (classroom) => {
    setStartingKey(classroom._id);
    const result = await dispatch(
      prepareClassroomSession({
        classId: classroom.classId,
        className: classroom.className,
        sectionId: classroom.sectionId || "",
        sectionName: classroom.sectionName || "",
        date: selectedDate,
      })
    );
    setStartingKey("");

    if (!result.error && result.payload?._id) {
      const sessionId = String(result.payload._id);
      setActiveRoomId(sessionId);
      dispatch(fetchLiveSessionDetails(sessionId));
    }
  };

  const handleOpenScheduled = (sessionId) => {
    setActiveRoomId(sessionId);
    dispatch(fetchLiveSessionDetails(sessionId));
  };

  const handleBack = () => {
    setActiveRoomId("");
    dispatch(clearSessionDetails());
    loadData();
  };

  if (activeRoomId) {
    return <BroadcastRoomView sessionId={activeRoomId} onBack={handleBack} />;
  }

  const dateLabel = showAllDates ? "All Dates" : formatCardDate(selectedDate);

  return (
    <Box sx={{ p: { xs: 1.5, md: 2.5 }, bgcolor: "#f4f6fb", minHeight: "calc(100vh - 64px)" }}>
      <Card
        elevation={0}
        sx={{
          borderRadius: "4px",
          border: "1px solid #e2e8f0",
          boxShadow: "0 1px 3px rgba(15, 23, 42, 0.05)",
          overflow: "hidden",
        }}
      >
        <Box sx={{ height: 3, background: `linear-gradient(90deg, ${ACCENT}, ${INDIGO}, #059669)` }} />
        <CardContent sx={{ p: { xs: 2, md: 2.5 } }}>
          {/* Header */}
          <Stack
            direction="row"
            justifyContent="space-between"
            alignItems="center"
            spacing={1.5}
            sx={{ mb: 2 }}
          >
            <Box>
              <Typography sx={{ fontSize: "15px", fontWeight: 800, color: ACCENT, letterSpacing: "0.3px" }}>
                MY CLASSROOMS
              </Typography>
              <Typography sx={{ fontSize: "11.5px", color: MUTED }}>
                Launch daily class broadcasts or open scheduled online sessions
              </Typography>
            </Box>
            <Tooltip title="Refresh">
              <span>
                <IconButton
                  size="small"
                  onClick={loadData}
                  disabled={loading}
                  aria-label="Refresh"
                  sx={{ borderRadius: RADIUS, border: "1px solid #e2e8f0", color: MUTED }}
                >
                  <RefreshIcon sx={{ fontSize: 17 }} />
                </IconButton>
              </span>
            </Tooltip>
          </Stack>

          {/* Filters */}
          <Stack
            direction={{ xs: "column", sm: "row" }}
            justifyContent="space-between"
            alignItems={{ xs: "stretch", sm: "center" }}
            spacing={1.25}
            sx={{ mb: 2.5 }}
          >
            <Stack direction="row" spacing={1} alignItems="center">
              <TextField
                size="small"
                type="date"
                value={selectedDate}
                inputProps={{ "aria-label": "Class date" }}
                onChange={(e) => {
                  setSelectedDate(e.target.value);
                  setShowAllDates(false);
                }}
                sx={{
                  width: 170,
                  "& .MuiOutlinedInput-root": { borderRadius: RADIUS, fontSize: "12.5px", bgcolor: "#fff" },
                }}
              />
              <Button
                variant={showAllDates ? "contained" : "outlined"}
                onClick={() => setShowAllDates((prev) => !prev)}
                sx={{
                  textTransform: "none",
                  fontSize: "12px",
                  fontWeight: 600,
                  borderRadius: RADIUS,
                  boxShadow: "none",
                  borderColor: showAllDates ? INDIGO : "#cbd5e1",
                  bgcolor: showAllDates ? INDIGO : "#fff",
                  color: showAllDates ? "#fff" : "#475569",
                  "&:hover": {
                    borderColor: INDIGO,
                    bgcolor: showAllDates ? "#4338ca" : "#eef2ff",
                  },
                }}
              >
                Show all dates
              </Button>
            </Stack>

            <TextField
              size="small"
              placeholder="Find a classroom"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              sx={{
                width: { xs: "100%", sm: 260 },
                "& .MuiOutlinedInput-root": { borderRadius: RADIUS, fontSize: "12.5px", bgcolor: "#fff" },
              }}
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <SearchIcon sx={{ fontSize: 17, color: "#94a3b8" }} />
                  </InputAdornment>
                ),
              }}
            />
          </Stack>

          {/* START A CLASS Section */}
          <Typography
            sx={{ fontSize: "11px", fontWeight: 800, color: MUTED, letterSpacing: "0.4px", mb: 1.25 }}
          >
            START A CLASS
          </Typography>

          {loading && classrooms.length === 0 ? (
            <Box sx={{ py: 6, display: "grid", placeItems: "center" }}>
              <CircularProgress size={26} sx={{ color: INDIGO }} />
            </Box>
          ) : classrooms.length === 0 ? (
            <Stack alignItems="center" spacing={0.75} sx={{ py: 5, color: MUTED, border: "1px dashed #cbd5e1", borderRadius: RADIUS, mb: 3 }}>
              <InboxIcon sx={{ fontSize: 36, color: "#cbd5e1" }} />
              <Typography sx={{ fontSize: "12.5px" }}>
                {search.trim() ? "No classrooms match your search." : "No classrooms found in the database."}
              </Typography>
            </Stack>
          ) : (
            <Grid container spacing={1.75} sx={{ mb: 3.5 }}>
              {classrooms.map((classroom) => {
                const isStarting = preparingClassroom && startingKey === classroom._id;
                return (
                  <Grid item xs={12} sm={6} md={4} lg={3} key={classroom._id}>
                    <Card
                      variant="outlined"
                      sx={{
                        height: "100%",
                        textAlign: "center",
                        borderRadius: "6px",
                        borderColor: classroom.isMyClass ? "#fed7aa" : "#e2e8f0",
                        bgcolor: "#fff",
                        transition: "transform .18s ease, box-shadow .18s ease",
                        "&:hover": {
                          transform: "translateY(-2px)",
                          boxShadow: "0 8px 20px rgba(15, 23, 42, 0.08)",
                        },
                      }}
                    >
                      <CardContent sx={{ p: 2.25, "&:last-child": { pb: 2.25 } }}>
                        <Box
                          sx={{
                            width: 54,
                            height: 54,
                            mx: "auto",
                            mb: 1.5,
                            borderRadius: "50%",
                            bgcolor: "#eff6ff",
                            display: "grid",
                            placeItems: "center",
                          }}
                        >
                          <VideoIcon sx={{ fontSize: 28, color: "#0ea5e9" }} />
                        </Box>

                        <Stack direction="row" justifyContent="center" spacing={0.6} alignItems="center" flexWrap="wrap">
                          <Typography sx={{ fontSize: "13.5px", fontWeight: 700, color: INK }}>
                            {classroom.title}
                          </Typography>
                          {classroom.isMyClass ? (
                            <Chip
                              size="small"
                              label="My Class"
                              sx={{
                                height: 18,
                                fontSize: "9px",
                                fontWeight: 800,
                                borderRadius: RADIUS,
                                bgcolor: "#fff7ed",
                                color: ACCENT,
                              }}
                            />
                          ) : null}
                        </Stack>

                        <Typography sx={{ fontSize: "11.5px", color: MUTED, mt: 0.35 }}>
                          {classroom.className}
                          {classroom.sectionName ? ` · Sec ${classroom.sectionName}` : ""}
                        </Typography>

                        <Typography
                          sx={{
                            fontSize: "11px",
                            color: "#475569",
                            mt: 0.35,
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 0.4,
                          }}
                        >
                          <GroupsIcon sx={{ fontSize: 13, color: "#0ea5e9" }} />
                          {classroom.studentCount || 0} students
                        </Typography>

                        <Typography sx={{ fontSize: "11.5px", color: MUTED, mt: 0.3, mb: 1.5 }}>
                          {dateLabel}
                        </Typography>

                        <Button
                          size="small"
                          variant="outlined"
                          disabled={preparingClassroom}
                          onClick={() => handleStartClass(classroom)}
                          sx={{
                            textTransform: "none",
                            fontSize: "12px",
                            fontWeight: 600,
                            borderRadius: RADIUS,
                            px: 2.25,
                            borderColor: "#cbd5e1",
                            color: INK,
                            "&:hover": {
                              borderColor: ACCENT,
                              bgcolor: ACCENT,
                              color: "#fff",
                            },
                          }}
                        >
                          {isStarting ? "Opening..." : classroom.activeSession ? "Resume Class" : "Start Class"}
                        </Button>
                      </CardContent>
                    </Card>
                  </Grid>
                );
              })}
            </Grid>
          )}

          {/* SCHEDULED CLASSES Section */}
          <Typography
            sx={{ fontSize: "11px", fontWeight: 800, color: MUTED, letterSpacing: "0.4px", mb: 1.25 }}
          >
            SCHEDULED CLASSES
          </Typography>

          {myClassroomScheduled.length === 0 ? (
            <Stack alignItems="center" spacing={0.75} sx={{ py: 5, color: MUTED }}>
              <InboxIcon sx={{ fontSize: 40, color: "#cbd5e1" }} />
              <Typography sx={{ fontSize: "12.5px" }}>
                {showAllDates
                  ? "No scheduled classrooms found."
                  : `No classrooms on ${formatDisplayDate(selectedDate)}.`}
              </Typography>
            </Stack>
          ) : (
            <Grid container spacing={1.5}>
              {myClassroomScheduled.map((record) => {
                const d = record.data || {};
                const state = record.sessionState || {};
                const borderColor = state.isLiveNow
                  ? "#ef4444"
                  : state.isExpired
                    ? "#94a3b8"
                    : INDIGO;
                const badgeText = state.isLiveNow ? "LIVE" : state.isExpired ? "EXPIRED" : "SCHEDULED";
                return (
                  <Grid item xs={12} sm={6} md={4} key={record._id}>
                    <Card
                      variant="outlined"
                      onClick={() => handleOpenScheduled(record._id)}
                      sx={{
                        cursor: "pointer",
                        borderRadius: "6px",
                        borderColor: "#e2e8f0",
                        borderLeft: `4px solid ${borderColor}`,
                        transition: "transform .18s ease, box-shadow .18s ease",
                        "&:hover": {
                          transform: "translateY(-2px)",
                          boxShadow: "0 6px 16px rgba(15, 23, 42, 0.08)",
                        },
                      }}
                    >
                      <CardContent sx={{ p: 1.75, "&:last-child": { pb: 1.75 } }}>
                        <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 0.75 }}>
                          <Chip
                            size="small"
                            label={badgeText}
                            sx={{
                              height: 19,
                              fontSize: "9.5px",
                              fontWeight: 800,
                              borderRadius: RADIUS,
                              bgcolor: state.isLiveNow ? "#fee2e2" : state.isExpired ? "#f1f5f9" : "#eef2ff",
                              color: state.isLiveNow ? "#dc2626" : state.isExpired ? MUTED : INDIGO,
                            }}
                          />
                          <Typography sx={{ fontSize: "10.5px", color: MUTED }}>
                            {formatDisplayDate(String(d.startDateTime || "").slice(0, 10))}
                          </Typography>
                        </Stack>
                        <Typography sx={{ fontSize: "13.5px", fontWeight: 700, color: INK }}>
                          {d.meetingName || "-"}
                        </Typography>
                        <Typography sx={{ fontSize: "11.5px", color: MUTED, mt: 0.2 }}>
                          {[d.className, d.sectionNames?.join(", "), d.subjectName].filter(Boolean).join(" · ")}
                        </Typography>
                        <Stack direction="row" spacing={1.5} sx={{ mt: 0.9, color: MUTED }}>
                          <Stack direction="row" spacing={0.4} alignItems="center">
                            <ClockIcon sx={{ fontSize: 13 }} />
                            <Typography sx={{ fontSize: "11px" }}>
                              {formatTimeShort(d.startDateTime)} - {formatTimeShort(d.endDateTime)}
                            </Typography>
                          </Stack>
                          <Stack direction="row" spacing={0.4} alignItems="center">
                            <StaffIcon sx={{ fontSize: 13 }} />
                            <Typography noWrap sx={{ fontSize: "11px" }}>
                              {(d.coordinatorNames || [])[0] || "Teacher"}
                            </Typography>
                          </Stack>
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

      {[
        ["error", error, 4000],
        ["success", success, 3000],
      ].map(([severity, message, duration]) => (
        <Snackbar
          key={severity}
          open={Boolean(message)}
          autoHideDuration={duration}
          onClose={() => dispatch(clearOnlineClassNotice())}
          anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        >
          <Alert
            severity={severity}
            onClose={() => dispatch(clearOnlineClassNotice())}
            variant="filled"
            sx={{ borderRadius: RADIUS, fontSize: "12.5px" }}
          >
            {message}
          </Alert>
        </Snackbar>
      ))}
    </Box>
  );
}
