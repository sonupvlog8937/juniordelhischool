import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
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
  FormControl,
  Grid,
  IconButton,
  InputAdornment,
  MenuItem,
  Select,
  Snackbar,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import { alpha } from "@mui/material/styles";
import {
  AccessTimeOutlined,
  Add as AddIcon,
  CheckCircleOutline,
  Close,
  CloudUploadOutlined,
  DeleteOutline,
  ForumOutlined,
  InboxOutlined,
  ListAltOutlined,
  PersonOutline,
  Refresh,
  ReportProblemOutlined,
  Search,
  WarningAmberOutlined,
} from "@mui/icons-material";
import { baseUrl } from "../../../environment";

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

const ACTION_META = {
  Pending: { label: "Pending", color: "#ea580c", bg: "#fff7ed", border: "#fed7aa" },
  "Not Set": { label: "Pending", color: "#ea580c", bg: "#fff7ed", border: "#fed7aa" },
  Seen: { label: "Seen", color: "#0284c7", bg: "#f0f9ff", border: "#bae6fd" },
  Initiated: { label: "Initiated", color: "#d97706", bg: "#fffbeb", border: "#fde68a" },
  Progressed: { label: "In Progress", color: "#7c3aed", bg: "#f5f3ff", border: "#ddd6fe" },
  "In Progress": { label: "In Progress", color: "#7c3aed", bg: "#f5f3ff", border: "#ddd6fe" },
  Resolved: { label: "Resolved", color: "#059669", bg: "#ecfdf5", border: "#a7f3d0" },
};

const isResolvedComplaint = (c) => c?.actionStatus === "Resolved" || c?.status === "Closed";

