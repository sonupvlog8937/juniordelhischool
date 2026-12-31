import React, { useEffect, useMemo, useState } from "react";
import PropTypes from "prop-types";
import { useDispatch, useSelector } from "react-redux";
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  MenuItem,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import AutoAwesomeOutlinedIcon from "@mui/icons-material/AutoAwesomeOutlined";
import InboxOutlinedIcon from "@mui/icons-material/InboxOutlined";
import SaveOutlinedIcon from "@mui/icons-material/SaveOutlined";
import SearchIcon from "@mui/icons-material/Search";
import {
  fetchExam,
  fetchExamOptions,
  fetchExamStudents,
  saveApproachesToLearningBulk,
} from "../../../state/examSlice";
import { ExamNotices, getCurrentAcademicSession, getSessionTermOptions } from "./examShared";

const RESOURCE = "approaches-to-learning";

const R = "3px";
const C = {
  indigo: "#4f46e5",
  teal: "#0d9488",
  amber: "#d97706",
  rose: "#e11d48",
  slate: "#334155",
  text: "#1e293b",
  muted: "#64748b",
  line: "#e2e8f0",
};
const EASE = "all .18s ease";

const ATL_CATEGORIES = [
  {
    value: "Thinking Skills",
    label: "Thinking Skills",
    color: "#6366f1",
    clusters: ["Critical Thinking", "Creative Thinking", "Transfer Skills"],
  },
  {
    value: "Communication Skills",
    label: "Communication Skills",
    color: "#0ea5e9",
    clusters: ["Exchanging Information", "Literacy", "ICT Communication"],
  },
  {
    value: "Social Skills",
    label: "Social Skills",
    color: "#10b981",
    clusters: ["Collaboration", "Interpersonal Relationships", "Teamwork & Empathy"],
  },
  {
    value: "Self-Management Skills",
    label: "Self-Management Skills",
    color: "#f59e0b",
    clusters: ["Organization", "Affective & Mindfulness", "Reflection"],
  },
  {
    value: "Research Skills",
    label: "Research Skills",
    color: "#ec4899",
    clusters: ["Information Literacy", "Media Literacy", "Ethical Use of Sources"],
  },
];

const PROFICIENCY_LEVELS = [
  { value: "Exemplary", code: "EE", label: "Exemplary (EE) — Consistently models skill", color: "#059669" },
  { value: "Proficient", code: "PR", label: "Proficient (PR) — Demonstrates independently", color: "#2563eb" },
  { value: "Developing", code: "DV", label: "Developing (DV) — Demonstrates with guidance", color: "#d97706" },
  { value: "Emerging", code: "EM", label: "Emerging (EM) — Beginning to develop", color: "#dc2626" },
];

const levelColor = (level) => PROFICIENCY_LEVELS.find((l) => l.value === level)?.color || "#64748b";

const fieldSx = {
  "& .MuiOutlinedInput-root": {
    borderRadius: R,
    fontSize: 12.5,
    bgcolor: "#fff",
    transition: EASE,
    "& fieldset": { borderColor: C.line },
    "&:hover fieldset": { borderColor: "#a5b4fc" },
    "&.Mui-focused fieldset": { borderColor: C.indigo, borderWidth: "1px" },
    "&.Mui-focused": { boxShadow: "0 0 0 3px rgba(79,70,229,0.12)" },
  },
  "& .MuiOutlinedInput-input": { py: "7px", px: "10px" },
};

const cellFieldSx = (color) => ({
  "& .MuiOutlinedInput-root": {
    borderRadius: R,
    fontSize: 12,
    bgcolor: "#fff",
    transition: EASE,
    "& fieldset": { borderColor: C.line },
    "&:hover fieldset": { borderColor: color },
    "&.Mui-focused fieldset": { borderColor: color, borderWidth: "1px" },
  },
  "& .MuiOutlinedInput-input": { py: "5px", px: "8px" },
});

