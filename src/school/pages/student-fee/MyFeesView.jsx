import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import PropTypes from "prop-types";
import axios from "axios";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Collapse,
  Grid,
  IconButton,
  LinearProgress,
  Stack,
  Tab,
  Tabs,
  Tooltip,
  Typography,
} from "@mui/material";
import {
  AccountBalanceWalletOutlined,
  CalendarTodayOutlined,
  CheckCircleOutline,
  CreditCardOutlined,
  ErrorOutline,
  ExpandLess,
  ExpandMore,
  InboxOutlined,
  PrintOutlined,
  ReceiptLongOutlined,
  Refresh,
} from "@mui/icons-material";
import { baseUrl } from "../../../environment";

const fmtInr = (n) => `₹${Math.round(Number(n) || 0).toLocaleString("en-IN")}`;

const formatDate = (iso) => {
  if (!iso) return "-";
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return "-";
  return dt.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
};

const isOverdue = (dueDate, balance) => {
  if (!dueDate || Number(balance) <= 0) return false;
  const due = new Date(dueDate);
  if (Number.isNaN(due.getTime())) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return due < today;
};

const esc = (v) =>
  String(v ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

function openPrintWindow(html) {
  const win = window.open("", "_blank", "width=820,height=640");
  if (!win) return;
  win.document.open();
  win.document.write(html);
  win.document.close();
  win.focus();
  setTimeout(() => win.print(), 250);
}

function printStatement({ school, student, summary, feeDetails }) {
  const rows = feeDetails
    .map(
      (f, i) => `<tr>
        <td>${i + 1}</td>
        <td><b>${esc(f.term || f.groupName)}</b></td>
        <td>${esc(formatDate(f.dueDate))}</td>
        <td style="text-align:right">${esc(fmtInr(f.totalFee))}</td>
        <td style="text-align:right;color:#059669">${esc(fmtInr(f.paidAmount))}</td>
        <td style="text-align:right;color:#dc2626">${esc(fmtInr(f.feeBalance))}</td>
        <td style="text-align:center">${esc(f.payStatus)}</td>
      </tr>`
    )
    .join("");
  const html = `<!doctype html><html><head><meta charset="utf-8"><title>Fee Statement</title>
    <style>@page{size:A4 portrait;margin:8mm}*{box-sizing:border-box;-webkit-print-color-adjust:exact!important;print-color-adjust:exact!important}
    body{font-family:Arial,sans-serif;margin:2mm;padding:14px 16px;border:2px solid #334155;border-top:4px solid #0B8A3E;border-radius:4px;color:#1e293b}h1{margin:0 0 4px;font-size:20px}
    .sub{color:#64748b;font-size:12px;margin-bottom:16px}table{width:100%;border-collapse:collapse;font-size:12px;border:1.8px solid #334155}
    th,td{border:1.2px solid #475569;padding:7px 9px}th{background:#f1f5f9;text-align:left}
    .sum{display:flex;gap:16px;margin-bottom:16px}.box{padding:10px 14px;border:1.4px solid #64748b;border-radius:4px}</style>
    </head><body>
    <h1>${esc(school?.school_name || "School")} — Fee Statement</h1>
    <div class="sub">${esc([student?.name, student?.className, student?.admissionNo ? `Adm: ${student.admissionNo}` : ""].filter(Boolean).join(" | "))}</div>
    <div class="sum">
      <div class="box"><b>Total Assigned:</b> ${esc(fmtInr(summary?.totalFee))}</div>
      <div class="box"><b>Total Paid:</b> <span style="color:#059669">${esc(fmtInr(summary?.totalPaid))}</span></div>
      <div class="box"><b>Total Due:</b> <span style="color:#dc2626">${esc(fmtInr(summary?.amountLeft))}</span></div>
    </div>
    <table><thead><tr><th>#</th><th>Term</th><th>Due Date</th><th>Total</th><th>Paid</th><th>Balance</th><th>Status</th></tr></thead>
    <tbody>${rows || '<tr><td colspan="7" style="text-align:center">No fee records</td></tr>'}</tbody></table>
    </body></html>`;
  openPrintWindow(html);
}

function printReceipt({ school, student, receipt }) {
  const paidAmt = receipt.paidAmount ?? receipt.totalPaid ?? receipt.amount ?? 0;
  const html = `<!doctype html><html><head><meta charset="utf-8"><title>Fee Receipt</title>
    <style>@page{size:A4 portrait;margin:8mm}*{box-sizing:border-box;-webkit-print-color-adjust:exact!important;print-color-adjust:exact!important}
    body{font-family:Arial,sans-serif;padding:2mm;margin:0;color:#1e293b;max-width:680px}
    .card{border:2px solid #334155;border-top:4px solid #0B8A3E;border-radius:6px;padding:18px 20px}h2{margin:0 0 4px}
    .row{display:flex;justify-content:space-between;padding:7px 0;border-bottom:1px dashed #64748b;font-size:13px}
    .amt{font-size:20px;font-weight:800;color:#059669;margin-top:12px}@media print{body{max-width:100%!important;padding:2mm!important}}</style></head><body><div class="card">
    <h2>${esc(school?.school_name || "School")}</h2>
    <div style="color:#64748b;font-size:12px;margin-bottom:14px">${esc(school?.address || "")}</div>
    <div class="row"><span><b>Receipt No:</b></span><span>${esc(receipt.receiptNo || receipt.receiptNumber || receipt._id)}</span></div>
    <div class="row"><span><b>Student:</b></span><span>${esc(student?.name || "")} ${student?.className ? `(${esc(student.className)})` : ""}</span></div>
    <div class="row"><span><b>Payment Date:</b></span><span>${esc(formatDate(receipt.datePaid || receipt.createdAt))}</span></div>
    <div class="row"><span><b>Payment Mode:</b></span><span>${esc(receipt.paymentMode || receipt.mode || "Cash")}</span></div>
    ${receipt.note || receipt.remarks ? `<div class="row"><span><b>Remarks:</b></span><span>${esc(receipt.note || receipt.remarks)}</span></div>` : ""}
    <div class="amt">Amount Paid: ${esc(fmtInr(paidAmt))}</div>
    </div></body></html>`;
  openPrintWindow(html);
}

function FeeTermCard({ fee, accent = "#e11d48", tint = "#fff1f2", isPaidCard = false }) {
  const [expanded, setExpanded] = useState(false);
  const overdue = !isPaidCard && isOverdue(fee.dueDate, fee.feeBalance);
  const items = Array.isArray(fee.items) ? fee.items : [];

  return (
    <Card
      elevation={0}
      sx={{
        borderRadius: "6px",
        border: `1px solid ${accent}33`,
        borderLeft: `4px solid ${accent}`,
        bgcolor: "#fff",
        overflow: "hidden",
        transition: "box-shadow 0.16s ease, transform 0.16s ease",
        "&:hover": { boxShadow: `0 8px 20px -12px ${accent}55`, transform: "translateY(-1px)" },
      }}
    >
      <CardContent sx={{ p: 2, "&:last-child": { pb: 1.25 } }}>
        <Stack direction="row" justifyContent="space-between" alignItems="flex-start" gap={1} mb={1.5}>
          <Stack direction="row" spacing={1.25} alignItems="center">
            <Box
              sx={{
                width: 34,
                height: 34,
                borderRadius: "4px",
                bgcolor: tint,
                color: accent,
                display: "grid",
                placeItems: "center",
                flexShrink: 0,
              }}
            >
              <CalendarTodayOutlined sx={{ fontSize: 17 }} />
            </Box>
            <Box>
              <Stack direction="row" spacing={0.75} alignItems="center" flexWrap="wrap" useFlexGap>
                <Typography fontSize={13.5} fontWeight={800} color="#0f172a">
                  {fee.term || fee.groupName}
                </Typography>
                {overdue ? (
                  <Chip size="small" label="OVERDUE" sx={{ height: 18, fontSize: 9.5, fontWeight: 800, borderRadius: "4px", bgcolor: "#fee2e2", color: "#dc2626" }} />
                ) : null}
              </Stack>
              <Typography fontSize={11.5} color="#64748b">
                {fee.dueDate ? `Due: ${formatDate(fee.dueDate)}` : fee.groupName}
              </Typography>
            </Box>
          </Stack>

          <Chip
            size="small"
            label={fee.payStatus === "PARTIALLY-PAID" ? "PARTIAL" : fee.payStatus}
            sx={{
              height: 22,
              fontSize: 10.5,
              fontWeight: 800,
              borderRadius: "4px",
              bgcolor: tint,
              color: accent,
              border: `1px solid ${accent}44`,
            }}
          />
        </Stack>

        {/* 3-Column Metrics Strip */}
        <Grid container spacing={1}>
          {[
            { label: "TOTAL", value: fmtInr(fee.totalFee), color: "#0f172a", bg: "#f8fafc" },
            { label: "PAID", value: fmtInr(fee.paidAmount), color: "#059669", bg: "#ecfdf5" },
            { label: "BALANCE", value: fmtInr(fee.feeBalance), color: fee.feeBalance > 0 ? "#dc2626" : "#059669", bg: fee.feeBalance > 0 ? "#fef2f2" : "#ecfdf5" },
          ].map((m) => (
            <Grid item xs={4} key={m.label}>
              <Box sx={{ p: 1.25, borderRadius: "4px", bgcolor: m.bg, border: "1px solid #e2e8f0" }}>
                <Typography fontSize={10} fontWeight={700} color="#64748b" letterSpacing={0.5}>
                  {m.label}
                </Typography>
                <Typography fontSize={{ xs: 14, sm: 16 }} fontWeight={800} color={m.color} mt={0.2}>
                  {m.value}
                </Typography>
              </Box>
            </Grid>
          ))}
        </Grid>

        {/* View Breakdown Toggle */}
        <Box sx={{ textAlign: "center", mt: 0.75 }}>
          <Button
            size="small"
            endIcon={expanded ? <ExpandLess sx={{ fontSize: 16 }} /> : <ExpandMore sx={{ fontSize: 16 }} />}
            onClick={() => setExpanded((v) => !v)}
            sx={{
              textTransform: "none",
              fontSize: 12,
              fontWeight: 700,
              color: "#4f46e5",
              borderRadius: "4px",
              py: 0.35,
              "&:hover": { bgcolor: "#eef2ff" },
            }}
          >
            {expanded ? "Hide Breakdown" : "View Breakdown"}
          </Button>
        </Box>

        <Collapse in={expanded} unmountOnExit>
          <Box sx={{ mt: 1, border: "1px solid #e2e8f0", borderRadius: "4px", overflow: "hidden" }}>
            {items.length > 0 ? (
              items.map((it, idx) => (
                <Stack
                  key={`${it.feeType}-${idx}`}
                  direction="row"
                  justifyContent="space-between"
                  alignItems="center"
                  sx={{ px: 1.5, py: 0.8, bgcolor: idx % 2 === 0 ? "#f8fafc" : "#fff", borderBottom: "1px solid #f1f5f9" }}
                >
                  <Typography fontSize={12} color="#334155" fontWeight={600}>
                    {it.feeType}
                  </Typography>
                  <Typography fontSize={12} color="#0f172a" fontWeight={700}>
                    {fmtInr(it.amount)}
                  </Typography>
                </Stack>
              ))
            ) : (
              <Box sx={{ px: 1.5, py: 1, fontSize: 12, color: "#64748b" }}>No item breakdown available.</Box>
            )}
            {Number(fee.discountAmount) > 0 ? (
              <Stack direction="row" justifyContent="space-between" sx={{ px: 1.5, py: 0.7, bgcolor: "#ecfdf5" }}>
                <Typography fontSize={11.5} color="#047857" fontWeight={600}>Discount</Typography>
                <Typography fontSize={11.5} color="#047857" fontWeight={700}>- {fmtInr(fee.discountAmount)}</Typography>
              </Stack>
            ) : null}
            {Number(fee.fineAmount) > 0 ? (
              <Stack direction="row" justifyContent="space-between" sx={{ px: 1.5, py: 0.7, bgcolor: "#fef2f2" }}>
                <Typography fontSize={11.5} color="#dc2626" fontWeight={600}>Fine</Typography>
                <Typography fontSize={11.5} color="#dc2626" fontWeight={700}>+ {fmtInr(fee.fineAmount)}</Typography>
              </Stack>
            ) : null}
          </Box>
        </Collapse>
      </CardContent>
    </Card>
  );
}
FeeTermCard.propTypes = {
  fee: PropTypes.object.isRequired,
  accent: PropTypes.string,
  tint: PropTypes.string,
  isPaidCard: PropTypes.bool,
};

export default function MyFeesView() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [tab, setTab] = useState(0);
  const [payload, setPayload] = useState(null);

  const loadFees = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    setError("");
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(`${baseUrl}/student-fee/my-fees`, {
        headers: {
          Authorization: token?.startsWith("Bearer ") ? token : `Bearer ${token || ""}`,
        },
      });
      if (res.data?.success) {
        setPayload(res.data.data || null);
      } else {
        setError(res.data?.message || "Unable to load fee details.");
      }
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load fee details from server.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadFees(false);
  }, [loadFees]);

  const school = payload?.school || {};
  const student = payload?.student || {};
  const summary = useMemo(
    () => payload?.summary || { totalFee: 0, totalPaid: 0, totalDiscount: 0, totalFine: 0, amountLeft: 0 },
    [payload]
  );
  const feeDetails = useMemo(() => payload?.feeDetails || [], [payload]);
  const receipts = useMemo(() => payload?.receipts || [], [payload]);

  const dueFees = useMemo(() => feeDetails.filter((f) => Number(f.feeBalance) > 0), [feeDetails]);
  const paidTerms = useMemo(() => feeDetails.filter((f) => Number(f.feeBalance) <= 0), [feeDetails]);
  const paidPercent = useMemo(() => {
    const netTotal = Number(summary.totalFee || 0) - Number(summary.totalDiscount || 0) + Number(summary.totalFine || 0);
    if (netTotal <= 0) return summary.totalPaid > 0 ? 100 : 0;
    return Math.min(100, Math.round((Number(summary.totalPaid || 0) / netTotal) * 100));
  }, [summary]);

  return (
    <Box
      sx={{
        p: { xs: 1.5, md: 2.5 },
        minHeight: "calc(100vh - 64px)",
        background: "linear-gradient(180deg, #eff6ff 0%, #fdf2f8 48%, #ecfdf5 100%)",
      }}
    >
      {/* Multi-Colorful Hero Header */}
      <Card
        elevation={0}
        sx={{
          mb: 2.25,
          borderRadius: "6px",
          position: "relative",
          overflow: "hidden",
          color: "#fff",
          background: "linear-gradient(120deg, #0f766e 0%, #2563eb 50%, #7c3aed 100%)",
          boxShadow: "0 12px 26px -12px rgba(37, 99, 235, 0.45)",
        }}
      >
        <Box sx={{ position: "absolute", right: -45, top: -55, width: 175, height: 175, borderRadius: "50%", bgcolor: "rgba(255,255,255,0.12)" }} />
        <Box sx={{ position: "absolute", right: 140, bottom: -65, width: 130, height: 130, borderRadius: "50%", bgcolor: "rgba(255,255,255,0.08)" }} />

        <CardContent sx={{ p: { xs: 2, md: 2.5 }, position: "relative" }}>
          <Stack
            direction={{ xs: "column", md: "row" }}
            justifyContent="space-between"
            alignItems={{ xs: "flex-start", md: "center" }}
            spacing={1.75}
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
                <CreditCardOutlined sx={{ fontSize: 24, color: "#fff" }} />
              </Box>
              <Box>
                <Typography fontSize={10} fontWeight={700} sx={{ letterSpacing: 1.3, opacity: 0.88 }}>
                  FEES &amp; PAYMENTS · STUDENT PORTAL
                </Typography>
                <Typography fontSize={{ xs: 19, md: 22 }} fontWeight={800} lineHeight={1.2}>
                  Fees &amp; Payments
                </Typography>
                <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap mt={0.5}>
                  {student?.name ? (
                    <Chip size="small" label={student.name} sx={{ height: 20, borderRadius: "4px", bgcolor: "rgba(255,255,255,0.2)", color: "#fff", fontSize: 10.5, fontWeight: 700 }} />
                  ) : null}
                  {student?.className ? (
                    <Chip size="small" label={student.className} sx={{ height: 20, borderRadius: "4px", bgcolor: "rgba(255,255,255,0.2)", color: "#fff", fontSize: 10.5, fontWeight: 700 }} />
                  ) : null}
                  {student?.admissionNo ? (
                    <Chip size="small" label={`Adm: ${student.admissionNo}`} sx={{ height: 20, borderRadius: "4px", bgcolor: "rgba(15,23,42,0.24)", color: "#fff", fontSize: 10.5, fontWeight: 700 }} />
                  ) : null}
                </Stack>
              </Box>
            </Stack>

            <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
              <Button
                size="small"
                variant="outlined"
                onClick={() => navigate("/school/attendance")}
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
                My Attendance
              </Button>
              <Button
                size="small"
                variant="contained"
                disableElevation
                startIcon={<PrintOutlined sx={{ fontSize: 15 }} />}
                disabled={feeDetails.length === 0}
                onClick={() => printStatement({ school, student, summary, feeDetails })}
                sx={{
                  height: 34,
                  borderRadius: "4px",
                  textTransform: "none",
                  fontSize: 12,
                  fontWeight: 700,
                  bgcolor: "#fff",
                  color: "#2563eb",
                  "&:hover": { bgcolor: "#eff6ff" },
                  "&.Mui-disabled": { bgcolor: "rgba(255,255,255,0.35)", color: "rgba(255,255,255,0.75)" },
                }}
              >
                Print Statement
              </Button>
              <Tooltip title="Refresh fees">
                <IconButton
                  size="small"
                  onClick={() => loadFees(true)}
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

      {/* 3 Colorful Gradient Summary Cards */}
      <Grid container spacing={2} sx={{ mb: 2.5 }}>
        <Grid item xs={12} sm={4}>
          <Card
            elevation={0}
            onClick={() => setTab(0)}
            sx={{
              cursor: "pointer",
              borderRadius: "6px",
              color: "#fff",
              background: "linear-gradient(135deg, #e11d48 0%, #f43f5e 100%)",
              boxShadow: "0 10px 22px -10px rgba(225, 29, 72, 0.35)",
              outline: tab === 0 ? "2px solid #0f172a" : "none",
              outlineOffset: 2,
              transition: "transform 0.16s ease",
              "&:hover": { transform: "translateY(-2px)" },
            }}
          >
            <CardContent sx={{ p: 2, "&:last-child": { pb: 2 } }}>
              <Stack direction="row" justifyContent="space-between" alignItems="center">
                <Box>
                  <Typography fontSize={10.5} fontWeight={800} letterSpacing={0.8} sx={{ opacity: 0.92 }}>
                    TOTAL DUE
                  </Typography>
                  <Typography fontSize={26} fontWeight={800} mt={0.25}>
                    {fmtInr(summary.amountLeft)}
                  </Typography>
                  <Typography fontSize={11.5} sx={{ opacity: 0.9 }}>
                    {dueFees.length} pending installment{dueFees.length === 1 ? "" : "s"}
                  </Typography>
                </Box>
                <Box sx={{ width: 40, height: 40, borderRadius: "4px", bgcolor: "rgba(255,255,255,0.22)", display: "grid", placeItems: "center" }}>
                  <ErrorOutline sx={{ fontSize: 22 }} />
                </Box>
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={4}>
          <Card
            elevation={0}
            onClick={() => setTab(1)}
            sx={{
              cursor: "pointer",
              borderRadius: "6px",
              color: "#fff",
              background: "linear-gradient(135deg, #059669 0%, #14b8a6 100%)",
              boxShadow: "0 10px 22px -10px rgba(5, 150, 105, 0.35)",
              outline: tab === 1 ? "2px solid #0f172a" : "none",
              outlineOffset: 2,
              transition: "transform 0.16s ease",
              "&:hover": { transform: "translateY(-2px)" },
            }}
          >
            <CardContent sx={{ p: 2, "&:last-child": { pb: 2 } }}>
              <Stack direction="row" justifyContent="space-between" alignItems="center">
                <Box>
                  <Typography fontSize={10.5} fontWeight={800} letterSpacing={0.8} sx={{ opacity: 0.92 }}>
                    TOTAL PAID
                  </Typography>
                  <Typography fontSize={26} fontWeight={800} mt={0.25}>
                    {fmtInr(summary.totalPaid)}
                  </Typography>
                  <Typography fontSize={11.5} sx={{ opacity: 0.9 }}>
                    {receipts.length} payment receipt{receipts.length === 1 ? "" : "s"}
                  </Typography>
                </Box>
                <Box sx={{ width: 40, height: 40, borderRadius: "4px", bgcolor: "rgba(255,255,255,0.22)", display: "grid", placeItems: "center" }}>
                  <CheckCircleOutline sx={{ fontSize: 22 }} />
                </Box>
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={4}>
          <Card
            elevation={0}
            sx={{
              borderRadius: "6px",
              color: "#fff",
              background: "linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)",
              boxShadow: "0 10px 22px -10px rgba(79, 70, 229, 0.35)",
            }}
          >
            <CardContent sx={{ p: 2, "&:last-child": { pb: 2 } }}>
              <Stack direction="row" justifyContent="space-between" alignItems="center">
                <Box sx={{ flex: 1, pr: 1 }}>
                  <Typography fontSize={10.5} fontWeight={800} letterSpacing={0.8} sx={{ opacity: 0.92 }}>
                    TOTAL ASSIGNED
                  </Typography>
                  <Typography fontSize={26} fontWeight={800} mt={0.25}>
                    {fmtInr(summary.totalFee)}
                  </Typography>
                  <Stack direction="row" alignItems="center" spacing={1} mt={0.5}>
                    <LinearProgress
                      variant="determinate"
                      value={paidPercent}
                      sx={{
                        flex: 1,
                        height: 6,
                        borderRadius: "4px",
                        bgcolor: "rgba(255,255,255,0.25)",
                        "& .MuiLinearProgress-bar": { bgcolor: "#fff" },
                      }}
                    />
                    <Typography fontSize={11} fontWeight={700}>{paidPercent}%</Typography>
                  </Stack>
                </Box>
                <Box sx={{ width: 40, height: 40, borderRadius: "4px", bgcolor: "rgba(255,255,255,0.22)", display: "grid", placeItems: "center" }}>
                  <AccountBalanceWalletOutlined sx={{ fontSize: 22 }} />
                </Box>
              </Stack>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Main Tabbed Panel */}
      <Card
        elevation={0}
        sx={{
          borderRadius: "6px",
          overflow: "hidden",
          border: "1px solid #e2e8f0",
          bgcolor: "#fff",
          boxShadow: "0 6px 18px -10px rgba(15,23,42,0.08)",
        }}
      >
        <Box sx={{ height: 4, background: "linear-gradient(90deg, #e11d48, #f59e0b, #10b981, #2563eb, #7c3aed)" }} />
        <Box sx={{ borderBottom: "1px solid #e2e8f0", px: 2 }}>
          <Tabs
            value={tab}
            onChange={(_, v) => setTab(v)}
            TabIndicatorProps={{ sx: { height: 3, bgcolor: tab === 0 ? "#e11d48" : "#059669" } }}
          >
            <Tab
              icon={<ErrorOutline sx={{ fontSize: 16 }} />}
              iconPosition="start"
              label={`Due Fees (${dueFees.length})`}
              sx={{
                textTransform: "none",
                fontWeight: 700,
                fontSize: 12.5,
                minHeight: 46,
                color: "#64748b",
                "&.Mui-selected": { color: "#e11d48" },
              }}
            />
            <Tab
              icon={<CheckCircleOutline sx={{ fontSize: 16 }} />}
              iconPosition="start"
              label={`Paid Fees (${receipts.length || paidTerms.length})`}
              sx={{
                textTransform: "none",
                fontWeight: 700,
                fontSize: 12.5,
                minHeight: 46,
                color: "#64748b",
                "&.Mui-selected": { color: "#059669" },
              }}
            />
          </Tabs>
        </Box>

        <CardContent sx={{ p: { xs: 1.75, md: 2.5 } }}>
          {loading ? (
            <Box sx={{ display: "flex", justifyContent: "center", py: 5 }}>
              <CircularProgress size={28} sx={{ color: "#2563eb" }} />
            </Box>
          ) : tab === 0 ? (
            dueFees.length === 0 ? (
              <Box sx={{ textAlign: "center", py: 6, borderRadius: "4px", bgcolor: "#ecfdf5", border: "1px dashed #6ee7b7" }}>
                <CheckCircleOutline sx={{ fontSize: 44, color: "#059669", mb: 1 }} />
                <Typography fontSize={14} fontWeight={800} color="#065f46">
                  All dues cleared!
                </Typography>
                <Typography fontSize={12} color="#047857" mt={0.25}>
                  You have no pending fee installments right now.
                </Typography>
              </Box>
            ) : (
              <Stack spacing={1.75}>
                {dueFees.map((fee) => {
                  const isPartial = fee.payStatus === "PARTIALLY-PAID";
                  return (
                    <FeeTermCard
                      key={fee._id}
                      fee={fee}
                      accent={isPartial ? "#d97706" : "#e11d48"}
                      tint={isPartial ? "#fffbeb" : "#fff1f2"}
                    />
                  );
                })}
              </Stack>
            )
          ) : receipts.length === 0 && paidTerms.length === 0 ? (
            <Box sx={{ textAlign: "center", py: 6, borderRadius: "4px", bgcolor: "#f8fafc", border: "1px dashed #cbd5e1" }}>
              <InboxOutlined sx={{ fontSize: 46, color: "#94a3b8", mb: 1 }} />
              <Typography fontSize={13.5} fontWeight={700} color="#475569">
                No payment records
              </Typography>
              <Typography fontSize={12} color="#94a3b8" mt={0.25}>
                Completed fee receipts will appear here automatically.
              </Typography>
            </Box>
          ) : (
            <Stack spacing={2}>
              {receipts.length > 0 ? (
                <Box>
                  <Typography fontSize={11.5} fontWeight={800} color="#059669" letterSpacing={0.6} mb={1}>
                    PAYMENT RECEIPTS ({receipts.length})
                  </Typography>
                  <Stack spacing={1.25}>
                    {receipts.map((r) => {
                      const amt = r.paidAmount ?? r.totalPaid ?? r.amount ?? 0;
                      return (
                        <Box
                          key={r._id}
                          sx={{
                            p: 1.75,
                            borderRadius: "4px",
                            border: "1px solid #a7f3d0",
                            borderLeft: "4px solid #059669",
                            bgcolor: "#fff",
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: { xs: "flex-start", sm: "center" },
                            flexDirection: { xs: "column", sm: "row" },
                            gap: 1.25,
                            "&:hover": { bgcolor: "#ecfdf5" },
                          }}
                        >
                          <Stack direction="row" spacing={1.25} alignItems="center">
                            <Box sx={{ width: 34, height: 34, borderRadius: "4px", bgcolor: "#ecfdf5", color: "#059669", display: "grid", placeItems: "center" }}>
                              <ReceiptLongOutlined sx={{ fontSize: 18 }} />
                            </Box>
                            <Box>
                              <Stack direction="row" spacing={0.75} alignItems="center" flexWrap="wrap" useFlexGap>
                                <Typography fontSize={13} fontWeight={800} color="#0f172a">
                                  Receipt #{r.receiptNo || r.receiptNumber || String(r._id).slice(-6)}
                                </Typography>
                                <Chip
                                  size="small"
                                  label={r.paymentMode || r.mode || "Cash"}
                                  sx={{ height: 19, fontSize: 10, fontWeight: 700, borderRadius: "4px", bgcolor: "#dbeafe", color: "#1d4ed8" }}
                                />
                              </Stack>
                              <Typography fontSize={11.5} color="#64748b">
                                Paid on {formatDate(r.datePaid || r.createdAt)}
                                {r.note || r.remarks ? ` · ${r.note || r.remarks}` : ""}
                              </Typography>
                            </Box>
                          </Stack>

                          <Stack direction="row" spacing={1.25} alignItems="center">
                            <Typography fontSize={16} fontWeight={800} color="#059669">
                              {fmtInr(amt)}
                            </Typography>
                            <Button
                              size="small"
                              variant="outlined"
                              startIcon={<PrintOutlined sx={{ fontSize: 14 }} />}
                              onClick={() => printReceipt({ school, student, receipt: r })}
                              sx={{
                                borderRadius: "4px",
                                textTransform: "none",
                                fontSize: 11.5,
                                fontWeight: 700,
                                borderColor: "#6ee7b7",
                                color: "#059669",
                                "&:hover": { borderColor: "#059669", bgcolor: "#d1fae5" },
                              }}
                            >
                              Receipt
                            </Button>
                          </Stack>
                        </Box>
                      );
                    })}
                  </Stack>
                </Box>
              ) : null}

              {paidTerms.length > 0 ? (
                <Box>
                  <Typography fontSize={11.5} fontWeight={800} color="#0f766e" letterSpacing={0.6} mb={1}>
                    PAID INSTALLMENTS ({paidTerms.length})
                  </Typography>
                  <Stack spacing={1.25}>
                    {paidTerms.map((fee) => (
                      <FeeTermCard key={fee._id} fee={fee} accent="#059669" tint="#ecfdf5" isPaidCard />
                    ))}
                  </Stack>
                </Box>
              ) : null}
            </Stack>
          )}
        </CardContent>
      </Card>
    </Box>
  );
}
