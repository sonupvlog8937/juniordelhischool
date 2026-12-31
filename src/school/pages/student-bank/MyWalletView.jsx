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
  InputAdornment,
  MenuItem,
  Select,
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
  AccountBalanceWalletOutlined,
  ArrowDownward,
  ArrowUpward,
  FilterAltOffOutlined,
  InboxOutlined,
  PaymentOutlined,
  PrintOutlined,
  ReceiptLongOutlined,
  Refresh,
  Search,
  TrendingDownOutlined,
  TrendingUpOutlined,
  UpdateOutlined,
} from "@mui/icons-material";
import { baseUrl } from "../../../environment";

const splitCurrency = (val) => {
  const num = Number(val || 0);
  const fixed = num.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  const [whole, dec] = fixed.split(".");
  return { whole, dec: dec || "00" };
};

const fmtCurrency = (val) =>
  `₹${Number(val || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const fmtTimestamp = (iso) => {
  if (!iso) return "-";
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return "-";
  return dt.toLocaleString("en-GB", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });
};

export default function MyWalletView() {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [payload, setPayload] = useState(null);
  const [typeFilter, setTypeFilter] = useState("all");
  const [sessionFilter, setSessionFilter] = useState("all");
  const [searchText, setSearchText] = useState("");

  const loadWallet = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(`${baseUrl}/student-bank/my-wallet`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (res.data?.success && res.data?.data) {
        setPayload(res.data.data);
      } else {
        setError(res.data?.message || "Unable to load your wallet.");
      }
    } catch (err) {
      setError(err?.response?.data?.message || "Unable to load your wallet right now.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadWallet();
  }, [loadWallet]);

  const student = useMemo(() => payload?.student || {}, [payload]);
  const wallet = useMemo(() => payload?.wallet || {}, [payload]);
  const summary = useMemo(() => payload?.summary || {}, [payload]);
  const allTransactions = useMemo(
    () => (Array.isArray(payload?.transactions) ? payload.transactions : []),
    [payload]
  );
  const sessions = useMemo(
    () => (Array.isArray(summary.sessions) ? summary.sessions : []),
    [summary.sessions]
  );

  const filteredTransactions = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    return allTransactions.filter((tx) => {
      if (typeFilter !== "all" && String(tx.type || "").toLowerCase() !== typeFilter) return false;
      if (sessionFilter !== "all" && tx.session !== sessionFilter) return false;
      if (q) {
        const hay = `${tx.txnNo || ""} ${tx.purpose || ""} ${tx.reference || ""} ${tx.description || ""} ${tx.type || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [allTransactions, typeFilter, sessionFilter, searchText]);

  const balParts = splitCurrency(summary.availableBalance ?? wallet.balance ?? 0);
  const hasFilter = typeFilter !== "all" || sessionFilter !== "all" || Boolean(searchText.trim());
  const classSectionLabel = [student.className, student.section].filter(Boolean).join(" ");

  const resetFilters = () => {
    setTypeFilter("all");
    setSessionFilter("all");
    setSearchText("");
  };

  return (
    <Box
      sx={{
        p: { xs: 1.5, sm: 2.5 },
        maxWidth: 1360,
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
          background: "linear-gradient(120deg, #059669 0%, #0d9488 48%, #4f46e5 100%)",
          boxShadow: "0 10px 26px rgba(13,148,136,0.24)",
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
            bgcolor: "rgba(56,189,248,0.22)",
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
                <AccountBalanceWalletOutlined sx={{ fontSize: 20, color: "#fff" }} />
              </Box>
              <Typography sx={{ fontSize: { xs: "1.25rem", sm: "1.5rem" }, fontWeight: 800, letterSpacing: "-0.02em" }}>
                My Wallet
              </Typography>
              <Chip
                size="small"
                label={wallet.status || "Active"}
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
              Track your live student bank balance, wallet top-ups, purchases, refunds, and full transaction ledger.
            </Typography>
          </Box>

          <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
            <Button
              size="small"
              variant="contained"
              startIcon={<PaymentOutlined />}
              onClick={() => navigate("/school/fees/overview")}
              sx={{
                borderRadius: "4px",
                textTransform: "none",
                fontWeight: 700,
                bgcolor: "#ffffff",
                color: "#0d9488",
                "&:hover": { bgcolor: "#f0fdfa" },
              }}
            >
              Fees &amp; Payments
            </Button>
            <Button
              size="small"
              variant="outlined"
              startIcon={<PrintOutlined />}
              onClick={() => window.print()}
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
              Print
            </Button>
            <Tooltip title="Refresh Wallet">
              <IconButton
                size="small"
                onClick={loadWallet}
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
            <Button color="inherit" size="small" onClick={loadWallet}>
              Retry
            </Button>
          }
        >
          {error}
        </Alert>
      )}

      {loading ? (
        <Box sx={{ py: 10, display: "flex", flexDirection: "column", alignItems: "center", gap: 1.5 }}>
          <CircularProgress size={34} sx={{ color: "#0d9488" }} />
          <Typography sx={{ color: "#64748b", fontWeight: 600, fontSize: "0.9rem" }}>
            Loading your Wallet...
          </Typography>
        </Box>
      ) : (
        <Card
          sx={{
            borderRadius: "6px",
            border: "1px solid #e2e8f0",
            borderTop: "3px solid #0d9488",
            boxShadow: "0 4px 18px rgba(15,23,42,0.05)",
          }}
        >
          <CardContent sx={{ p: { xs: 1.75, sm: 2.75 } }}>
            {/* Card Title */}
            <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 2 }}>
              <Stack direction="row" spacing={1} alignItems="center">
                <AccountBalanceWalletOutlined sx={{ color: "#0d9488", fontSize: 22 }} />
                <Typography sx={{ fontSize: "1.08rem", fontWeight: 800, color: "#0f172a" }}>
                  My Wallet
                </Typography>
              </Stack>
              {student.admissionNo && (
                <Chip
                  size="small"
                  label={`Adm No: ${student.admissionNo}`}
                  sx={{ borderRadius: "4px", height: 22, fontSize: "0.72rem", fontWeight: 700, bgcolor: "#f1f5f9", color: "#334155" }}
                />
              )}
            </Stack>

            {/* Primary Balance & Last Updated Row (matches screenshot) */}
            <Grid container spacing={2} sx={{ mb: 2 }}>
              <Grid item xs={12} sm={6} md={4}>
                <Box
                  sx={{
                    p: 2.25,
                    height: "100%",
                    borderRadius: "6px",
                    border: "1px solid #bfdbfe",
                    borderLeft: "4px solid #2563eb",
                    bgcolor: "#eff6ff",
                  }}
                >
                  <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
                    <Box>
                      <Typography sx={{ fontSize: "0.78rem", fontWeight: 700, color: "#475569", mb: 0.75 }}>
                        Available Balance
                      </Typography>
                      <Typography sx={{ lineHeight: 1.1, color: "#1d4ed8", fontWeight: 800 }}>
                        <Box component="span" sx={{ fontSize: "1.15rem", mr: 0.35, fontWeight: 700 }}>
                          ₹
                        </Box>
                        <Box component="span" sx={{ fontSize: "2rem" }}>
                          {balParts.whole}
                        </Box>
                        <Box component="span" sx={{ fontSize: "1.1rem", opacity: 0.8 }}>
                          .{balParts.dec}
                        </Box>
                      </Typography>
                    </Box>
                    <Box
                      sx={{
                        width: 40,
                        height: 40,
                        borderRadius: "4px",
                        bgcolor: "#ffffff",
                        border: "1px solid #bfdbfe",
                        display: "grid",
                        placeItems: "center",
                      }}
                    >
                      <AccountBalanceWalletOutlined sx={{ fontSize: 21, color: "#2563eb" }} />
                    </Box>
                  </Stack>
                </Box>
              </Grid>

              <Grid item xs={12} sm={6} md={4}>
                <Box
                  sx={{
                    p: 2.25,
                    height: "100%",
                    borderRadius: "6px",
                    border: "1px solid #ddd6fe",
                    borderLeft: "4px solid #7c3aed",
                    bgcolor: "#f5f3ff",
                  }}
                >
                  <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
                    <Box>
                      <Typography sx={{ fontSize: "0.78rem", fontWeight: 700, color: "#475569", mb: 0.75 }}>
                        Last Updated
                      </Typography>
                      <Typography sx={{ fontSize: { xs: "1.1rem", sm: "1.25rem" }, fontWeight: 700, color: "#1e293b", lineHeight: 1.3 }}>
                        {fmtTimestamp(wallet.lastUpdated)}
                      </Typography>
                    </Box>
                    <Box
                      sx={{
                        width: 40,
                        height: 40,
                        borderRadius: "4px",
                        bgcolor: "#ffffff",
                        border: "1px solid #ddd6fe",
                        display: "grid",
                        placeItems: "center",
                      }}
                    >
                      <UpdateOutlined sx={{ fontSize: 21, color: "#7c3aed" }} />
                    </Box>
                  </Stack>
                </Box>
              </Grid>

              <Grid item xs={12} md={4}>
                <Grid container spacing={1.25} sx={{ height: "100%" }}>
                  {[
                    {
                      label: "Total Credited",
                      value: fmtCurrency(summary.totalCredited || 0),
                      color: "#059669",
                      bg: "#ecfdf5",
                      border: "#a7f3d0",
                      icon: <TrendingUpOutlined sx={{ fontSize: 18, color: "#059669" }} />,
                    },
                    {
                      label: "Total Debited",
                      value: fmtCurrency(summary.totalDebited || 0),
                      color: "#e11d48",
                      bg: "#fff1f2",
                      border: "#fecdd3",
                      icon: <TrendingDownOutlined sx={{ fontSize: 18, color: "#e11d48" }} />,
                    },
                  ].map((mini) => (
                    <Grid item xs={6} md={12} key={mini.label}>
                      <Box
                        sx={{
                          px: 1.5,
                          py: 1.15,
                          borderRadius: "4px",
                          bgcolor: mini.bg,
                          border: `1px solid ${mini.border}`,
                          borderLeft: `3px solid ${mini.color}`,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                        }}
                      >
                        <Box>
                          <Typography sx={{ fontSize: "0.7rem", fontWeight: 700, color: "#475569" }}>
                            {mini.label}
                          </Typography>
                          <Typography sx={{ fontSize: "0.96rem", fontWeight: 800, color: mini.color }}>
                            {mini.value}
                          </Typography>
                        </Box>
                        {mini.icon}
                      </Box>
                    </Grid>
                  ))}
                </Grid>
              </Grid>
            </Grid>

            {/* Recent Transactions Header */}
            <Stack
              direction="row"
              alignItems="center"
              justifyContent="space-between"
              flexWrap="wrap"
              gap={1}
              sx={{ mt: 3, mb: 1.5 }}
            >
              <Stack direction="row" spacing={1} alignItems="center">
                <ReceiptLongOutlined sx={{ color: "#4f46e5", fontSize: 21 }} />
                <Typography sx={{ fontSize: "1.12rem", fontWeight: 800, color: "#0f172a" }}>
                  Recent Transactions
                </Typography>
                <Chip
                  size="small"
                  label={`${filteredTransactions.length}`}
                  sx={{ borderRadius: "4px", height: 21, fontSize: "0.72rem", fontWeight: 800, bgcolor: "#eef2ff", color: "#4338ca" }}
                />
              </Stack>
            </Stack>

            {/* Filter Toolbar when transactions exist */}
            {allTransactions.length > 0 && (
              <Stack
                className="no-print"
                direction={{ xs: "column", md: "row" }}
                spacing={1.25}
                alignItems={{ xs: "stretch", md: "center" }}
                justifyContent="space-between"
                sx={{
                  p: 1.25,
                  mb: 2,
                  borderRadius: "4px",
                  bgcolor: "#f8fafc",
                  border: "1px solid #e2e8f0",
                }}
              >
                <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap>
                  {[
                    { key: "all", label: "All", color: "#334155" },
                    { key: "credit", label: "Credit", color: "#059669" },
                    { key: "debit", label: "Debit", color: "#e11d48" },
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
                          fontWeight: 700,
                          fontSize: "0.75rem",
                          height: 28,
                          bgcolor: active ? chip.color : "#fff",
                          color: active ? "#fff" : "#334155",
                          border: `1px solid ${active ? chip.color : "#cbd5e1"}`,
                          "&:hover": { bgcolor: active ? chip.color : alpha(chip.color, 0.08) },
                        }}
                      />
                    );
                  })}
                </Stack>

                <Stack direction={{ xs: "column", sm: "row" }} spacing={1} alignItems={{ xs: "stretch", sm: "center" }}>
                  <TextField
                    size="small"
                    placeholder="Search txn #, purpose, reference..."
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
                      "& .MuiOutlinedInput-root": { borderRadius: "4px", fontSize: "0.82rem" },
                    }}
                  />
                  {sessions.length > 0 && (
                    <Select
                      size="small"
                      value={sessionFilter}
                      onChange={(e) => setSessionFilter(e.target.value)}
                      sx={{ minWidth: 130, borderRadius: "4px", fontSize: "0.82rem", fontWeight: 600, bgcolor: "#fff" }}
                    >
                      <MenuItem value="all">All Sessions</MenuItem>
                      {sessions.map((s) => (
                        <MenuItem key={s} value={s}>
                          {s}
                        </MenuItem>
                      ))}
                    </Select>
                  )}
                  {hasFilter && (
                    <Button
                      size="small"
                      variant="outlined"
                      startIcon={<FilterAltOffOutlined />}
                      onClick={resetFilters}
                      sx={{ borderRadius: "4px", textTransform: "none", fontWeight: 700, borderColor: "#cbd5e1", color: "#475569" }}
                    >
                      Reset
                    </Button>
                  )}
                </Stack>
              </Stack>
            )}

            {/* 9-Column Recent Transactions Table */}
            <TableContainer sx={{ borderRadius: "4px", border: "1px solid #e2e8f0", overflowX: "auto" }}>
              <Table size="small" sx={{ minWidth: 920 }}>
                <TableHead>
                  <TableRow
                    sx={{
                      background: "linear-gradient(90deg, #059669 0%, #0d9488 45%, #4f46e5 100%)",
                      "& th": {
                        color: "#fff",
                        fontWeight: 700,
                        fontSize: "0.74rem",
                        whiteSpace: "nowrap",
                        py: 1.25,
                        borderBottom: "none",
                      },
                    }}
                  >
                    <TableCell>Txn No</TableCell>
                    <TableCell>Type</TableCell>
                    <TableCell>Purpose</TableCell>
                    <TableCell align="right">Amount</TableCell>
                    <TableCell align="right">Balance After</TableCell>
                    <TableCell>Reference / Linked</TableCell>
                    <TableCell>Session</TableCell>
                    <TableCell>When</TableCell>
                    <TableCell>Description</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredTransactions.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={9} align="center" sx={{ py: 7, borderBottom: "none" }}>
                        <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                          <Box
                            sx={{
                              width: 54,
                              height: 54,
                              borderRadius: "6px",
                              bgcolor: "#f1f5f9",
                              border: "1px solid #e2e8f0",
                              display: "grid",
                              placeItems: "center",
                              mb: 1,
                            }}
                          >
                            <InboxOutlined sx={{ fontSize: 30, color: "#94a3b8" }} />
                          </Box>
                          <Typography sx={{ fontSize: "0.86rem", fontWeight: 600, color: "#94a3b8" }}>
                            No Data
                          </Typography>
                        </Box>
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredTransactions.map((tx, idx) => {
                      const isCredit = String(tx.type || "").toLowerCase() === "credit";
                      return (
                        <TableRow
                          key={tx._id}
                          sx={{
                            bgcolor: idx % 2 === 1 ? "#f8fafc" : "#fff",
                            "&:hover": { bgcolor: isCredit ? "#ecfdf5" : "#fff1f2" },
                          }}
                        >
                          <TableCell sx={{ fontSize: "0.78rem", fontWeight: 700, color: "#334155", whiteSpace: "nowrap" }}>
                            {tx.txnNo}
                          </TableCell>
                          <TableCell>
                            <Chip
                              size="small"
                              icon={
                                isCredit ? (
                                  <ArrowDownward sx={{ fontSize: "13px !important", color: "#059669 !important" }} />
                                ) : (
                                  <ArrowUpward sx={{ fontSize: "13px !important", color: "#e11d48 !important" }} />
                                )
                              }
                              label={tx.type || "-"}
                              sx={{
                                borderRadius: "4px",
                                height: 21,
                                fontSize: "0.7rem",
                                fontWeight: 700,
                                bgcolor: isCredit ? "#ecfdf5" : "#fff1f2",
                                color: isCredit ? "#059669" : "#e11d48",
                                border: `1px solid ${isCredit ? "#a7f3d0" : "#fecdd3"}`,
                              }}
                            />
                          </TableCell>
                          <TableCell sx={{ fontSize: "0.78rem", fontWeight: 600, color: "#1e293b", whiteSpace: "nowrap" }}>
                            {tx.purpose || "-"}
                          </TableCell>
                          <TableCell
                            align="right"
                            sx={{
                              fontSize: "0.8rem",
                              fontWeight: 800,
                              color: isCredit ? "#059669" : "#e11d48",
                              whiteSpace: "nowrap",
                            }}
                          >
                            {isCredit ? "+" : "-"}
                            {fmtCurrency(tx.amount)}
                          </TableCell>
                          <TableCell align="right" sx={{ fontSize: "0.78rem", fontWeight: 700, color: "#1d4ed8", whiteSpace: "nowrap" }}>
                            {fmtCurrency(tx.balanceAfter)}
                          </TableCell>
                          <TableCell sx={{ fontSize: "0.78rem", color: "#475569", whiteSpace: "nowrap" }}>
                            {tx.reference || "-"}
                          </TableCell>
                          <TableCell sx={{ fontSize: "0.78rem", color: "#475569", whiteSpace: "nowrap" }}>
                            {tx.session || "-"}
                          </TableCell>
                          <TableCell sx={{ fontSize: "0.76rem", color: "#64748b", whiteSpace: "nowrap" }}>
                            {fmtTimestamp(tx.when)}
                          </TableCell>
                          <TableCell sx={{ fontSize: "0.78rem", color: "#475569", maxWidth: 240 }}>
                            {tx.description || "-"}
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        </Card>
      )}
    </Box>
  );
}