const menuItemSx = { fontSize: 12.5, minHeight: 32 };

function SelectField({ label, color, value, onChange, placeholder, options }) {
  return (
    <Box>
      <Typography sx={{ fontSize: 10.5, fontWeight: 700, color, mb: 0.4, letterSpacing: 0.2 }}>
        {label}
      </Typography>
      <TextField
        select
        fullWidth
        size="small"
        value={value}
        onChange={onChange}
        sx={fieldSx}
        SelectProps={{ displayEmpty: true, MenuProps: { PaperProps: { sx: { borderRadius: R, maxHeight: 280 } } } }}
      >
        <MenuItem value="" sx={{ ...menuItemSx, color: "#94a3b8" }}>
          {placeholder}
        </MenuItem>
        {options.map((o) => (
          <MenuItem key={o.value} value={o.value} sx={menuItemSx}>
            {o.label}
          </MenuItem>
        ))}
      </TextField>
    </Box>
  );
}
SelectField.propTypes = {
  label: PropTypes.string.isRequired,
  color: PropTypes.string.isRequired,
  value: PropTypes.string.isRequired,
  onChange: PropTypes.func.isRequired,
  placeholder: PropTypes.string.isRequired,
  options: PropTypes.arrayOf(
    PropTypes.shape({
      value: PropTypes.string.isRequired,
      label: PropTypes.string.isRequired,
    })
  ).isRequired,
};

function Section({ step, color, title, hint, action, children }) {
  return (
    <Paper
      elevation={0}
      sx={{
        mb: 1.5,
        bgcolor: "#fff",
        border: `1px solid ${color}33`,
        borderTop: `3px solid ${color}`,
        borderRadius: R,
        overflow: "hidden",
        boxShadow: "0 1px 6px rgba(15,23,42,0.05)",
      }}
    >
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 1,
          flexWrap: "wrap",
          px: 1.5,
          py: 0.9,
          bgcolor: `${color}12`,
          borderBottom: `1px solid ${color}22`,
        }}
      >
        <Stack direction="row" alignItems="center" spacing={1}>
          <Box
            sx={{
              width: 20,
              height: 20,
              bgcolor: color,
              color: "#fff",
              fontSize: 11,
              fontWeight: 700,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              borderRadius: "2px",
            }}
          >
            {step}
          </Box>
          <Box>
            <Typography sx={{ fontSize: 12.5, fontWeight: 700, color: C.text, lineHeight: 1.2 }}>
              {title}
            </Typography>
            {hint ? (
              <Typography sx={{ fontSize: 10.5, color: C.muted, lineHeight: 1.3 }}>
                {hint}
              </Typography>
            ) : null}
          </Box>
        </Stack>
        {action}
      </Box>
      <Box sx={{ p: 1.5 }}>{children}</Box>
    </Paper>
  );
}
Section.propTypes = {
  step: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
  color: PropTypes.string.isRequired,
  title: PropTypes.string.isRequired,
  hint: PropTypes.string,
  action: PropTypes.node,
  children: PropTypes.node.isRequired,
};

const KpiTile = ({ label, value, color }) => (
  <Box
    sx={{
      px: 1.5,
      py: 0.9,
      borderRadius: R,
      border: `1px solid ${color}33`,
      bgcolor: `${color}0D`,
      minWidth: 110,
    }}
  >
    <Typography sx={{ fontSize: 10, fontWeight: 700, color, textTransform: "uppercase", letterSpacing: 0.4 }}>
      {label}
    </Typography>
    <Typography sx={{ fontSize: 18, fontWeight: 800, color: C.text, lineHeight: 1.2 }}>
      {value}
    </Typography>
  </Box>
);
KpiTile.propTypes = {
  label: PropTypes.string.isRequired,
  value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
  color: PropTypes.string.isRequired,
};

