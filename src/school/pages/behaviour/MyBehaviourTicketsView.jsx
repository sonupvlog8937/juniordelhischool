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
  Stack,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import { alpha } from "@mui/material/styles";
import {
  AccessTimeOutlined,
  AssignmentOutlined,
  AttachFileOutlined,
  CheckCircleOutline,
  Close,
  ConfirmationNumberOutlined,
  DashboardOutlined,
  FilterAltOffOutlined,
  InboxOutlined,
  ListAltOutlined,
  OpenInNewOutlined,
  PersonOutline,
  Refresh,
  Search,
} from "@mui/icons-material";
import { baseUrl } from "../../../environment";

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

const attachmentUrlOf = (att) => {
  if (!att) return "";
  if (typeof att === "string") return att;
  return att.url || att.link || att.fileUrl || "";
};

const attachmentLabelOf = (att, idx) => {
  if (typeof att === "object" && att) return att.name || att.fileName || `Attachment ${idx + 1}`;
  return `Attachment ${idx + 1}`;
};

export default function MyBehaviourTicketsView() {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [payload, setPayload] = useState(null);
  const [statusFilter, setStatusFilter] = useState("all");
  const [searchText, setSearchText] = useState("");
  const [activeTicket, setActiveTicket] = useState(null);

  const loadTickets = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(`${baseUrl}/behaviour-resource/my-tickets`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (res.data?.success && res.data?.data) {
        setPayload(res.data.data);
      } else {
        setError(res.data?.message || "Unable to load behaviour tickets.");
      }
    } catch (err) {
      setError(err?.response?.data?.message || "Unable to load behaviour tickets right now.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTickets();
  }, [loadTickets]);

  const student = useMemo(() => payload?.student || {}, [payload]);
  const summary = useMemo(() => payload?.summary || { total: 0, open: 0, closed: 0 }, [payload]);
  const allTickets = useMemo(() => (Array.isArray(payload?.tickets) ? payload.tickets : []), [payload]);

  const filteredTickets = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    return allTickets.filter((t) => {
      if (statusFilter === "open" && t.status === "Closed") return false;
      if (statusFilter === "closed" && t.status !== "Closed") return false;
      if (q) {
        const hay = `${t.ticketNo || ""} ${t.category || ""} ${t.message || ""} ${t.raisedBy || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [allTickets, statusFilter, searchText]);

  const hasFilter = statusFilter !== "all" || Boolean(searchText.trim());
  const classSectionLabel = [student.className, student.section].filter(Boolean).join(" ");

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
          background: "linear-gradient(120deg, #4f46e5 0%, #db2777 52%, #ea580c 100%)",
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
                <ConfirmationNumberOutlined sx={{ fontSize: 20, color: "#fff" }} />
              </Box>
              <Typography sx={{ fontSize: { xs: "1.25rem", sm: "1.5rem" }, fontWeight: 800, letterSpacing: "-0.02em" }}>
                Behaviour Tickets
              </Typography>
              <Chip
                size="small"
                label={`${summary.total || 0} update${summary.total === 1 ? "" : "s"}`}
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
              View behaviour notes and escalation updates shared with you by your teachers and mentors.
            </Typography>
          </Box>

          <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
            <Button
              size="small"
              variant="contained"
              startIcon={<DashboardOutlined />}
              onClick={() => navigate("/school/behaviour/dashboard")}
              sx={{
                borderRadius: "4px",
                textTransform: "none",
                fontWeight: 700,
                bgcolor: "#ffffff",
                color: "#4f46e5",
                "&:hover": { bgcolor: "#eef2ff" },
              }}
            >
              Behaviour Dashboard
            </Button>
            <Tooltip title="Refresh Behaviour Tickets">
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

      {loading ? (
        <Box sx={{ py: 10, display: "flex", flexDirection: "column", alignItems: "center", gap: 1.5 }}>
          <CircularProgress size={34} sx={{ color: "#4f46e5" }} />
          <Typography sx={{ color: "#64748b", fontWeight: 600, fontSize: "0.9rem" }}>
            Loading Behaviour Updates...
          </Typography>
        </Box>
      ) : (
        <>
          {/* 3 Clickable Colorful KPI Cards */}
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
                key: "open",
                label: "OPEN",
                value: summary.open || 0,
                color: "#ea580c",
                bg: "#fff7ed",
                border: "#fed7aa",
                iconBg: "#ffedd5",
                icon: <AccessTimeOutlined sx={{ fontSize: 18, color: "#ea580c" }} />,
              },
              {
                key: "closed",
                label: "CLOSED",
                value: summary.closed || 0,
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

          {/* Main Behaviour Updates Card (matches screenshot) */}
          <Card
            sx={{
              borderRadius: "6px",
              border: "1px solid #e2e8f0",
              borderTop: "3px solid #4f46e5",
              boxShadow: "0 4px 18px rgba(15,23,42,0.05)",
            }}
          >
            <CardContent sx={{ p: { xs: 1.75, sm: 2.75 } }}>
              <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 2 }}>
                <Stack direction="row" spacing={1} alignItems="center">
                  <AssignmentOutlined sx={{ color: "#4f46e5", fontSize: 22 }} />
                  <Typography sx={{ fontSize: "1.05rem", fontWeight: 800, color: "#0f172a" }}>
                    Behaviour Updates
                  </Typography>
                </Stack>
                <Typography sx={{ fontSize: "0.82rem", fontWeight: 600, color: "#64748b" }}>
                  {filteredTickets.length} {filteredTickets.length === 1 ? "update" : "updates"}
                </Typography>
              </Stack>

              {allTickets.length > 0 && (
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
                    placeholder="Search ticket #, category, note..."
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
                  {hasFilter && (
                    <Button
                      size="small"
                      variant="outlined"
                      startIcon={<FilterAltOffOutlined />}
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

              {filteredTickets.length === 0 ? (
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
                    No behaviour notes shared with you yet.
                  </Typography>
                  {hasFilter && (
                    <Button
                      size="small"
                      variant="outlined"
                      onClick={() => {
                        setStatusFilter("all");
                        setSearchText("");
                      }}
                      sx={{ mt: 1.75, borderRadius: "4px", textTransform: "none", fontWeight: 700 }}
                    >
                      Clear Filters
                    </Button>
                  )}
                </Box>
              ) : (
                <Stack spacing={1.5}>
                  {filteredTickets.map((ticket) => {
                    const isClosed = ticket.status === "Closed";
                    const stColor = isClosed ? "#059669" : "#ea580c";
                    const stBg = isClosed ? "#ecfdf5" : "#fff7ed";
                    const stBorder = isClosed ? "#a7f3d0" : "#fed7aa";

                    return (
                      <Box
                        key={ticket._id}
                        sx={{
                          p: { xs: 1.5, sm: 2 },
                          borderRadius: "4px",
                          bgcolor: "#fff",
                          border: "1px solid #e2e8f0",
                          borderLeft: `4px solid ${stColor}`,
                        }}
                      >
                        <Stack
                          direction={{ xs: "column", sm: "row" }}
                          spacing={1}
                          alignItems={{ xs: "flex-start", sm: "center" }}
                          justifyContent="space-between"
                          sx={{ mb: 0.75 }}
                        >
                          <Stack direction="row" spacing={0.75} alignItems="center" flexWrap="wrap" useFlexGap>
                            <Chip
                              size="small"
                              label={ticket.ticketNo}
                              sx={{ borderRadius: "4px", height: 21, fontSize: "0.7rem", fontWeight: 800, bgcolor: "#f1f5f9", color: "#334155" }}
                            />
                            <Chip
                              size="small"
                              label={ticket.category}
                              sx={{ borderRadius: "4px", height: 21, fontSize: "0.7rem", fontWeight: 700, bgcolor: "#eef2ff", color: "#4338ca" }}
                            />
                            <Chip
                              size="small"
                              label={ticket.status}
                              sx={{
                                borderRadius: "4px",
                                height: 21,
                                fontSize: "0.7rem",
                                fontWeight: 700,
                                bgcolor: stBg,
                                color: stColor,
                                border: `1px solid ${stBorder}`,
                              }}
                            />
                          </Stack>
                          <Typography sx={{ fontSize: "0.74rem", fontWeight: 600, color: "#64748b" }}>
                            {fmtDateTime(ticket.createdAt)}
                          </Typography>
                        </Stack>

                        <Typography
                          sx={{
                            fontSize: "0.88rem",
                            color: "#1e293b",
                            lineHeight: 1.55,
                            whiteSpace: "pre-line",
                            display: "-webkit-box",
                            WebkitLineClamp: 3,
                            WebkitBoxOrient: "vertical",
                            overflow: "hidden",
                          }}
                        >
                          {ticket.message}
                        </Typography>

                        <Stack
                          direction="row"
                          spacing={1}
                          alignItems="center"
                          justifyContent="space-between"
                          flexWrap="wrap"
                          useFlexGap
                          sx={{ mt: 1.25 }}
                        >
                          <Stack direction="row" spacing={1.25} alignItems="center">
                            <Stack direction="row" spacing={0.5} alignItems="center">
                              <PersonOutline sx={{ fontSize: 15, color: "#64748b" }} />
                              <Typography sx={{ fontSize: "0.74rem", fontWeight: 600, color: "#64748b" }}>
                                Shared by {ticket.raisedBy}
                              </Typography>
                            </Stack>
                            {ticket.attachments?.length > 0 && (
                              <Chip
                                size="small"
                                icon={<AttachFileOutlined sx={{ fontSize: "13px !important" }} />}
                                label={`${ticket.attachments.length} file${ticket.attachments.length === 1 ? "" : "s"}`}
                                sx={{ borderRadius: "4px", height: 20, fontSize: "0.68rem", fontWeight: 700, bgcolor: "#f0f9ff", color: "#0284c7" }}
                              />
                            )}
                          </Stack>

                          <Button
                            size="small"
                            variant="outlined"
                            onClick={() => setActiveTicket(ticket)}
                            sx={{
                              borderRadius: "4px",
                              textTransform: "none",
                              fontWeight: 700,
                              fontSize: "0.74rem",
                              borderColor: alpha(stColor, 0.55),
                              color: stColor,
                              "&:hover": { borderColor: stColor, bgcolor: stBg },
                            }}
                          >
                            View Details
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
        open={Boolean(activeTicket)}
        onClose={() => setActiveTicket(null)}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: "6px",
            borderTop: `4px solid ${activeTicket?.status === "Closed" ? "#059669" : "#ea580c"}`,
          },
        }}
      >
        <DialogTitle sx={{ pr: 6, pb: 1 }}>
          <Stack direction="row" spacing={0.75} alignItems="center" flexWrap="wrap" useFlexGap sx={{ mb: 0.75 }}>
            <Chip size="small" label={activeTicket?.ticketNo} sx={{ borderRadius: "4px", height: 21, fontSize: "0.7rem", fontWeight: 800, bgcolor: "#f1f5f9" }} />
            <Chip size="small" label={activeTicket?.category} sx={{ borderRadius: "4px", height: 21, fontSize: "0.7rem", fontWeight: 700, bgcolor: "#eef2ff", color: "#4338ca" }} />
            <Chip
              size="small"
              label={activeTicket?.status}
              sx={{
                borderRadius: "4px",
                height: 21,
                fontSize: "0.7rem",
                fontWeight: 700,
                bgcolor: activeTicket?.status === "Closed" ? "#ecfdf5" : "#fff7ed",
                color: activeTicket?.status === "Closed" ? "#059669" : "#ea580c",
              }}
            />
          </Stack>
          <Typography sx={{ fontWeight: 800, fontSize: "1.02rem", color: "#0f172a" }}>
            Behaviour Update Details
          </Typography>
          <IconButton
            size="small"
            onClick={() => setActiveTicket(null)}
            sx={{ position: "absolute", right: 12, top: 12, borderRadius: "4px" }}
          >
            <Close fontSize="small" />
          </IconButton>
        </DialogTitle>
        <Divider />
        <DialogContent sx={{ pt: 2 }}>
          <Typography sx={{ fontSize: "0.78rem", color: "#64748b", fontWeight: 600, mb: 1.5 }}>
            Shared by {activeTicket?.raisedBy} · {fmtDateTime(activeTicket?.createdAt)}
          </Typography>
          <Typography sx={{ fontSize: "0.88rem", color: "#1e293b", lineHeight: 1.65, whiteSpace: "pre-line" }}>
            {activeTicket?.message || "No details provided."}
          </Typography>

          {activeTicket?.escalationHeads?.length > 0 && (
            <Box sx={{ mt: 2 }}>
              <Typography sx={{ fontSize: "0.74rem", fontWeight: 800, color: "#475569", mb: 0.75, textTransform: "uppercase" }}>
                Notified Staff
              </Typography>
              <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap>
                {activeTicket.escalationHeads.map((h, i) => (
                  <Chip
                    key={`${h}-${i}`}
                    size="small"
                    label={typeof h === "string" ? h : h?.name || "Staff"}
                    sx={{ borderRadius: "4px", fontSize: "0.72rem", fontWeight: 600, bgcolor: "#f8fafc", border: "1px solid #cbd5e1" }}
                  />
                ))}
              </Stack>
            </Box>
          )}

          {activeTicket?.attachments?.length > 0 && (
            <Box sx={{ mt: 2 }}>
              <Typography sx={{ fontSize: "0.74rem", fontWeight: 800, color: "#475569", mb: 0.75, textTransform: "uppercase" }}>
                Attachments
              </Typography>
              <Stack spacing={0.75}>
                {activeTicket.attachments.map((att, idx) => {
                  const url = attachmentUrlOf(att);
                  const label = attachmentLabelOf(att, idx);
                  return url ? (
                    <Link
                      key={`${label}-${idx}`}
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      underline="none"
                      sx={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 0.5,
                        px: 1.25,
                        py: 0.5,
                        width: "fit-content",
                        borderRadius: "4px",
                        fontSize: "0.78rem",
                        fontWeight: 700,
                        color: "#0284c7",
                        bgcolor: "#f0f9ff",
                        border: "1px solid #bae6fd",
                      }}
                    >
                      <AttachFileOutlined sx={{ fontSize: 15 }} />
                      {label}
                      <OpenInNewOutlined sx={{ fontSize: 13 }} />
                    </Link>
                  ) : (
                    <Chip key={`${label}-${idx}`} size="small" label={label} sx={{ borderRadius: "4px", width: "fit-content" }} />
                  );
                })}
              </Stack>
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button size="small" variant="outlined" onClick={() => setActiveTicket(null)} sx={{ borderRadius: "4px", textTransform: "none", fontWeight: 700 }}>
            Close
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
