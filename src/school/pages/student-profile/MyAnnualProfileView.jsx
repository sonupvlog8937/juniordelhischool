import React, { useCallback, useEffect, useState } from "react";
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
  LinearProgress,
  Stack,
  Tooltip,
  Typography,
} from "@mui/material";
import {
  Add as AddIcon,
  AutoAwesomeOutlined,
  BarChartOutlined,
  ChatBubbleOutline,
  CheckCircleOutline,
  EventAvailableOutlined,
  HistoryOutlined,
  ListAltOutlined,
  PrintOutlined,
  Refresh,
  TrendingUpOutlined,
} from "@mui/icons-material";
import { baseUrl } from "../../../environment";

const PILLAR_COLORS = ["#4f46e5", "#0ea5e9", "#10b981", "#f59e0b", "#ec4899", "#9333ea", "#0d9488", "#e11d48"];

const fmtDate = (iso) => {
  if (!iso) return "-";
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return "-";
  return dt.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
};

const esc = (v) =>
  String(v ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

function printAnnualProfile({ school, student, summary, pillarProgress, mentorSummary, progression }) {
  const pillarsHtml = pillarProgress
    .map(
      (p) => `<tr><td>${esc(p.pillar)}</td><td style="text-align:center">${p.verified}/${p.total}</td><td style="text-align:center">${p.progress}%</td></tr>`
    )
    .join("");
  const progHtml = progression
    .map((g) => `<div class="step"><b>${esc(g.grade)}</b> — ${esc(g.title)}<br/><span style="color:#475569">${esc(g.description)}</span></div>`)
    .join("");
  const html = `<!doctype html><html><head><meta charset="utf-8"><title>Annual Profile</title>
    <style>@page{size:A4 portrait;margin:8mm}*{box-sizing:border-box;-webkit-print-color-adjust:exact!important;print-color-adjust:exact!important}
    body{font-family:Arial,sans-serif;margin:2mm;padding:14px 16px;border:2px solid #334155;border-top:4px solid #4f46e5;border-radius:4px;color:#1e293b}h1{margin:0 0 4px}
    .sub{color:#64748b;font-size:12px;margin-bottom:16px}h3{margin:18px 0 8px;color:#4f46e5}
    table{width:100%;border-collapse:collapse;font-size:12px;border:1.8px solid #334155}th,td{border:1.2px solid #475569;padding:7px 9px}
    .box{padding:10px 12px;border:1.4px solid #64748b;border-radius:4px;margin-bottom:8px;font-size:12.5px}
    .step{padding:8px 12px;border-left:4px solid #4f46e5;background:#f8fafc;margin-bottom:8px;font-size:12px}</style></head><body>
    <h1>${esc(school?.school_name || "School")} — Annual Profile</h1>
    <div class="sub">${esc([student?.name, student?.className, student?.admissionNo ? `Adm: ${student.admissionNo}` : ""].filter(Boolean).join(" | "))}</div>
    <p style="font-size:12.5px"><b>Total Entries:</b> ${summary.totalEntries} | <b>Verified:</b> ${summary.verifiedEntries} | <b>Pillars Covered:</b> ${summary.pillarsCovered}/${summary.totalPillars} | <b>Attendance:</b> ${summary.attendancePct}%</p>
    <h3>Pillar-wise Progress</h3>
    <table><thead><tr><th>Pillar</th><th>Verified / Total</th><th>Progress</th></tr></thead><tbody>${pillarsHtml || '<tr><td colspan="3">No pillar data</td></tr>'}</tbody></table>
    <h3>Annual Mentor Summary</h3>
    <div class="box"><b>Academic Growth:</b> ${esc(mentorSummary?.academicGrowth)}</div>
    <div class="box"><b>Leadership &amp; Responsibility:</b> ${esc(mentorSummary?.leadershipResponsibility)}</div>
    <div class="box"><b>Reflection:</b> ${esc(mentorSummary?.reflection)}</div>
    <h3>Year-by-Year Progression</h3>${progHtml}
    </body></html>`;
  const win = window.open("", "_blank", "width=850,height=680");
  if (!win) return;
  win.document.open();
  win.document.write(html);
  win.document.close();
  win.focus();
  setTimeout(() => win.print(), 250);
}

export default function MyAnnualProfileView() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [data, setData] = useState(null);

  const loadAnnual = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    setError("");
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(`${baseUrl}/student-profile/my-annual`, {
        headers: { Authorization: token?.startsWith("Bearer ") ? token : `Bearer ${token || ""}` },
      });
      if (res.data?.success) {
        setData(res.data.data || null);
      } else {
        setError(res.data?.message || "Unable to load annual profile.");
      }
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load annual profile from server.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadAnnual(false);
  }, [loadAnnual]);

  const school = data?.school || {};
  const student = data?.student || {};
  const summary = data?.summary || {
    totalEntries: 0,
    verifiedEntries: 0,
    submittedEntries: 0,
    pillarsCovered: 0,
    totalPillars: 0,
    completionPct: 0,
    sportsCount: 0,
    attendancePct: 0,
    examAvgPct: 0,
  };
  const pillarProgress = data?.pillarProgress || [];
  const mentorSummary = data?.mentorSummary || {};
  const mentorRemarks = data?.mentorRemarks || [];
  const progression = data?.progression || [];
  const recentEntries = data?.recentEntries || [];

  const kpiCards = [
    {
      label: "TOTAL ENTRIES",
      value: summary.totalEntries,
      sub: `${summary.submittedEntries} pending review`,
      gradient: "linear-gradient(135deg, #2563eb 0%, #4f46e5 100%)",
      shadow: "rgba(37, 99, 235, 0.28)",
      icon: ListAltOutlined,
    },
    {
      label: "VERIFIED ENTRIES",
      value: summary.verifiedEntries,
      sub: `${summary.completionPct}% verified`,
      gradient: "linear-gradient(135deg, #059669 0%, #14b8a6 100%)",
      shadow: "rgba(5, 150, 105, 0.28)",
      icon: CheckCircleOutline,
    },
    {
      label: "PILLARS COVERED",
      value: `${summary.pillarsCovered}/${summary.totalPillars}`,
      sub: `${summary.sportsCount} sports records`,
      gradient: "linear-gradient(135deg, #9333ea 0%, #ec4899 100%)",
      shadow: "rgba(147, 51, 234, 0.28)",
      icon: AutoAwesomeOutlined,
    },
    {
      label: "ATTENDANCE",
      value: `${summary.attendancePct}%`,
      sub: summary.examAvgPct > 0 ? `Exam avg: ${summary.examAvgPct}%` : "This year attendance",
      gradient: "linear-gradient(135deg, #f59e0b 0%, #f97316 100%)",
      shadow: "rgba(249, 115, 22, 0.28)",
      icon: EventAvailableOutlined,
    },
  ];

  const mentorBlocks = [
    {
      title: "Academic Growth",
      text: mentorSummary.academicGrowth || "Keep participating in academic and project-based tasks to build strong evidence.",
      color: "#2563eb",
      bg: "#eff6ff",
    },
    {
      title: "Leadership & Responsibility",
      text: mentorSummary.leadershipResponsibility || "Take visible roles in group presentations, clubs, and school volunteering.",
      color: "#059669",
      bg: "#ecfdf5",
    },
    {
      title: "Reflection",
      text: mentorSummary.reflection || "Add deeper reflections about personal learning and impact in your profile entries.",
      color: "#9333ea",
      bg: "#faf5ff",
    },
  ];

  return (
    <Box
      sx={{
        p: { xs: 1.5, md: 2.5 },
        minHeight: "calc(100vh - 64px)",
        background: "linear-gradient(180deg, #f5f3ff 0%, #eff6ff 48%, #ecfdf5 100%)",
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
          background: "linear-gradient(120deg, #4f46e5 0%, #0ea5e9 50%, #10b981 100%)",
          boxShadow: "0 12px 26px -12px rgba(79, 70, 229, 0.42)",
        }}
      >
        <Box sx={{ position: "absolute", right: -45, top: -55, width: 175, height: 175, borderRadius: "50%", bgcolor: "rgba(255,255,255,0.12)" }} />
        <Box sx={{ position: "absolute", right: 145, bottom: -65, width: 130, height: 130, borderRadius: "50%", bgcolor: "rgba(255,255,255,0.08)" }} />

        <CardContent sx={{ p: { xs: 2, md: 2.5 }, position: "relative" }}>
          <Stack
            direction={{ xs: "column", md: "row" }}
            justifyContent="space-between"
            alignItems={{ xs: "flex-start", md: "center" }}
            spacing={1.5}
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
                <TrendingUpOutlined sx={{ fontSize: 24, color: "#fff" }} />
              </Box>
              <Box>
                <Typography fontSize={10} fontWeight={700} sx={{ letterSpacing: 1.3, opacity: 0.88 }}>
                  STUDENT PORTFOLIO · ANNUAL PROFILE
                </Typography>
                <Typography fontSize={{ xs: 19, md: 22 }} fontWeight={800} lineHeight={1.2}>
                  Annual Profile
                </Typography>
                <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap mt={0.5}>
                  {student.name ? (
                    <Chip size="small" label={student.name} sx={{ height: 20, borderRadius: "4px", bgcolor: "rgba(255,255,255,0.2)", color: "#fff", fontSize: 10.5, fontWeight: 700 }} />
                  ) : null}
                  {student.className ? (
                    <Chip size="small" label={`${student.className}${student.section ? ` - ${student.section}` : ""}`} sx={{ height: 20, borderRadius: "4px", bgcolor: "rgba(255,255,255,0.2)", color: "#fff", fontSize: 10.5, fontWeight: 700 }} />
                  ) : null}
                  {student.admissionNo ? (
                    <Chip size="small" label={`Adm: ${student.admissionNo}`} sx={{ height: 20, borderRadius: "4px", bgcolor: "rgba(15,23,42,0.22)", color: "#fff", fontSize: 10.5, fontWeight: 700 }} />
                  ) : null}
                </Stack>
              </Box>
            </Stack>

            <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
              <Button
                size="small"
                variant="outlined"
                onClick={() => navigate("/school/student-profile/all-entries")}
                sx={{
                  height: 34,
                  borderRadius: "4px",
                  textTransform: "none",
                  fontSize: 12,
                  fontWeight: 700,
                  color: "#fff",
                  borderColor: "rgba(255,255,255,0.5)",
                  bgcolor: "rgba(255,255,255,0.12)",
                  "&:hover": { borderColor: "#fff", bgcolor: "rgba(255,255,255,0.24)" },
                }}
              >
                My Entries
              </Button>
              <Button
                size="small"
                variant="contained"
                disableElevation
                startIcon={<PrintOutlined sx={{ fontSize: 15 }} />}
                disabled={!data}
                onClick={() => printAnnualProfile({ school, student, summary, pillarProgress, mentorSummary, progression })}
                sx={{
                  height: 34,
                  borderRadius: "4px",
                  textTransform: "none",
                  fontSize: 12,
                  fontWeight: 700,
                  bgcolor: "#fff",
                  color: "#4f46e5",
                  "&:hover": { bgcolor: "#eef2ff" },
                }}
              >
                Print Profile
              </Button>
              <Tooltip title="Refresh">
                <IconButton
                  size="small"
                  onClick={() => loadAnnual(true)}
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

      {loading ? (
        <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
          <CircularProgress size={32} sx={{ color: "#4f46e5" }} />
        </Box>
      ) : (
        <>
          {/* 4 Colorful KPI Cards */}
          <Grid container spacing={1.75} sx={{ mb: 2.25 }}>
            {kpiCards.map((c) => {
              const Icon = c.icon;
              return (
                <Grid item xs={6} md={3} key={c.label}>
                  <Card
                    elevation={0}
                    sx={{
                      borderRadius: "6px",
                      color: "#fff",
                      background: c.gradient,
                      boxShadow: `0 10px 20px -10px ${c.shadow}`,
                    }}
                  >
                    <CardContent sx={{ p: 2, "&:last-child": { pb: 2 } }}>
                      <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
                        <Box>
                          <Typography fontSize={10} fontWeight={800} letterSpacing={0.6} sx={{ opacity: 0.92 }}>
                            {c.label}
                          </Typography>
                          <Typography fontSize={{ xs: 20, md: 24 }} fontWeight={800} lineHeight={1.25} mt={0.25}>
                            {c.value}
                          </Typography>
                          <Typography fontSize={11} sx={{ opacity: 0.88 }}>
                            {c.sub}
                          </Typography>
                        </Box>
                        <Box sx={{ width: 34, height: 34, borderRadius: "4px", bgcolor: "rgba(255,255,255,0.22)", display: "grid", placeItems: "center" }}>
                          <Icon sx={{ fontSize: 18 }} />
                        </Box>
                      </Stack>
                    </CardContent>
                  </Card>
                </Grid>
              );
            })}
          </Grid>

          {/* 2-Column Main Section: Pillar-wise Progress + Annual Mentor Summary */}
          <Grid container spacing={2} sx={{ mb: 2.25 }}>
            <Grid item xs={12} md={6}>
              <Card
                elevation={0}
                sx={{
                  height: "100%",
                  borderRadius: "6px",
                  overflow: "hidden",
                  border: "1px solid #e2e8f0",
                  bgcolor: "#fff",
                }}
              >
                <Box sx={{ height: 4, background: "linear-gradient(90deg, #4f46e5, #0ea5e9, #10b981, #f59e0b)" }} />
                <CardContent sx={{ p: 2.25 }}>
                  <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1.75}>
                    <Stack direction="row" spacing={1} alignItems="center">
                      <BarChartOutlined sx={{ fontSize: 19, color: "#4f46e5" }} />
                      <Typography fontSize={14.5} fontWeight={800} color="#1e293b">
                        Pillar-wise Progress
                      </Typography>
                    </Stack>
                    <Chip size="small" label={`${pillarProgress.length} Pillars`} sx={{ height: 21, borderRadius: "4px", fontSize: 10.5, fontWeight: 700, bgcolor: "#eef2ff", color: "#4f46e5" }} />
                  </Stack>

                  {pillarProgress.length === 0 ? (
                    <Box sx={{ textAlign: "center", py: 4.5, borderRadius: "4px", bgcolor: "#f8fafc", border: "1px dashed #cbd5e1" }}>
                      <Typography fontSize={12.5} color="#64748b" mb={1.5}>
                        No pillar progress yet. Add entries to see your growth across pillars.
                      </Typography>
                      <Button
                        size="small"
                        variant="contained"
                        disableElevation
                        startIcon={<AddIcon sx={{ fontSize: 15 }} />}
                        onClick={() => navigate("/school/student-profile/all-entries")}
                        sx={{ borderRadius: "4px", textTransform: "none", fontSize: 12, fontWeight: 700, bgcolor: "#4f46e5" }}
                      >
                        Add Entry
                      </Button>
                    </Box>
                  ) : (
                    <Stack spacing={1.5}>
                      {pillarProgress.map((p, idx) => {
                        const color = PILLAR_COLORS[idx % PILLAR_COLORS.length];
                        return (
                          <Box key={p.pillar} sx={{ p: 1.5, borderRadius: "4px", border: `1px solid ${color}30`, bgcolor: `${color}08` }}>
                            <Stack direction="row" justifyContent="space-between" alignItems="center" mb={0.75}>
                              <Stack direction="row" spacing={0.8} alignItems="center">
                                <Box sx={{ width: 9, height: 9, borderRadius: "2px", bgcolor: color }} />
                                <Typography fontSize={13} fontWeight={700} color="#1e293b">
                                  {p.pillar}
                                </Typography>
                              </Stack>
                              <Chip
                                size="small"
                                label={`${p.verified}/${p.total}`}
                                sx={{ height: 20, borderRadius: "4px", fontSize: 10.5, fontWeight: 700, bgcolor: color, color: "#fff" }}
                              />
                            </Stack>
                            <LinearProgress
                              variant="determinate"
                              value={p.progress}
                              sx={{
                                height: 7,
                                borderRadius: "4px",
                                bgcolor: `${color}22`,
                                "& .MuiLinearProgress-bar": { borderRadius: "4px", bgcolor: color },
                              }}
                            />
                            <Stack direction="row" justifyContent="space-between" mt={0.6}>
                              <Typography fontSize={11} fontWeight={600} color={color}>
                                {p.progress}% verified
                              </Typography>
                              <Typography fontSize={11} color="#64748b">
                                {p.submitted} pending{p.draft ? ` · ${p.draft} draft` : ""}
                              </Typography>
                            </Stack>
                          </Box>
                        );
                      })}
                    </Stack>
                  )}
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} md={6}>
              <Card
                elevation={0}
                sx={{
                  height: "100%",
                  borderRadius: "6px",
                  overflow: "hidden",
                  border: "1px solid #e2e8f0",
                  bgcolor: "#fff",
                }}
              >
                <Box sx={{ height: 4, background: "linear-gradient(90deg, #ec4899, #9333ea, #2563eb)" }} />
                <CardContent sx={{ p: 2.25 }}>
                  <Stack direction="row" spacing={1} alignItems="center" mb={1.75}>
                    <ChatBubbleOutline sx={{ fontSize: 18, color: "#9333ea" }} />
                    <Typography fontSize={14.5} fontWeight={800} color="#1e293b">
                      Annual Mentor Summary
                    </Typography>
                  </Stack>

                  <Stack spacing={1.25}>
                    {mentorBlocks.map((b) => (
                      <Box
                        key={b.title}
                        sx={{
                          p: 1.5,
                          borderRadius: "4px",
                          bgcolor: b.bg,
                          border: `1px solid ${b.color}28`,
                          borderLeft: `4px solid ${b.color}`,
                        }}
                      >
                        <Typography fontSize={12.5} fontWeight={800} color={b.color} mb={0.35}>
                          {b.title}
                        </Typography>
                        <Typography fontSize={12} color="#334155" lineHeight={1.55}>
                          {b.text}
                        </Typography>
                      </Box>
                    ))}
                  </Stack>

                  {mentorRemarks.length > 0 ? (
                    <Box sx={{ mt: 2 }}>
                      <Typography fontSize={11} fontWeight={800} color="#64748b" letterSpacing={0.5} mb={0.8}>
                        MENTOR REMARKS
                      </Typography>
                      <Stack spacing={0.75}>
                        {mentorRemarks.map((rm) => (
                          <Box key={rm._id} sx={{ p: 1.1, borderRadius: "4px", bgcolor: "#f8fafc", border: "1px solid #e2e8f0" }}>
                            <Typography fontSize={11.5} fontWeight={700} color="#0f172a">
                              {rm.eventName} · <span style={{ color: "#64748b", fontWeight: 500 }}>{rm.reviewedBy}</span>
                            </Typography>
                            <Typography fontSize={11.5} color="#475569">{rm.remark}</Typography>
                          </Box>
                        ))}
                      </Stack>
                    </Box>
                  ) : null}
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          {/* Year-by-Year Progression */}
          <Card
            elevation={0}
            sx={{
              mb: recentEntries.length > 0 ? 2.25 : 0,
              borderRadius: "6px",
              overflow: "hidden",
              border: "1px solid #e2e8f0",
              bgcolor: "#fff",
            }}
          >
            <Box sx={{ height: 4, background: "linear-gradient(90deg, #f97316, #ec4899, #4f46e5, #0d9488)" }} />
            <CardContent sx={{ p: 2.25 }}>
              <Stack direction="row" spacing={1} alignItems="center" mb={1.75}>
                <HistoryOutlined sx={{ fontSize: 19, color: "#0f766e" }} />
                <Typography fontSize={14.5} fontWeight={800} color="#1e293b">
                  Year-by-Year Progression
                </Typography>
              </Stack>

              <Stack spacing={1.25}>
                {progression.map((g, idx) => {
                  const color = PILLAR_COLORS[(idx + 2) % PILLAR_COLORS.length];
                  return (
                    <Stack
                      key={g.grade}
                      direction={{ xs: "column", sm: "row" }}
                      spacing={1.5}
                      alignItems={{ xs: "flex-start", sm: "center" }}
                      sx={{
                        p: 1.5,
                        borderRadius: "4px",
                        border: `1px solid ${g.isCurrent ? color : "#e2e8f0"}`,
                        bgcolor: g.isCurrent ? `${color}08` : "#fff",
                      }}
                    >
                      <Box
                        sx={{
                          minWidth: 92,
                          px: 1.5,
                          py: 0.7,
                          borderRadius: "4px",
                          textAlign: "center",
                          fontWeight: 800,
                          fontSize: 12,
                          color: "#fff",
                          bgcolor: color,
                          flexShrink: 0,
                        }}
                      >
                        {g.grade}
                      </Box>
                      <Box sx={{ flex: 1 }}>
                        <Typography fontSize={13} fontWeight={800} color="#0f172a">
                          {g.title}
                        </Typography>
                        <Typography fontSize={12} color="#64748b" mt={0.2}>
                          {g.description}
                        </Typography>
                      </Box>
                      <Chip
                        size="small"
                        label={`${g.verified}/${g.total} Verified`}
                        sx={{
                          height: 23,
                          borderRadius: "4px",
                          fontSize: 11,
                          fontWeight: 700,
                          bgcolor: `${color}18`,
                          color,
                        }}
                      />
                    </Stack>
                  );
                })}
              </Stack>
            </CardContent>
          </Card>

          {/* Recent Portfolio Highlights */}
          {recentEntries.length > 0 ? (
            <Card elevation={0} sx={{ borderRadius: "6px", overflow: "hidden", border: "1px solid #e2e8f0", bgcolor: "#fff" }}>
              <Box sx={{ height: 4, background: "linear-gradient(90deg, #0ea5e9, #10b981)" }} />
              <CardContent sx={{ p: 2.25 }}>
                <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1.25}>
                  <Typography fontSize={13.5} fontWeight={800} color="#1e293b">
                    Recent Portfolio Highlights
                  </Typography>
                  <Button size="small" onClick={() => navigate("/school/student-profile/all-entries")} sx={{ textTransform: "none", fontSize: 11.5, fontWeight: 700 }}>
                    View All
                  </Button>
                </Stack>
                <Grid container spacing={1.25}>
                  {recentEntries.map((en, idx) => {
                    const color = PILLAR_COLORS[idx % PILLAR_COLORS.length];
                    return (
                      <Grid item xs={12} sm={6} md={4} key={en._id}>
                        <Box sx={{ p: 1.25, borderRadius: "4px", border: "1px solid #e2e8f0", borderLeft: `4px solid ${color}`, bgcolor: "#fafafa" }}>
                          <Typography fontSize={12.5} fontWeight={700} color="#0f172a" noWrap>
                            {en.title}
                          </Typography>
                          <Stack direction="row" justifyContent="space-between" alignItems="center" mt={0.5}>
                            <Typography fontSize={11} color="#64748b">
                              {en.pillar} · {fmtDate(en.date)}
                            </Typography>
                            <Chip size="small" label={en.status} sx={{ height: 18, borderRadius: "4px", fontSize: 10, fontWeight: 700, bgcolor: `${color}18`, color }} />
                          </Stack>
                        </Box>
                      </Grid>
                    );
                  })}
                </Grid>
              </CardContent>
            </Card>
          ) : null}
        </>
      )}
    </Box>
  );
}
