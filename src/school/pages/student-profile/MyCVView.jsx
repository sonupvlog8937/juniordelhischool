import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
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
  Collapse,
  Divider,
  Grid,
  IconButton,
  Link,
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
  Add as AddIcon,
  ArrowDropDown,
  ArrowRight,
  BarChartOutlined,
  CheckCircleOutline,
  DescriptionOutlined,
  DownloadOutlined,
  EmojiEventsOutlined,
  LinkOutlined,
  OpenInNewOutlined,
  PrintOutlined,
  Refresh,
  SportsSoccerOutlined,
  VerifiedOutlined,
  WorkspacePremiumOutlined,
} from "@mui/icons-material";
import { baseUrl } from "../../../environment";

const TEMPLATES = [
  {
    id: 1,
    tag: "TEMPLATE 1",
    name: "JIRS Complete Profile",
    desc: "Every section, with the Impact Index",
    color: "#4f46e5",
    bg: "#eef2ff",
    border: "#c7d2fe",
    accentGrad: "linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)",
  },
  {
    id: 2,
    tag: "TEMPLATE 2",
    name: "Narrative Portfolio",
    desc: "Story-driven reflection & growth narrative",
    color: "#0284c7",
    bg: "#f0f9ff",
    border: "#bae6fd",
    accentGrad: "linear-gradient(135deg, #0284c7 0%, #0d9488 100%)",
  },
  {
    id: 3,
    tag: "TEMPLATE 3",
    name: "Student Impact Profile",
    desc: "Highlights leadership, service & outcomes",
    color: "#059669",
    bg: "#ecfdf5",
    border: "#a7f3d0",
    accentGrad: "linear-gradient(135deg, #059669 0%, #0891b2 100%)",
  },
  {
    id: 4,
    tag: "TEMPLATE 4",
    name: "Global Profile (ATS)",
    desc: "Clean structured format for international admissions",
    color: "#7c3aed",
    bg: "#f5f3ff",
    border: "#ddd6fe",
    accentGrad: "linear-gradient(135deg, #7c3aed 0%, #db2777 100%)",
  },
  {
    id: 5,
    tag: "TEMPLATE 5",
    name: "Common App Style",
    desc: "Concise activity list & impact notes",
    color: "#d97706",
    bg: "#fffbeb",
    border: "#fde68a",
    accentGrad: "linear-gradient(135deg, #d97706 0%, #ea580c 100%)",
  },
  {
    id: 6,
    tag: "TEMPLATE 6",
    name: "Future Ready Transcript",
    desc: "Competency-mapped lifelong record",
    color: "#e11d48",
    bg: "#fff1f2",
    border: "#fecdd3",
    accentGrad: "linear-gradient(135deg, #e11d48 0%, #9333ea 100%)",
  },
];

const PILLAR_COLORS = ["#4f46e5", "#0ea5e9", "#10b981", "#f59e0b", "#ec4899", "#9333ea", "#0d9488", "#e11d48"];

const fmtLongDate = (iso) => {
  const dt = iso ? new Date(iso) : new Date();
  if (Number.isNaN(dt.getTime())) return "-";
  return dt.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
};

const fmtShortDate = (iso) => {
  if (!iso) return "-";
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return "-";
  return dt.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
};

const getInitials = (name = "") => {
  const parts = String(name || "").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "ST";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
};

const parseGradeNum = (val) => {
  if (typeof val === "number" && val >= 1 && val <= 12) return val;
  const m = String(val || "").match(/\d+/);
  if (!m) return null;
  const n = parseInt(m[0], 10);
  return n >= 1 && n <= 12 ? n : null;
};

const escapeHtml = (str) =>
  String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