const fmtDateTime = (iso) => {
  if (!iso) return "-";
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return "-";
  return dt.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

export default function MyComplaintsView() {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [student, setStudent] = useState({});
  const [complaintTypes, setComplaintTypes] = useState([]);
  const [summary, setSummary] = useState({ total: 0, pending: 0, resolved: 0 });
  const [complaints, setComplaints] = useState([]);

  const [statusFilter, setStatusFilter] = useState("all");
  const [searchText, setSearchText] = useState("");

  // Register Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [complaintType, setComplaintType] = useState("General");
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Image Lightbox + Withdraw Confirm
  const [lightboxUrl, setLightboxUrl] = useState("");
  const [withdrawTarget, setWithdrawTarget] = useState(null);
  const [withdrawing, setWithdrawing] = useState(false);

  const [toast, setToast] = useState({ open: false, severity: "success", text: "" });

  const authHeaders = () => {
    const token = localStorage.getItem("token");
    return token ? { Authorization: `Bearer ${token}` } : {};
  };

  const loadComplaints = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await axios.get(`${baseUrl}/school-activity/complaint-books/my`, {
        headers: authHeaders(),
      });
      if (res.data?.success && res.data?.data) {
        const d = res.data.data;
        setStudent(d.student || {});
        setComplaintTypes(Array.isArray(d.complaintTypes) ? d.complaintTypes : []);
        setSummary(d.summary || { total: 0, pending: 0, resolved: 0 });
        setComplaints(Array.isArray(d.complaints) ? d.complaints : []);
      } else {
        setError(res.data?.message || "Unable to load complaints.");
      }
    } catch (err) {
      setError(err?.response?.data?.message || "Unable to load complaints right now.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadComplaints();
  }, [loadComplaints]);

  useEffect(
    () => () => {
      if (imagePreview) URL.revokeObjectURL(imagePreview);
    },
    [imagePreview]
  );

  const filteredComplaints = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    return complaints.filter((c) => {
      const resolved = isResolvedComplaint(c);
      if (statusFilter === "pending" && resolved) return false;
      if (statusFilter === "resolved" && !resolved) return false;
      if (q) {
        const hay = `${c.message || ""} ${c.complaintType || ""} ${c.complaintNo || ""} ${c.note || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [complaints, statusFilter, searchText]);

  const clearSelectedImage = () => {
    if (imagePreview) URL.revokeObjectURL(imagePreview);
    setImageFile(null);
    setImagePreview("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const openRegisterModal = () => {
    setMessage("");
    setComplaintType(complaintTypes[0] || "General");
    clearSelectedImage();
    setModalOpen(true);
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!String(file.type || "").startsWith("image/")) {
      setToast({ open: true, severity: "warning", text: "Only image files are allowed." });
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      setToast({ open: true, severity: "warning", text: "Max file size is 5MB." });
      return;
    }
    if (imagePreview) URL.revokeObjectURL(imagePreview);
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const handleSubmitComplaint = async (e) => {
    e.preventDefault();
    if (!message.trim()) {
      setToast({ open: true, severity: "warning", text: "Please describe your complaint." });
      return;
    }
    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append("message", message.trim());
      fd.append("complaintType", complaintType || "General");
      if (imageFile) fd.append("image", imageFile);

      const res = await axios.post(`${baseUrl}/school-activity/complaint-books/my`, fd, {
        headers: {
          ...authHeaders(),
          "Content-Type": "multipart/form-data",
        },
      });
      if (res.data?.success) {
        setModalOpen(false);
        clearSelectedImage();
        setToast({ open: true, severity: "success", text: "Complaint registered successfully." });
        await loadComplaints();
      } else {
        setToast({ open: true, severity: "error", text: res.data?.message || "Unable to register complaint." });
      }
    } catch (err) {
      setToast({ open: true, severity: "error", text: err?.response?.data?.message || "Failed to submit complaint." });
    } finally {
      setSubmitting(false);
    }
  };

  const handleWithdraw = async () => {
    if (!withdrawTarget) return;
    setWithdrawing(true);
    try {
      const res = await axios.delete(`${baseUrl}/school-activity/complaint-books/my/${withdrawTarget._id}`, {
        headers: authHeaders(),
      });
      if (res.data?.success) {
        setWithdrawTarget(null);
        setToast({ open: true, severity: "success", text: "Complaint withdrawn." });
        await loadComplaints();
      } else {
        setToast({ open: true, severity: "error", text: res.data?.message || "Unable to withdraw complaint." });
      }
    } catch (err) {
      setToast({ open: true, severity: "error", text: err?.response?.data?.message || "Failed to withdraw complaint." });
    } finally {
      setWithdrawing(false);
    }
  };

  const classSectionLabel = [student.grade, student.section].filter(Boolean).join(" ");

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
          background: "linear-gradient(120deg, #e11d48 0%, #ea580c 52%, #7c3aed 100%)",
          boxShadow: "0 10px 26px rgba(225,29,72,0.22)",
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
            bgcolor: "rgba(251,191,36,0.22)",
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
                <ReportProblemOutlined sx={{ fontSize: 20, color: "#fff" }} />
              </Box>
              <Typography sx={{ fontSize: { xs: "1.25rem", sm: "1.5rem" }, fontWeight: 800, letterSpacing: "-0.02em" }}>
                Complaints
              </Typography>
              <Chip
                size="small"
                label={`${summary.total || 0} Total`}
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
            <Typography sx={{ fontSize: "0.86rem", color: "rgba(255,255,255,0.92)", maxWidth: 640 }}>
              Submit grievances or suggestions with optional image proof and track live school resolution updates.
            </Typography>
          </Box>

          <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
            <Button
              size="small"
              variant="contained"
              startIcon={<AddIcon />}
              onClick={openRegisterModal}
              sx={{
                borderRadius: "4px",
                textTransform: "none",
                fontWeight: 700,
                bgcolor: "#ffffff",
                color: "#e11d48",
                "&:hover": { bgcolor: "#fff1f2" },
              }}
            >
              Register Complaint
            </Button>
            <Button
              size="small"
              variant="outlined"
              startIcon={<ForumOutlined />}
              onClick={() => navigate("/school/communicate/chat-support")}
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
              Chat Support
            </Button>
            <Tooltip title="Refresh Complaints">
              <IconButton
                size="small"
                onClick={loadComplaints}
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
            <Button color="inherit" size="small" onClick={loadComplaints}>
              Retry
            </Button>
          }
        >
          {error}
        </Alert>
      )}

      {/* Main Complaints Card */}
      <Card
        sx={{
          borderRadius: "6px",
          border: "1px solid #e2e8f0",
          borderTop: "3px solid #ea580c",
          boxShadow: "0 4px 18px rgba(15,23,42,0.05)",
        }}
      >
        <CardContent sx={{ p: { xs: 1.75, sm: 2.75 } }}>
          {/* Header Row */}
          <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={1.5} sx={{ mb: 2.25 }}>
            <Stack direction="row" spacing={1} alignItems="center">
              <WarningAmberOutlined sx={{ color: "#ea580c", fontSize: 22 }} />
              <Typography sx={{ fontSize: "1.08rem", fontWeight: 800, color: "#0f172a" }}>
                Complaints
              </Typography>
            </Stack>

            <Button
              variant="contained"
              size="small"
              startIcon={<AddIcon />}
              onClick={openRegisterModal}
              sx={{
                borderRadius: "4px",
                textTransform: "none",
                fontWeight: 700,
                px: 2,
                py: 0.75,
                background: "linear-gradient(135deg, #f97316 0%, #ea580c 100%)",
                boxShadow: "0 4px 12px rgba(234,88,12,0.28)",
                "&:hover": { background: "linear-gradient(135deg, #ea580c 0%, #c2410c 100%)" },
              }}
            >
              Register Complaint
            </Button>
          </Stack>

          {/* 3 Clickable Colorful Status Cards */}
          <Grid container spacing={2} sx={{ mb: 2.5 }}>
            {[
              {
                key: "all",
                label: "TOTAL",
                value: summary.total || 0,
                color: "#2563eb",
                bg: "#eff6ff",
                border: "#bfdbfe",
                iconBg: "#dbeafe",
                icon: <ListAltOutlined sx={{ fontSize: 18, color: "#2563eb" }} />,
              },
              {
                key: "pending",
                label: "PENDING",
                value: summary.pending || 0,
                color: "#ea580c",
                bg: "#fff7ed",
                border: "#fed7aa",
                iconBg: "#ffedd5",
                icon: <AccessTimeOutlined sx={{ fontSize: 18, color: "#ea580c" }} />,
              },
              {
                key: "resolved",
                label: "RESOLVED",
                value: summary.resolved || 0,
                color: "#059669",
                bg: "#ecfdf5",
                border: "#a7f3d0",
                iconBg: "#d1fae5",
                icon: <CheckCircleOutline sx={{ fontSize: 18, color: "#059669" }} />,
              },
            ].map((card) => {
              const active = statusFilter === card.key;
              return (
                <Grid item xs={12} sm={4} key={card.key}>
                  <Box
                    role="button"
                    tabIndex={0}
                    onClick={() => setStatusFilter(card.key)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setStatusFilter(card.key);
                      }
                    }}
                    sx={{
                      p: 2,
                      borderRadius: "6px",
                      cursor: "pointer",
                      bgcolor: card.bg,
                      border: active ? `2px solid ${card.color}` : `1px solid ${card.border}`,
                      borderLeft: `4px solid ${card.color}`,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      transition: "all 0.16s ease",
                      "&:hover": {
                        transform: "translateY(-1px)",
                        boxShadow: `0 6px 14px ${alpha(card.color, 0.14)}`,
                      },
                    }}
                  >
                    <Box>
                      <Box
                        sx={{
                          width: 28,
                          height: 28,
                          borderRadius: "4px",
                          bgcolor: card.iconBg,
                          display: "grid",
                          placeItems: "center",
                          mb: 1,
                        }}
                      >
                        {card.icon}
                      </Box>
                      <Typography sx={{ fontSize: "0.72rem", fontWeight: 800, letterSpacing: "0.06em", color: card.color }}>
                        {card.label}
                      </Typography>
                    </Box>
                    <Typography sx={{ fontSize: "1.95rem", fontWeight: 800, color: card.color, lineHeight: 1 }}>
                      {String(card.value).padStart(2, "0")}
                    </Typography>
                  </Box>
                </Grid>
              );
            })}
          </Grid>

          {loading ? (
            <Box sx={{ py: 8, display: "flex", flexDirection: "column", alignItems: "center", gap: 1.5 }}>
              <CircularProgress size={32} sx={{ color: "#ea580c" }} />
              <Typography sx={{ fontSize: "0.86rem", fontWeight: 600, color: "#64748b" }}>
                Loading your complaints...
              </Typography>
            </Box>
          ) : (
            <>
              {complaints.length > 0 && (
                <Stack
                  direction={{ xs: "column", sm: "row" }}
                  spacing={1.25}
                  alignItems={{ xs: "stretch", sm: "center" }}
                  justifyContent="space-between"
                  sx={{
                    p: 1.25,
                    mb: 2,
                    borderRadius: "4px",
                    bgcolor: "#f8fafc",
                    border: "1px solid #e2e8f0",
                  }}
                >
                  <TextField
                    size="small"
                    placeholder="Search complaint #, type, description..."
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
                      flex: 1,
                      maxWidth: { sm: 360 },
                      bgcolor: "#fff",
                      "& .MuiOutlinedInput-root": { borderRadius: "4px", fontSize: "0.82rem" },
                    }}
                  />
                  {(statusFilter !== "all" || searchText.trim()) && (
                    <Button
                      size="small"
                      variant="outlined"
                      onClick={() => {
                        setStatusFilter("all");
                        setSearchText("");
                      }}
                      sx={{ borderRadius: "4px", textTransform: "none", fontWeight: 700 }}
                    >
                      Reset
                    </Button>
                  )}
                </Stack>
              )}

              {filteredComplaints.length === 0 ? (
                <Box
                  sx={{
                    py: 7,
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
                    No complaints
                  </Typography>
                  <Typography sx={{ fontSize: "0.8rem", color: "#64748b", mt: 0.35 }}>
                    {complaints.length > 0
                      ? "No complaints match your current filter."
                      : "Register a complaint whenever you need the school administration to review an issue."}
                  </Typography>
                </Box>
              ) : (
                <Stack spacing={1.5}>
                  {filteredComplaints.map((c) => {
                    const resolved = isResolvedComplaint(c);
                    const am = ACTION_META[resolved ? "Resolved" : c.actionStatus] || ACTION_META.Pending;
                    return (
                      <Box
                        key={c._id}
                        sx={{
                          p: { xs: 1.5, sm: 2 },
                          borderRadius: "4px",
                          bgcolor: "#fff",
                          border: "1px solid #e2e8f0",
                          borderLeft: `4px solid ${am.color}`,
                        }}
                      >
                        <Stack
                          direction={{ xs: "column", sm: "row" }}
                          spacing={1}
                          alignItems={{ xs: "flex-start", sm: "center" }}
                          justifyContent="space-between"
                          sx={{ mb: 1 }}
                        >
                          <Stack direction="row" spacing={0.75} alignItems="center" flexWrap="wrap" useFlexGap>
                            {c.complaintNo !== undefined && (
                              <Chip
                                size="small"
                                label={`#${c.complaintNo}`}
                                sx={{ borderRadius: "4px", height: 21, fontSize: "0.7rem", fontWeight: 800, bgcolor: "#f1f5f9", color: "#334155" }}
                              />
                            )}
                            <Chip
                              size="small"
                              label={am.label}
                              sx={{
                                borderRadius: "4px",
                                height: 21,
                                fontSize: "0.7rem",
                                fontWeight: 700,
                                bgcolor: am.bg,
                                color: am.color,
                                border: `1px solid ${am.border}`,
                              }}
                            />
                            {c.complaintType && (
                              <Chip
                                size="small"
                                label={c.complaintType}
                                sx={{ borderRadius: "4px", height: 21, fontSize: "0.7rem", fontWeight: 700, bgcolor: "#eef2ff", color: "#4338ca" }}
                              />
                            )}
                          </Stack>
                          <Typography sx={{ fontSize: "0.74rem", fontWeight: 600, color: "#64748b" }}>
                            {fmtDateTime(c.date || c.createdAt)}
                          </Typography>
                        </Stack>

                        <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} alignItems="flex-start">
                          <Box sx={{ flex: 1, minWidth: 0 }}>
                            <Typography sx={{ fontSize: "0.88rem", color: "#1e293b", lineHeight: 1.55, whiteSpace: "pre-line" }}>
                              {c.message}
                            </Typography>

                            {(c.note || c.assignedTo) && (
                              <Box
                                sx={{
                                  mt: 1.25,
                                  p: 1.15,
                                  borderRadius: "4px",
                                  bgcolor: "#f0fdf4",
                                  border: "1px solid #bbf7d0",
                                }}
                              >
                                <Stack direction="row" spacing={0.75} alignItems="center" sx={{ mb: 0.25 }}>
                                  <PersonOutline sx={{ fontSize: 15, color: "#059669" }} />
                                  <Typography sx={{ fontSize: "0.74rem", fontWeight: 800, color: "#065f46" }}>
                                    School Response {c.assignedTo ? `· ${c.assignedTo}` : ""}
                                  </Typography>
                                </Stack>
                                {c.note && (
                                  <Typography sx={{ fontSize: "0.8rem", color: "#1e293b" }}>
                                    {c.note}
                                  </Typography>
                                )}
                              </Box>
                            )}
                          </Box>

                          {c.image && (
                            <Box
                              component="img"
                              src={c.image}
                              alt="Complaint attachment"
                              onClick={() => setLightboxUrl(c.image)}
                              sx={{
                                width: { xs: "100%", sm: 112 },
                                height: 84,
                                objectFit: "cover",
                                borderRadius: "4px",
                                border: "1px solid #cbd5e1",
                                cursor: "pointer",
                                flexShrink: 0,
                              }}
                            />
                          )}
                        </Stack>

                        {!resolved && (
                          <Stack direction="row" justifyContent="flex-end" sx={{ mt: 1.25 }}>
                            <Button
                              size="small"
                              variant="outlined"
                              color="error"
                              startIcon={<DeleteOutline fontSize="small" />}
                              onClick={() => setWithdrawTarget(c)}
                              sx={{ borderRadius: "4px", textTransform: "none", fontSize: "0.74rem", fontWeight: 700 }}
                            >
                              Withdraw
                            </Button>
                          </Stack>
                        )}
                      </Box>
                    );
                  })}
                </Stack>
              )}
            </>
          )}
        </CardContent>
      </Card>

      {/* Register Complaint Modal */}
      <Dialog
        open={modalOpen}
        onClose={() => !submitting && setModalOpen(false)}
        maxWidth="xs"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: "6px",
            borderTop: "3px solid #ea580c",
          },
        }}
      >
        <Box component="form" onSubmit={handleSubmitComplaint}>
          <DialogTitle sx={{ fontWeight: 800, fontSize: "1.05rem", color: "#0f172a", pr: 6 }}>
            Register Complaint
            <IconButton
              size="small"
              onClick={() => setModalOpen(false)}
              disabled={submitting}
              sx={{ position: "absolute", right: 12, top: 12, borderRadius: "4px" }}
            >
              <Close fontSize="small" />
            </IconButton>
          </DialogTitle>
          <Divider />
          <DialogContent sx={{ pt: 2 }}>
            <Stack spacing={2}>
              {complaintTypes.length > 0 && (
                <Box>
                  <Typography sx={{ fontSize: "0.8rem", fontWeight: 700, color: "#334155", mb: 0.6 }}>
                    Complaint Category
                  </Typography>
                  <FormControl size="small" fullWidth>
                    <Select
                      value={complaintType}
                      onChange={(e) => setComplaintType(e.target.value)}
                      sx={{ borderRadius: "4px", fontSize: "0.85rem" }}
                    >
                      {complaintTypes.map((ct) => (
                        <MenuItem key={ct} value={ct}>
                          {ct}
                        </MenuItem>
                      ))}
                      {!complaintTypes.includes("General") && <MenuItem value="General">General</MenuItem>}
                    </Select>
                  </FormControl>
                </Box>
              )}

              <Box>
                <Typography sx={{ fontSize: "0.8rem", fontWeight: 700, color: "#334155", mb: 0.6 }}>
                  <Box component="span" sx={{ color: "#e11d48" }}>*</Box> Describe your complaint
                </Typography>
                <TextField
                  fullWidth
                  multiline
                  rows={4}
                  autoFocus
                  placeholder="Write your complaint here..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  sx={{ "& .MuiOutlinedInput-root": { borderRadius: "4px", fontSize: "0.85rem" } }}
                />
              </Box>

              <Box>
                <Typography sx={{ fontSize: "0.8rem", fontWeight: 700, color: "#334155", mb: 0.75 }}>
                  Attach Image (optional)
                </Typography>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  hidden
                  onChange={handleFileChange}
                />
                <Stack direction="row" spacing={1.25} alignItems="center">
                  <Button
                    size="small"
                    variant="outlined"
                    startIcon={<CloudUploadOutlined />}
                    onClick={() => fileInputRef.current?.click()}
                    sx={{
                      borderRadius: "4px",
                      textTransform: "none",
                      fontWeight: 700,
                      borderColor: "#cbd5e1",
                      color: "#334155",
                      "&:hover": { borderColor: "#ea580c", bgcolor: "#fff7ed" },
                    }}
                  >
                    Upload Image
                  </Button>
                  {imageFile && (
                    <Button
                      size="small"
                      color="error"
                      onClick={clearSelectedImage}
                      sx={{ borderRadius: "4px", textTransform: "none", fontWeight: 700 }}
                    >
                      Remove
                    </Button>
                  )}
                </Stack>
                <Typography sx={{ fontSize: "0.72rem", color: "#64748b", mt: 0.6 }}>
                  Max file size: 5MB
                </Typography>
                {imagePreview && (
                  <Box
                    component="img"
                    src={imagePreview}
                    alt="Selected preview"
                    sx={{
                      mt: 1,
                      width: "100%",
                      maxHeight: 150,
                      objectFit: "cover",
                      borderRadius: "4px",
                      border: "1px solid #cbd5e1",
                    }}
                  />
                )}
              </Box>
            </Stack>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2.25 }}>
            <Button
              size="small"
              variant="outlined"
              disabled={submitting}
              onClick={() => setModalOpen(false)}
              sx={{ borderRadius: "4px", textTransform: "none", fontWeight: 700, borderColor: "#cbd5e1", color: "#475569" }}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              size="small"
              variant="contained"
              disabled={submitting}
              sx={{
                borderRadius: "4px",
                textTransform: "none",
                fontWeight: 700,
                px: 2.25,
                background: "linear-gradient(135deg, #f97316 0%, #ea580c 100%)",
                "&:hover": { background: "linear-gradient(135deg, #ea580c 0%, #c2410c 100%)" },
              }}
            >
              {submitting ? "Submitting..." : "Submit"}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>

      {/* Withdraw Confirmation */}
      <Dialog
        open={Boolean(withdrawTarget)}
        onClose={() => !withdrawing && setWithdrawTarget(null)}
        maxWidth="xs"
        fullWidth
        PaperProps={{ sx: { borderRadius: "6px", borderTop: "3px solid #e11d48" } }}
      >
        <DialogTitle sx={{ fontWeight: 800, fontSize: "1rem", color: "#be123c" }}>
          Withdraw complaint?
        </DialogTitle>
        <DialogContent>
          <Typography sx={{ fontSize: "0.84rem", color: "#475569" }}>
            Are you sure you want to withdraw complaint #{withdrawTarget?.complaintNo}? This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button size="small" onClick={() => setWithdrawTarget(null)} disabled={withdrawing} sx={{ borderRadius: "4px", textTransform: "none", fontWeight: 700 }}>
            Cancel
          </Button>
          <Button
            size="small"
            variant="contained"
            color="error"
            disabled={withdrawing}
            onClick={handleWithdraw}
            sx={{ borderRadius: "4px", textTransform: "none", fontWeight: 700 }}
          >
            {withdrawing ? "Withdrawing..." : "Withdraw"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Image Lightbox */}
      <Dialog
        open={Boolean(lightboxUrl)}
        onClose={() => setLightboxUrl("")}
        maxWidth="md"
        fullWidth
        PaperProps={{ sx: { borderRadius: "6px", overflow: "hidden" } }}
      >
        <DialogContent sx={{ p: 1, bgcolor: "#0f172a", position: "relative" }}>
          <IconButton
            size="small"
            onClick={() => setLightboxUrl("")}
            sx={{ position: "absolute", right: 10, top: 10, borderRadius: "4px", bgcolor: "rgba(15,23,42,0.65)", color: "#fff" }}
          >
            <Close fontSize="small" />
          </IconButton>
          {lightboxUrl && (
            <Box
              component="img"
              src={lightboxUrl}
              alt="Complaint evidence"
              sx={{ display: "block", maxWidth: "100%", maxHeight: "76vh", mx: "auto", objectFit: "contain" }}
            />
          )}
        </DialogContent>
      </Dialog>

      <Snackbar
        open={toast.open}
        autoHideDuration={4000}
        onClose={() => setToast((p) => ({ ...p, open: false }))}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert severity={toast.severity} variant="filled" onClose={() => setToast((p) => ({ ...p, open: false }))} sx={{ borderRadius: "4px" }}>
          {toast.text}
        </Alert>
      </Snackbar>
    </Box>
  );
}
