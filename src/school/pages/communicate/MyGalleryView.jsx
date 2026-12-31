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
  Grid,
  IconButton,
  InputAdornment,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import { alpha } from "@mui/material/styles";
import {
  BeachAccessOutlined,
  CalendarMonthOutlined,
  CelebrationOutlined,
  ChevronLeft,
  ChevronRight,
  Close,
  CollectionsOutlined,
  FilterAltOffOutlined,
  InboxOutlined,
  OpenInNewOutlined,
  PhotoLibraryOutlined,
  Refresh,
  Search,
  ZoomInOutlined,
} from "@mui/icons-material";
import { baseUrl } from "../../../environment";

const PALETTE = ["#c026d3", "#4f46e5", "#0284c7", "#059669", "#ea580c", "#db2777", "#7c3aed", "#0d9488"];

const fmtDate = (iso) => {
  if (!iso) return "-";
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return "-";
  return dt.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
};

const navBtnSx = {
  position: "absolute",
  top: "50%",
  transform: "translateY(-50%)",
  zIndex: 2,
  borderRadius: "4px",
  color: "#fff",
  bgcolor: "rgba(15,23,42,0.6)",
  "&:hover": { bgcolor: "#4f46e5" },
  "&.Mui-disabled": { opacity: 0.3, color: "#fff" },
};

