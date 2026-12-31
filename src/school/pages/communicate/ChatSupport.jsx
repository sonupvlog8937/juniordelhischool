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
  Rating,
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
  ForumOutlined,
  InboxOutlined,
  LockOpenOutlined,
  LockOutlined,
  NotificationsActiveOutlined,
  PersonOutline,
  Refresh,
  Search,
  Send as SendIcon,
  SupportAgentOutlined,
} from "@mui/icons-material";
import { baseUrl } from "../../../environment";

const DEFAULT_CATEGORIES = ["General", "Academic", "Fee", "Technical", "Other"];

const CATEGORY_COLORS = {
  General: { color: "#4f46e5", bg: "#eef2ff", border: "#c7d2fe" },
  Academic: { color: "#0284c7", bg: "#f0f9ff", border: "#bae6fd" },
  Fee: { color: "#d97706", bg: "#fffbeb", border: "#fde68a" },
  Technical: { color: "#db2777", bg: "#fdf2f8", border: "#fbcfe8" },
  Other: { color: "#0d9488", bg: "#f0fdfa", border: "#99f6e4" },
};

const getBucket = (ticket) => {
  if (!ticket) return "open";
  if (ticket.status === "Resolved" || ticket.status === "Closed") return "closed";
  if (ticket.status === "In Progress" || (ticket.status === "Open" && Boolean(ticket.assignedTo))) return "assigned";
  return "open";
};

const BUCKET_META = {
  open: { label: "Open", color: "#ea580c", bg: "#fff7ed", border: "#fed7aa" },
  assigned: { label: "Assigned", color: "#2563eb", bg: "#eff6ff", border: "#bfdbfe" },
  closed: { label: "Closed", color: "#059669", bg: "#ecfdf5", border: "#a7f3d0" },
};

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

