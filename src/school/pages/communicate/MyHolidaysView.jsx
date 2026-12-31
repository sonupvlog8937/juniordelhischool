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
  Grid,
  IconButton,
  InputAdornment,
  MenuItem,
  Select,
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
  Tooltip,
  Typography,
} from "@mui/material";
import { alpha } from "@mui/material/styles";
import {
  BeachAccessOutlined,
  CalendarMonthOutlined,
  CelebrationOutlined,
  EventAvailableOutlined,
  FilterAltOffOutlined,
  GridViewOutlined,
  InboxOutlined,
  Refresh,
  Search,
  TableRowsOutlined,
  TodayOutlined,
} from "@mui/icons-material";
import { baseUrl } from "../../../environment";

const MONTH_COLORS = ["#059669", "#0284c7", "#4f46e5", "#db2777", "#ea580c", "#7c3aed", "#0d9488", "#d97706"];

const PHASE_META = {
  ongoing: { label: "Ongoing", color: "#059669", bg: "#ecfdf5", border: "#a7f3d0" },
  upcoming: { label: "Upcoming", color: "#0284c7", bg: "#f0f9ff", border: "#bae6fd" },
  past: { label: "Past", color: "#64748b", bg: "#f1f5f9", border: "#cbd5e1" },
};

const fmtDate = (iso) => {
  if (!iso) return "-";
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return "-";
  return dt.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
};

const fmtDayMonth = (iso) => {
  if (!iso) return { day: "--", month: "---", weekday: "" };
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return { day: "--", month: "---", weekday: "" };
  return {
    day: String(dt.getDate()).padStart(2, "0"),
    month: dt.toLocaleDateString("en-IN", { month: "short" }).toUpperCase(),
    weekday: dt.toLocaleDateString("en-IN", { weekday: "short" }),
  };
};

const phaseBadgeText = (h) => {
  if (h.phase === "ongoing") return "Ongoing";
  if (h.phase === "past") return "Past";
  if (h.daysUntil === 1) return "Tomorrow";
  if (typeof h.daysUntil === "number" && h.daysUntil > 1) return `In ${h.daysUntil} days`;
  return "Upcoming";
};

