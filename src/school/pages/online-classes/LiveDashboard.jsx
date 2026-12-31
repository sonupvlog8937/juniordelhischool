import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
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
  Tab,
  Tabs,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import {
  AccessTime as ClockIcon,
  BadgeOutlined as StaffIcon,
  DescriptionOutlined as DocEmptyIcon,
  Refresh as RefreshIcon,
  Search as SearchIcon,
  Sensors as LiveIcon,
} from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import {
  clearOnlineClassNotice,
  clearSessionDetails,
  fetchLiveSessionDetails,
  fetchOnlineClass,
} from "../../../state/onlineClassSlice";
import BroadcastRoomView from "./BroadcastRoomView";

const ACCENT = "#ef5a29";
const INDIGO = "#4f46e5";
const GREEN = "#059669";
const INK = "#1e293b";
const MUTED = "#64748b";
const RADIUS = "3px";
const RESOURCE = "live-dashboard";

const formatUpdatedTime = (isoString) => {
  const date = isoString ? new Date(isoString) : new Date();
  if (Number.isNaN(date.getTime())) return new Date().toLocaleTimeString("en-US");
  return date.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });
};

const formatTimeShort = (value) => {
  if (!value) return "-";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "-";
  return d.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: true }).toLowerCase();
};

const formatDateShort = (value) => {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
};

const pulseSx = {
  width: 7,
  height: 7,
  borderRadius: "50%",
  backgroundColor: "#ef4444",
  animation: "livePulse 1.5s ease-out infinite",
  "@keyframes livePulse": {
    "0%": { boxShadow: "0 0 0 0 rgba(239, 68, 68, 0.55)" },
    "100%": { boxShadow: "0 0 0 7px rgba(239, 68, 68, 0)" },
  },
  "@media (prefers-reduced-motion: reduce)": { animation: "none" },
};