export default function MyCVView() {
  const navigate = useNavigate();
  const printRef = useRef(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cvData, setCvData] = useState(null);
  const [selectedTemplateId, setSelectedTemplateId] = useState(1);
  const [selectedAsOnGrade, setSelectedAsOnGrade] = useState("today");
  const [showTable, setShowTable] = useState(false);

  const loadCV = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(`${baseUrl}/student-profile/my-cv`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (res.data?.success && res.data?.data) {
        setCvData(res.data.data);
      } else {
        setError(res.data?.message || "Unable to load your CV.");
      }
    } catch (err) {
      setError(err?.response?.data?.message || "Unable to load your CV right now.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCV();
  }, [loadCV]);

  const student = useMemo(() => cvData?.student || {}, [cvData]);
  const schoolName = cvData?.schoolName || "School";
  const allEntries = useMemo(() => (Array.isArray(cvData?.entries) ? cvData.entries : []), [cvData]);
  const sports = useMemo(() => (Array.isArray(cvData?.sports) ? cvData.sports : []), [cvData]);
  const allPillars = useMemo(() => (Array.isArray(cvData?.pillars) ? cvData.pillars : []), [cvData]);
  const gradeTimeline = useMemo(
    () => (Array.isArray(cvData?.gradeTimeline) ? cvData.gradeTimeline : []),
    [cvData]
  );
  const pastGrades = useMemo(
    () => (Array.isArray(cvData?.pastGrades) ? cvData.pastGrades : []),
    [cvData]
  );

  const activeTemplate = useMemo(
    () => TEMPLATES.find((t) => t.id === selectedTemplateId) || TEMPLATES[0],
    [selectedTemplateId]
  );

  const activeAsOnObj = useMemo(() => {
    if (selectedAsOnGrade === "today") return null;
    return gradeTimeline.find((g) => String(g.gradeNum) === String(selectedAsOnGrade)) || null;
  }, [selectedAsOnGrade, gradeTimeline]);

  const asOnDateLabel = useMemo(() => {
    if (activeAsOnObj?.asOnDate) return fmtLongDate(activeAsOnObj.asOnDate);
    return fmtLongDate(cvData?.generatedAt || new Date().toISOString());
  }, [activeAsOnObj, cvData]);

  // Filter verified entries as of selected grade cutoff
  const visibleEntries = useMemo(() => {
    if (selectedAsOnGrade === "today") return allEntries;
    const cutoff = Number(selectedAsOnGrade);
    const currentGrade = student.gradeNum || 12;
    return allEntries.filter((e) => {
      const gn = parseGradeNum(e.className) || currentGrade;
      return gn <= cutoff;
    });
  }, [allEntries, selectedAsOnGrade, student.gradeNum]);

  const filteredSummary = useMemo(() => {
    const coveredSet = new Set(visibleEntries.map((e) => String(e.pillar || "General").toLowerCase()));
    const totalAreas = allPillars.length > 0 ? allPillars.length : coveredSet.size;
    const evidenceLinks = visibleEntries.filter((e) => Boolean(e.evidenceUrl)).length;
    const impactScore = Math.min(
      100,
      visibleEntries.length * 12 + coveredSet.size * 8 + evidenceLinks * 5 + sports.length * 6
    );
    return {
      verifiedRecords: visibleEntries.length,
      areasCovered: coveredSet.size,
      totalAreas,
      evidenceLinks,
      sportsProfiles: sports.length,
      impactScore,
    };
  }, [visibleEntries, allPillars.length, sports.length]);

  const groupedByPillar = useMemo(() => {
    const map = new Map();
    visibleEntries.forEach((en) => {
      const key = String(en.pillar || "General").trim() || "General";
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(en);
    });
    return Array.from(map.entries()).map(([pillar, items], idx) => ({
      pillar,
      color: PILLAR_COLORS[idx % PILLAR_COLORS.length],
      items,
    }));
  }, [visibleEntries]);

  const maxTimelineVal = useMemo(() => {
    const max = Math.max(...gradeTimeline.map((g) => g.total || 0), 1);
    return max;
  }, [gradeTimeline]);

  const handleDownloadDoc = () => {
    if (visibleEntries.length === 0) return;
    const sectionsHtml = groupedByPillar
      .map(
        (grp) => `
        <h3 style="color:${grp.color};border-bottom:2px solid ${grp.color};padding-bottom:4px;margin-top:18px;">
          ${escapeHtml(grp.pillar)} (${grp.items.length})
        </h3>
        <table style="width:100%;border-collapse:collapse;font-size:12px;">
          <thead>
            <tr style="background:#f1f5f9;">
              <th style="text-align:left;padding:6px;border:1px solid #cbd5e1;">Activity / Achievement</th>
              <th style="text-align:left;padding:6px;border:1px solid #cbd5e1;">Outcome / Role</th>
              <th style="text-align:left;padding:6px;border:1px solid #cbd5e1;">Date</th>
              <th style="text-align:left;padding:6px;border:1px solid #cbd5e1;">Notes</th>
            </tr>
          </thead>
          <tbody>
            ${grp.items
              .map(
                (en) => `
              <tr>
                <td style="padding:6px;border:1px solid #cbd5e1;"><strong>${escapeHtml(en.title)}</strong>${
                  en.evidenceUrl ? `<br/><a href="${escapeHtml(en.evidenceUrl)}">Evidence Link</a>` : ""
                }</td>
                <td style="padding:6px;border:1px solid #cbd5e1;">${escapeHtml(en.achievement || en.eventType || "Verified")}</td>
                <td style="padding:6px;border:1px solid #cbd5e1;">${escapeHtml(fmtShortDate(en.date))}</td>
                <td style="padding:6px;border:1px solid #cbd5e1;">${escapeHtml(en.description || "-")}</td>
              </tr>`
              )
              .join("")}
          </tbody>
        </table>`
      )
      .join("");

    const sportsHtml =
      sports.length > 0
        ? `
      <h3 style="color:#059669;border-bottom:2px solid #059669;padding-bottom:4px;margin-top:18px;">Sports Profile</h3>
      <ul style="font-size:12px;">
        ${sports
          .map(
            (s) =>
              `<li><strong>${escapeHtml(s.game || s.sport || s.title || "Sport")}</strong>${
                s.position || s.level ? ` — ${escapeHtml(s.position || s.level)}` : ""
              }${s.achievement ? ` (${escapeHtml(s.achievement)})` : ""}</li>`
          )
          .join("")}
      </ul>`
        : "";

    const html = `
      <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word">
      <head><meta charset="utf-8"><title>${escapeHtml(student.name || "Student")} - School CV</title></head>
      <body style="font-family:Calibri,Arial,sans-serif;color:#0f172a;padding:24px;">
        <div style="border-bottom:3px solid ${activeTemplate.color};padding-bottom:10px;margin-bottom:16px;">
          <div style="font-size:11px;color:${activeTemplate.color};font-weight:bold;text-transform:uppercase;">
            ${escapeHtml(schoolName)} · ${escapeHtml(activeTemplate.name)}
          </div>
          <h1 style="margin:4px 0;font-size:24px;">${escapeHtml(student.name || "Student")}</h1>
          <div style="font-size:12px;color:#475569;">
            ${escapeHtml([student.className, student.section].filter(Boolean).join(" "))}
            ${student.admissionNo ? ` · Admission No: ${escapeHtml(student.admissionNo)}` : ""}
            ${student.email ? ` · ${escapeHtml(student.email)}` : ""}
          </div>
          <div style="font-size:11px;color:#64748b;margin-top:4px;">
            CV as on: ${escapeHtml(asOnDateLabel)} · Verified Entries: ${filteredSummary.verifiedRecords} · Areas Covered: ${filteredSummary.areasCovered}/${filteredSummary.totalAreas} · Evidence Links: ${filteredSummary.evidenceLinks}
          </div>
        </div>
        ${sectionsHtml}
        ${sportsHtml}
      </body>
      </html>
    `;

    const blob = new Blob(["\ufeff", html], { type: "application/msword" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    const safeName = String(student.name || "student").toLowerCase().replace(/[^a-z0-9]+/g, "-");
    a.href = url;
    a.download = `${safeName}-cv-template-${activeTemplate.id}.doc`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handlePrint = () => {
    window.print();
  };

  const classSectionLabel = [student.className, student.section].filter(Boolean).join(" ") || "Student";

  return (
    <Box
      sx={{
        p: { xs: 1.5, sm: 2.5 },
        maxWidth: 1440,
        mx: "auto",
        "@media print": {
          p: 0,
          "& .no-print": { display: "none !important" },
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
          background: "linear-gradient(120deg, #4338ca 0%, #7c3aed 48%, #db2777 100%)",
          boxShadow: "0 10px 26px rgba(79,70,229,0.22)",
        }}
      >
        <Box
          sx={{
            position: "absolute",
            right: -40,
            top: -50,
            width: 190,
            height: 190,
            borderRadius: "50%",
            bgcolor: "rgba(255,255,255,0.12)",
            pointerEvents: "none",
          }}
        />
        <Box
          sx={{
            position: "absolute",
            right: 120,
            bottom: -60,
            width: 140,
            height: 140,
            borderRadius: "50%",
            bgcolor: "rgba(56,189,248,0.18)",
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
            <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 0.75 }}>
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
                <DescriptionOutlined sx={{ fontSize: 20, color: "#fff" }} />
              </Box>
              <Typography sx={{ fontSize: { xs: "1.25rem", sm: "1.5rem" }, fontWeight: 800, letterSpacing: "-0.02em" }}>
                My CV
              </Typography>
              <Chip
                size="small"
                label={`${filteredSummary.verifiedRecords} Verified`}
                sx={{
                  borderRadius: "4px",
                  bgcolor: "rgba(16,185,129,0.25)",
                  border: "1px solid rgba(255,255,255,0.3)",
                  color: "#fff",
                  fontWeight: 700,
                  height: 22,
                }}
              />
            </Stack>
            <Typography sx={{ fontSize: "0.86rem", color: "rgba(255,255,255,0.88)", maxWidth: 640 }}>
              Build, preview, and download your verified school portfolio CV in 6 curated templates for admissions &amp; showcases.
            </Typography>
          </Box>

          <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
            <Button
              size="small"
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => navigate("/school/student-profile/all-entries")}
              sx={{
                borderRadius: "4px",
                textTransform: "none",
                fontWeight: 700,
                bgcolor: "#ffffff",
                color: "#4338ca",
                "&:hover": { bgcolor: "#eef2ff" },
              }}
            >
              My Entries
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
                "&:hover": { borderColor: "#fff", bgcolor: "rgba(255,255,255,0.2)" },
              }}
            >
              Annual Profile
            </Button>
            <Tooltip title="Refresh CV">
              <IconButton
                size="small"
                onClick={loadCV}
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
            <Button color="inherit" size="small" onClick={loadCV}>
              Retry
            </Button>
          }
        >
          {error}
        </Alert>
      )}

      {loading ? (
        <Box sx={{ py: 10, display: "flex", flexDirection: "column", alignItems: "center", gap: 1.5 }}>
          <CircularProgress size={34} sx={{ color: "#4f46e5" }} />
          <Typography sx={{ color: "#64748b", fontWeight: 600, fontSize: "0.9rem" }}>
            Loading your verified School CV...
          </Typography>
        </Box>
      ) : (
        <Grid container spacing={2.5} alignItems="flex-start">
          {/* LEFT COLUMN */}
          <Grid item xs={12} md={4} lg={3.6} className="no-print">
            <Stack spacing={2}>
              {/* Student Identity Card */}
              <Card
                sx={{
                  borderRadius: "6px",
                  border: "1px solid #e2e8f0",
                  boxShadow: "0 2px 12px rgba(15,23,42,0.04)",
                  borderTop: "3px solid #4f46e5",
                }}
              >
                <CardContent sx={{ p: 2 }}>
                  <Stack direction="row" spacing={1.75} alignItems="center">
                    <Avatar
                      src={student.photo || undefined}
                      alt={student.name || "Student"}
                      sx={{
                        width: 68,
                        height: 68,
                        borderRadius: "6px",
                        fontSize: "1.35rem",
                        fontWeight: 800,
                        background: "linear-gradient(135deg, #4f46e5 0%, #0ea5e9 100%)",
                        border: "2px solid #e0e7ff",
                        flexShrink: 0,
                      }}
                    >
                      {getInitials(student.name)}
                    </Avatar>
                    <Box sx={{ minWidth: 0, flex: 1 }}>
                      <Typography
                        sx={{
                          fontWeight: 800,
                          fontSize: "1.1rem",
                          color: "#0f172a",
                          lineHeight: 1.25,
                          wordBreak: "break-word",
                        }}
                      >
                        {student.name || "Student"}
                      </Typography>
                      <Typography sx={{ fontSize: "0.82rem", color: "#475569", mt: 0.35, fontWeight: 500 }}>
                        {classSectionLabel}
                        {student.admissionNo ? ` · ${student.admissionNo}` : ""}
                      </Typography>
                      <Typography sx={{ fontSize: "0.75rem", color: "#64748b", mt: 0.15 }}>
                        {schoolName}
                        {student.joinedGradeNum ? ` · Since Grade ${student.joinedGradeNum}` : ""}
                      </Typography>
                      <Chip
                        size="small"
                        label={student.status || "Active profile"}
                        icon={<CheckCircleOutline sx={{ fontSize: "14px !important", color: "#059669 !important" }} />}
                        sx={{
                          mt: 1,
                          borderRadius: "4px",
                          height: 22,
                          fontSize: "0.72rem",
                          fontWeight: 700,
                          bgcolor: "#ecfdf5",
                          color: "#047857",
                          border: "1px solid #a7f3d0",
                        }}
                      />
                    </Box>
                  </Stack>
                </CardContent>
              </Card>

              {/* IN THIS CV Card */}
              <Card
                sx={{
                  borderRadius: "6px",
                  border: "1px solid #e2e8f0",
                  boxShadow: "0 2px 12px rgba(15,23,42,0.04)",
                  borderTop: "3px solid #0ea5e9",
                }}
              >
                <CardContent sx={{ p: 2 }}>
                  <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1.5 }}>
                    <Typography
                      sx={{
                        fontSize: "0.72rem",
                        fontWeight: 800,
                        letterSpacing: "0.08em",
                        color: "#334155",
                        textTransform: "uppercase",
                      }}
                    >
                      In This CV
                    </Typography>
                    <Chip
                      size="small"
                      label={`Impact ${filteredSummary.impactScore}`}
                      sx={{
                        borderRadius: "4px",
                        height: 20,
                        fontSize: "0.68rem",
                        fontWeight: 800,
                        bgcolor: "#eef2ff",
                        color: "#4338ca",
                        border: "1px solid #c7d2fe",
                      }}
                    />
                  </Stack>

                  <Grid container spacing={1}>
                    {[
                      {
                        label: "verified entries",
                        value: filteredSummary.verifiedRecords,
                        color: "#4f46e5",
                        bg: "#eef2ff",
                        border: "#c7d2fe",
                        icon: <VerifiedOutlined sx={{ fontSize: 16, color: "#4f46e5" }} />,
                      },
                      {
                        label: "areas covered",
                        value: `${filteredSummary.areasCovered}/${filteredSummary.totalAreas}`,
                        color: "#0284c7",
                        bg: "#f0f9ff",
                        border: "#bae6fd",
                        icon: <WorkspacePremiumOutlined sx={{ fontSize: 16, color: "#0284c7" }} />,
                      },
                      {
                        label: "evidence links",
                        value: filteredSummary.evidenceLinks,
                        color: "#059669",
                        bg: "#ecfdf5",
                        border: "#a7f3d0",
                        icon: <LinkOutlined sx={{ fontSize: 16, color: "#059669" }} />,
                      },
                    ].map((stat) => (
                      <Grid item xs={4} key={stat.label}>
                        <Box
                          sx={{
                            p: 1.15,
                            borderRadius: "4px",
                            bgcolor: stat.bg,
                            border: `1px solid ${stat.border}`,
                            height: "100%",
                            display: "flex",
                            flexDirection: "column",
                            justifyContent: "space-between",
                          }}
                        >
                          <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
                            <Typography
                              sx={{
                                fontSize: "1.25rem",
                                fontWeight: 800,
                                color: stat.color,
                                lineHeight: 1.15,
                              }}
                            >
                              {stat.value}
                            </Typography>
                            {stat.icon}
                          </Stack>
                          <Typography
                            sx={{
                              fontSize: "0.68rem",
                              fontWeight: 600,
                              color: "#475569",
                              mt: 0.75,
                              lineHeight: 1.25,
                            }}
                          >
                            {stat.label}
                          </Typography>
                        </Box>
                      </Grid>
                    ))}
                  </Grid>
                </CardContent>
              </Card>

              {/* CV AS ON Card */}
              <Card
                sx={{
                  borderRadius: "6px",
                  border: "1px solid #e2e8f0",
                  boxShadow: "0 2px 12px rgba(15,23,42,0.04)",
                  borderTop: "3px solid #ec4899",
                }}
              >
                <CardContent sx={{ p: 2 }}>
                  <Typography
                    sx={{
                      fontSize: "0.72rem",
                      fontWeight: 800,
                      letterSpacing: "0.08em",
                      color: "#334155",
                      textTransform: "uppercase",
                    }}
                  >
                    CV As On
                  </Typography>
                  <Typography sx={{ fontSize: "1.15rem", fontWeight: 800, color: "#0f172a", mt: 0.5, mb: 1.25 }}>
                    {asOnDateLabel}
                  </Typography>

                  <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap sx={{ mb: 2 }}>
                    <Button
                      size="small"
                      variant={selectedAsOnGrade === "today" ? "contained" : "outlined"}
                      onClick={() => setSelectedAsOnGrade("today")}
                      sx={{
                        borderRadius: "4px",
                        textTransform: "none",
                        fontWeight: 700,
                        fontSize: "0.74rem",
                        minHeight: 28,
                        px: 1.25,
                        ...(selectedAsOnGrade === "today"
                          ? {
                              background: "linear-gradient(135deg, #0f172a 0%, #334155 100%)",
                              color: "#fff",
                            }
                          : { borderColor: "#cbd5e1", color: "#334155" }),
                      }}
                    >
                      Today
                    </Button>
                    {pastGrades.map((pg) => {
                      const active = String(selectedAsOnGrade) === String(pg.gradeNum);
                      return (
                        <Button
                          key={pg.gradeNum}
                          size="small"
                          variant={active ? "contained" : "outlined"}
                          onClick={() => setSelectedAsOnGrade(String(pg.gradeNum))}
                          sx={{
                            borderRadius: "4px",
                            textTransform: "none",
                            fontWeight: 600,
                            fontSize: "0.74rem",
                            minHeight: 28,
                            px: 1.25,
                            ...(active
                              ? { bgcolor: "#4f46e5", color: "#fff" }
                              : { borderColor: "#cbd5e1", color: "#334155" }),
                          }}
                        >
                          End of {pg.fullLabel}
                        </Button>
                      );
                    })}
                  </Stack>

                  {/* Mini Grade Bar Chart */}
                  <Box sx={{ pt: 1, pb: 0.5 }}>
                    <Stack direction="row" spacing={0.75} alignItems="flex-end" sx={{ height: 112 }}>
                      {gradeTimeline.map((g) => {
                        const totalH = g.total > 0 ? Math.max(10, Math.round((g.total / maxTimelineVal) * 82)) : 0;
                        const carriedH = g.total > 0 ? Math.round((g.carried / g.total) * totalH) : 0;
                        const addedH = Math.max(0, totalH - carriedH);
                        const isSelected =
                          (selectedAsOnGrade === "today" && g.isCurrent) ||
                          String(selectedAsOnGrade) === String(g.gradeNum);

                        return (
                          <Box
                            key={g.gradeNum}
                            onClick={() => !g.isFuture && setSelectedAsOnGrade(g.isCurrent ? "today" : String(g.gradeNum))}
                            sx={{
                              flex: 1,
                              display: "flex",
                              flexDirection: "column",
                              alignItems: "center",
                              cursor: g.isFuture ? "default" : "pointer",
                              opacity: g.isFuture ? 0.55 : 1,
                            }}
                          >
                            <Typography
                              sx={{
                                fontSize: "0.68rem",
                                fontWeight: 700,
                                color: isSelected ? "#4f46e5" : "#475569",
                                mb: 0.35,
                                height: 14,
                              }}
                            >
                              {!g.isFuture ? g.total : ""}
                            </Typography>
                            <Box
                              sx={{
                                width: "100%",
                                maxWidth: 30,
                                height: 84,
                                display: "flex",
                                flexDirection: "column",
                                justifyContent: "flex-end",
                                borderBottom: isSelected ? "2px solid #ea580c" : "1px solid #cbd5e1",
                              }}
                            >
                              {!g.isFuture && (g.total > 0 ? (
                                <Box
                                  sx={{
                                    width: "100%",
                                    borderRadius: "2px 2px 0 0",
                                    overflow: "hidden",
                                    display: "flex",
                                    flexDirection: "column-reverse",
                                  }}
                                >
                                  {carriedH > 0 && <Box sx={{ height: carriedH, bgcolor: "#94a3b8" }} />}
                                  {addedH > 0 && (
                                    <Box
                                      sx={{
                                        height: addedH,
                                        background: "linear-gradient(180deg, #4f46e5 0%, #7c3aed 100%)",
                                      }}
                                    />
                                  )}
                                </Box>
                              ) : (
                                <Box
                                  sx={{
                                    height: 3,
                                    width: "100%",
                                    bgcolor: isSelected ? "#ea580c" : "#e2e8f0",
                                  }}
                                />
                              ))}
                            </Box>
                            <Typography
                              sx={{
                                fontSize: "0.68rem",
                                mt: 0.5,
                                fontWeight: isSelected ? 800 : 600,
                                color: isSelected ? "#0f172a" : "#64748b",
                              }}
                            >
                              {g.label}
                            </Typography>
                          </Box>
                        );
                      })}
                    </Stack>
                  </Box>

                  {/* Legend */}
                  <Stack direction="row" spacing={1.5} alignItems="center" flexWrap="wrap" sx={{ mt: 1.5 }}>
                    <Stack direction="row" spacing={0.6} alignItems="center">
                      <Box sx={{ width: 9, height: 9, borderRadius: "2px", bgcolor: "#94a3b8" }} />
                      <Typography sx={{ fontSize: "0.7rem", color: "#475569" }}>Carried from earlier years</Typography>
                    </Stack>
                    <Stack direction="row" spacing={0.6} alignItems="center">
                      <Box
                        sx={{
                          width: 9,
                          height: 9,
                          borderRadius: "2px",
                          background: "linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)",
                        }}
                      />
                      <Typography sx={{ fontSize: "0.7rem", color: "#475569" }}>Added that year</Typography>
                    </Stack>
                  </Stack>

                  <Typography sx={{ fontSize: "0.72rem", color: "#64748b", mt: 1.25 }}>
                    Pick a past grade to see the CV as it stood on 31 May of that year.
                  </Typography>

                  <Button
                    size="small"
                    startIcon={showTable ? <ArrowDropDown /> : <ArrowRight />}
                    onClick={() => setShowTable((prev) => !prev)}
                    sx={{
                      mt: 1,
                      px: 0.5,
                      borderRadius: "4px",
                      textTransform: "none",
                      fontSize: "0.76rem",
                      fontWeight: 700,
                      color: "#4338ca",
                    }}
                  >
                    Show as a table
                  </Button>

                  <Collapse in={showTable}>
                    <TableContainer
                      sx={{
                        mt: 1,
                        border: "1px solid #e2e8f0",
                        borderRadius: "4px",
                      }}
                    >
                      <Table size="small">
                        <TableHead>
                          <TableRow sx={{ bgcolor: "#f8fafc" }}>
                            <TableCell sx={{ fontSize: "0.7rem", fontWeight: 700, py: 0.75 }}>Grade</TableCell>
                            <TableCell align="right" sx={{ fontSize: "0.7rem", fontWeight: 700, py: 0.75 }}>
                              Carried
                            </TableCell>
                            <TableCell align="right" sx={{ fontSize: "0.7rem", fontWeight: 700, py: 0.75 }}>
                              Added
                            </TableCell>
                            <TableCell align="right" sx={{ fontSize: "0.7rem", fontWeight: 700, py: 0.75 }}>
                              Total
                            </TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {gradeTimeline.map((g) => (
                            <TableRow key={g.gradeNum}>
                              <TableCell sx={{ fontSize: "0.72rem", py: 0.6, fontWeight: g.isCurrent ? 700 : 500 }}>
                                {g.fullLabel}
                              </TableCell>
                              <TableCell align="right" sx={{ fontSize: "0.72rem", py: 0.6 }}>
                                {g.isFuture ? "-" : g.carried}
                              </TableCell>
                              <TableCell align="right" sx={{ fontSize: "0.72rem", py: 0.6 }}>
                                {g.isFuture ? "-" : g.added}
                              </TableCell>
                              <TableCell align="right" sx={{ fontSize: "0.72rem", py: 0.6, fontWeight: 700 }}>
                                {g.isFuture ? "-" : g.total}
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </TableContainer>
                  </Collapse>
                </CardContent>
              </Card>
            </Stack>
          </Grid>

          {/* RIGHT COLUMN */}
          <Grid item xs={12} md={8} lg={8.4}>
            <Card
              sx={{
                borderRadius: "6px",
                border: "1px solid #e2e8f0",
                boxShadow: "0 2px 12px rgba(15,23,42,0.04)",
              }}
            >
              <CardContent sx={{ p: { xs: 1.5, sm: 2.25 } }}>
                {/* 6 Template Selector Cards */}
                <Grid container spacing={1.25} className="no-print">
                  {TEMPLATES.map((tpl) => {
                    const selected = tpl.id === selectedTemplateId;
                    return (
                      <Grid item xs={6} sm={4} lg={2} key={tpl.id}>
                        <Box
                          role="button"
                          tabIndex={0}
                          onClick={() => setSelectedTemplateId(tpl.id)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" || e.key === " ") {
                              e.preventDefault();
                              setSelectedTemplateId(tpl.id);
                            }
                          }}
                          sx={{
                            p: 1.25,
                            height: "100%",
                            borderRadius: "4px",
                            cursor: "pointer",
                            border: selected ? `2px solid ${tpl.color}` : "1px solid #e2e8f0",
                            borderTop: selected ? `3px solid ${tpl.color}` : `3px solid ${alpha(tpl.color, 0.45)}`,
                            bgcolor: selected ? tpl.bg : "#fff",
                            transition: "all 0.18s ease",
                            "&:hover": {
                              borderColor: tpl.color,
                              bgcolor: tpl.bg,
                              transform: "translateY(-1px)",
                            },
                          }}
                        >
                          <Typography
                            sx={{
                              fontSize: "0.62rem",
                              fontWeight: 800,
                              letterSpacing: "0.06em",
                              color: selected ? tpl.color : "#64748b",
                              mb: 0.35,
                            }}
                          >
                            {tpl.tag}
                          </Typography>
                          <Typography
                            sx={{
                              fontSize: "0.78rem",
                              fontWeight: 800,
                              color: "#0f172a",
                              lineHeight: 1.25,
                            }}
                          >
                            {tpl.name}
                          </Typography>
                        </Box>
                      </Grid>
                    );
                  })}
                </Grid>

                {/* Active Template Info + Download/Print Bar */}
                <Stack
                  className="no-print"
                  direction={{ xs: "column", sm: "row" }}
                  spacing={1.25}
                  alignItems={{ xs: "flex-start", sm: "center" }}
                  justifyContent="space-between"
                  sx={{
                    mt: 2,
                    mb: 2,
                    px: 1.5,
                    py: 1.1,
                    borderRadius: "4px",
                    bgcolor: activeTemplate.bg,
                    border: `1px solid ${activeTemplate.border}`,
                  }}
                >
                  <Typography sx={{ fontSize: "0.84rem", color: "#1e293b" }}>
                    <Box component="span" sx={{ fontWeight: 800, color: activeTemplate.color }}>
                      {activeTemplate.name}:
                    </Box>{" "}
                    {activeTemplate.desc}
                  </Typography>
                  <Stack direction="row" spacing={1}>
                    <Button
                      size="small"
                      variant="outlined"
                      startIcon={<PrintOutlined />}
                      disabled={visibleEntries.length === 0}
                      onClick={handlePrint}
                      sx={{
                        borderRadius: "4px",
                        textTransform: "none",
                        fontWeight: 700,
                        borderColor: alpha(activeTemplate.color, 0.5),
                        color: activeTemplate.color,
                        bgcolor: "#fff",
                        "&:hover": { bgcolor: alpha(activeTemplate.color, 0.08) },
                      }}
                    >
                      Print / PDF
                    </Button>
                    <Button
                      size="small"
                      variant="contained"
                      startIcon={<DownloadOutlined />}
                      disabled={visibleEntries.length === 0}
                      onClick={handleDownloadDoc}
                      sx={{
                        borderRadius: "4px",
                        textTransform: "none",
                        fontWeight: 700,
                        background: visibleEntries.length > 0 ? activeTemplate.accentGrad : undefined,
                        boxShadow: "none",
                      }}
                    >
                      Download CV (.doc)
                    </Button>
                  </Stack>
                </Stack>

                {/* Preview Canvas */}
                <Box
                  ref={printRef}
                  sx={{
                    p: { xs: 1.5, sm: 2.5 },
                    borderRadius: "4px",
                    bgcolor: "#f1f5f9",
                    border: "1px solid #e2e8f0",
                    minHeight: 330,
                    "@media print": {
                      bgcolor: "#fff",
                      border: "none",
                      p: 0,
                    },
                  }}
                >
                  {visibleEntries.length === 0 ? (
                    <Box
                      sx={{
                        bgcolor: "#fff",
                        borderRadius: "6px",
                        border: "1px dashed #cbd5e1",
                        py: 7,
                        px: 3,
                        textAlign: "center",
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        justifyContent: "center",
                        minHeight: 280,
                      }}
                    >
                      <Box
                        sx={{
                          width: 56,
                          height: 56,
                          borderRadius: "6px",
                          bgcolor: "#eef2ff",
                          color: "#6366f1",
                          display: "grid",
                          placeItems: "center",
                          mb: 1.5,
                        }}
                      >
                        <DescriptionOutlined sx={{ fontSize: 30 }} />
                      </Box>
                      <Typography sx={{ fontWeight: 800, fontSize: "1.05rem", color: "#0f172a" }}>
                        Nothing to put on the CV yet
                      </Typography>
                      <Typography sx={{ fontSize: "0.84rem", color: "#64748b", mt: 0.5, maxWidth: 420 }}>
                        Entries appear here once a teacher verifies them.
                        {cvData?.summary?.totalEntries > 0
                          ? ` You currently have ${cvData.summary.totalEntries} submitted/draft entr${
                              cvData.summary.totalEntries === 1 ? "y" : "ies"
                            } awaiting verification.`
                          : ""}
                      </Typography>
                      <Stack direction="row" spacing={1} sx={{ mt: 2 }}>
                        <Button
                          size="small"
                          variant="contained"
                          startIcon={<AddIcon />}
                          onClick={() => navigate("/school/student-profile/all-entries")}
                          sx={{
                            borderRadius: "4px",
                            textTransform: "none",
                            fontWeight: 700,
                            background: "linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)",
                          }}
                        >
                          Go to My Entries
                        </Button>
                        <Button
                          size="small"
                          variant="outlined"
                          onClick={() => navigate("/school/student-profile/annual-profile")}
                          sx={{
                            borderRadius: "4px",
                            textTransform: "none",
                            fontWeight: 700,
                            borderColor: "#cbd5e1",
                            color: "#334155",
                          }}
                        >
                          View Annual Profile
                        </Button>
                      </Stack>
                    </Box>
                  ) : (
                    /* Live Multi-Template CV Document */
                    <Box
                      sx={{
                        bgcolor: "#fff",
                        borderRadius: "6px",
                        border: "1px solid #cbd5e1",
                        overflow: "hidden",
                        boxShadow: "0 4px 20px rgba(15,23,42,0.06)",
                      }}
                    >
                      {/* Document Header */}
                      <Box
                        sx={{
                          p: { xs: 2, sm: 3 },
                          background: activeTemplate.id === 4 ? "#f8fafc" : activeTemplate.accentGrad,
                          color: activeTemplate.id === 4 ? "#0f172a" : "#fff",
                          borderBottom: activeTemplate.id === 4 ? `3px solid ${activeTemplate.color}` : "none",
                        }}
                      >
                        <Stack
                          direction={{ xs: "column", sm: "row" }}
                          spacing={2}
                          alignItems={{ xs: "flex-start", sm: "center" }}
                          justifyContent="space-between"
                        >
                          <Stack direction="row" spacing={1.75} alignItems="center">
                            <Avatar
                              src={student.photo || undefined}
                              alt={student.name}
                              sx={{
                                width: 60,
                                height: 60,
                                borderRadius: "6px",
                                fontWeight: 800,
                                bgcolor: activeTemplate.id === 4 ? activeTemplate.color : "rgba(255,255,255,0.22)",
                                color: "#fff",
                                border: "2px solid rgba(255,255,255,0.5)",
                              }}
                            >
                              {getInitials(student.name)}
                            </Avatar>
                            <Box>
                              <Typography
                                sx={{
                                  fontSize: "0.68rem",
                                  fontWeight: 800,
                                  letterSpacing: "0.08em",
                                  textTransform: "uppercase",
                                  opacity: activeTemplate.id === 4 ? 0.75 : 0.9,
                                }}
                              >
                                {schoolName} · {activeTemplate.name}
                              </Typography>
                              <Typography sx={{ fontSize: "1.45rem", fontWeight: 800, lineHeight: 1.2 }}>
                                {student.name || "Student"}
                              </Typography>
                              <Typography sx={{ fontSize: "0.8rem", opacity: activeTemplate.id === 4 ? 0.75 : 0.9, mt: 0.25 }}>
                                {classSectionLabel}
                                {student.admissionNo ? ` · Adm No: ${student.admissionNo}` : ""}
                                {student.email ? ` · ${student.email}` : ""}
                              </Typography>
                            </Box>
                          </Stack>

                          <Box
                            sx={{
                              px: 1.5,
                              py: 1,
                              borderRadius: "4px",
                              bgcolor: activeTemplate.id === 4 ? activeTemplate.bg : "rgba(255,255,255,0.16)",
                              border: `1px solid ${activeTemplate.id === 4 ? activeTemplate.border : "rgba(255,255,255,0.3)"}`,
                              textAlign: "right",
                            }}
                          >
                            <Typography sx={{ fontSize: "0.65rem", fontWeight: 700, textTransform: "uppercase", opacity: 0.85 }}>
                              CV As On
                            </Typography>
                            <Typography sx={{ fontSize: "0.82rem", fontWeight: 800 }}>{asOnDateLabel}</Typography>
                            <Typography sx={{ fontSize: "0.7rem", opacity: 0.85 }}>
                              Impact Index: {filteredSummary.impactScore}/100
                            </Typography>
                          </Box>
                        </Stack>
                      </Box>

                      {/* Document Body */}
                      <Box sx={{ p: { xs: 2, sm: 3 } }}>
                        {/* Summary Strip */}
                        <Grid container spacing={1.25} sx={{ mb: 2.5 }}>
                          {[
                            { label: "Verified Entries", value: filteredSummary.verifiedRecords, color: "#4f46e5" },
                            { label: "Areas Covered", value: `${filteredSummary.areasCovered}/${filteredSummary.totalAreas}`, color: "#0284c7" },
                            { label: "Evidence Links", value: filteredSummary.evidenceLinks, color: "#059669" },
                            { label: "Sports Profiles", value: filteredSummary.sportsProfiles, color: "#d97706" },
                          ].map((m) => (
                            <Grid item xs={6} sm={3} key={m.label}>
                              <Box
                                sx={{
                                  p: 1.1,
                                  borderRadius: "4px",
                                  border: "1px solid #e2e8f0",
                                  borderLeft: `3px solid ${m.color}`,
                                  bgcolor: "#f8fafc",
                                }}
                              >
                                <Typography sx={{ fontSize: "1.05rem", fontWeight: 800, color: m.color }}>
                                  {m.value}
                                </Typography>
                                <Typography sx={{ fontSize: "0.68rem", fontWeight: 600, color: "#64748b" }}>
                                  {m.label}
                                </Typography>
                              </Box>
                            </Grid>
                          ))}
                        </Grid>

                        {/* Verified Achievements Grouped by Pillar */}
                        <Stack spacing={2.5}>
                          {groupedByPillar.map((grp) => (
                            <Box key={grp.pillar}>
                              <Stack
                                direction="row"
                                alignItems="center"
                                spacing={1}
                                sx={{ pb: 0.75, mb: 1.25, borderBottom: `2px solid ${grp.color}` }}
                              >
                                <EmojiEventsOutlined sx={{ fontSize: 18, color: grp.color }} />
                                <Typography sx={{ fontWeight: 800, fontSize: "0.92rem", color: "#0f172a" }}>
                                  {grp.pillar}
                                </Typography>
                                <Chip
                                  size="small"
                                  label={`${grp.items.length}`}
                                  sx={{
                                    borderRadius: "4px",
                                    height: 20,
                                    fontSize: "0.7rem",
                                    fontWeight: 700,
                                    bgcolor: alpha(grp.color, 0.12),
                                    color: grp.color,
                                  }}
                                />
                              </Stack>

                              <Stack spacing={1.1}>
                                {grp.items.map((en) => (
                                  <Box
                                    key={en._id}
                                    sx={{
                                      p: 1.25,
                                      borderRadius: "4px",
                                      bgcolor: "#fff",
                                      border: "1px solid #e2e8f0",
                                      borderLeft: `3px solid ${alpha(grp.color, 0.8)}`,
                                    }}
                                  >
                                    <Stack
                                      direction={{ xs: "column", sm: "row" }}
                                      justifyContent="space-between"
                                      alignItems={{ xs: "flex-start", sm: "center" }}
                                      spacing={0.5}
                                    >
                                      <Typography sx={{ fontWeight: 700, fontSize: "0.88rem", color: "#0f172a" }}>
                                        {en.title}
                                      </Typography>
                                      <Stack direction="row" spacing={0.75} alignItems="center">
                                        {en.achievement && (
                                          <Chip
                                            size="small"
                                            label={en.achievement}
                                            sx={{
                                              borderRadius: "4px",
                                              height: 20,
                                              fontSize: "0.68rem",
                                              fontWeight: 700,
                                              bgcolor: alpha(grp.color, 0.1),
                                              color: grp.color,
                                            }}
                                          />
                                        )}
                                        <Typography sx={{ fontSize: "0.74rem", color: "#64748b", fontWeight: 600 }}>
                                          {fmtShortDate(en.date)}
                                        </Typography>
                                      </Stack>
                                    </Stack>

                                    {(en.eventType || en.level || en.className) && (
                                      <Typography sx={{ fontSize: "0.74rem", color: "#64748b", mt: 0.25 }}>
                                        {[en.eventType, en.level, en.className].filter(Boolean).join(" · ")}
                                      </Typography>
                                    )}

                                    {en.description && (
                                      <Typography sx={{ fontSize: "0.82rem", color: "#334155", mt: 0.6, lineHeight: 1.5 }}>
                                        {en.description}
                                      </Typography>
                                    )}

                                    {en.evidenceUrl && (
                                      <Link
                                        href={en.evidenceUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        sx={{
                                          display: "inline-flex",
                                          alignItems: "center",
                                          gap: 0.4,
                                          mt: 0.6,
                                          fontSize: "0.74rem",
                                          fontWeight: 700,
                                          color: "#4f46e5",
                                        }}
                                      >
                                        View Evidence <OpenInNewOutlined sx={{ fontSize: 13 }} />
                                      </Link>
                                    )}
                                  </Box>
                                ))}
                              </Stack>
                            </Box>
                          ))}

                          {/* Sports Section */}
                          {sports.length > 0 && (
                            <Box>
                              <Stack
                                direction="row"
                                alignItems="center"
                                spacing={1}
                                sx={{ pb: 0.75, mb: 1.25, borderBottom: "2px solid #059669" }}
                              >
                                <SportsSoccerOutlined sx={{ fontSize: 18, color: "#059669" }} />
                                <Typography sx={{ fontWeight: 800, fontSize: "0.92rem", color: "#0f172a" }}>
                                  Sports Profile
                                </Typography>
                              </Stack>
                              <Grid container spacing={1}>
                                {sports.map((s) => (
                                  <Grid item xs={12} sm={6} key={s._id}>
                                    <Box
                                      sx={{
                                        p: 1.15,
                                        borderRadius: "4px",
                                        bgcolor: "#ecfdf5",
                                        border: "1px solid #a7f3d0",
                                      }}
                                    >
                                      <Typography sx={{ fontWeight: 700, fontSize: "0.84rem", color: "#065f46" }}>
                                        {s.game || s.sport || s.title || "Sport"}
                                      </Typography>
                                      <Typography sx={{ fontSize: "0.74rem", color: "#047857" }}>
                                        {[s.position, s.level, s.achievement].filter(Boolean).join(" · ") || "Active athlete record"}
                                      </Typography>
                                    </Box>
                                  </Grid>
                                ))}
                              </Grid>
                            </Box>
                          )}
                        </Stack>

                        <Divider sx={{ my: 2 }} />
                        <Stack direction="row" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={1}>
                          <Typography sx={{ fontSize: "0.72rem", color: "#64748b" }}>
                            Verified by {schoolName} · Generated on {fmtLongDate(new Date().toISOString())}
                          </Typography>
                          <Chip
                            size="small"
                            label={`${activeTemplate.tag} · ${activeTemplate.name}`}
                            sx={{
                              borderRadius: "4px",
                              height: 20,
                              fontSize: "0.68rem",
                              fontWeight: 700,
                              bgcolor: activeTemplate.bg,
                              color: activeTemplate.color,
                            }}
                          />
                        </Stack>
                      </Box>
                    </Box>
                  )}
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}
    </Box>
  );
}