export default function MyHolidaysView() {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [payload, setPayload] = useState(null);
  const [phaseFilter, setPhaseFilter] = useState("all");
  const [monthFilter, setMonthFilter] = useState("all");
  const [searchText, setSearchText] = useState("");
  const [viewMode, setViewMode] = useState("cards");

  const loadHolidays = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(`${baseUrl}/communicate/my-holidays`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (res.data?.success && res.data?.data) {
        setPayload(res.data.data);
      } else {
        setError(res.data?.message || "Unable to load holiday calendar.");
      }
    } catch (err) {
      setError(err?.response?.data?.message || "Unable to load holiday calendar right now.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadHolidays();
  }, [loadHolidays]);

  const summary = useMemo(() => payload?.summary || {}, [payload]);
  const allHolidays = useMemo(() => (Array.isArray(payload?.holidays) ? payload.holidays : []), [payload]);
  const months = useMemo(() => (Array.isArray(payload?.months) ? payload.months : []), [payload]);
  const nextHoliday = summary.nextHoliday || null;

  const filteredHolidays = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    return allHolidays.filter((h) => {
      if (phaseFilter !== "all" && h.phase !== phaseFilter) return false;
      if (monthFilter !== "all" && h.monthKey !== monthFilter) return false;
      if (q) {
        const hay = `${h.title || ""} ${h.description || ""} ${h.monthLabel || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [allHolidays, phaseFilter, monthFilter, searchText]);

  const groupedByMonth = useMemo(() => {
    const map = new Map();
    filteredHolidays.forEach((h) => {
      if (!map.has(h.monthKey)) {
        map.set(h.monthKey, { key: h.monthKey, label: h.monthLabel, items: [] });
      }
      map.get(h.monthKey).items.push(h);
    });
    return Array.from(map.values());
  }, [filteredHolidays]);

  const hasFilter = phaseFilter !== "all" || monthFilter !== "all" || Boolean(searchText.trim());

  const resetFilters = () => {
    setPhaseFilter("all");
    setMonthFilter("all");
    setSearchText("");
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
          background: "linear-gradient(120deg, #059669 0%, #0284c7 52%, #4f46e5 100%)",
          boxShadow: "0 10px 26px rgba(2,132,199,0.24)",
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
            bgcolor: "rgba(251,191,36,0.2)",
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
                <BeachAccessOutlined sx={{ fontSize: 20, color: "#fff" }} />
              </Box>
              <Typography sx={{ fontSize: { xs: "1.25rem", sm: "1.5rem" }, fontWeight: 800, letterSpacing: "-0.02em" }}>
                Holiday Calendar
              </Typography>
              <Chip
                size="small"
                label={`${summary.total || 0} holiday${summary.total === 1 ? "" : "s"}`}
                sx={{
                  borderRadius: "4px",
                  bgcolor: "rgba(255,255,255,0.22)",
                  border: "1px solid rgba(255,255,255,0.35)",
                  color: "#fff",
                  fontWeight: 700,
                  height: 22,
                }}
              />
              {nextHoliday && (
                <Chip
                  size="small"
                  label={`Next: ${nextHoliday.title} (${fmtDate(nextHoliday.fromDate)})`}
                  sx={{
                    borderRadius: "4px",
                    bgcolor: "rgba(15,23,42,0.28)",
                    border: "1px solid rgba(255,255,255,0.3)",
                    color: "#fff",
                    fontWeight: 700,
                    height: 22,
                  }}
                />
              )}
            </Stack>
            <Typography sx={{ fontSize: "0.86rem", color: "rgba(255,255,255,0.92)", maxWidth: 640 }}>
              Plan ahead with the official school holiday list, festival breaks, and vacation schedule synced live from school records.
            </Typography>
          </Box>

          <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
            <Button
              size="small"
              variant="contained"
              startIcon={<CelebrationOutlined />}
              onClick={() => navigate("/school/communicate/events")}
              sx={{
                borderRadius: "4px",
                textTransform: "none",
                fontWeight: 700,
                bgcolor: "#ffffff",
                color: "#0284c7",
                "&:hover": { bgcolor: "#f0f9ff" },
              }}
            >
              School Events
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
            <Tooltip title="Refresh Holidays">
              <IconButton
                size="small"
                onClick={loadHolidays}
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
            <Button color="inherit" size="small" onClick={loadHolidays}>
              Retry
            </Button>
          }
        >
          {error}
        </Alert>
      )}

      {loading ? (
        <Box sx={{ py: 10, display: "flex", flexDirection: "column", alignItems: "center", gap: 1.5 }}>
          <CircularProgress size={34} sx={{ color: "#0284c7" }} />
          <Typography sx={{ color: "#64748b", fontWeight: 600, fontSize: "0.9rem" }}>
            Loading Holiday Calendar...
          </Typography>
        </Box>
      ) : (
        <>
          {/* 4 Clickable Colorful KPI Cards */}
          <Grid container spacing={2} sx={{ mb: 2.5 }}>
            {[
              {
                key: "all",
                label: "Total Holidays",
                value: summary.total || 0,
                color: "#4f46e5",
                bg: "#eef2ff",
                border: "#c7d2fe",
                icon: <BeachAccessOutlined sx={{ fontSize: 22, color: "#4f46e5" }} />,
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
                key: "ongoing",
                label: "Ongoing Now",
                value: summary.ongoing || 0,
                color: "#059669",
                bg: "#ecfdf5",
                border: "#a7f3d0",
                icon: <EventAvailableOutlined sx={{ fontSize: 22, color: "#059669" }} />,
              },
              {
                key: "days",
                label: "Total Days Off",
                value: summary.totalDays || 0,
                color: "#ea580c",
                bg: "#fff7ed",
                border: "#fed7aa",
                icon: <TodayOutlined sx={{ fontSize: 22, color: "#ea580c" }} />,
              },
            ].map((kpi) => {
              const selectable = kpi.key !== "days";
              const active = selectable && phaseFilter === kpi.key;
              return (
                <Grid item xs={6} md={3} key={kpi.key}>
                  <Card
                    onClick={() => {
                      if (selectable) setPhaseFilter((prev) => (prev === kpi.key ? "all" : kpi.key));
                    }}
                    sx={{
                      borderRadius: "6px",
                      cursor: selectable ? "pointer" : "default",
                      border: active ? `2px solid ${kpi.color}` : `1px solid ${kpi.border}`,
                      borderLeft: `4px solid ${kpi.color}`,
                      bgcolor: kpi.bg,
                      boxShadow: "0 2px 10px rgba(15,23,42,0.04)",
                      transition: "all 0.16s ease",
                      "&:hover": selectable ? { transform: "translateY(-1px)" } : undefined,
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

          {/* Main Holiday Calendar Card */}
          <Card
            sx={{
              borderRadius: "6px",
              border: "1px solid #e2e8f0",
              borderTop: "3px solid #ea580c",
              boxShadow: "0 4px 18px rgba(15,23,42,0.05)",
            }}
          >
            <CardContent sx={{ p: { xs: 1.75, sm: 2.5 } }}>
              {/* Header */}
              <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 2 }}>
                <Stack direction="row" spacing={1} alignItems="center">
                  <CalendarMonthOutlined sx={{ color: "#ea580c", fontSize: 22 }} />
                  <Typography sx={{ fontSize: "1.05rem", fontWeight: 800, color: "#0f172a" }}>
                    Holiday Calendar
                  </Typography>
                </Stack>
                <Typography sx={{ fontSize: "0.82rem", fontWeight: 600, color: "#64748b" }}>
                  {filteredHolidays.length} {filteredHolidays.length === 1 ? "holiday" : "holidays"} total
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
                    { key: "upcoming", label: "Upcoming", color: "#0284c7" },
                    { key: "ongoing", label: "Ongoing", color: "#059669" },
                    { key: "past", label: "Past", color: "#64748b" },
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
                    placeholder="Search holiday..."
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
                      minWidth: { sm: 200 },
                      bgcolor: "#fff",
                      "& .MuiOutlinedInput-root": { borderRadius: "4px", fontSize: "0.82rem" },
                    }}
                  />
                  {months.length > 0 && (
                    <Select
                      size="small"
                      value={monthFilter}
                      onChange={(e) => setMonthFilter(e.target.value)}
                      sx={{
                        minWidth: 145,
                        borderRadius: "4px",
                        fontSize: "0.82rem",
                        fontWeight: 600,
                        bgcolor: "#fff",
                      }}
                    >
                      <MenuItem value="all">All Months</MenuItem>
                      {months.map((m) => (
                        <MenuItem key={m.key} value={m.key}>
                          {m.label}
                        </MenuItem>
                      ))}
                    </Select>
                  )}
                  <ToggleButtonGroup
                    size="small"
                    exclusive
                    value={viewMode}
                    onChange={(_, val) => {
                      if (val) setViewMode(val);
                    }}
                    sx={{ bgcolor: "#fff" }}
                  >
                    <ToggleButton value="cards" sx={{ borderRadius: "4px", px: 1.25 }}>
                      <GridViewOutlined fontSize="small" />
                    </ToggleButton>
                    <ToggleButton value="table" sx={{ borderRadius: "4px", px: 1.25 }}>
                      <TableRowsOutlined fontSize="small" />
                    </ToggleButton>
                  </ToggleButtonGroup>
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

              {/* Empty State OR Grouped Cards / Table */}
              {filteredHolidays.length === 0 ? (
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
                    No holidays listed
                  </Typography>
                  <Typography sx={{ fontSize: "0.8rem", color: "#64748b", mt: 0.4 }}>
                    {hasFilter
                      ? "No holidays match your current filters."
                      : "Official school holidays will appear here once published by the school."}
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
              ) : viewMode === "cards" ? (
                <Stack spacing={2.5}>
                  {groupedByMonth.map((group, gIdx) => {
                    const mColor = MONTH_COLORS[gIdx % MONTH_COLORS.length];
                    return (
                      <Box key={group.key}>
                        <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1.25 }}>
                          <Box sx={{ width: 10, height: 10, borderRadius: "2px", bgcolor: mColor }} />
                          <Typography sx={{ fontSize: "0.92rem", fontWeight: 800, color: "#0f172a" }}>
                            {group.label}
                          </Typography>
                          <Chip
                            size="small"
                            label={`${group.items.length} holiday${group.items.length === 1 ? "" : "s"}`}
                            sx={{
                              borderRadius: "4px",
                              height: 20,
                              fontSize: "0.68rem",
                              fontWeight: 700,
                              bgcolor: alpha(mColor, 0.12),
                              color: mColor,
                            }}
                          />
                        </Stack>

                        <Grid container spacing={1.5}>
                          {group.items.map((h) => {
                            const dm = fmtDayMonth(h.fromDate);
                            const pm = PHASE_META[h.phase] || PHASE_META.upcoming;
                            const sameDay = fmtDate(h.fromDate) === fmtDate(h.toDate);
                            return (
                              <Grid item xs={12} sm={6} lg={4} key={h._id}>
                                <Box
                                  sx={{
                                    p: 1.5,
                                    height: "100%",
                                    borderRadius: "4px",
                                    bgcolor: "#fff",
                                    border: "1px solid #e2e8f0",
                                    borderLeft: `4px solid ${mColor}`,
                                    display: "flex",
                                    gap: 1.5,
                                    transition: "all 0.16s ease",
                                    "&:hover": {
                                      borderColor: alpha(mColor, 0.55),
                                      bgcolor: alpha(mColor, 0.02),
                                    },
                                  }}
                                >
                                  <Box
                                    sx={{
                                      minWidth: 54,
                                      height: 60,
                                      borderRadius: "4px",
                                      bgcolor: alpha(mColor, 0.1),
                                      border: `1px solid ${alpha(mColor, 0.3)}`,
                                      display: "flex",
                                      flexDirection: "column",
                                      alignItems: "center",
                                      justifyContent: "center",
                                      flexShrink: 0,
                                    }}
                                  >
                                    <Typography sx={{ fontSize: "1.1rem", fontWeight: 800, color: mColor, lineHeight: 1 }}>
                                      {dm.day}
                                    </Typography>
                                    <Typography sx={{ fontSize: "0.62rem", fontWeight: 800, color: "#334155", mt: 0.2 }}>
                                      {dm.month}
                                    </Typography>
                                    <Typography sx={{ fontSize: "0.6rem", color: "#64748b", fontWeight: 600 }}>
                                      {dm.weekday}
                                    </Typography>
                                  </Box>

                                  <Box sx={{ minWidth: 0, flex: 1 }}>
                                    <Stack direction="row" spacing={0.6} alignItems="center" flexWrap="wrap" useFlexGap sx={{ mb: 0.4 }}>
                                      <Chip
                                        size="small"
                                        label={phaseBadgeText(h)}
                                        sx={{
                                          borderRadius: "4px",
                                          height: 19,
                                          fontSize: "0.66rem",
                                          fontWeight: 700,
                                          bgcolor: pm.bg,
                                          color: pm.color,
                                          border: `1px solid ${pm.border}`,
                                        }}
                                      />
                                      <Chip
                                        size="small"
                                        label={`${h.noOfDays} day${h.noOfDays === 1 ? "" : "s"}`}
                                        sx={{
                                          borderRadius: "4px",
                                          height: 19,
                                          fontSize: "0.66rem",
                                          fontWeight: 700,
                                          bgcolor: "#f1f5f9",
                                          color: "#334155",
                                        }}
                                      />
                                    </Stack>

                                    <Typography sx={{ fontSize: "0.9rem", fontWeight: 800, color: "#0f172a", lineHeight: 1.25 }}>
                                      {h.title}
                                    </Typography>
                                    <Typography sx={{ fontSize: "0.74rem", color: "#64748b", mt: 0.3, fontWeight: 500 }}>
                                      {sameDay ? fmtDate(h.fromDate) : `${fmtDate(h.fromDate)} – ${fmtDate(h.toDate)}`}
                                    </Typography>
                                    {h.description && (
                                      <Typography sx={{ fontSize: "0.76rem", color: "#475569", mt: 0.5, lineHeight: 1.4 }}>
                                        {h.description}
                                      </Typography>
                                    )}
                                  </Box>
                                </Box>
                              </Grid>
                            );
                          })}
                        </Grid>
                      </Box>
                    );
                  })}
                </Stack>
              ) : (
                <TableContainer sx={{ borderRadius: "4px", border: "1px solid #e2e8f0", overflowX: "auto" }}>
                  <Table size="small" sx={{ minWidth: 680 }}>
                    <TableHead>
                      <TableRow
                        sx={{
                          background: "linear-gradient(90deg, #059669 0%, #0284c7 52%, #4f46e5 100%)",
                          "& th": {
                            color: "#fff",
                            fontWeight: 700,
                            fontSize: "0.76rem",
                            textTransform: "uppercase",
                            letterSpacing: "0.04em",
                            py: 1.25,
                            borderBottom: "none",
                          },
                        }}
                      >
                        <TableCell>Holiday</TableCell>
                        <TableCell>From Date</TableCell>
                        <TableCell>To Date</TableCell>
                        <TableCell align="center">Days</TableCell>
                        <TableCell align="center">Status</TableCell>
                        <TableCell>Description</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {filteredHolidays.map((h, idx) => {
                        const pm = PHASE_META[h.phase] || PHASE_META.upcoming;
                        return (
                          <TableRow key={h._id} sx={{ bgcolor: idx % 2 === 1 ? "#f8fafc" : "#fff" }}>
                            <TableCell sx={{ fontWeight: 700, fontSize: "0.82rem", color: "#0f172a" }}>{h.title}</TableCell>
                            <TableCell sx={{ fontSize: "0.8rem", color: "#334155" }}>{fmtDate(h.fromDate)}</TableCell>
                            <TableCell sx={{ fontSize: "0.8rem", color: "#334155" }}>{fmtDate(h.toDate)}</TableCell>
                            <TableCell align="center">
                              <Chip size="small" label={h.noOfDays} sx={{ borderRadius: "4px", height: 20, fontSize: "0.72rem", fontWeight: 700, bgcolor: "#eef2ff", color: "#4338ca" }} />
                            </TableCell>
                            <TableCell align="center">
                              <Chip
                                size="small"
                                label={phaseBadgeText(h)}
                                sx={{
                                  borderRadius: "4px",
                                  height: 20,
                                  fontSize: "0.7rem",
                                  fontWeight: 700,
                                  bgcolor: pm.bg,
                                  color: pm.color,
                                  border: `1px solid ${pm.border}`,
                                }}
                              />
                            </TableCell>
                            <TableCell sx={{ fontSize: "0.8rem", color: "#475569" }}>{h.description || "-"}</TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}
            </CardContent>
          </Card>
        </>
      )}
    </Box>
  );
}