export default function LiveDashboard() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const {
    recordsByResource = {},
    summaryByResource = {},
    loading = false,
    error = null,
    success = null,
  } = useSelector((state) => state.onlineClass || {});

  const records = useMemo(() => recordsByResource[RESOURCE] || [], [recordsByResource]);
  const summary = summaryByResource[RESOURCE] || {};

  const [tab, setTab] = useState("all");
  const [search, setSearch] = useState("");
  const [selectedSessionId, setSelectedSessionId] = useState("");

  useEffect(() => {
    dispatch(fetchOnlineClass(RESOURCE));
  }, [dispatch]);

  const openSession = (id) => {
    setSelectedSessionId(id);
    dispatch(fetchLiveSessionDetails(id));
  };

  const closeSession = () => {
    setSelectedSessionId("");
    dispatch(clearSessionDetails());
    dispatch(fetchOnlineClass(RESOURCE));
  };

  const filteredRecords = useMemo(() => {
    const q = search.trim().toLowerCase();
    return records.filter((record) => {
      const state = record.sessionState || {};
      if (tab === "live" && !state.isLiveNow) return false;
      if (!q) return true;
      const d = record.data || {};
      const coords = Array.isArray(d.coordinatorNames) ? d.coordinatorNames.join(" ") : "";
      return (
        String(d.className || "").toLowerCase().includes(q) ||
        String(d.subjectName || "").toLowerCase().includes(q) ||
        String(d.meetingName || "").toLowerCase().includes(q) ||
        coords.toLowerCase().includes(q)
      );
    });
  }, [records, tab, search]);

  const liveCount = summary.liveCount ?? records.filter((r) => r.sessionState?.isLiveNow).length;
  const activeNowCount = summary.activeNowCount ?? liveCount;
  const updatedLabel = formatUpdatedTime(summary.updatedAt);

  if (selectedSessionId) {
    return <BroadcastRoomView sessionId={selectedSessionId} onBack={closeSession} />;
  }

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
        <Box sx={{ height: 3, background: `linear-gradient(90deg, ${ACCENT}, #f59e0b, ${GREEN}, ${INDIGO})` }} />

        <CardContent sx={{ p: { xs: 2, md: 2.5 } }}>
          {/* Header */}
          <Stack
            direction={{ xs: "column", sm: "row" }}
            justifyContent="space-between"
            alignItems={{ xs: "flex-start", sm: "center" }}
            spacing={1.25}
            sx={{ mb: 1.75 }}
          >
            <Stack direction="row" alignItems="center" spacing={1.25} flexWrap="wrap">
              <Box
                sx={{
                  width: 34,
                  height: 34,
                  display: "grid",
                  placeItems: "center",
                  color: "#fff",
                  borderRadius: RADIUS,
                  background: `linear-gradient(135deg, ${ACCENT}, #dc2626)`,
                }}
              >
                <LiveIcon sx={{ fontSize: 19 }} />
              </Box>
              <Typography sx={{ fontSize: "15px", fontWeight: 800, color: ACCENT, letterSpacing: "0.3px" }}>
                LIVE CLASSES
              </Typography>
              <Chip
                size="small"
                label={`${liveCount} LIVE · ${activeNowCount} ACTIVE NOW`}
                sx={{
                  height: 22,
                  fontSize: "10.5px",
                  fontWeight: 700,
                  borderRadius: RADIUS,
                  bgcolor: liveCount > 0 ? "#fee2e2" : "#f1f5f9",
                  color: liveCount > 0 ? "#dc2626" : MUTED,
                }}
              />
            </Stack>

            <Stack direction="row" alignItems="center" spacing={1}>
              <Typography sx={{ fontSize: "11px", color: "#94a3b8", textTransform: "uppercase" }}>
                {`UPDATED ${updatedLabel}`}
              </Typography>
              <Tooltip title="Refresh now">
                <span>
                  <IconButton
                    size="small"
                    onClick={() => dispatch(fetchOnlineClass(RESOURCE))}
                    disabled={loading}
                    aria-label="Refresh"
                    sx={{
                      borderRadius: RADIUS,
                      border: "1px solid #e2e8f0",
                      color: MUTED,
                      "&:hover": { color: INDIGO, bgcolor: "#eef2ff", borderColor: "#c7d2fe" },
                    }}
                  >
                    <RefreshIcon sx={{ fontSize: 17 }} />
                  </IconButton>
                </span>
              </Tooltip>
              <Button
                variant="contained"
                size="small"
                onClick={() => navigate("/school/online-classes/live-class")}
                sx={{
                  textTransform: "none",
                  fontSize: "12px",
                  fontWeight: 600,
                  borderRadius: RADIUS,
                  bgcolor: ACCENT,
                  boxShadow: "none",
                  "&:hover": { bgcolor: "#d9481a" },
                }}
              >
                + Schedule Class
              </Button>
            </Stack>
          </Stack>

          {/* Tabs & Search */}
          <Stack
            direction={{ xs: "column", sm: "row" }}
            justifyContent="space-between"
            alignItems={{ xs: "stretch", sm: "center" }}
            spacing={1.25}
            sx={{ mb: 2 }}
          >
            <Tabs
              value={tab}
              onChange={(_, v) => setTab(v)}
              sx={{
                minHeight: 34,
                "& .MuiTab-root": { textTransform: "none", fontSize: "12.5px", fontWeight: 600, minHeight: 34 },
                "& .Mui-selected": { color: `${ACCENT} !important` },
                "& .MuiTabs-indicator": { bgcolor: ACCENT },
              }}
            >
              <Tab value="all" label={`All Classes (${records.length})`} />
              <Tab value="live" label={`Live Now (${liveCount})`} />
            </Tabs>

            <TextField
              size="small"
              placeholder="Search by class, subject or meeting name"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              sx={{
                width: { xs: "100%", sm: 320 },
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

          {/* Cards Grid */}
          {loading && records.length === 0 ? (
            <Box sx={{ py: 8, display: "grid", placeItems: "center" }}>
              <CircularProgress size={26} sx={{ color: ACCENT }} />
            </Box>
          ) : filteredRecords.length === 0 ? (
            <Box sx={{ py: 6, textAlign: "center" }}>
              <Stack alignItems="center" spacing={0.75}>
                <DocEmptyIcon sx={{ fontSize: 44, color: "#c7d2fe" }} />
                <Typography sx={{ fontSize: "13px", fontWeight: 600, color: INK }}>
                  {search.trim()
                    ? "No class matches your search"
                    : tab === "live"
                      ? "No class is running right now"
                      : "No online classes scheduled"}
                </Typography>
                <Typography sx={{ fontSize: "12px", color: MUTED }}>
                  Click any live or scheduled class card to open its classroom, student list, and controls.
                </Typography>
              </Stack>
            </Box>
          ) : (
            <Grid container spacing={1.75}>
              {filteredRecords.map((record) => {
                const d = record.data || {};
                const state = record.sessionState || {};
                const borderColor = state.isLiveNow
                  ? "#ef4444"
                  : state.isExpired
                    ? "#94a3b8"
                    : INDIGO;
                const badgeText = state.isLiveNow ? "LIVE" : state.isExpired ? "EXPIRED" : "UPCOMING";
                const coordinatorText = Array.isArray(d.coordinatorNames) && d.coordinatorNames.length
                  ? d.coordinatorNames.map((n) => (n.includes("|") ? n.split("|").slice(1).join("|").trim() : n)).join(", ")
                  : "-";
                const sectionText = Array.isArray(d.sectionNames) && d.sectionNames.length
                  ? d.sectionNames.join(", ")
                  : "";

                return (
                  <Grid item xs={12} sm={6} md={4} key={record._id}>
                    <Card
                      variant="outlined"
                      onClick={() => openSession(record._id)}
                      sx={{
                        height: "100%",
                        cursor: "pointer",
                        borderRadius: "6px",
                        borderColor: "#e2e8f0",
                        borderLeft: `4px solid ${borderColor}`,
                        transition: "box-shadow .18s ease, transform .18s ease",
                        "&:hover": {
                          boxShadow: "0 8px 20px rgba(15, 23, 42, 0.09)",
                          transform: "translateY(-2px)",
                        },
                      }}
                    >
                      <CardContent sx={{ p: 1.75, "&:last-child": { pb: 1.75 } }}>
                        <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
                          <Stack
                            direction="row"
                            alignItems="center"
                            spacing={0.65}
                            sx={{
                              px: 0.85,
                              py: 0.15,
                              borderRadius: RADIUS,
                              bgcolor: state.isLiveNow ? "#fee2e2" : state.isExpired ? "#f1f5f9" : "#eef2ff",
                            }}
                          >
                            {state.isLiveNow ? <Box sx={pulseSx} /> : null}
                            <Typography
                              sx={{
                                fontSize: "10px",
                                fontWeight: 800,
                                color: state.isLiveNow ? "#dc2626" : state.isExpired ? MUTED : INDIGO,
                                letterSpacing: "0.4px",
                              }}
                            >
                              {badgeText}
                            </Typography>
                          </Stack>
                          <Typography sx={{ fontSize: "10.5px", color: MUTED }}>
                            {formatDateShort(d.startDateTime)}
                          </Typography>
                        </Stack>

                        <Typography sx={{ fontSize: "14px", fontWeight: 800, color: INK }}>
                          {d.meetingName || "-"}
                        </Typography>
                        <Typography sx={{ fontSize: "11.5px", color: MUTED, mt: 0.25 }}>
                          {[d.className, sectionText, d.subjectName].filter(Boolean).join(" · ")}
                        </Typography>

                        <Stack direction="row" spacing={0.6} alignItems="center" sx={{ mt: 1.1, color: MUTED }}>
                          <ClockIcon sx={{ fontSize: 13 }} />
                          <Typography sx={{ fontSize: "11.5px" }}>
                            {formatTimeShort(d.startDateTime)} - {formatTimeShort(d.endDateTime)}
                          </Typography>
                        </Stack>
                        <Stack direction="row" spacing={0.6} alignItems="center" sx={{ mt: 0.4, color: MUTED }}>
                          <StaffIcon sx={{ fontSize: 13 }} />
                          <Typography noWrap sx={{ fontSize: "11.5px", textTransform: "uppercase" }}>
                            {coordinatorText}
                          </Typography>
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
