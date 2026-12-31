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
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tooltip,
  Typography,
} from "@mui/material";
import { alpha } from "@mui/material/styles";
import {
  BarChartOutlined,
  DescriptionOutlined,
  EmojiEventsOutlined,
  FitnessCenterOutlined,
  PictureAsPdfOutlined,
  Refresh,
  SportsScoreOutlined,
  SportsSoccerOutlined,
  StarOutlineOutlined,
} from "@mui/icons-material";
import { baseUrl } from "../../../environment";

const GAME_COLORS = ["#ea580c", "#e11d48", "#4f46e5", "#0284c7", "#059669", "#9333ea", "#d97706", "#0d9488"];

const fmtDate = (iso) => {
  if (!iso) return "";
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return "";
  return dt.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
};

const lookupTermValue = (resultMap, keys, term) => {
  if (!resultMap || typeof resultMap !== "object") return "";
  for (const key of keys) {
    if (!key) continue;
    const entry = resultMap[key];
    if (entry && typeof entry === "object" && !Array.isArray(entry)) {
      const val = entry[term];
      if (val !== undefined && val !== null && String(val).trim() !== "") return String(val).trim();
    } else if (entry !== undefined && entry !== null && String(entry).trim() !== "" && term === "Term 1") {
      return String(entry).trim();
    }
  }
  return "";
};

const hasAnyRowValue = (resultMap, items, terms) => {
  if (!resultMap || typeof resultMap !== "object" || Object.keys(resultMap).length === 0) return false;
  return items.some((item) => {
    const keys = [item.label, item.name].filter(Boolean);
    return terms.some((term) => Boolean(lookupTermValue(resultMap, keys, term)));
  });
};

