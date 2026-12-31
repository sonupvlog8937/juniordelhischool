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
  Link,
  MenuItem,
  Select,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import { alpha } from "@mui/material/styles";
import {
  AnnouncementOutlined,
  AttachFileOutlined,
  CampaignOutlined,
  Close,
  EventOutlined,
  FilterAltOffOutlined,
  ForumOutlined,
  InboxOutlined,
  MenuBookOutlined,
  NotificationsActiveOutlined,
  OpenInNewOutlined,
  Refresh,
  Search,
} from "@mui/icons-material";
import { baseUrl } from "../../../environment";

const CATEGORY_META = {
  circular: {
    label: "Circular",
    color: "#4f46e5",
    bg: "#eef2ff",
    border: "#c7d2fe",
    icon: CampaignOutlined,
  },
  notice: {
    label: "Notice",
    color: "#ea580c",
    bg: "#fff7ed",
    border: "#fed7aa",
    icon: NotificationsActiveOutlined,
  },
  direct: {
    label: "Direct Message",
    color: "#db2777",
    bg: "#fdf2f8",
    border: "#fbcfe8",
    icon: ForumOutlined,
  },
  group: {
    label: "Group Message",
    color: "#0284c7",
    bg: "#f0f9ff",
    border: "#bae6fd",
    icon: ForumOutlined,
  },
  announcement: {
    label: "Announcement",
    color: "#059669",
    bg: "#ecfdf5",
    border: "#a7f3d0",
    icon: AnnouncementOutlined,
  },
};

const FILTER_CHIPS = [
  { key: "all", label: "All", color: "#334155" },
  { key: "circular", label: "Circulars", color: "#4f46e5" },
  { key: "notice", label: "Notices", color: "#ea580c" },
  { key: "direct_group", label: "Direct & Group", color: "#db2777" },
  { key: "announcement", label: "Announcements", color: "#059669" },
];

const fmtDate = (value) => {
  if (!value) return "";
  const dt = new Date(value);
  if (Number.isNaN(dt.getTime())) return "";
  return dt.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
};

const getPeriodStatus = (fromDate, toDate) => {
  const parse = (val) => {
    if (!val) return null;
    const raw = String(val).slice(0, 10);
    const parts = raw.split("-").map(Number);
    if (parts.length === 3 && parts.every((n) => Number.isFinite(n))) {
      return new Date(parts[0], parts[1] - 1, parts[2]);
    }
    const dt = new Date(val);
    if (Number.isNaN(dt.getTime())) return null;
    dt.setHours(0, 0, 0, 0);
    return dt;
  };
  const from = parse(fromDate);
  const to = parse(toDate);
  if (!from && !to) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  if (to && today > to) return { key: "expired", label: "Expired", color: "#64748b", bg: "#f1f5f9", border: "#cbd5e1" };
  if (from && today < from) return { key: "upcoming", label: "Upcoming", color: "#0284c7", bg: "#f0f9ff", border: "#bae6fd" };
  return { key: "running", label: "Running", color: "#059669", bg: "#ecfdf5", border: "#a7f3d0" };
};