export default function MyGalleryView() {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [payload, setPayload] = useState(null);
  const [albumFilter, setAlbumFilter] = useState("all");
  const [searchText, setSearchText] = useState("");
  const [previewIdx, setPreviewIdx] = useState(-1);

  const loadGallery = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(`${baseUrl}/communicate/my-gallery`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (res.data?.success && res.data?.data) {
        setPayload(res.data.data);
      } else {
        setError(res.data?.message || "Unable to load school gallery.");
      }
    } catch (err) {
      setError(err?.response?.data?.message || "Unable to load school gallery right now.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadGallery();
  }, [loadGallery]);

  const summary = useMemo(() => payload?.summary || {}, [payload]);
  const albums = useMemo(() => (Array.isArray(payload?.albums) ? payload.albums : []), [payload]);
  const allPhotos = useMemo(() => (Array.isArray(payload?.photos) ? payload.photos : []), [payload]);

  const filteredPhotos = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    return allPhotos.filter((p) => {
      if (albumFilter !== "all" && p.album !== albumFilter) return false;
      if (q) {
        const hay = `${p.title || ""} ${p.fileName || ""} ${p.album || ""} ${p.description || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [allPhotos, albumFilter, searchText]);

  const hasFilter = albumFilter !== "all" || Boolean(searchText.trim());
  const activePhoto = previewIdx >= 0 && previewIdx < filteredPhotos.length ? filteredPhotos[previewIdx] : null;

  const resetFilters = () => {
    setAlbumFilter("all");
    setSearchText("");
  };

  const handlePreviewKey = (e) => {
    if (e.key === "ArrowLeft" && previewIdx > 0) setPreviewIdx(previewIdx - 1);
    if (e.key === "ArrowRight" && previewIdx < filteredPhotos.length - 1) setPreviewIdx(previewIdx + 1);
  };

  const albumColor = (albumName) => {
    const idx = albums.indexOf(albumName);
    return PALETTE[(idx >= 0 ? idx : 0) % PALETTE.length];
  };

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
          background: "linear-gradient(120deg, #c026d3 0%, #4f46e5 52%, #0284c7 100%)",
          boxShadow: "0 10px 26px rgba(79,70,229,0.24)",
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
                <PhotoLibraryOutlined sx={{ fontSize: 20, color: "#fff" }} />
              </Box>
              <Typography sx={{ fontSize: { xs: "1.25rem", sm: "1.5rem" }, fontWeight: 800, letterSpacing: "-0.02em" }}>
                School Gallery
              </Typography>
              <Chip
                size="small"
                label={`${summary.total || 0} photo${summary.total === 1 ? "" : "s"}`}
                sx={{
                  borderRadius: "4px",
                  bgcolor: "rgba(255,255,255,0.22)",
                  border: "1px solid rgba(255,255,255,0.35)",
                  color: "#fff",
                  fontWeight: 700,
                  height: 22,
                }}
              />
              {summary.albumsCount > 0 && (
                <Chip
                  size="small"
                  label={`${summary.albumsCount} album${summary.albumsCount === 1 ? "" : "s"}`}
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
              Explore memorable school moments, festival celebrations, sports days, and event albums uploaded by the school.
            </Typography>
          </Box>

          <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
            <Button
              size="small"
              variant="contained"
              startIcon={<CelebrationOutlined />}
              onClick={() => navigate("/school/communicate/events")}
              sx={{
                borderRadius: "4px",
                textTransform: "none",
                fontWeight: 700,
                bgcolor: "#ffffff",
                color: "#4f46e5",
                "&:hover": { bgcolor: "#eef2ff" },
              }}
            >
              School Events
            </Button>
            <Button
              size="small"
              variant="outlined"
              startIcon={<BeachAccessOutlined />}
              onClick={() => navigate("/school/communicate/holidays")}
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
              Holidays
            </Button>
            <Tooltip title="Refresh Gallery">
              <IconButton
                size="small"
                onClick={loadGallery}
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
            <Button color="inherit" size="small" onClick={loadGallery}>
              Retry
            </Button>
          }
        >
          {error}
        </Alert>
      )}

      {loading ? (
        <Box sx={{ py: 10, display: "flex", flexDirection: "column", alignItems: "center", gap: 1.5 }}>
          <CircularProgress size={34} sx={{ color: "#c026d3" }} />
          <Typography sx={{ color: "#64748b", fontWeight: 600, fontSize: "0.9rem" }}>
            Loading School Gallery...
          </Typography>
        </Box>
      ) : (
        <>
          {/* 4 Colorful KPI Cards */}
          <Grid container spacing={2} sx={{ mb: 2.5 }}>
            {[
              {
                label: "Total Photos",
                value: String(summary.total || 0).padStart(2, "0"),
                color: "#c026d3",
                bg: "#fdf4ff",
                border: "#f0abfc",
                icon: <PhotoLibraryOutlined sx={{ fontSize: 22, color: "#c026d3" }} />,
              },
              {
                label: "Albums",
                value: String(summary.albumsCount || 0).padStart(2, "0"),
                color: "#4f46e5",
                bg: "#eef2ff",
                border: "#c7d2fe",
                icon: <CollectionsOutlined sx={{ fontSize: 22, color: "#4f46e5" }} />,
              },
              {
                label: "Added This Month",
                value: String(summary.thisMonthCount || 0).padStart(2, "0"),
                color: "#0284c7",
                bg: "#f0f9ff",
                border: "#bae6fd",
                icon: <CalendarMonthOutlined sx={{ fontSize: 22, color: "#0284c7" }} />,
              },
              {
                label: "Latest Upload",
                value: summary.latestUploadAt ? fmtDate(summary.latestUploadAt) : "None",
                color: "#059669",
                bg: "#ecfdf5",
                border: "#a7f3d0",
                icon: <ZoomInOutlined sx={{ fontSize: 22, color: "#059669" }} />,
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
                            fontSize: kpi.value.length > 6 ? "1.02rem" : "1.45rem",
                            fontWeight: 800,
                            color: kpi.color,
                            mt: 0.25,
                            whiteSpace: "nowrap",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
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

          {/* Main School Gallery Card */}
          <Card
            sx={{
              borderRadius: "6px",
              border: "1px solid #e2e8f0",
              borderTop: "3px solid #ea580c",
              boxShadow: "0 4px 18px rgba(15,23,42,0.05)",
            }}
          >
            <CardContent sx={{ p: { xs: 1.75, sm: 2.5 } }}>
              {/* Header */}
              <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 2 }}>
                <Stack direction="row" spacing={1} alignItems="center">
                  <PhotoLibraryOutlined sx={{ color: "#ea580c", fontSize: 22 }} />
                  <Typography sx={{ fontSize: "1.05rem", fontWeight: 800, color: "#0f172a" }}>
                    School Gallery
                  </Typography>
                </Stack>
                <Typography sx={{ fontSize: "0.82rem", fontWeight: 600, color: "#64748b" }}>
                  {filteredPhotos.length} {filteredPhotos.length === 1 ? "photo" : "photos"}
                </Typography>
              </Stack>

              {/* Filter Toolbar (shown when photos exist) */}
              {allPhotos.length > 0 && (
                <Stack
                  direction={{ xs: "column", lg: "row" }}
                  spacing={1.5}
                  alignItems={{ xs: "stretch", lg: "center" }}
                  justifyContent="space-between"
                  sx={{
                    p: 1.25,
                    mb: 2.5,
                    borderRadius: "4px",
                    bgcolor: "#f8fafc",
                    border: "1px solid #e2e8f0",
                  }}
                >
                  <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap>
                    <Chip
                      size="small"
                      label="All Photos"
                      clickable
                      onClick={() => setAlbumFilter("all")}
                      sx={{
                        borderRadius: "4px",
                        fontWeight: 700,
                        fontSize: "0.75rem",
                        height: 28,
                        bgcolor: albumFilter === "all" ? "#334155" : "#fff",
                        color: albumFilter === "all" ? "#fff" : "#334155",
                        border: `1px solid ${albumFilter === "all" ? "#334155" : "#cbd5e1"}`,
                      }}
                    />
                    {albums.map((alb, idx) => {
                      const col = PALETTE[idx % PALETTE.length];
                      const active = albumFilter === alb;
                      return (
                        <Chip
                          key={alb}
                          size="small"
                          label={alb}
                          clickable
                          onClick={() => setAlbumFilter(alb)}
                          sx={{
                            borderRadius: "4px",
                            fontWeight: 700,
                            fontSize: "0.75rem",
                            height: 28,
                            bgcolor: active ? col : "#fff",
                            color: active ? "#fff" : "#334155",
                            border: `1px solid ${active ? col : "#cbd5e1"}`,
                            "&:hover": { bgcolor: active ? col : alpha(col, 0.08) },
                          }}
                        />
                      );
                    })}
                  </Stack>

                  <Stack direction="row" spacing={1} alignItems="center">
                    <TextField
                      size="small"
                      placeholder="Search photos, captions..."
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
                        minWidth: { sm: 220 },
                        bgcolor: "#fff",
                        "& .MuiOutlinedInput-root": { borderRadius: "4px", fontSize: "0.82rem" },
                      }}
                    />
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

              {/* Empty State OR Photo Grid */}
              {filteredPhotos.length === 0 ? (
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
                    No photos in gallery
                  </Typography>
                  <Typography sx={{ fontSize: "0.8rem", color: "#64748b", mt: 0.4 }}>
                    {hasFilter
                      ? "No photos match your current filter."
                      : "School event photos and albums will appear here once uploaded."}
                  </Typography>
                  {hasFilter && (
                    <Button
                      size="small"
                      variant="outlined"
                      onClick={resetFilters}
                      sx={{ mt: 1.75, borderRadius: "4px", textTransform: "none", fontWeight: 700 }}
                    >
                      Clear Filters
                    </Button>
                  )}
                </Box>
              ) : (
                <Grid container spacing={2}>
                  {filteredPhotos.map((photo, idx) => {
                    const col = albumColor(photo.album);
                    return (
                      <Grid item xs={12} sm={6} md={4} lg={3} key={photo._id}>
                        <Card
                          sx={{
                            borderRadius: "6px",
                            border: "1px solid #e2e8f0",
                            borderTop: `3px solid ${col}`,
                            overflow: "hidden",
                            height: "100%",
                            display: "flex",
                            flexDirection: "column",
                            transition: "all 0.18s ease",
                            "&:hover": {
                              transform: "translateY(-2px)",
                              borderColor: alpha(col, 0.55),
                              boxShadow: `0 10px 22px ${alpha(col, 0.15)}`,
                              "& .gal-img": { transform: "scale(1.05)" },
                              "& .gal-overlay": { opacity: 1 },
                            },
                          }}
                        >
                          <Box
                            onClick={() => setPreviewIdx(idx)}
                            sx={{
                              position: "relative",
                              aspectRatio: "16 / 11",
                              overflow: "hidden",
                              bgcolor: "#f1f5f9",
                              cursor: "pointer",
                            }}
                          >
                            <Box
                              component="img"
                              className="gal-img"
                              src={photo.imageUrl}
                              alt={photo.title || "School photo"}
                              loading="lazy"
                              sx={{
                                width: "100%",
                                height: "100%",
                                objectFit: "cover",
                                display: "block",
                                transition: "transform 0.3s ease",
                              }}
                            />
                            <Box
                              className="gal-overlay"
                              sx={{
                                position: "absolute",
                                inset: 0,
                                bgcolor: "rgba(15,23,42,0.42)",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                gap: 1,
                                opacity: 0,
                                transition: "opacity 0.2s ease",
                              }}
                            >
                              <Tooltip title="View Photo">
                                <IconButton
                                  size="small"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setPreviewIdx(idx);
                                  }}
                                  sx={{
                                    borderRadius: "4px",
                                    bgcolor: "rgba(255,255,255,0.92)",
                                    color: col,
                                    "&:hover": { bgcolor: "#fff" },
                                  }}
                                >
                                  <ZoomInOutlined fontSize="small" />
                                </IconButton>
                              </Tooltip>
                              <Tooltip title="Open Full Size">
                                <IconButton
                                  size="small"
                                  component="a"
                                  href={photo.imageUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  onClick={(e) => e.stopPropagation()}
                                  sx={{
                                    borderRadius: "4px",
                                    bgcolor: "rgba(255,255,255,0.92)",
                                    color: "#0f172a",
                                    "&:hover": { bgcolor: "#fff" },
                                  }}
                                >
                                  <OpenInNewOutlined fontSize="small" />
                                </IconButton>
                              </Tooltip>
                            </Box>
                          </Box>

                          <CardContent sx={{ p: 1.25, flex: 1, "&:last-child": { pb: 1.25 } }}>
                            <Stack direction="row" justifyContent="space-between" alignItems="center" spacing={0.5} sx={{ mb: 0.5 }}>
                              <Chip
                                size="small"
                                label={photo.album}
                                sx={{
                                  borderRadius: "4px",
                                  height: 19,
                                  fontSize: "0.66rem",
                                  fontWeight: 700,
                                  bgcolor: alpha(col, 0.12),
                                  color: col,
                                }}
                              />
                              <Typography sx={{ fontSize: "0.68rem", color: "#64748b", fontWeight: 600 }}>
                                {fmtDate(photo.createdAt)}
                              </Typography>
                            </Stack>
                            <Typography
                              title={photo.title}
                              sx={{
                                fontSize: "0.84rem",
                                fontWeight: 700,
                                color: "#0f172a",
                                overflow: "hidden",
                                textOverflow: "ellipsis",
                                whiteSpace: "nowrap",
                              }}
                            >
                              {photo.title}
                            </Typography>
                          </CardContent>
                        </Card>
                      </Grid>
                    );
                  })}
                </Grid>
              )}
            </CardContent>
          </Card>
        </>
      )}

      {/* Lightbox Preview Dialog */}
      <Dialog
        open={Boolean(activePhoto)}
        onClose={() => setPreviewIdx(-1)}
        onKeyDown={handlePreviewKey}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: "6px",
            overflow: "hidden",
            borderTop: `3px solid ${activePhoto ? albumColor(activePhoto.album) : "#4f46e5"}`,
          },
        }}
      >
        <DialogContent sx={{ position: "relative", p: 1, bgcolor: "#0f172a" }}>
          <IconButton
            aria-label="Close preview"
            onClick={() => setPreviewIdx(-1)}
            sx={{
              position: "absolute",
              right: 10,
              top: 10,
              zIndex: 2,
              borderRadius: "4px",
              color: "#fff",
              bgcolor: "rgba(15,23,42,0.65)",
              "&:hover": { bgcolor: "#e11d48" },
            }}
          >
            <Close fontSize="small" />
          </IconButton>

          <IconButton
            aria-label="Previous photo"
            onClick={() => setPreviewIdx((i) => Math.max(0, i - 1))}
            disabled={previewIdx <= 0}
            sx={{ ...navBtnSx, left: 10 }}
          >
            <ChevronLeft />
          </IconButton>
          <IconButton
            aria-label="Next photo"
            onClick={() => setPreviewIdx((i) => Math.min(filteredPhotos.length - 1, i + 1))}
            disabled={previewIdx >= filteredPhotos.length - 1}
            sx={{ ...navBtnSx, right: 10 }}
          >
            <ChevronRight />
          </IconButton>

          {activePhoto && (
            <Box
              component="img"
              src={activePhoto.imageUrl}
              alt={activePhoto.title || "School photo"}
              sx={{
                display: "block",
                maxWidth: "100%",
                maxHeight: "74vh",
                mx: "auto",
                objectFit: "contain",
                borderRadius: "4px",
              }}
            />
          )}
        </DialogContent>
        {activePhoto && (
          <DialogActions sx={{ px: 2, py: 1.25, justifyContent: "space-between", flexWrap: "wrap", gap: 1, bgcolor: "#fff" }}>
            <Box>
              <Stack direction="row" spacing={1} alignItems="center">
                <Typography sx={{ fontSize: "0.9rem", fontWeight: 800, color: "#0f172a" }}>
                  {activePhoto.title}
                </Typography>
                <Chip
                  size="small"
                  label={activePhoto.album}
                  sx={{
                    borderRadius: "4px",
                    height: 20,
                    fontSize: "0.68rem",
                    fontWeight: 700,
                    bgcolor: alpha(albumColor(activePhoto.album), 0.12),
                    color: albumColor(activePhoto.album),
                  }}
                />
              </Stack>
              <Typography sx={{ fontSize: "0.74rem", color: "#64748b", mt: 0.2 }}>
                Uploaded {fmtDate(activePhoto.createdAt)}
                {activePhoto.description ? ` · ${activePhoto.description}` : ""}
              </Typography>
            </Box>
            <Stack direction="row" spacing={1} alignItems="center">
              <Chip
                size="small"
                label={`${previewIdx + 1} of ${filteredPhotos.length}`}
                sx={{ borderRadius: "4px", height: 24, fontSize: "0.72rem", fontWeight: 700, bgcolor: "#eef2ff", color: "#4338ca" }}
              />
              <Button
                component="a"
                href={activePhoto.imageUrl}
                target="_blank"
                rel="noopener noreferrer"
                size="small"
                variant="contained"
                endIcon={<OpenInNewOutlined fontSize="small" />}
                sx={{
                  borderRadius: "4px",
                  textTransform: "none",
                  fontWeight: 700,
                  background: "linear-gradient(135deg, #c026d3 0%, #4f46e5 100%)",
                }}
              >
                Open Full Size
              </Button>
            </Stack>
          </DialogActions>
        )}
      </Dialog>
    </Box>
  );
}
