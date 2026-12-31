import React, { useCallback, useEffect, useMemo, useState } from "react";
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
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import { alpha } from "@mui/material/styles";
import {
  DescriptionOutlined,
  FilterAltOffOutlined,
  HistoryOutlined,
  InboxOutlined,
  PersonOutline,
  PieChartOutline,
  Refresh,
  Search,
  SpeedOutlined,
  ThumbDownOutlined,
  ThumbUpOutlined,
} from "@mui/icons-material";
import { baseUrl } from "../../../environment";

const signed = (n) => {
  const num = Number(n || 0);
  return num > 0 ? `+${num}` : String(num);
};

const fmtDate = (iso) => {
  if (!iso) return "-";
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return "-";
  return dt.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
};

const getDefaultRange = () => {
  const y = new Date().getFullYear();
  return { from: `${y}-01-01`, to: `${y}-12-31` };
};

export default function MyBehaviourDashboardView() {
  const [range, setRange] = useState(getDefaultRange);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [payload, setPayload] = useState(null);
  const [typeFilter, setTypeFilter] = useState("all");
  const [searchText, setSearchText] = useState("");

  const loadDashboard = useCallback(async (activeRange) => {
    setLoading(true);
    setError("");
    try {
      const token = localStorage.getItem("token");
      const params = new URLSearchParams();
      if (activeRange.from) params.set("from", activeRange.from);
      if (activeRange.to) params.set("to", activeRange.to);

      const res = await axios.get(`${baseUrl}/behaviour-resource/my-dashboard?${params.toString()}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (res.data?.success && res.data?.data) {
        setPayload(res.data.data);
      } else {
        setError(res.data?.message || "Unable to load behaviour dashboard.");
      }
    } catch (err) {
      setError(err?.response?.data?.message || "Unable to load behaviour dashboard right now.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard(range);
  }, [loadDashboard, range]);

  const student = useMemo(() => payload?.student || {}, [payload]);
  const summary = useMemo(
    () => payload?.summary || { netScore: 0, positive: 0, negative: 0, totalEntries: 0 },
    [payload]
  );
  const byCategory = useMemo(
    () => (Array.isArray(payload?.byCategory) ? payload.byCategory : []),
    [payload]
  );
  const recentEntries = useMemo(
    () => (Array.isArray(payload?.recentEntries) ? payload.recentEntries : []),
    [payload]
  );

  const filteredEntries = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    return recentEntries.filter((e) => {
      if (typeFilter !== "all" && String(e.type || "").toLowerCase() !== typeFilter) return false;
      if (q) {
        const hay = `${e.group || ""} ${e.tag || ""} ${e.by || ""} ${e.note || ""} ${e.type || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [recentEntries, typeFilter, searchText]);

  const hasFilter = typeFilter !== "all" || Boolean(searchText.trim());
  const netColor =
    summary.netScore > 0 ? "#059669" : summary.netScore < 0 ? "#e11d48" : "#4f46e5";

  return (
    <Box sx={{ p: { xs: 1.5, sm: 2.5 }, maxWidth: 1360, mx: "auto" }}>
      {/* Outer Dashboard Card with Vibrant Top Header Banner */}
      <Card
        sx={{
          borderRadius: "6px",
          border: "1px solid #e2e8f0",
          boxShadow: "0 6px 24px rgba(15,23,42,0.06)",
          overflow: "hidden",
        }}
      >
        {/* Multi-colorful Hero Banner (matches screenshot layout) */}
        <Box
          sx={{
            position: "relative",
            overflow: "hidden",
            p: { xs: 2, sm: 2.75 },
            color: "#fff",
            background: "linear-gradient(120deg, #ea580c 0%, #db2777 52%, #4f46e5 100%)",
          }}
        >
          <Box
            sx={{
              position: "absolute",
              right: -36,
              top: -48,
              width: 175,
              height: 175,
              borderRadius: "50%",
              bgcolor: "rgba(255,255,255,0.12)",
              pointerEvents: "none",
            }}
          />
          <Box
            sx={{
              position: "absolute",
              left: "45%",
              bottom: -60,
              width: 140,
              height: 140,
              borderRadius: "50%",
              bgcolor: "rgba(251,191,36,0.18)",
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
              <Stack direction="row" spacing={1} alignItems="center">
                <PersonOutline sx={{ fontSize: 24, color: "#fff" }} />
                <Typography
                  sx={{
                    fontSize: { xs: "1.18rem", sm: "1.38rem" },
                    fontWeight: 800,
                    letterSpacing: "0.01em",
                    textTransform: "uppercase",
                  }}
                >
                  {student.name || "Student"}
                </Typography>
              </Stack>
              <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap sx={{ mt: 1 }}>
                {student.className && (
                  <Chip
                    size="small"
                    label={student.className}
                    sx={{
                      borderRadius: "4px",
                      height: 22,
                      fontSize: "0.72rem",
                      fontWeight: 700,
                      bgcolor: "rgba(255,255,255,0.22)",
                      border: "1px solid rgba(255,255,255,0.3)",
                      color: "#fff",
                    }}
                  />
                )}
                {student.section && (
                  <Chip
                    size="small"
                    label={`Section ${student.section}`}
                    sx={{
                      borderRadius: "4px",
                      height: 22,
                      fontSize: "0.72rem",
                      fontWeight: 700,
                      bgcolor: "rgba(255,255,255,0.22)",
                      border: "1px solid rgba(255,255,255,0.3)",
                      color: "#fff",
                    }}
                  />
                )}
                {student.admissionNo && (
                  <Chip
                    size="small"
                    label={`Adm: ${student.admissionNo}`}
                    sx={{
                      borderRadius: "4px",
                      height: 22,
                      fontSize: "0.72rem",
                      fontWeight: 700,
                      bgcolor: "rgba(15,23,42,0.26)",
                      color: "#fff",
                    }}
                  />
                )}
              </Stack>
            </Box>

            {/* Date Range Picker + Refresh */}
            <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 0.75,
                  px: 1.25,
                  py: 0.5,
                  borderRadius: "4px",
                  bgcolor: "#ffffff",
                  boxShadow: "0 2px 10px rgba(15,23,42,0.14)",
                }}
              >
                <TextField
                  type="date"
                  size="small"
                  variant="standard"
                  value={range.from}
                  onChange={(e) => setRange((prev) => ({ ...prev, from: e.target.value }))}
                  InputProps={{ disableUnderline: true, sx: { fontSize: "0.8rem", fontWeight: 700, color: "#1e293b" } }}
                  sx={{ width: 122 }}
                />
                <Typography sx={{ fontSize: "0.85rem", fontWeight: 700, color: "#94a3b8" }}>~</Typography>
                <TextField
                  type="date"
                  size="small"
                  variant="standard"
                  value={range.to}
                  onChange={(e) => setRange((prev) => ({ ...prev, to: e.target.value }))}
                  InputProps={{ disableUnderline: true, sx: { fontSize: "0.8rem", fontWeight: 700, color: "#1e293b" } }}
                  sx={{ width: 122 }}
                />
              </Box>
              <Tooltip title="Refresh Behaviour Dashboard">
                <IconButton
                  size="small"
                  onClick={() => loadDashboard(range)}
                  sx={{
                    width: 36,
                    height: 36,
                    borderRadius: "4px",
                    bgcolor: "#ffffff",
                    color: "#ea580c",
                    boxShadow: "0 2px 10px rgba(15,23,42,0.14)",
                    "&:hover": { bgcolor: "#fff7ed" },
                  }}
                >
                  <Refresh fontSize="small" />
                </IconButton>
              </Tooltip>
            </Stack>
          </Stack>
        </Box>

        <CardContent sx={{ p: { xs: 1.75, sm: 2.75 } }}>
          {error && (
            <Alert
              severity="error"
              sx={{ mb: 2, borderRadius: "4px" }}
              action={
                <Button color="inherit" size="small" onClick={() => loadDashboard(range)}>
                  Retry
                </Button>
              }
            >
              {error}
            </Alert>
          )}

          {loading ? (
            <Box sx={{ py: 10, display: "flex", flexDirection: "column", alignItems: "center", gap: 1.5 }}>
              <CircularProgress size={34} sx={{ color: "#ea580c" }} />
              <Typography sx={{ color: "#64748b", fontWeight: 600, fontSize: "0.9rem" }}>
                Loading your Behaviour Dashboard...
              </Typography>
            </Box>
          ) : (
            <>
              {/* 4 Colorful KPI Cards */}
              <Grid container spacing={2} sx={{ mb: 3 }}>
                {[
                  {
                    label: "Net Score",
                    value: signed(summary.netScore),
                    color: netColor,
                    bg: "#eef2ff",
                    border: "#c7d2fe",
                    iconBg: "#e0e7ff",
                    icon: <SpeedOutlined sx={{ fontSize: 22, color: netColor }} />,
                  },
                  {
                    label: "Positive",
                    value: String(summary.positive || 0),
                    color: "#059669",
                    bg: "#ecfdf5",
                    border: "#a7f3d0",
                    iconBg: "#d1fae5",
                    icon: <ThumbUpOutlined sx={{ fontSize: 21, color: "#059669" }} />,
                  },
                  {
                    label: "Negative",
                    value: String(summary.negative || 0),
                    color: "#e11d48",
                    bg: "#fff1f2",
                    border: "#fecdd3",
                    iconBg: "#ffe4e6",
                    icon: <ThumbDownOutlined sx={{ fontSize: 21, color: "#e11d48" }} />,
                  },
                  {
                    label: "Total Entries",
                    value: String(summary.totalEntries || 0),
                    color: "#0284c7",
                    bg: "#f0f9ff",
                    border: "#bae6fd",
                    iconBg: "#e0f2fe",
                    icon: <DescriptionOutlined sx={{ fontSize: 21, color: "#0284c7" }} />,
                  },
                ].map((kpi) => (
                  <Grid item xs={6} md={3} key={kpi.label}>
                    <Box
                      sx={{
                        p: 2,
                        borderRadius: "6px",
                        bgcolor: kpi.bg,
                        border: `1px solid ${kpi.border}`,
                        borderLeft: `4px solid ${kpi.color}`,
                        display: "flex",
                        alignItems: "center",
                        gap: 1.5,
                      }}
                    >
                      <Box
                        sx={{
                          width: 42,
                          height: 42,
                          borderRadius: "4px",
                          bgcolor: kpi.iconBg,
                          display: "grid",
                          placeItems: "center",
                          flexShrink: 0,
                        }}
                      >
                        {kpi.icon}
                      </Box>
                      <Box>
                        <Typography sx={{ fontSize: "1.45rem", fontWeight: 800, color: kpi.color, lineHeight: 1.1 }}>
                          {kpi.value}
                        </Typography>
                        <Typography sx={{ fontSize: "0.78rem", fontWeight: 600, color: "#475569", mt: 0.25 }}>
                          {kpi.label}
                        </Typography>
                      </Box>
                    </Box>
                  </Grid>
                ))}
              </Grid>

              {/* BY CATEGORY Section */}
              <Box sx={{ mb: 3.25 }}>
                <Stack direction="row" spacing={0.85} alignItems="center" sx={{ mb: 1.25 }}>
                  <PieChartOutline sx={{ fontSize: 18, color: "#ea580c" }} />
                  <Typography sx={{ fontSize: "0.78rem", fontWeight: 800, letterSpacing: "0.06em", color: "#ea580c", textTransform: "uppercase" }}>
                    By Category
                  </Typography>
                </Stack>

                <TableContainer sx={{ borderRadius: "4px", border: "1px solid #e2e8f0", overflowX: "auto" }}>
                  <Table size="small" sx={{ minWidth: 640 }}>
                    <TableHead>
                      <TableRow
                        sx={{
                          background: "linear-gradient(90deg, #4f46e5 0%, #7c3aed 52%, #db2777 100%)",
                          "& th": {
                            color: "#fff",
                            fontWeight: 700,
                            fontSize: "0.76rem",
                            py: 1.2,
                            borderBottom: "none",
                          },
                        }}
                      >
                        <TableCell>Group</TableCell>
                        <TableCell>Tag</TableCell>
                        <TableCell>Type</TableCell>
                        <TableCell align="right">Entries</TableCell>
                        <TableCell align="right">Score Sum</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {byCategory.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={5} align="center" sx={{ py: 5.5, borderBottom: "none" }}>
                            <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                              <Box
                                sx={{
                                  width: 50,
                                  height: 50,
                                  borderRadius: "6px",
                                  bgcolor: "#f1f5f9",
                                  border: "1px solid #e2e8f0",
                                  display: "grid",
                                  placeItems: "center",
                                  mb: 0.75,
                                }}
                              >
                                <InboxOutlined sx={{ fontSize: 28, color: "#94a3b8" }} />
                              </Box>
                              <Typography sx={{ fontSize: "0.84rem", fontWeight: 600, color: "#94a3b8" }}>
                                No Data
                              </Typography>
                            </Box>
                          </TableCell>
                        </TableRow>
                      ) : (
                        byCategory.map((cat, idx) => {
                          const isPos = String(cat.type || "").toLowerCase() === "positive";
                          return (
                            <TableRow key={`${cat.group}-${cat.tag}-${cat.type}-${idx}`} sx={{ bgcolor: idx % 2 === 1 ? "#f8fafc" : "#fff" }}>
                              <TableCell sx={{ fontSize: "0.8rem", fontWeight: 700, color: "#334155" }}>{cat.group}</TableCell>
                              <TableCell sx={{ fontSize: "0.8rem", fontWeight: 600, color: "#0f172a" }}>{cat.tag}</TableCell>
                              <TableCell>
                                <Chip
                                  size="small"
                                  label={cat.type}
                                  sx={{
                                    borderRadius: "4px",
                                    height: 20,
                                    fontSize: "0.7rem",
                                    fontWeight: 700,
                                    bgcolor: isPos ? "#ecfdf5" : "#fff1f2",
                                    color: isPos ? "#059669" : "#e11d48",
                                    border: `1px solid ${isPos ? "#a7f3d0" : "#fecdd3"}`,
                                  }}
                                />
                              </TableCell>
                              <TableCell align="right" sx={{ fontSize: "0.8rem", fontWeight: 700, color: "#0284c7" }}>
                                {cat.entries}
                              </TableCell>
                              <TableCell align="right" sx={{ fontSize: "0.8rem", fontWeight: 800, color: cat.scoreSum >= 0 ? "#059669" : "#e11d48" }}>
                                {signed(cat.scoreSum)}
                              </TableCell>
                            </TableRow>
                          );
                        })
                      )}
                    </TableBody>
                  </Table>
                </TableContainer>
              </Box>

              {/* RECENT ENTRIES Section */}
              <Box>
                <Stack
                  direction={{ xs: "column", sm: "row" }}
                  spacing={1.25}
                  alignItems={{ xs: "flex-start", sm: "center" }}
                  justifyContent="space-between"
                  sx={{ mb: 1.25 }}
                >
                  <Stack direction="row" spacing={0.85} alignItems="center">
                    <HistoryOutlined sx={{ fontSize: 18, color: "#ea580c" }} />
                    <Typography sx={{ fontSize: "0.78rem", fontWeight: 800, letterSpacing: "0.06em", color: "#ea580c", textTransform: "uppercase" }}>
                      Recent Entries
                    </Typography>
                  </Stack>

                  {recentEntries.length > 0 && (
                    <Stack direction="row" spacing={0.75} alignItems="center" flexWrap="wrap" useFlexGap>
                      {[
                        { key: "all", label: "All", color: "#334155" },
                        { key: "positive", label: "Positive", color: "#059669" },
                        { key: "negative", label: "Negative", color: "#e11d48" },
                      ].map((chip) => {
                        const active = typeFilter === chip.key;
                        return (
                          <Chip
                            key={chip.key}
                            size="small"
                            label={chip.label}
                            clickable
                            onClick={() => setTypeFilter(chip.key)}
                            sx={{
                              borderRadius: "4px",
                              height: 26,
                              fontSize: "0.72rem",
                              fontWeight: 700,
                              bgcolor: active ? chip.color : "#fff",
                              color: active ? "#fff" : "#334155",
                              border: `1px solid ${active ? chip.color : "#cbd5e1"}`,
                              "&:hover": { bgcolor: active ? chip.color : alpha(chip.color, 0.08) },
                            }}
                          />
                        );
                      })}
                      <TextField
                        size="small"
                        placeholder="Search entries..."
                        value={searchText}
                        onChange={(e) => setSearchText(e.target.value)}
                        InputProps={{
                          startAdornment: (
                            <InputAdornment position="start">
                              <Search sx={{ fontSize: 16, color: "#64748b" }} />
                            </InputAdornment>
                          ),
                        }}
                        sx={{
                          width: 190,
                          "& .MuiOutlinedInput-root": { borderRadius: "4px", fontSize: "0.78rem", height: 28 },
                        }}
                      />
                      {hasFilter && (
                        <Button
                          size="small"
                          startIcon={<FilterAltOffOutlined fontSize="small" />}
                          onClick={() => {
                            setTypeFilter("all");
                            setSearchText("");
                          }}
                          sx={{ borderRadius: "4px", textTransform: "none", fontSize: "0.74rem", fontWeight: 700 }}
                        >
                          Reset
                        </Button>
                      )}
                    </Stack>
                  )}
                </Stack>

                <TableContainer sx={{ borderRadius: "4px", border: "1px solid #e2e8f0", overflowX: "auto" }}>
                  <Table size="small" sx={{ minWidth: 760 }}>
                    <TableHead>
                      <TableRow
                        sx={{
                          background: "linear-gradient(90deg, #ea580c 0%, #db2777 52%, #0284c7 100%)",
                          "& th": {
                            color: "#fff",
                            fontWeight: 700,
                            fontSize: "0.76rem",
                            py: 1.2,
                            borderBottom: "none",
                          },
                        }}
                      >
                        <TableCell>Date</TableCell>
                        <TableCell>Group</TableCell>
                        <TableCell>Tag</TableCell>
                        <TableCell>Type</TableCell>
                        <TableCell align="right">Score</TableCell>
                        <TableCell>By</TableCell>
                        <TableCell>Note</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {filteredEntries.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={7} align="center" sx={{ py: 5.5, borderBottom: "none" }}>
                            <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                              <Box
                                sx={{
                                  width: 50,
                                  height: 50,
                                  borderRadius: "6px",
                                  bgcolor: "#f1f5f9",
                                  border: "1px solid #e2e8f0",
                                  display: "grid",
                                  placeItems: "center",
                                  mb: 0.75,
                                }}
                              >
                                <InboxOutlined sx={{ fontSize: 28, color: "#94a3b8" }} />
                              </Box>
                              <Typography sx={{ fontSize: "0.84rem", fontWeight: 600, color: "#94a3b8" }}>
                                No Data
                              </Typography>
                            </Box>
                          </TableCell>
                        </TableRow>
                      ) : (
                        filteredEntries.map((entry, idx) => {
                          const isPos = String(entry.type || "").toLowerCase() === "positive";
                          return (
                            <TableRow key={entry._id} sx={{ bgcolor: idx % 2 === 1 ? "#f8fafc" : "#fff" }}>
                              <TableCell sx={{ fontSize: "0.78rem", color: "#475569", whiteSpace: "nowrap" }}>
                                {fmtDate(entry.date)}
                              </TableCell>
                              <TableCell sx={{ fontSize: "0.78rem", fontWeight: 700, color: "#334155" }}>
                                {entry.group}
                              </TableCell>
                              <TableCell sx={{ fontSize: "0.8rem", fontWeight: 600, color: "#0f172a" }}>
                                {entry.tag}
                              </TableCell>
                              <TableCell>
                                <Chip
                                  size="small"
                                  label={entry.type}
                                  sx={{
                                    borderRadius: "4px",
                                    height: 20,
                                    fontSize: "0.7rem",
                                    fontWeight: 700,
                                    bgcolor: isPos ? "#ecfdf5" : "#fff1f2",
                                    color: isPos ? "#059669" : "#e11d48",
                                    border: `1px solid ${isPos ? "#a7f3d0" : "#fecdd3"}`,
                                  }}
                                />
                              </TableCell>
                              <TableCell align="right" sx={{ fontSize: "0.8rem", fontWeight: 800, color: entry.score >= 0 ? "#059669" : "#e11d48" }}>
                                {signed(entry.score)}
                              </TableCell>
                              <TableCell sx={{ fontSize: "0.78rem", color: "#475569", whiteSpace: "nowrap" }}>
                                {entry.by || "-"}
                              </TableCell>
                              <TableCell sx={{ fontSize: "0.78rem", color: "#475569", maxWidth: 260 }}>
                                {entry.note || "-"}
                              </TableCell>
                            </TableRow>
                          );
                        })
                      )}
                    </TableBody>
                  </Table>
                </TableContainer>
              </Box>
            </>
          )}
        </CardContent>
      </Card>
    </Box>
  );
}