export default function MyNotificationsView() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [payload, setPayload] = useState(null);
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [periodFilter, setPeriodFilter] = useState("all");
  const [searchText, setSearchText] = useState("");
  const [activeItem, setActiveItem] = useState(null);

  const loadNotifications = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(`${baseUrl}/communicate/my-notifications`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (res.data?.success && res.data?.data) {
        setPayload(res.data.data);
      } else {
        setError(res.data?.message || "Unable to load notifications.");
      }
    } catch (err) {
      setError(err?.response?.data?.message || "Unable to load notifications right now.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  const student = useMemo(() => payload?.student || {}, [payload]);
  const summary = useMemo(() => payload?.summary || {}, [payload]);
  const allItems = useMemo(() => (Array.isArray(payload?.items) ? payload.items : []), [payload]);

  const filteredItems = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    return allItems.filter((item) => {
      if (categoryFilter === "direct_group") {
        if (item.category !== "direct" && item.category !== "group") return false;
      } else if (categoryFilter !== "all" && item.category !== categoryFilter) {
        return false;
      }
      if (periodFilter !== "all") {
        const ps = getPeriodStatus(item.fromDate, item.toDate);
        if (!ps || ps.key !== periodFilter) return false;
      }
      if (q) {
        const hay = `${item.title || ""} ${item.message || ""} ${item.categoryLabel || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [allItems, categoryFilter, periodFilter, searchText]);

  const hasActiveFilter = categoryFilter !== "all" || periodFilter !== "all" || Boolean(searchText.trim());
  const classSectionLabel = [student.className, student.section].filter(Boolean).join(" ");

  const resetFilters = () => {
    setCategoryFilter("all");
    setPeriodFilter("all");
    setSearchText("");
  };

  const activeMeta = activeItem ? CATEGORY_META[activeItem.category] || CATEGORY_META.circular : null;
  const activePeriod = activeItem ? getPeriodStatus(activeItem.fromDate, activeItem.toDate) : null;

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
          background: "linear-gradient(120deg, #ea580c 0%, #db2777 50%, #4f46e5 100%)",
          boxShadow: "0 10px 26px rgba(219,39,119,0.22)",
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
                <NotificationsActiveOutlined sx={{ fontSize: 20, color: "#fff" }} />
              </Box>
              <Typography sx={{ fontSize: { xs: "1.25rem", sm: "1.5rem" }, fontWeight: 800, letterSpacing: "-0.02em" }}>
                Notifications &amp; Circulars
              </Typography>
              <Chip
                size="small"
                label={`${summary.total || 0} notice${summary.total === 1 ? "" : "s"}`}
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
            <Typography sx={{ fontSize: "0.86rem", color: "rgba(255,255,255,0.9)", maxWidth: 640 }}>
              Stay updated with all school circulars, notices, direct messages, group broadcasts, and announcements.
            </Typography>
          </Box>

          <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
            <Button
              size="small"
              variant="contained"
              startIcon={<MenuBookOutlined />}
              onClick={() => navigate("/school/communicate/homework")}
              sx={{
                borderRadius: "4px",
                textTransform: "none",
                fontWeight: 700,
                bgcolor: "#ffffff",
                color: "#db2777",
                "&:hover": { bgcolor: "#fdf2f8" },
              }}
            >
              Homework
            </Button>
            <Button
              size="small"
              variant="outlined"
              startIcon={<EventOutlined />}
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
              Events
            </Button>
            <Tooltip title="Refresh Notifications">
              <IconButton
                size="small"
                onClick={loadNotifications}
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
            <Button color="inherit" size="small" onClick={loadNotifications}>
              Retry
            </Button>
          }
        >
          {error}
        </Alert>
      )}

      {loading ? (
        <Box sx={{ py: 10, display: "flex", flexDirection: "column", alignItems: "center", gap: 1.5 }}>
          <CircularProgress size={34} sx={{ color: "#db2777" }} />
          <Typography sx={{ color: "#64748b", fontWeight: 600, fontSize: "0.9rem" }}>
            Loading your Notifications &amp; Circulars...
          </Typography>
        </Box>
      ) : (
        <>
          {/* 4-Card Colorful KPI Strip */}
          <Grid container spacing={2} sx={{ mb: 2.5 }}>
            {[
              {
                label: "Total Notices",
                value: String(summary.total || 0).padStart(2, "0"),
                color: "#ea580c",
                bg: "#fff7ed",
                border: "#fed7aa",
                icon: <NotificationsActiveOutlined sx={{ fontSize: 22, color: "#ea580c" }} />,
              },
              {
                label: "Circulars",
                value: String(summary.circulars || 0).padStart(2, "0"),
                color: "#4f46e5",
                bg: "#eef2ff",
                border: "#c7d2fe",
                icon: <CampaignOutlined sx={{ fontSize: 22, color: "#4f46e5" }} />,
              },
              {
                label: "Notices & Alerts",
                value: String(summary.notices || 0).padStart(2, "0"),
                color: "#db2777",
                bg: "#fdf2f8",
                border: "#fbcfe8",
                icon: <ForumOutlined sx={{ fontSize: 22, color: "#db2777" }} />,
              },
              {
                label: "With Attachments",
                value: String(summary.withAttachments || 0).padStart(2, "0"),
                color: "#059669",
                bg: "#ecfdf5",
                border: "#a7f3d0",
                icon: <AttachFileOutlined sx={{ fontSize: 22, color: "#059669" }} />,
              },
            ].map((kpi) => (
              <Grid item xs={6} md={3} key={kpi.label}>
                <Card
                  sx={{
                    borderRadius: "6px",
                    border: `1px solid ${kpi.border}`,
                    borderLeft: `4px solid ${kpi.color}`,
                    bgcolor: kpi.bg,
                    boxShadow: "0 2px 10px rgba(15,23,42,0.04)",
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
                          {kpi.value}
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
            ))}
          </Grid>

          {/* Main Notifications & Circulars Card */}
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
              <Stack
                direction="row"
                alignItems="center"
                justifyContent="space-between"
                spacing={1}
                sx={{ mb: 2 }}
              >
                <Stack direction="row" spacing={1} alignItems="center">
                  <NotificationsActiveOutlined sx={{ color: "#ea580c", fontSize: 22 }} />
                  <Typography sx={{ fontSize: "1.05rem", fontWeight: 800, color: "#0f172a" }}>
                    Notifications &amp; Circulars
                  </Typography>
                </Stack>
                <Typography sx={{ fontSize: "0.82rem", fontWeight: 600, color: "#64748b" }}>
                  {filteredItems.length} {filteredItems.length === 1 ? "notice" : "notices"}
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
                  {FILTER_CHIPS.map((fc) => {
                    const active = categoryFilter === fc.key;
                    return (
                      <Chip
                        key={fc.key}
                        size="small"
                        label={fc.label}
                        clickable
                        onClick={() => setCategoryFilter(fc.key)}
                        sx={{
                          borderRadius: "4px",
                          fontWeight: 700,
                          fontSize: "0.75rem",
                          height: 28,
                          bgcolor: active ? fc.color : "#fff",
                          color: active ? "#fff" : "#334155",
                          border: `1px solid ${active ? fc.color : "#cbd5e1"}`,
                          "&:hover": {
                            bgcolor: active ? fc.color : alpha(fc.color, 0.08),
                          },
                        }}
                      />
                    );
                  })}
                </Stack>

                <Stack direction={{ xs: "column", sm: "row" }} spacing={1} alignItems={{ xs: "stretch", sm: "center" }}>
                  <TextField
                    size="small"
                    placeholder="Search notifications, circulars..."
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
                      "& .MuiOutlinedInput-root": {
                        borderRadius: "4px",
                        fontSize: "0.82rem",
                      },
                    }}
                  />
                  <Select
                    size="small"
                    value={periodFilter}
                    onChange={(e) => setPeriodFilter(e.target.value)}
                    sx={{
                      minWidth: 126,
                      borderRadius: "4px",
                      fontSize: "0.82rem",
                      fontWeight: 600,
                      bgcolor: "#fff",
                    }}
                  >
                    <MenuItem value="all">All Periods</MenuItem>
                    <MenuItem value="running">Running</MenuItem>
                    <MenuItem value="upcoming">Upcoming</MenuItem>
                    <MenuItem value="expired">Expired</MenuItem>
                  </Select>
                  {hasActiveFilter && (
                    <Button
                      size="small"
                      variant="outlined"
                      startIcon={<FilterAltOffOutlined />}
                      onClick={resetFilters}
                      sx={{
                        borderRadius: "4px",
                        textTransform: "none",
                        fontWeight: 700,
                        borderColor: "#cbd5e1",
                        color: "#475569",
                      }}
                    >
                      Reset
                    </Button>
                  )}
                </Stack>
              </Stack>

              {/* Empty State OR Feed List */}
              {filteredItems.length === 0 ? (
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
                    No notifications
                  </Typography>
                  <Typography sx={{ fontSize: "0.8rem", color: "#64748b", mt: 0.4 }}>
                    {hasActiveFilter
                      ? "No notifications match your current filters."
                      : "New school circulars, notices, and alerts will appear here automatically."}
                  </Typography>
                  {hasActiveFilter && (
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
                <Stack spacing={1.5}>
                  {filteredItems.map((item) => {
                    const meta = CATEGORY_META[item.category] || CATEGORY_META.circular;
                    const IconComp = meta.icon;
                    const ps = getPeriodStatus(item.fromDate, item.toDate);
                    const dateLabel = fmtDate(item.date || item.createdAt);
                    const rangeLabel =
                      item.fromDate && item.toDate
                        ? `${fmtDate(item.fromDate)} – ${fmtDate(item.toDate)}`
                        : item.fromDate
                          ? fmtDate(item.fromDate)
                          : "";

                    return (
                      <Box
                        key={item._id}
                        sx={{
                          p: { xs: 1.5, sm: 2 },
                          borderRadius: "4px",
                          bgcolor: "#fff",
                          border: "1px solid #e2e8f0",
                          borderLeft: `4px solid ${meta.color}`,
                          transition: "all 0.16s ease",
                          "&:hover": {
                            borderColor: alpha(meta.color, 0.55),
                            bgcolor: alpha(meta.color, 0.02),
                            boxShadow: `0 4px 14px ${alpha(meta.color, 0.09)}`,
                          },
                        }}
                      >
                        <Stack
                          direction={{ xs: "column", sm: "row" }}
                          spacing={1.25}
                          justifyContent="space-between"
                          alignItems={{ xs: "flex-start", sm: "center" }}
                        >
                          <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
                            <Chip
                              size="small"
                              icon={<IconComp sx={{ fontSize: "14px !important", color: `${meta.color} !important` }} />}
                              label={item.categoryLabel || meta.label}
                              sx={{
                                borderRadius: "4px",
                                height: 22,
                                fontSize: "0.7rem",
                                fontWeight: 700,
                                bgcolor: meta.bg,
                                color: meta.color,
                                border: `1px solid ${meta.border}`,
                              }}
                            />
                            {ps && (
                              <Chip
                                size="small"
                                label={ps.label}
                                sx={{
                                  borderRadius: "4px",
                                  height: 22,
                                  fontSize: "0.68rem",
                                  fontWeight: 700,
                                  bgcolor: ps.bg,
                                  color: ps.color,
                                  border: `1px solid ${ps.border}`,
                                }}
                              />
                            )}
                            {item.classNames?.length > 0 && (
                              <Chip
                                size="small"
                                label={`Class: ${item.classNames.join(", ")}`}
                                sx={{
                                  borderRadius: "4px",
                                  height: 22,
                                  fontSize: "0.68rem",
                                  fontWeight: 600,
                                  bgcolor: "#f1f5f9",
                                  color: "#334155",
                                }}
                              />
                            )}
                          </Stack>
                          <Typography sx={{ fontSize: "0.75rem", fontWeight: 600, color: "#64748b" }}>
                            {rangeLabel || dateLabel}
                          </Typography>
                        </Stack>

                        <Typography sx={{ fontSize: "0.96rem", fontWeight: 800, color: "#0f172a", mt: 1 }}>
                          {item.title}
                        </Typography>

                        {item.message && (
                          <Typography
                            sx={{
                              fontSize: "0.84rem",
                              color: "#475569",
                              mt: 0.5,
                              lineHeight: 1.55,
                              display: "-webkit-box",
                              WebkitLineClamp: 3,
                              WebkitBoxOrient: "vertical",
                              overflow: "hidden",
                              whiteSpace: "pre-line",
                            }}
                          >
                            {item.message}
                          </Typography>
                        )}

                        <Stack
                          direction="row"
                          spacing={1.25}
                          alignItems="center"
                          justifyContent="space-between"
                          flexWrap="wrap"
                          useFlexGap
                          sx={{ mt: 1.25 }}
                        >
                          <Box>
                            {item.attachmentUrl && (
                              <Link
                                href={item.attachmentUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                underline="none"
                                sx={{
                                  display: "inline-flex",
                                  alignItems: "center",
                                  gap: 0.5,
                                  px: 1,
                                  py: 0.35,
                                  borderRadius: "4px",
                                  fontSize: "0.74rem",
                                  fontWeight: 700,
                                  color: "#0284c7",
                                  bgcolor: "#f0f9ff",
                                  border: "1px solid #bae6fd",
                                  "&:hover": { bgcolor: "#e0f2fe" },
                                }}
                              >
                                <AttachFileOutlined sx={{ fontSize: 15 }} />
                                View Attachment
                                <OpenInNewOutlined sx={{ fontSize: 13 }} />
                              </Link>
                            )}
                          </Box>

                          <Button
                            size="small"
                            variant="outlined"
                            onClick={() => setActiveItem(item)}
                            sx={{
                              borderRadius: "4px",
                              textTransform: "none",
                              fontWeight: 700,
                              fontSize: "0.75rem",
                              borderColor: alpha(meta.color, 0.5),
                              color: meta.color,
                              "&:hover": { borderColor: meta.color, bgcolor: meta.bg },
                            }}
                          >
                            Read Details
                          </Button>
                        </Stack>
                      </Box>
                    );
                  })}
                </Stack>
              )}
            </CardContent>
          </Card>
        </>
      )}

      {/* Detail Dialog */}
      <Dialog
        open={Boolean(activeItem)}
        onClose={() => setActiveItem(null)}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: "6px",
            borderTop: `4px solid ${activeMeta?.color || "#4f46e5"}`,
          },
        }}
      >
        <DialogTitle sx={{ pr: 6, pb: 1 }}>
          <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap sx={{ mb: 0.75 }}>
            {activeMeta && (
              <Chip
                size="small"
                label={activeItem?.categoryLabel || activeMeta.label}
                sx={{
                  borderRadius: "4px",
                  height: 22,
                  fontSize: "0.7rem",
                  fontWeight: 700,
                  bgcolor: activeMeta.bg,
                  color: activeMeta.color,
                  border: `1px solid ${activeMeta.border}`,
                }}
              />
            )}
            {activePeriod && (
              <Chip
                size="small"
                label={activePeriod.label}
                sx={{
                  borderRadius: "4px",
                  height: 22,
                  fontSize: "0.68rem",
                  fontWeight: 700,
                  bgcolor: activePeriod.bg,
                  color: activePeriod.color,
                  border: `1px solid ${activePeriod.border}`,
                }}
              />
            )}
          </Stack>
          <Typography sx={{ fontWeight: 800, fontSize: "1.08rem", color: "#0f172a" }}>
            {activeItem?.title}
          </Typography>
          <IconButton
            size="small"
            onClick={() => setActiveItem(null)}
            sx={{ position: "absolute", right: 12, top: 12, borderRadius: "4px" }}
          >
            <Close fontSize="small" />
          </IconButton>
        </DialogTitle>
        <Divider />
        <DialogContent sx={{ pt: 2 }}>
          <Typography sx={{ fontSize: "0.78rem", color: "#64748b", fontWeight: 600, mb: 1.5 }}>
            Published: {fmtDate(activeItem?.createdAt || activeItem?.date)}
            {activeItem?.fromDate && activeItem?.toDate
              ? ` · Valid: ${fmtDate(activeItem.fromDate)} to ${fmtDate(activeItem.toDate)}`
              : ""}
            {activeItem?.classNames?.length ? ` · Classes: ${activeItem.classNames.join(", ")}` : ""}
            {activeItem?.sectionNames?.length ? ` · Sections: ${activeItem.sectionNames.join(", ")}` : ""}
          </Typography>
          <Typography sx={{ fontSize: "0.88rem", color: "#1e293b", lineHeight: 1.65, whiteSpace: "pre-line" }}>
            {activeItem?.message || "No description provided."}
          </Typography>
          {activeItem?.attachmentUrl && (
            <Box sx={{ mt: 2.25 }}>
              <Button
                component="a"
                href={activeItem.attachmentUrl}
                target="_blank"
                rel="noopener noreferrer"
                variant="contained"
                size="small"
                startIcon={<AttachFileOutlined />}
                endIcon={<OpenInNewOutlined fontSize="small" />}
                sx={{
                  borderRadius: "4px",
                  textTransform: "none",
                  fontWeight: 700,
                  background: "linear-gradient(135deg, #0284c7 0%, #4f46e5 100%)",
                }}
              >
                Open Attachment
              </Button>
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button
            size="small"
            variant="outlined"
            onClick={() => setActiveItem(null)}
            sx={{ borderRadius: "4px", textTransform: "none", fontWeight: 700 }}
          >
            Close
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