const actionBtnSx = (from, to) => ({
  background: `linear-gradient(90deg,${from},${to})`,
  textTransform: "none",
  fontSize: 12,
  fontWeight: 600,
  borderRadius: R,
  boxShadow: "none",
  px: 1.6,
  color: "#fff",
  transition: EASE,
  "&:hover": { boxShadow: `0 3px 10px ${from}55`, transform: "translateY(-1px)" },
  "&.Mui-disabled": { background: "#e2e8f0", color: "#94a3b8" },
});

export default function ApproachesToLearning() {
  const dispatch = useDispatch();
  const options = useSelector((s) => s.exam?.options || {});
  const atlDocs = useSelector((s) => s.exam?.byResource?.[RESOURCE] || []);
  const allMasterSettings = useSelector((s) => s.masterConfiguration?.allSettings);
  const saving = useSelector((s) => s.exam?.saving);
  const error = useSelector((s) => s.exam?.error);
  const success = useSelector((s) => s.exam?.success);

  const [filters, setFilters] = useState({
    classId: "",
    section: "",
    term: "",
    skillCategory: ATL_CATEGORIES[0].value,
  });
  const [students, setStudents] = useState([]);
  const [loadingStudents, setLoadingStudents] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [grid, setGrid] = useState({});
  const [studentSearch, setStudentSearch] = useState("");
  const [bulkLevel, setBulkLevel] = useState("");
  const [localError, setLocalError] = useState("");
  const [localMsg, setLocalMsg] = useState("");

  useEffect(() => {
    dispatch(fetchExamOptions());
    dispatch(fetchExam(RESOURCE));
  }, [dispatch]);

  const classOptions = useMemo(() => options?.classes || [], [options]);
  const sectionOptions = useMemo(() => options?.sections || [], [options]);
  const defaultSession = getCurrentAcademicSession(options, allMasterSettings);
  const termOptions = useMemo(
    () => getSessionTermOptions(options?.terms, defaultSession),
    [options, defaultSession]
  );

  const activeCategory = useMemo(
    () => ATL_CATEGORIES.find((cat) => cat.value === filters.skillCategory) || ATL_CATEGORIES[0],
    [filters.skillCategory]
  );

  const classLabel = useMemo(
    () => classOptions.find((c) => c.value === filters.classId)?.label || "",
    [classOptions, filters.classId]
  );

  const hydrateGrid = (studentList, existingDocs, term, skillCategory, session) => {
    const map = {};
    const docsByStudent = new Map();
    (existingDocs || []).forEach((doc) => {
      if (
        String(doc.skillCategory || "") === String(skillCategory || "") &&
        String(doc.term || "") === String(term || "") &&
        (!session || !doc.session || String(doc.session) === String(session))
      ) {
        if (doc.studentId) docsByStudent.set(String(doc.studentId), doc);
      }
    });

    studentList.forEach((stu) => {
      const sid = String(stu._id);
      const found = docsByStudent.get(sid);
      map[sid] = {
        skillCluster: found?.skillCluster || "",
        level: found?.level || "",
        remark: found?.remark || "",
      };
    });
    setGrid(map);
  };

  const handleLoadStudents = async () => {
    setLocalError("");
    setLocalMsg("");
    if (!filters.classId || !filters.skillCategory) {
      setLocalError("Please select Class and ATL Skill Category first.");
      return;
    }
    setLoadingStudents(true);
    setHasSearched(true);
    try {
      const [fetchedStudents, fetchedDocs] = await Promise.all([
        dispatch(fetchExamStudents({ classId: filters.classId, section: filters.section })).unwrap(),
        dispatch(fetchExam(RESOURCE)).unwrap().catch(() => ({ records: atlDocs })),
      ]);
      const list = Array.isArray(fetchedStudents) ? fetchedStudents : [];
      const docs = Array.isArray(fetchedDocs?.records) ? fetchedDocs.records : atlDocs;
      setStudents(list);
      hydrateGrid(list, docs, filters.term, filters.skillCategory, defaultSession);
    } catch (err) {
      setLocalError(typeof err === "string" ? err : "Unable to load students for this class.");
      setStudents([]);
    } finally {
      setLoadingStudents(false);
    }
  };

  const updateRow = (studentId, field, value) => {
    setGrid((prev) => ({
      ...prev,
      [studentId]: {
        ...(prev[studentId] || { skillCluster: "", level: "", remark: "" }),
        [field]: value,
      },
    }));
  };

  const applyBulkToEmpty = () => {
    if (!bulkLevel || students.length === 0) return;
    setGrid((prev) => {
      const next = { ...prev };
      students.forEach((stu) => {
        const sid = String(stu._id);
        const cur = next[sid] || { skillCluster: "", level: "", remark: "" };
        if (!cur.level) {
          next[sid] = { ...cur, level: bulkLevel };
        }
      });
      return next;
    });
    setLocalMsg(`Applied "${bulkLevel}" to empty student rows. Click Save Assessments to persist.`);
  };

  const handleSave = async () => {
    setLocalError("");
    setLocalMsg("");
    if (!filters.classId || !filters.skillCategory || students.length === 0) {
      setLocalError("Load students before saving assessments.");
      return;
    }

    const rows = students
      .map((stu) => {
        const sid = String(stu._id);
        const entry = grid[sid] || {};
        return {
          studentId: stu._id,
          studentName: `${stu.firstName || ""} ${stu.lastName || ""}`.trim() || stu.name || "Student",
          admissionNo: stu.admissionNo || "",
          rollNumber: stu.rollNumber || "",
          skillCluster: entry.skillCluster || "",
          level: entry.level || "",
          remark: entry.remark || "",
        };
      })
      .filter((r) => r.level || r.remark);

    if (rows.length === 0) {
      setLocalError("Select a proficiency level or enter an observation for at least one student.");
      return;
    }

    try {
      const res = await dispatch(
        saveApproachesToLearningBulk({
          className: classLabel,
          section: filters.section,
          term: filters.term,
          session: defaultSession,
          skillCategory: filters.skillCategory,
          rows,
        })
      ).unwrap();
      setLocalMsg(res?.message || `Saved ${rows.length} IB ATL assessment(s).`);
      dispatch(fetchExam(RESOURCE));
    } catch (err) {
      setLocalError(typeof err === "string" ? err : "Unable to save IB ATL assessments.");
    }
  };

  const filteredStudents = useMemo(() => {
    const q = studentSearch.trim().toLowerCase();
    if (!q) return students;
    return students.filter((stu) => {
      const name = `${stu.firstName || ""} ${stu.lastName || ""} ${stu.name || ""}`.toLowerCase();
      return (
        name.includes(q) ||
        String(stu.admissionNo || "").toLowerCase().includes(q) ||
        String(stu.rollNumber || "").toLowerCase().includes(q)
      );
    });
  }, [students, studentSearch]);

  const assessedCount = useMemo(
    () => students.filter((stu) => Boolean(grid[String(stu._id)]?.level || grid[String(stu._id)]?.remark)).length,
    [students, grid]
  );
  const pendingCount = Math.max(students.length - assessedCount, 0);
  const completionPct = students.length > 0 ? Math.round((assessedCount / students.length) * 100) : 0;

  return (
    <Box sx={{ p: { xs: 1.5, md: 2.5 }, maxWidth: 1320, mx: "auto" }}>
      {/* Header banner */}
      <Paper
        elevation={0}
        sx={{
          mb: 2,
          p: { xs: 2, md: 2.25 },
          borderRadius: R,
          color: "#fff",
          background: "linear-gradient(120deg, #312e81 0%, #4f46e5 52%, #0d9488 100%)",
          boxShadow: "0 8px 22px -12px rgba(79,70,229,0.55)",
        }}
      >
        <Stack direction={{ xs: "column", sm: "row" }} justifyContent="space-between" alignItems={{ xs: "flex-start", sm: "center" }} gap={1.5}>
          <Stack direction="row" spacing={1.25} alignItems="center">
            <Box
              sx={{
                width: 40,
                height: 40,
                borderRadius: R,
                bgcolor: "rgba(255,255,255,0.16)",
                display: "grid",
                placeItems: "center",
              }}
            >
              <AutoAwesomeOutlinedIcon sx={{ fontSize: 22 }} />
            </Box>
            <Box>
              <Typography sx={{ fontSize: 10, fontWeight: 700, letterSpacing: 1.2, opacity: 0.85 }}>
                IB FRAMEWORK · EXAMINATION CENTER
              </Typography>
              <Typography sx={{ fontSize: { xs: 17, md: 20 }, fontWeight: 800, lineHeight: 1.2 }}>
                Approaches to Learning (IB)
              </Typography>
              <Typography sx={{ fontSize: 12, opacity: 0.9 }}>
                Assess Thinking, Communication, Social, Self-Management & Research skills directly into the database.
              </Typography>
            </Box>
          </Stack>
          <Chip
            size="small"
            label={`Session ${defaultSession || "Current"}`}
            sx={{ borderRadius: R, color: "#fff", bgcolor: "rgba(255,255,255,0.18)", fontWeight: 700, fontSize: 11 }}
          />
        </Stack>
      </Paper>

      <ExamNotices error={error || localError} success={success || localMsg} />

      {/* Category Pills */}
      <Stack direction="row" gap={0.8} flexWrap="wrap" sx={{ mb: 1.5 }}>
        {ATL_CATEGORIES.map((cat) => {
          const active = filters.skillCategory === cat.value;
          return (
            <Chip
              key={cat.value}
              label={cat.label}
              clickable
              onClick={() => setFilters((prev) => ({ ...prev, skillCategory: cat.value }))}
              sx={{
                borderRadius: R,
                fontWeight: active ? 700 : 500,
                fontSize: 12,
                color: active ? "#fff" : C.text,
                bgcolor: active ? cat.color : "#fff",
                border: `1px solid ${active ? cat.color : C.line}`,
                "&:hover": { bgcolor: active ? cat.color : `${cat.color}14` },
              }}
            />
          );
        })}
      </Stack>

      {/* Step 1: Select Class / Term / ATL Skill */}
      <Section
        step="1"
        color={C.indigo}
        title="Select Class & IB ATL Skill Category"
        hint="Choose the class, optional section, term, and ATL category to load students."
      >
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)", md: "1.1fr 0.9fr 1fr 1.2fr auto" },
            gap: 1.25,
            alignItems: "end",
          }}
        >
          <SelectField
            label="Class *"
            color={C.indigo}
            value={filters.classId}
            onChange={(e) => setFilters((p) => ({ ...p, classId: e.target.value }))}
            placeholder="Select Class"
            options={classOptions.map((c) => ({ value: String(c.value), label: String(c.label || c.name || c.value) }))}
          />
          <SelectField
            label="Section"
            color={C.teal}
            value={filters.section}
            onChange={(e) => setFilters((p) => ({ ...p, section: e.target.value }))}
            placeholder="All Sections"
            options={sectionOptions.map((s) => ({
              value: String(s.value || s.label || s.name || s),
              label: String(s.label || s.name || s.value || s),
            }))}
          />
          <SelectField
            label="Term"
            color={C.amber}
            value={filters.term}
            onChange={(e) => setFilters((p) => ({ ...p, term: e.target.value }))}
            placeholder="All / General Term"
            options={termOptions.map((t) => ({
              value: String(t.value || t.label || t),
              label: String(t.label || t.value || t),
            }))}
          />
          <SelectField
            label="ATL Skill Category *"
            color={activeCategory.color}
            value={filters.skillCategory}
            onChange={(e) => setFilters((p) => ({ ...p, skillCategory: e.target.value }))}
            placeholder="Select Category"
            options={ATL_CATEGORIES.map((cat) => ({ value: cat.value, label: cat.label }))}
          />
          <Button
            variant="contained"
            startIcon={loadingStudents ? <CircularProgress size={14} color="inherit" /> : <SearchIcon sx={{ fontSize: 16 }} />}
            disabled={loadingStudents || !filters.classId}
            onClick={handleLoadStudents}
            sx={{ ...actionBtnSx("#4f46e5", "#0d9488"), height: 34 }}
          >
            Load Students
          </Button>
        </Box>
      </Section>

      {/* Step 2: Assessment Grid */}
      <Section
        step="2"
        color={activeCategory.color}
        title={`${activeCategory.label} Assessment Grid`}
        hint={`Clusters: ${activeCategory.clusters.join(" · ")}`}
        action={
          <Button
            variant="contained"
            startIcon={saving ? <CircularProgress size={14} color="inherit" /> : <SaveOutlinedIcon sx={{ fontSize: 16 }} />}
            disabled={saving || students.length === 0}
            onClick={handleSave}
            sx={actionBtnSx(activeCategory.color, "#0f172a")}
          >
            {saving ? "Saving..." : "Save Assessments"}
          </Button>
        }
      >
        {students.length > 0 && (
          <Stack
            direction={{ xs: "column", md: "row" }}
            justifyContent="space-between"
            alignItems={{ xs: "stretch", md: "center" }}
            gap={1.25}
            sx={{ mb: 1.5 }}
          >
            <Stack direction="row" gap={1} flexWrap="wrap">
              <KpiTile label="Total Students" value={students.length} color={C.indigo} />
              <KpiTile label="Assessed" value={assessedCount} color="#059669" />
              <KpiTile label="Pending" value={pendingCount} color={C.amber} />
              <KpiTile label="Completion" value={`${completionPct}%`} color={activeCategory.color} />
            </Stack>
            <Stack direction={{ xs: "column", sm: "row" }} gap={1} alignItems={{ xs: "stretch", sm: "center" }}>
              <TextField
                size="small"
                placeholder="Search student / adm no..."
                value={studentSearch}
                onChange={(e) => setStudentSearch(e.target.value)}
                sx={{ ...fieldSx, minWidth: 200 }}
              />
              <TextField
                select
                size="small"
                value={bulkLevel}
                onChange={(e) => setBulkLevel(e.target.value)}
                SelectProps={{ displayEmpty: true }}
                sx={{ ...fieldSx, minWidth: 185 }}
              >
                <MenuItem value="" sx={{ ...menuItemSx, color: "#94a3b8" }}>
                  Fill empty rows with...
                </MenuItem>
                {PROFICIENCY_LEVELS.map((lvl) => (
                  <MenuItem key={lvl.value} value={lvl.value} sx={menuItemSx}>
                    {lvl.value} ({lvl.code})
                  </MenuItem>
                ))}
              </TextField>
              <Button
                variant="outlined"
                size="small"
                disabled={!bulkLevel}
                onClick={applyBulkToEmpty}
                sx={{ borderRadius: R, textTransform: "none", fontSize: 12, fontWeight: 600, height: 34 }}
              >
                Apply
              </Button>
            </Stack>
          </Stack>
        )}

        {!hasSearched ? (
          <Box sx={{ py: 5, textAlign: "center", color: C.muted }}>
            <InboxOutlinedIcon sx={{ fontSize: 38, opacity: 0.45 }} />
            <Typography sx={{ fontSize: 13, fontWeight: 600, mt: 0.75, color: C.text }}>
              Ready to assess IB Approaches to Learning
            </Typography>
            <Typography sx={{ fontSize: 12, mt: 0.3 }}>
              Select a Class and ATL Skill Category above, then click &ldquo;Load Students&rdquo;.
            </Typography>
          </Box>
        ) : loadingStudents ? (
          <Box sx={{ py: 5, textAlign: "center" }}>
            <CircularProgress size={28} />
          </Box>
        ) : filteredStudents.length === 0 ? (
          <Alert severity="info" sx={{ borderRadius: R }}>
            No students found for the selected class/filter.
          </Alert>
        ) : (
          <TableContainer sx={{ border: `1px solid ${C.line}`, borderRadius: R }}>
            <Table size="small">
              <TableHead>
                <TableRow sx={{ bgcolor: "#f8fafc" }}>
                  <TableCell sx={{ fontWeight: 700, fontSize: 11.5, width: 46 }}>#</TableCell>
                  <TableCell sx={{ fontWeight: 700, fontSize: 11.5, minWidth: 210 }}>Student</TableCell>
                  <TableCell sx={{ fontWeight: 700, fontSize: 11.5, minWidth: 195 }}>Skill Cluster</TableCell>
                  <TableCell sx={{ fontWeight: 700, fontSize: 11.5, minWidth: 235 }}>Proficiency Level</TableCell>
                  <TableCell sx={{ fontWeight: 700, fontSize: 11.5, minWidth: 250 }}>Teacher Observation / Evidence</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredStudents.map((stu, idx) => {
                  const sid = String(stu._id);
                  const row = grid[sid] || { skillCluster: "", level: "", remark: "" };
                  const name = `${stu.firstName || ""} ${stu.lastName || ""}`.trim() || stu.name || "Student";
                  const lvlColor = levelColor(row.level);
                  return (
                    <TableRow key={sid} hover>
                      <TableCell sx={{ fontSize: 12, color: C.muted }}>{idx + 1}</TableCell>
                      <TableCell>
                        <Typography sx={{ fontSize: 12.5, fontWeight: 700, color: C.text }}>{name}</Typography>
                        <Typography sx={{ fontSize: 10.5, color: C.muted }}>
                          {[stu.admissionNo && `Adm: ${stu.admissionNo}`, stu.rollNumber && `Roll: ${stu.rollNumber}`]
                            .filter(Boolean)
                            .join(" · ") || "—"}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <TextField
                          select
                          fullWidth
                          size="small"
                          value={row.skillCluster}
                          onChange={(e) => updateRow(sid, "skillCluster", e.target.value)}
                          SelectProps={{ displayEmpty: true }}
                          sx={cellFieldSx(activeCategory.color)}
                        >
                          <MenuItem value="" sx={{ ...menuItemSx, color: "#94a3b8" }}>
                            General / All clusters
                          </MenuItem>
                          {activeCategory.clusters.map((cluster) => (
                            <MenuItem key={cluster} value={cluster} sx={menuItemSx}>
                              {cluster}
                            </MenuItem>
                          ))}
                        </TextField>
                      </TableCell>
                      <TableCell>
                        <TextField
                          select
                          fullWidth
                          size="small"
                          value={row.level}
                          onChange={(e) => updateRow(sid, "level", e.target.value)}
                          SelectProps={{ displayEmpty: true }}
                          sx={{
                            ...cellFieldSx(lvlColor),
                            "& .MuiSelect-select": {
                              color: row.level ? lvlColor : "#94a3b8",
                              fontWeight: row.level ? 700 : 400,
                            },
                          }}
                        >
                          <MenuItem value="" sx={{ ...menuItemSx, color: "#94a3b8" }}>
                            Select proficiency level
                          </MenuItem>
                          {PROFICIENCY_LEVELS.map((lvl) => (
                            <MenuItem key={lvl.value} value={lvl.value} sx={{ ...menuItemSx, color: lvl.color, fontWeight: 600 }}>
                              {lvl.label}
                            </MenuItem>
                          ))}
                        </TextField>
                      </TableCell>
                      <TableCell>
                        <TextField
                          fullWidth
                          size="small"
                          placeholder="Add brief observation or evidence..."
                          value={row.remark}
                          onChange={(e) => updateRow(sid, "remark", e.target.value)}
                          inputProps={{ maxLength: 300 }}
                          sx={cellFieldSx(C.indigo)}
                        />
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Section>
    </Box>
  );
}