export default function ChatSupport() {
  const navigate = useNavigate();
  const threadEndRef = useRef(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [student, setStudent] = useState({});
  const [categories, setCategories] = useState(DEFAULT_CATEGORIES);
  const [summary, setSummary] = useState({ total: 0, open: 0, assigned: 0, closed: 0 });
  const [tickets, setTickets] = useState([]);

  const [bucketFilter, setBucketFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [searchText, setSearchText] = useState("");

  // New Chat Modal
  const [newOpen, setNewOpen] = useState(false);
  const [subject, setSubject] = useState("");
  const [category, setCategory] = useState("General");
  const [initialMessage, setInitialMessage] = useState("");
  const [creating, setCreating] = useState(false);

  // Thread Dialog
  const [activeTicket, setActiveTicket] = useState(null);
  const [replyText, setReplyText] = useState("");
  const [sendingReply, setSendingReply] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  const [toast, setToast] = useState({ open: false, severity: "success", text: "" });

  const authHeaders = () => {
    const token = localStorage.getItem("token");
    return token ? { Authorization: `Bearer ${token}` } : {};
  };

  const loadTickets = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await axios.get(`${baseUrl}/communicate/chat-support`, {
        headers: authHeaders(),
      });
      if (res.data?.success && res.data?.data) {
        const d = res.data.data;
        setStudent(d.student || {});
        setCategories(Array.isArray(d.categories) && d.categories.length ? d.categories : DEFAULT_CATEGORIES);
        setSummary(d.summary || { total: 0, open: 0, assigned: 0, closed: 0 });
        setTickets(Array.isArray(d.tickets) ? d.tickets : []);
      } else {
        setError(res.data?.message || "Unable to load chat support tickets.");
      }
    } catch (err) {
      setError(err?.response?.data?.message || "Unable to load chat support right now.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTickets();
  }, [loadTickets]);

  useEffect(() => {
    if (activeTicket) {
      threadEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [activeTicket?.messages?.length, activeTicket]);

  const filteredTickets = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    return tickets.filter((t) => {
      if (bucketFilter !== "all" && getBucket(t) !== bucketFilter) return false;
      if (categoryFilter !== "all" && String(t.category || "General") !== categoryFilter) return false;
      if (q) {
        const hay = `${t.subject || ""} ${t.ticketNumber || ""} ${t.category || ""} ${t.assignedTo || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [tickets, bucketFilter, categoryFilter, searchText]);

  const handleOpenNew = () => {
    setSubject("");
    setCategory("General");
    setInitialMessage("");
    setNewOpen(true);
  };

  const handleCreateChat = async (e) => {
    e.preventDefault();
    if (!subject.trim()) {
      setToast({ open: true, severity: "warning", text: "Please enter a subject." });
      return;
    }
    setCreating(true);
    try {
      const res = await axios.post(
        `${baseUrl}/communicate/chat-support`,
        {
          subject: subject.trim(),
          category,
          message: initialMessage.trim(),
        },
        { headers: authHeaders() }
      );
      if (res.data?.success && res.data?.data) {
        setNewOpen(false);
        setToast({ open: true, severity: "success", text: "Chat created successfully." });
        await loadTickets();
        setActiveTicket(res.data.data);
      } else {
        setToast({ open: true, severity: "error", text: res.data?.message || "Unable to create chat." });
      }
    } catch (err) {
      setToast({ open: true, severity: "error", text: err?.response?.data?.message || "Failed to create chat." });
    } finally {
      setCreating(false);
    }
  };

  const openTicketThread = async (ticket) => {
    setActiveTicket(ticket);
    setReplyText("");
    try {
      const res = await axios.get(`${baseUrl}/communicate/chat-support/${ticket._id}`, {
        headers: authHeaders(),
      });
      if (res.data?.success && res.data?.data) {
        setActiveTicket(res.data.data);
      }
    } catch {
      // Keep cached ticket preview if detail refresh fails
    }
  };

  const handleSendReply = async (e) => {
    e.preventDefault();
    if (!activeTicket || !replyText.trim()) return;
    setSendingReply(true);
    try {
      const res = await axios.post(
        `${baseUrl}/communicate/chat-support/${activeTicket._id}/messages`,
        { text: replyText.trim() },
        { headers: authHeaders() }
      );
      if (res.data?.success && res.data?.data) {
        setActiveTicket(res.data.data);
        setReplyText("");
        setTickets((prev) => prev.map((t) => (t._id === res.data.data._id ? res.data.data : t)));
        loadTickets();
      }
    } catch (err) {
      setToast({ open: true, severity: "error", text: err?.response?.data?.message || "Failed to send message." });
    } finally {
      setSendingReply(false);
    }
  };

  const handleToggleStatus = async (nextStatus) => {
    if (!activeTicket) return;
    setUpdatingStatus(true);
    try {
      const res = await axios.patch(
        `${baseUrl}/communicate/chat-support/${activeTicket._id}/status`,
        { status: nextStatus },
        { headers: authHeaders() }
      );
      if (res.data?.success && res.data?.data) {
        setActiveTicket(res.data.data);
        setToast({ open: true, severity: "success", text: `Chat marked as ${nextStatus}.` });
        loadTickets();
      }
    } catch (err) {
      setToast({ open: true, severity: "error", text: err?.response?.data?.message || "Unable to update status." });
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleRating = async (newVal) => {
    if (!activeTicket || !newVal) return;
    setUpdatingStatus(true);
    try {
      const res = await axios.patch(
        `${baseUrl}/communicate/chat-support/${activeTicket._id}/status`,
        { rating: newVal },
        { headers: authHeaders() }
      );
      if (res.data?.success && res.data?.data) {
        setActiveTicket(res.data.data);
        setToast({ open: true, severity: "success", text: "Thanks for rating your support experience!" });
        loadTickets();
      }
    } catch (err) {
      setToast({ open: true, severity: "error", text: err?.response?.data?.message || "Unable to save rating." });
    } finally {
      setUpdatingStatus(false);
    }
  };

  const classSectionLabel = [student.className, student.section].filter(Boolean).join(" ");
  const activeBucket = activeTicket ? getBucket(activeTicket) : "open";
  const activeBucketMeta = BUCKET_META[activeBucket];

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
          background: "linear-gradient(120deg, #0d9488 0%, #4f46e5 52%, #e11d48 100%)",
          boxShadow: "0 10px 26px rgba(79,70,229,0.22)",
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
                <SupportAgentOutlined sx={{ fontSize: 20, color: "#fff" }} />
              </Box>
              <Typography sx={{ fontSize: { xs: "1.25rem", sm: "1.5rem" }, fontWeight: 800, letterSpacing: "-0.02em" }}>
                Chat Support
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
            <Typography sx={{ fontSize: "0.86rem", color: "rgba(255,255,255,0.9)", maxWidth: 640 }}>
              Need help with academics, fees, technical issues, or general queries? Start a live support conversation with the school helpdesk.
            </Typography>
          </Box>

          <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
            <Button
              size="small"
              variant="contained"
              startIcon={<AddIcon />}
              onClick={handleOpenNew}
              sx={{
                borderRadius: "4px",
                textTransform: "none",
                fontWeight: 700,
                bgcolor: "#ffffff",
                color: "#4338ca",
                "&:hover": { bgcolor: "#eef2ff" },
              }}
            >
              New Chat
            </Button>
            <Button
              size="small"
              variant="outlined"
              startIcon={<NotificationsActiveOutlined />}
              onClick={() => navigate("/school/communicate/circular")}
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
              Notifications
            </Button>
            <Tooltip title="Refresh Chats">
              <IconButton
                size="small"
                onClick={loadTickets}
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
            <Button color="inherit" size="small" onClick={loadTickets}>
              Retry
            </Button>
          }
        >
          {error}
        </Alert>
      )}

      {/* Main Chat Support Card */}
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
          <Stack
            direction="row"
            alignItems="center"
            justifyContent="space-between"
            spacing={1.5}
            sx={{ mb: 2.25 }}
          >
            <Stack direction="row" spacing={1} alignItems="center">
              <ForumOutlined sx={{ color: "#ea580c", fontSize: 22 }} />
              <Typography sx={{ fontSize: "1.08rem", fontWeight: 800, color: "#0f172a" }}>
                Chat Support
              </Typography>
            </Stack>

            <Button
              variant="contained"
              size="small"
              startIcon={<AddIcon />}
              onClick={handleOpenNew}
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
              New Chat
            </Button>
          </Stack>

          {/* 3 Interactive Colorful Status Cards */}
          <Grid container spacing={2} sx={{ mb: 2.5 }}>
            {[
              {
                key: "open",
                label: "OPEN",
                value: summary.open || 0,
                color: "#ea580c",
                bg: "#fff7ed",
                border: "#fed7aa",
                icon: <AccessTimeOutlined sx={{ fontSize: 18, color: "#ea580c" }} />,
                iconBg: "#ffedd5",
              },
              {
                key: "assigned",
                label: "ASSIGNED",
                value: summary.assigned || 0,
                color: "#2563eb",
                bg: "#eff6ff",
                border: "#bfdbfe",
                icon: <PersonOutline sx={{ fontSize: 18, color: "#2563eb" }} />,
                iconBg: "#dbeafe",
              },
              {
                key: "closed",
                label: "CLOSED",
                value: summary.closed || 0,
                color: "#059669",
                bg: "#ecfdf5",
                border: "#a7f3d0",
                icon: <CheckCircleOutline sx={{ fontSize: 18, color: "#059669" }} />,
                iconBg: "#d1fae5",
              },
            ].map((card) => {
              const active = bucketFilter === card.key;
              return (
                <Grid item xs={12} sm={4} key={card.key}>
                  <Box
                    role="button"
                    tabIndex={0}
                    onClick={() => setBucketFilter((prev) => (prev === card.key ? "all" : card.key))}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setBucketFilter((prev) => (prev === card.key ? "all" : card.key));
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
                      <Typography
                        sx={{
                          fontSize: "0.72rem",
                          fontWeight: 800,
                          letterSpacing: "0.06em",
                          color: card.color,
                        }}
                      >
                        {card.label}
                      </Typography>
                    </Box>
                    <Typography
                      sx={{
                        fontSize: "1.95rem",
                        fontWeight: 800,
                        color: card.color,
                        lineHeight: 1,
                      }}
                    >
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
                Loading your support chats...
              </Typography>
            </Box>
          ) : (
            <>
              {/* Filter Toolbar when tickets exist */}
              {tickets.length > 0 && (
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
                    placeholder="Search subject, ticket #, category..."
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
                      maxWidth: { sm: 340 },
                      bgcolor: "#fff",
                      "& .MuiOutlinedInput-root": { borderRadius: "4px", fontSize: "0.82rem" },
                    }}
                  />

                  <Stack direction="row" spacing={1} alignItems="center">
                    <Select
                      size="small"
                      value={categoryFilter}
                      onChange={(e) => setCategoryFilter(e.target.value)}
                      sx={{
                        minWidth: 140,
                        borderRadius: "4px",
                        fontSize: "0.82rem",
                        fontWeight: 600,
                        bgcolor: "#fff",
                      }}
                    >
                      <MenuItem value="all">All Categories</MenuItem>
                      {categories.map((cat) => (
                        <MenuItem key={cat} value={cat}>
                          {cat}
                        </MenuItem>
                      ))}
                    </Select>
                    {(bucketFilter !== "all" || categoryFilter !== "all" || searchText.trim()) && (
                      <Button
                        size="small"
                        variant="outlined"
                        onClick={() => {
                          setBucketFilter("all");
                          setCategoryFilter("all");
                          setSearchText("");
                        }}
                        sx={{ borderRadius: "4px", textTransform: "none", fontWeight: 700 }}
                      >
                        Reset
                      </Button>
                    )}
                  </Stack>
                </Stack>
              )}

              {/* Empty State OR Ticket Cards */}
              {filteredTickets.length === 0 ? (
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
                    No chats yet
                  </Typography>
                  <Typography sx={{ fontSize: "0.8rem", color: "#64748b", mt: 0.35 }}>
                    {tickets.length > 0
                      ? "No chats match your current filter."
                      : "Start a new chat whenever you need assistance from the school."}
                  </Typography>
                  <Button
                    size="small"
                    variant="outlined"
                    startIcon={<AddIcon />}
                    onClick={handleOpenNew}
                    sx={{
                      mt: 2,
                      borderRadius: "4px",
                      textTransform: "none",
                      fontWeight: 700,
                      borderColor: "#ea580c",
                      color: "#ea580c",
                      "&:hover": { bgcolor: "#fff7ed", borderColor: "#c2410c" },
                    }}
                  >
                    Start New Chat
                  </Button>
                </Box>
              ) : (
                <Stack spacing={1.5}>
                  {filteredTickets.map((ticket) => {
                    const bKey = getBucket(ticket);
                    const bMeta = BUCKET_META[bKey];
                    const catMeta = CATEGORY_COLORS[ticket.category] || CATEGORY_COLORS.General;
                    const msgCount = Array.isArray(ticket.messages) ? ticket.messages.length : 0;

                    return (
                      <Box
                        key={ticket._id}
                        sx={{
                          p: { xs: 1.5, sm: 2 },
                          borderRadius: "4px",
                          bgcolor: "#fff",
                          border: "1px solid #e2e8f0",
                          borderLeft: `4px solid ${bMeta.color}`,
                          transition: "all 0.16s ease",
                          "&:hover": {
                            borderColor: alpha(bMeta.color, 0.55),
                            bgcolor: alpha(bMeta.color, 0.02),
                          },
                        }}
                      >
                        <Stack
                          direction={{ xs: "column", sm: "row" }}
                          spacing={1.25}
                          alignItems={{ xs: "flex-start", sm: "center" }}
                          justifyContent="space-between"
                        >
                          <Box sx={{ minWidth: 0, flex: 1 }}>
                            <Stack direction="row" spacing={0.75} alignItems="center" flexWrap="wrap" useFlexGap sx={{ mb: 0.75 }}>
                              {ticket.ticketNumber && (
                                <Chip
                                  size="small"
                                  label={ticket.ticketNumber}
                                  sx={{
                                    borderRadius: "4px",
                                    height: 20,
                                    fontSize: "0.68rem",
                                    fontWeight: 800,
                                    bgcolor: "#f1f5f9",
                                    color: "#334155",
                                  }}
                                />
                              )}
                              <Chip
                                size="small"
                                label={ticket.category || "General"}
                                sx={{
                                  borderRadius: "4px",
                                  height: 20,
                                  fontSize: "0.68rem",
                                  fontWeight: 700,
                                  bgcolor: catMeta.bg,
                                  color: catMeta.color,
                                  border: `1px solid ${catMeta.border}`,
                                }}
                              />
                              <Chip
                                size="small"
                                label={ticket.status || bMeta.label}
                                sx={{
                                  borderRadius: "4px",
                                  height: 20,
                                  fontSize: "0.68rem",
                                  fontWeight: 700,
                                  bgcolor: bMeta.bg,
                                  color: bMeta.color,
                                  border: `1px solid ${bMeta.border}`,
                                }}
                              />
                              {ticket.assignedTo && (
                                <Chip
                                  size="small"
                                  icon={<PersonOutline sx={{ fontSize: "13px !important" }} />}
                                  label={`Assigned: ${ticket.assignedTo}`}
                                  sx={{
                                    borderRadius: "4px",
                                    height: 20,
                                    fontSize: "0.68rem",
                                    fontWeight: 600,
                                    bgcolor: "#eff6ff",
                                    color: "#1d4ed8",
                                  }}
                                />
                              )}
                            </Stack>

                            <Typography sx={{ fontWeight: 800, fontSize: "0.95rem", color: "#0f172a" }}>
                              {ticket.subject}
                            </Typography>
                            <Typography sx={{ fontSize: "0.75rem", color: "#64748b", mt: 0.35 }}>
                              {msgCount} message{msgCount === 1 ? "" : "s"} · Updated {fmtDateTime(ticket.updatedAt || ticket.createdAt)}
                            </Typography>
                          </Box>

                          <Button
                            size="small"
                            variant="outlined"
                            startIcon={<ForumOutlined fontSize="small" />}
                            onClick={() => openTicketThread(ticket)}
                            sx={{
                              borderRadius: "4px",
                              textTransform: "none",
                              fontWeight: 700,
                              borderColor: alpha(bMeta.color, 0.55),
                              color: bMeta.color,
                              "&:hover": { borderColor: bMeta.color, bgcolor: bMeta.bg },
                            }}
                          >
                            Open Chat
                          </Button>
                        </Stack>
                      </Box>
                    );
                  })}
                </Stack>
              )}
            </>
          )}
        </CardContent>
      </Card>

      {/* New Chat Modal */}
      <Dialog
        open={newOpen}
        onClose={() => !creating && setNewOpen(false)}
        maxWidth="xs"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: "6px",
            borderTop: "3px solid #ea580c",
          },
        }}
      >
        <Box component="form" onSubmit={handleCreateChat}>
          <DialogTitle sx={{ fontWeight: 800, fontSize: "1.05rem", color: "#0f172a", pr: 6 }}>
            New Chat
            <IconButton
              size="small"
              onClick={() => setNewOpen(false)}
              disabled={creating}
              sx={{ position: "absolute", right: 12, top: 12, borderRadius: "4px" }}
            >
              <Close fontSize="small" />
            </IconButton>
          </DialogTitle>
          <Divider />
          <DialogContent sx={{ pt: 2 }}>
            <Stack spacing={2}>
              <Box>
                <Typography sx={{ fontSize: "0.8rem", fontWeight: 700, color: "#334155", mb: 0.6 }}>
                  Subject <Box component="span" sx={{ color: "#e11d48" }}>*</Box>
                </Typography>
                <TextField
                  size="small"
                  fullWidth
                  autoFocus
                  placeholder="Enter subject"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  sx={{ "& .MuiOutlinedInput-root": { borderRadius: "4px", fontSize: "0.85rem" } }}
                />
              </Box>

              <Box>
                <Typography sx={{ fontSize: "0.8rem", fontWeight: 700, color: "#334155", mb: 0.6 }}>
                  Category
                </Typography>
                <FormControl size="small" fullWidth>
                  <Select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    sx={{
                      borderRadius: "4px",
                      fontSize: "0.85rem",
                      "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                        borderColor: "#ea580c",
                      },
                    }}
                  >
                    {categories.map((cat) => (
                      <MenuItem key={cat} value={cat}>
                        {cat}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Box>

              <Box>
                <Typography sx={{ fontSize: "0.8rem", fontWeight: 700, color: "#334155", mb: 0.6 }}>
                  Initial Message <Box component="span" sx={{ color: "#94a3b8", fontWeight: 500 }}>(optional)</Box>
                </Typography>
                <TextField
                  fullWidth
                  multiline
                  rows={3}
                  placeholder="Describe your question or issue..."
                  value={initialMessage}
                  onChange={(e) => setInitialMessage(e.target.value)}
                  sx={{ "& .MuiOutlinedInput-root": { borderRadius: "4px", fontSize: "0.85rem" } }}
                />
              </Box>
            </Stack>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2.25 }}>
            <Button
              size="small"
              variant="outlined"
              disabled={creating}
              onClick={() => setNewOpen(false)}
              sx={{
                borderRadius: "4px",
                textTransform: "none",
                fontWeight: 700,
                borderColor: "#cbd5e1",
                color: "#475569",
              }}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              size="small"
              variant="contained"
              disabled={creating}
              sx={{
                borderRadius: "4px",
                textTransform: "none",
                fontWeight: 700,
                px: 2.25,
                background: "linear-gradient(135deg, #f97316 0%, #ea580c 100%)",
                "&:hover": { background: "linear-gradient(135deg, #ea580c 0%, #c2410c 100%)" },
              }}
            >
              {creating ? "Creating..." : "Create"}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>

      {/* Conversation Thread Dialog */}
      <Dialog
        open={Boolean(activeTicket)}
        onClose={() => setActiveTicket(null)}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: "6px",
            borderTop: `4px solid ${activeBucketMeta.color}`,
            height: { xs: "86vh", sm: 620 },
            display: "flex",
            flexDirection: "column",
          },
        }}
      >
        <DialogTitle sx={{ pr: 6, pb: 1.25 }}>
          <Stack direction="row" spacing={0.75} alignItems="center" flexWrap="wrap" useFlexGap sx={{ mb: 0.6 }}>
            {activeTicket?.ticketNumber && (
              <Chip size="small" label={activeTicket.ticketNumber} sx={{ borderRadius: "4px", height: 20, fontSize: "0.68rem", fontWeight: 800, bgcolor: "#f1f5f9" }} />
            )}
            <Chip
              size="small"
              label={activeTicket?.category || "General"}
              sx={{
                borderRadius: "4px",
                height: 20,
                fontSize: 10.5,
                fontWeight: 700,
                bgcolor: (CATEGORY_COLORS[activeTicket?.category] || CATEGORY_COLORS.General).bg,
                color: (CATEGORY_COLORS[activeTicket?.category] || CATEGORY_COLORS.General).color,
              }}
            />
            <Chip
              size="small"
              label={activeTicket?.status || activeBucketMeta.label}
              sx={{
                borderRadius: "4px",
                height: 20,
                fontSize: 10.5,
                fontWeight: 700,
                bgcolor: activeBucketMeta.bg,
                color: activeBucketMeta.color,
              }}
            />
          </Stack>
          <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={1}>
            <Typography sx={{ fontWeight: 800, fontSize: "1rem", color: "#0f172a", wordBreak: "break-word" }}>
              {activeTicket?.subject}
            </Typography>
            <Button
              size="small"
              variant="outlined"
              disabled={updatingStatus}
              startIcon={activeBucket === "closed" ? <LockOpenOutlined fontSize="small" /> : <LockOutlined fontSize="small" />}
              onClick={() => handleToggleStatus(activeBucket === "closed" ? "Open" : "Closed")}
              sx={{
                borderRadius: "4px",
                textTransform: "none",
                fontSize: "0.72rem",
                fontWeight: 700,
                flexShrink: 0,
              }}
            >
              {activeBucket === "closed" ? "Reopen" : "Close Chat"}
            </Button>
          </Stack>
          <IconButton
            size="small"
            onClick={() => setActiveTicket(null)}
            sx={{ position: "absolute", right: 12, top: 12, borderRadius: "4px" }}
          >
            <Close fontSize="small" />
          </IconButton>
        </DialogTitle>
        <Divider />

        {/* Message List */}
        <DialogContent sx={{ flex: 1, overflowY: "auto", bgcolor: "#f8fafc", p: 2 }}>
          {!activeTicket?.messages?.length ? (
            <Box sx={{ py: 6, textAlign: "center" }}>
              <ForumOutlined sx={{ fontSize: 36, color: "#94a3b8", mb: 1 }} />
              <Typography sx={{ fontSize: "0.86rem", fontWeight: 600, color: "#64748b" }}>
                No messages yet. Type your message below to start the conversation!
              </Typography>
            </Box>
          ) : (
            <Stack spacing={1.25}>
              {activeTicket.messages.map((msg, idx) => {
                const role = String(msg.senderRole || "").toUpperCase();
                const isOwn = role === "STUDENT" || role === "PARENT";
                return (
                  <Box
                    key={msg._id || idx}
                    sx={{
                      alignSelf: isOwn ? "flex-end" : "flex-start",
                      maxWidth: "82%",
                    }}
                  >
                    <Typography
                      sx={{
                        fontSize: "0.68rem",
                        fontWeight: 700,
                        color: "#64748b",
                        mb: 0.3,
                        textAlign: isOwn ? "right" : "left",
                      }}
                    >
                      {msg.senderName || (isOwn ? "You" : "Support Staff")} · {fmtDateTime(msg.createdAt)}
                    </Typography>
                    <Box
                      sx={{
                        px: 1.5,
                        py: 1,
                        borderRadius: "6px",
                        bgcolor: isOwn ? undefined : "#ffffff",
                        background: isOwn ? "linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)" : undefined,
                        color: isOwn ? "#ffffff" : "#0f172a",
                        border: isOwn ? "none" : "1px solid #e2e8f0",
                        boxShadow: isOwn ? "0 2px 8px rgba(79,70,229,0.22)" : "none",
                      }}
                    >
                      <Typography sx={{ fontSize: "0.85rem", whiteSpace: "pre-line", wordBreak: "break-word" }}>
                        {msg.text}
                      </Typography>
                    </Box>
                  </Box>
                );
              })}
              <div ref={threadEndRef} />
            </Stack>
          )}
        </DialogContent>

        {/* Rating Strip when Closed */}
        {activeBucket === "closed" && (
          <Box
            sx={{
              px: 2,
              py: 1,
              bgcolor: "#ecfdf5",
              borderTop: "1px solid #a7f3d0",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 1,
              flexWrap: "wrap",
            }}
          >
            <Typography sx={{ fontSize: "0.78rem", fontWeight: 700, color: "#065f46" }}>
              Rate this support chat:
            </Typography>
            <Rating
              size="small"
              value={Number(activeTicket?.rating || 0)}
              onChange={(_, val) => handleRating(val)}
            />
          </Box>
        )}

        {/* Composer */}
        <Box
          component="form"
          onSubmit={handleSendReply}
          sx={{
            p: 1.5,
            borderTop: "1px solid #e2e8f0",
            bgcolor: "#fff",
            display: "flex",
            gap: 1,
            alignItems: "center",
          }}
        >
          <TextField
            size="small"
            fullWidth
            placeholder="Type your message..."
            value={replyText}
            onChange={(e) => setReplyText(e.target.value)}
            sx={{ "& .MuiOutlinedInput-root": { borderRadius: "4px", fontSize: "0.85rem" } }}
          />
          <Button
            type="submit"
            variant="contained"
            disabled={sendingReply || !replyText.trim()}
            endIcon={<SendIcon fontSize="small" />}
            sx={{
              borderRadius: "4px",
              textTransform: "none",
              fontWeight: 700,
              px: 2,
              background: "linear-gradient(135deg, #0d9488 0%, #4f46e5 100%)",
              flexShrink: 0,
            }}
          >
            Send
          </Button>
        </Box>
      </Dialog>

      <Snackbar
        open={toast.open}
        autoHideDuration={4000}
        onClose={() => setToast((p) => ({ ...p, open: false }))}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert
          severity={toast.severity}
          variant="filled"
          onClose={() => setToast((p) => ({ ...p, open: false }))}
          sx={{ borderRadius: "4px" }}
        >
          {toast.text}
        </Alert>
      </Snackbar>
    </Box>
  );
}