export default function MySportsReportView() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [report, setReport] = useState(null);

  const loadReport = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(`${baseUrl}/student-profile/my-sports-report`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (res.data?.success && res.data?.data) {
        setReport(res.data.data);
      } else {
        setError(res.data?.message || "Unable to load sports report card.");
      }
    } catch (err) {
      setError(err?.response?.data?.message || "Unable to load sports report card right now.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadReport();
  }, [loadReport]);

  const school = useMemo(() => report?.school || {}, [report]);
  const student = useMemo(() => report?.student || {}, [report]);
  const profile = useMemo(() => report?.profile || {}, [report]);
  const summary = useMemo(() => report?.summary || {}, [report]);
  const reportDesc = useMemo(() => report?.reportDesc || {}, [report]);

  const terms = useMemo(
    () => (Array.isArray(report?.terms) && report.terms.length > 0 ? report.terms : ["Term 1", "Term 2", "Term 3"]),
    [report]
  );
  const fitnessParameters = useMemo(
    () => (Array.isArray(report?.fitnessParameters) ? report.fitnessParameters : []),
    [report]
  );
  const games = useMemo(() => (Array.isArray(profile.games) ? profile.games : []), [profile.games]);

  const studentTechniques = useMemo(() => {
    const all = Array.isArray(report?.techniques) ? report.techniques : [];
    if (games.length === 0) return [];
    const lowerGames = new Set(games.map((g) => g.toLowerCase()));
    return all.filter((t) => !t.game || lowerGames.has(t.game.toLowerCase()));
  }, [report?.techniques, games]);

  const studentActivities = useMemo(() => {
    const all = Array.isArray(report?.activities) ? report.activities : [];
    if (games.length === 0) return [];
    const lowerGames = new Set(games.map((g) => g.toLowerCase()));
    return all.filter((a) => !a.game || lowerGames.has(a.game.toLowerCase()));
  }, [report?.activities, games]);

  const attitudes = useMemo(() => (Array.isArray(report?.attitudes) ? report.attitudes : []), [report?.attitudes]);

  const showTechnicalSection =
    studentTechniques.length > 0 || hasAnyRowValue(profile.technicalResults, studentTechniques, terms);
  const showActivitySection =
    studentActivities.length > 0 || hasAnyRowValue(profile.activityResults, studentActivities, terms);
  const showAttitudeSection =
    attitudes.length > 0 || hasAnyRowValue(profile.attitudeResults, attitudes, terms);

  const classSectionLabel = [student.className, student.section].filter(Boolean).join(" ") || "-";
  const rollLabel = student.rollNumber || student.admissionNo || "-";
  const totalFitnessCells = fitnessParameters.length * terms.length;
  const sectionNumberBase = 2;
  const techSectionNo = showTechnicalSection ? sectionNumberBase : null;
  const actSectionNo = showActivitySection ? sectionNumberBase + (showTechnicalSection ? 1 : 0) : null;
  const attSectionNo = showAttitudeSection
    ? sectionNumberBase + (showTechnicalSection ? 1 : 0) + (showActivitySection ? 1 : 0)
    : null;

  const handlePrintPdf = () => {
    window.print();
  };

  const cellBorder = "1px solid #475569";

  return (
    <Box
      sx={{
        p: { xs: 1.5, sm: 2.5 },
        maxWidth: 1360,
        mx: "auto",
        "@media print": {
          p: 0,
          maxWidth: "100%",
          "& .no-print": { display: "none !important" },
          "& .print-sheet": {
            boxShadow: "none !important",
            border: "none !important",
            p: "12px !important",
          },
        },
      }}
    >
      {/* Multi-colorful Hero Banner */}
      <Box
        className="no-print"
        sx={{
          position: "relative",
          overflow: "hidden",
          borderRadius: "6px",
          p: { xs: 2, sm: 2.75 },
          mb: 2.5,
          color: "#fff",
          background: "linear-gradient(120deg, #ea580c 0%, #e11d48 52%, #4f46e5 100%)",
          boxShadow: "0 10px 26px rgba(234,88,12,0.22)",
        }}
      >
        <Box
          sx={{
            position: "absolute",
            right: -36,
            top: -48,
            width: 180,
            height: 180,
            borderRadius: "50%",
            bgcolor: "rgba(255,255,255,0.12)",
            pointerEvents: "none",
          }}
        />
        <Box
          sx={{
            position: "absolute",
            right: 130,
            bottom: -56,
            width: 140,
            height: 140,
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
                <SportsSoccerOutlined sx={{ fontSize: 20, color: "#fff" }} />
              </Box>
              <Typography sx={{ fontSize: { xs: "1.25rem", sm: "1.5rem" }, fontWeight: 800, letterSpacing: "-0.02em" }}>
                Sports Report Card
              </Typography>
              <Chip
                size="small"
                label={`${summary.gamesCount || 0} Active Game${summary.gamesCount === 1 ? "" : "s"}`}
                sx={{
                  borderRadius: "4px",
                  bgcolor: "rgba(255,255,255,0.2)",
                  border: "1px solid rgba(255,255,255,0.35)",
                  color: "#fff",
                  fontWeight: 700,
                  height: 22,
                }}
              />
            </Stack>
            <Typography sx={{ fontSize: "0.86rem", color: "rgba(255,255,255,0.9)", maxWidth: 640 }}>
              View your live fitness testing results, enrolled sports, coach ratings, and downloadable individual report card.
            </Typography>
          </Box>

          <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
            <Button
              size="small"
              variant="contained"
              startIcon={<PictureAsPdfOutlined />}
              onClick={handlePrintPdf}
              sx={{
                borderRadius: "4px",
                textTransform: "none",
                fontWeight: 700,
                bgcolor: "#ffffff",
                color: "#ea580c",
                "&:hover": { bgcolor: "#fff7ed" },
              }}
            >
              Download PDF
            </Button>
            <Button
              size="small"
              variant="outlined"
              startIcon={<DescriptionOutlined />}
              onClick={() => navigate("/school/student-profile/school-cv")}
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
              My CV
            </Button>
            <Button
              size="small"
              variant="outlined"
              startIcon={<BarChartOutlined />}
              onClick={() => navigate("/school/student-profile/annual-profile")}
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
              Annual Profile
            </Button>
            <Tooltip title="Refresh Sports Report">
              <IconButton
                size="small"
                onClick={loadReport}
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
          className="no-print"
          sx={{ mb: 2, borderRadius: "4px" }}
          action={
            <Button color="inherit" size="small" onClick={loadReport}>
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
            Loading your Sports Report Card...
          </Typography>
        </Box>
      ) : (
        <>
          {/* 4-Card Colorful KPI Strip */}
          <Grid container spacing={2} sx={{ mb: 2.5 }} className="no-print">
            {[
              {
                label: "Games Enrolled",
                value: String(summary.gamesCount || 0).padStart(2, "0"),
                color: "#ea580c",
                bg: "#fff7ed",
                border: "#fed7aa",
                icon: <SportsSoccerOutlined sx={{ fontSize: 22, color: "#ea580c" }} />,
              },
              {
                label: "Primary Sport",
                value: profile.primaryGame || "Not Assigned",
                color: "#4f46e5",
                bg: "#eef2ff",
                border: "#c7d2fe",
                icon: <EmojiEventsOutlined sx={{ fontSize: 22, color: "#4f46e5" }} />,
              },
              {
                label: "Coach Rating",
                value: profile.scores || "Pending",
                color: "#059669",
                bg: "#ecfdf5",
                border: "#a7f3d0",
                icon: <StarOutlineOutlined sx={{ fontSize: 22, color: "#059669" }} />,
              },
              {
                label: "Fitness Metrics",
                value: `${summary.fitnessFilledCount || 0}/${totalFitnessCells}`,
                color: "#e11d48",
                bg: "#fff1f2",
                border: "#fecdd3",
                icon: <FitnessCenterOutlined sx={{ fontSize: 22, color: "#e11d48" }} />,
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
                    height: "100%",
                  }}
                >
                  <CardContent sx={{ p: 1.75, "&:last-child": { pb: 1.75 } }}>
                    <Stack direction="row" justifyContent="space-between" alignItems="center" spacing={1}>
                      <Box sx={{ minWidth: 0 }}>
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
                        <Typography
                          sx={{
                            fontSize: kpi.value.length > 10 ? "1.02rem" : "1.35rem",
                            fontWeight: 800,
                            color: kpi.color,
                            mt: 0.35,
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                          }}
                        >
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
                          flexShrink: 0,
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

          {/* Official Individual Report Card Sheet */}
          <Card
            className="print-sheet"
            sx={{
              borderRadius: "6px",
              border: "1px solid #cbd5e1",
              borderTop: "4px solid #4f46e5",
              bgcolor: "#ffffff",
              boxShadow: "0 6px 24px rgba(15,23,42,0.06)",
            }}
          >
            <CardContent sx={{ p: { xs: 1.75, sm: 3.5 } }}>
              {/* Sheet Top Action Button */}
              <Box className="no-print" sx={{ mb: 2.5 }}>
                <Button
                  variant="contained"
                  startIcon={<PictureAsPdfOutlined />}
                  onClick={handlePrintPdf}
                  sx={{
                    borderRadius: "4px",
                    textTransform: "none",
                    fontWeight: 700,
                    px: 2.25,
                    background: "linear-gradient(135deg, #f97316 0%, #ea580c 100%)",
                    boxShadow: "0 4px 12px rgba(234,88,12,0.28)",
                    "&:hover": {
                      background: "linear-gradient(135deg, #ea580c 0%, #c2410c 100%)",
                    },
                  }}
                >
                  Download PDF
                </Button>
              </Box>

              {/* School Letterhead */}
              <Box sx={{ textAlign: "center", mb: 2.5 }}>
                <Typography
                  sx={{
                    fontSize: { xs: "1.2rem", sm: "1.45rem" },
                    fontWeight: 800,
                    color: "#0f172a",
                    letterSpacing: "0.02em",
                    textTransform: "uppercase",
                  }}
                >
                  {school.name || "SCHOOL"}
                </Typography>
                {school.address && (
                  <Typography
                    sx={{
                      fontSize: "0.78rem",
                      color: "#475569",
                      mt: 0.35,
                      textTransform: "uppercase",
                      letterSpacing: "0.03em",
                    }}
                  >
                    {school.address}
                  </Typography>
                )}
                <Typography
                  sx={{
                    fontSize: { xs: "0.95rem", sm: "1.05rem" },
                    fontWeight: 800,
                    color: "#1e3a8a",
                    mt: 1.25,
                  }}
                >
                  Sports Profile — Individual Report
                </Typography>
              </Box>

              {/* Bordered Student Info Table */}
              <TableContainer sx={{ mb: 2.5, borderRadius: "4px", border: cellBorder, overflowX: "auto" }}>
                <Table size="small" sx={{ minWidth: 560, borderCollapse: "collapse" }}>
                  <TableBody>
                    <TableRow>
                      <TableCell
                        sx={{
                          width: "13%",
                          fontWeight: 800,
                          fontSize: "0.76rem",
                          color: "#0f172a",
                          bgcolor: "#f8fafc",
                          borderRight: cellBorder,
                          borderBottom: cellBorder,
                          py: 1,
                        }}
                      >
                        NAME
                      </TableCell>
                      <TableCell
                        sx={{
                          width: "42%",
                          fontSize: "0.8rem",
                          fontWeight: 600,
                          color: "#0f172a",
                          textTransform: "uppercase",
                          borderRight: cellBorder,
                          borderBottom: cellBorder,
                          py: 1,
                        }}
                      >
                        {student.name || "-"}
                      </TableCell>
                      <TableCell
                        sx={{
                          width: "13%",
                          fontWeight: 800,
                          fontSize: "0.76rem",
                          color: "#0f172a",
                          bgcolor: "#f8fafc",
                          borderRight: cellBorder,
                          borderBottom: cellBorder,
                          py: 1,
                        }}
                      >
                        ROLL NO
                      </TableCell>
                      <TableCell
                        sx={{
                          width: "32%",
                          fontSize: "0.8rem",
                          fontWeight: 600,
                          color: "#0f172a",
                          borderBottom: cellBorder,
                          py: 1,
                        }}
                      >
                        {rollLabel}
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell
                        sx={{
                          fontWeight: 800,
                          fontSize: "0.76rem",
                          color: "#0f172a",
                          bgcolor: "#f8fafc",
                          borderRight: cellBorder,
                          borderBottom: "none",
                          py: 1,
                        }}
                      >
                        CLASS
                      </TableCell>
                      <TableCell
                        sx={{
                          fontSize: "0.8rem",
                          fontWeight: 600,
                          color: "#0f172a",
                          borderRight: cellBorder,
                          borderBottom: "none",
                          py: 1,
                        }}
                      >
                        {classSectionLabel}
                      </TableCell>
                      <TableCell
                        sx={{
                          fontWeight: 800,
                          fontSize: "0.76rem",
                          color: "#0f172a",
                          bgcolor: "#f8fafc",
                          borderRight: cellBorder,
                          borderBottom: "none",
                          py: 1,
                        }}
                      >
                        GAMES
                      </TableCell>
                      <TableCell
                        sx={{
                          fontSize: "0.8rem",
                          fontWeight: 600,
                          color: "#0f172a",
                          borderBottom: "none",
                          py: 1,
                        }}
                      >
                        {games.join(", ")}
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </TableContainer>

              {/* 1. FITNESS TESTING RESULTS */}
              <TableContainer sx={{ borderRadius: "4px", border: cellBorder, overflowX: "auto", mb: 2.5 }}>
                <Table size="small" sx={{ minWidth: 580, borderCollapse: "collapse" }}>
                  <TableHead>
                    <TableRow>
                      <TableCell
                        colSpan={terms.length + 1}
                        align="center"
                        sx={{
                          bgcolor: "#dbeafe",
                          borderBottom: cellBorder,
                          py: 1.25,
                          px: 2,
                        }}
                      >
                        <Typography sx={{ fontWeight: 800, fontSize: "0.84rem", color: "#1e3a8a", letterSpacing: "0.02em" }}>
                          1. FITNESS TESTING RESULTS
                        </Typography>
                        {reportDesc.fitness ? (
                          <Typography sx={{ fontSize: "0.74rem", color: "#334155", mt: 0.35, whiteSpace: "pre-line" }}>
                            {reportDesc.fitness}
                          </Typography>
                        ) : (
                          <>
                            <Typography sx={{ fontSize: "0.73rem", color: "#334155", mt: 0.3 }}>
                              Fitness Category: Excellent / Good / Average / Needs Improvement
                            </Typography>
                            <Typography sx={{ fontSize: "0.73rem", color: "#334155", mt: 0.15 }}>
                              A–D Grading: A – Excellent &nbsp; B – Good &nbsp; C – Satisfactory &nbsp; D – Needs Improvement
                            </Typography>
                          </>
                        )}
                      </TableCell>
                    </TableRow>
                    <TableRow sx={{ bgcolor: "#e0e7ff" }}>
                      <TableCell
                        align="center"
                        sx={{
                          fontWeight: 800,
                          fontSize: "0.78rem",
                          color: "#0f172a",
                          width: "48%",
                          borderRight: cellBorder,
                          borderBottom: cellBorder,
                          py: 1,
                        }}
                      >
                        Description
                      </TableCell>
                      {terms.map((term, idx) => (
                        <TableCell
                          key={term}
                          align="center"
                          sx={{
                            fontWeight: 800,
                            fontSize: "0.78rem",
                            color: "#0f172a",
                            borderRight: idx < terms.length - 1 ? cellBorder : "none",
                            borderBottom: cellBorder,
                            py: 1,
                          }}
                        >
                          {term}
                        </TableCell>
                      ))}
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {fitnessParameters.map((param, rIdx) => {
                      const isLast = rIdx === fitnessParameters.length - 1;
                      const keys = [param.label, param.name];
                      return (
                        <TableRow
                          key={`${param.label}-${rIdx}`}
                          sx={{
                            bgcolor: rIdx % 2 === 1 ? "#f8fafc" : "#ffffff",
                            "&:hover": { bgcolor: "#eff6ff" },
                          }}
                        >
                          <TableCell
                            sx={{
                              fontSize: "0.79rem",
                              fontWeight: 500,
                              color: "#1e293b",
                              borderRight: cellBorder,
                              borderBottom: isLast ? "none" : cellBorder,
                              py: 1,
                            }}
                          >
                            {param.label}
                          </TableCell>
                          {terms.map((term, tIdx) => {
                            const val = lookupTermValue(profile.fitnessResults, keys, term);
                            return (
                              <TableCell
                                key={term}
                                align="center"
                                sx={{
                                  fontSize: "0.79rem",
                                  fontWeight: val ? 700 : 400,
                                  color: val ? "#1e3a8a" : "#94a3b8",
                                  borderRight: tIdx < terms.length - 1 ? cellBorder : "none",
                                  borderBottom: isLast ? "none" : cellBorder,
                                  py: 1,
                                }}
                              >
                                {val}
                              </TableCell>
                            );
                          })}
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </TableContainer>

              {/* Selected Games & Coach Assessment OR Clean Empty State */}
              {games.length === 0 && !profile.scores && !profile.coachRemark ? (
                <Typography sx={{ fontSize: "0.84rem", color: "#64748b", mt: 1 }}>
                  No games selected for this student.
                </Typography>
              ) : (
                <Stack spacing={2.5} sx={{ mt: 2 }}>
                  {/* Assigned Games & Coach Assessment */}
                  <Grid container spacing={2}>
                    <Grid item xs={12} md={6}>
                      <Box
                        sx={{
                          p: 1.75,
                          height: "100%",
                          borderRadius: "4px",
                          border: "1px solid #fed7aa",
                          borderLeft: "4px solid #ea580c",
                          bgcolor: "#fff7ed",
                        }}
                      >
                        <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1.25 }}>
                          <SportsSoccerOutlined sx={{ fontSize: 18, color: "#ea580c" }} />
                          <Typography sx={{ fontWeight: 800, fontSize: "0.84rem", color: "#9a3412" }}>
                            Selected Games
                          </Typography>
                        </Stack>
                        {games.length === 0 ? (
                          <Typography sx={{ fontSize: "0.8rem", color: "#64748b" }}>
                            No games selected for this student.
                          </Typography>
                        ) : (
                          <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                            {games.map((game, idx) => {
                              const isPrimary = profile.primaryGame && game.toLowerCase() === profile.primaryGame.toLowerCase();
                              const col = GAME_COLORS[idx % GAME_COLORS.length];
                              return (
                                <Chip
                                  key={game}
                                  size="small"
                                  label={isPrimary ? `${game} (Primary)` : game}
                                  sx={{
                                    borderRadius: "4px",
                                    fontWeight: 700,
                                    fontSize: "0.75rem",
                                    bgcolor: isPrimary ? col : alpha(col, 0.12),
                                    color: isPrimary ? "#fff" : col,
                                    border: `1px solid ${alpha(col, isPrimary ? 1 : 0.35)}`,
                                  }}
                                />
                              );
                            })}
                          </Stack>
                        )}
                      </Box>
                    </Grid>

                    <Grid item xs={12} md={6}>
                      <Box
                        sx={{
                          p: 1.75,
                          height: "100%",
                          borderRadius: "4px",
                          border: "1px solid #a7f3d0",
                          borderLeft: "4px solid #059669",
                          bgcolor: "#ecfdf5",
                        }}
                      >
                        <Stack direction="row" spacing={1} alignItems="center" justifyContent="space-between" sx={{ mb: 1 }}>
                          <Stack direction="row" spacing={1} alignItems="center">
                            <SportsScoreOutlined sx={{ fontSize: 18, color: "#059669" }} />
                            <Typography sx={{ fontWeight: 800, fontSize: "0.84rem", color: "#065f46" }}>
                              Coach Assessment
                            </Typography>
                          </Stack>
                          {profile.assessedAt && (
                            <Typography sx={{ fontSize: "0.7rem", color: "#047857", fontWeight: 600 }}>
                              {fmtDate(profile.assessedAt)}
                            </Typography>
                          )}
                        </Stack>
                        <Typography sx={{ fontSize: "0.82rem", color: "#0f172a", fontWeight: 700 }}>
                          Score / Rating:{" "}
                          <Box component="span" sx={{ color: "#059669" }}>
                            {profile.scores || "Not yet graded"}
                          </Box>
                        </Typography>
                        <Typography sx={{ fontSize: "0.8rem", color: "#334155", mt: 0.5 }}>
                          {profile.coachRemark || "Coach remarks will appear here once updated by your sports mentor."}
                        </Typography>
                      </Box>
                    </Grid>
                  </Grid>

                  {/* 2. Technical Skills (conditional) */}
                  {showTechnicalSection && (
                    <TableContainer sx={{ borderRadius: "4px", border: cellBorder, overflowX: "auto" }}>
                      <Table size="small" sx={{ minWidth: 560, borderCollapse: "collapse" }}>
                        <TableHead>
                          <TableRow>
                            <TableCell
                              colSpan={terms.length + 1}
                              align="center"
                              sx={{ bgcolor: "#f3e8ff", borderBottom: cellBorder, py: 1 }}
                            >
                              <Typography sx={{ fontWeight: 800, fontSize: "0.82rem", color: "#6b21a8" }}>
                                {techSectionNo}. TECHNICAL SKILLS
                              </Typography>
                              {reportDesc.technical && (
                                <Typography sx={{ fontSize: "0.72rem", color: "#475569", mt: 0.25 }}>
                                  {reportDesc.technical}
                                </Typography>
                              )}
                            </TableCell>
                          </TableRow>
                          <TableRow sx={{ bgcolor: "#ede9fe" }}>
                            <TableCell align="center" sx={{ fontWeight: 800, fontSize: "0.76rem", borderRight: cellBorder, borderBottom: cellBorder, width: "48%" }}>
                              Skill / Technique
                            </TableCell>
                            {terms.map((term, idx) => (
                              <TableCell
                                key={term}
                                align="center"
                                sx={{ fontWeight: 800, fontSize: "0.76rem", borderRight: idx < terms.length - 1 ? cellBorder : "none", borderBottom: cellBorder }}
                              >
                                {term}
                              </TableCell>
                            ))}
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {studentTechniques.map((t, rIdx) => {
                            const isLast = rIdx === studentTechniques.length - 1;
                            return (
                              <TableRow key={`${t.name}-${rIdx}`} sx={{ bgcolor: rIdx % 2 === 1 ? "#faf5ff" : "#fff" }}>
                                <TableCell sx={{ fontSize: "0.78rem", borderRight: cellBorder, borderBottom: isLast ? "none" : cellBorder }}>
                                  {t.name}{t.game ? ` (${t.game})` : ""}
                                </TableCell>
                                {terms.map((term, tIdx) => (
                                  <TableCell
                                    key={term}
                                    align="center"
                                    sx={{ fontSize: "0.78rem", fontWeight: 600, borderRight: tIdx < terms.length - 1 ? cellBorder : "none", borderBottom: isLast ? "none" : cellBorder }}
                                  >
                                    {lookupTermValue(profile.technicalResults, [t.name], term)}
                                  </TableCell>
                                ))}
                              </TableRow>
                            );
                          })}
                        </TableBody>
                      </Table>
                    </TableContainer>
                  )}

                  {/* 3. Special Activities (conditional) */}
                  {showActivitySection && (
                    <TableContainer sx={{ borderRadius: "4px", border: cellBorder, overflowX: "auto" }}>
                      <Table size="small" sx={{ minWidth: 560, borderCollapse: "collapse" }}>
                        <TableHead>
                          <TableRow>
                            <TableCell
                              colSpan={terms.length + 1}
                              align="center"
                              sx={{ bgcolor: "#fce7f3", borderBottom: cellBorder, py: 1 }}
                            >
                              <Typography sx={{ fontWeight: 800, fontSize: "0.82rem", color: "#9d174d" }}>
                                {actSectionNo}. SPECIAL ACTIVITIES
                              </Typography>
                              {reportDesc.special && (
                                <Typography sx={{ fontSize: "0.72rem", color: "#475569", mt: 0.25 }}>
                                  {reportDesc.special}
                                </Typography>
                              )}
                            </TableCell>
                          </TableRow>
                          <TableRow sx={{ bgcolor: "#fdf2f8" }}>
                            <TableCell align="center" sx={{ fontWeight: 800, fontSize: "0.76rem", borderRight: cellBorder, borderBottom: cellBorder, width: "48%" }}>
                              Activity
                            </TableCell>
                            {terms.map((term, idx) => (
                              <TableCell
                                key={term}
                                align="center"
                                sx={{ fontWeight: 800, fontSize: "0.76rem", borderRight: idx < terms.length - 1 ? cellBorder : "none", borderBottom: cellBorder }}
                              >
                                {term}
                              </TableCell>
                            ))}
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {studentActivities.map((a, rIdx) => {
                            const isLast = rIdx === studentActivities.length - 1;
                            return (
                              <TableRow key={`${a.name}-${rIdx}`} sx={{ bgcolor: rIdx % 2 === 1 ? "#fff1f2" : "#fff" }}>
                                <TableCell sx={{ fontSize: "0.78rem", borderRight: cellBorder, borderBottom: isLast ? "none" : cellBorder }}>
                                  {a.name}{a.game ? ` (${a.game})` : ""}
                                </TableCell>
                                {terms.map((term, tIdx) => (
                                  <TableCell
                                    key={term}
                                    align="center"
                                    sx={{ fontSize: "0.78rem", fontWeight: 600, borderRight: tIdx < terms.length - 1 ? cellBorder : "none", borderBottom: isLast ? "none" : cellBorder }}
                                  >
                                    {lookupTermValue(profile.activityResults, [a.name], term)}
                                  </TableCell>
                                ))}
                              </TableRow>
                            );
                          })}
                        </TableBody>
                      </Table>
                    </TableContainer>
                  )}

                  {/* 4. General Attitude (conditional) */}
                  {showAttitudeSection && (
                    <TableContainer sx={{ borderRadius: "4px", border: cellBorder, overflowX: "auto" }}>
                      <Table size="small" sx={{ minWidth: 560, borderCollapse: "collapse" }}>
                        <TableHead>
                          <TableRow>
                            <TableCell
                              colSpan={terms.length + 1}
                              align="center"
                              sx={{ bgcolor: "#dcfce7", borderBottom: cellBorder, py: 1 }}
                            >
                              <Typography sx={{ fontWeight: 800, fontSize: "0.82rem", color: "#166534" }}>
                                {attSectionNo}. GENERAL ATTITUDE
                              </Typography>
                              {reportDesc.attitude && (
                                <Typography sx={{ fontSize: "0.72rem", color: "#475569", mt: 0.25 }}>
                                  {reportDesc.attitude}
                                </Typography>
                              )}
                            </TableCell>
                          </TableRow>
                          <TableRow sx={{ bgcolor: "#ecfdf5" }}>
                            <TableCell align="center" sx={{ fontWeight: 800, fontSize: "0.76rem", borderRight: cellBorder, borderBottom: cellBorder, width: "48%" }}>
                              Parameter
                            </TableCell>
                            {terms.map((term, idx) => (
                              <TableCell
                                key={term}
                                align="center"
                                sx={{ fontWeight: 800, fontSize: "0.76rem", borderRight: idx < terms.length - 1 ? cellBorder : "none", borderBottom: cellBorder }}
                              >
                                {term}
                              </TableCell>
                            ))}
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {attitudes.map((a, rIdx) => {
                            const isLast = rIdx === attitudes.length - 1;
                            return (
                              <TableRow key={`${a.name}-${rIdx}`} sx={{ bgcolor: rIdx % 2 === 1 ? "#f0fdf4" : "#fff" }}>
                                <TableCell sx={{ fontSize: "0.78rem", borderRight: cellBorder, borderBottom: isLast ? "none" : cellBorder }}>
                                  {a.name}
                                </TableCell>
                                {terms.map((term, tIdx) => (
                                  <TableCell
                                    key={term}
                                    align="center"
                                    sx={{ fontSize: "0.78rem", fontWeight: 600, borderRight: tIdx < terms.length - 1 ? cellBorder : "none", borderBottom: isLast ? "none" : cellBorder }}
                                  >
                                    {lookupTermValue(profile.attitudeResults, [a.name], term)}
                                  </TableCell>
                                ))}
                              </TableRow>
                            );
                          })}
                        </TableBody>
                      </Table>
                    </TableContainer>
                  )}
                </Stack>
              )}
            </CardContent>
          </Card>
        </>
      )}
    </Box>
  );
}
