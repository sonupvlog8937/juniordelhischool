import React, { useContext, useEffect, useRef, useState } from "react";
import PropTypes from "prop-types";
import {
  Alert, Avatar, Box, Button, Card, CardContent, Chip, Collapse, Dialog, DialogActions, DialogContent, DialogTitle, FormControl, IconButton,
  InputLabel, MenuItem, OutlinedInput, Pagination, Select, Skeleton, Snackbar, Stack, TextField, Tooltip, Typography,
} from "@mui/material";
import { alpha, darken } from "@mui/material/styles";
import {
  CalendarMonth, Campaign, DeleteOutline, Description, EditOutlined, EmojiEvents, Event as EventIcon, FavoriteBorder, Favorite, Forum,
  Groups, Image as ImageIcon, MessageOutlined, PeopleOutline, Public, PushPin, Refresh, Send, HowToVote,
} from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { addCampusComment, clearCampusFeedNotice, deleteCampusComment, fetchCampusFeed, publishCampusPost, removeCampusPost, toggleCampusLike, toggleCampusPin, updateCampusPost, voteCampusPoll } from "../../../state/campusFeedSlice";
import { AuthContext } from "../../../context/AuthContext";
import { baseUrl } from "../../../environment";
import {
  avatarBg, avatarColor, CampusShell, ConfirmDialog, EmptyState, FilterPills, ink, lineColor, muted,
  enter, relativeTime, SectionCard,
} from "./campusTheme";

/* ---------- Design tokens ---------- */
const R = "3px"; // one small radius used everywhere
const ease = "cubic-bezier(.16,1,.3,1)";
const typeColors = { general: "#0d9488", event: "#4f46e5", announcement: "#d97706", poll: "#db2777" };
const typeColor = (type) => typeColors[type] || "#64748b";
const typeIcon = (type) => {
  switch (type) {
    case "event": return <EventIcon />;
    case "announcement": return <Campaign />;
    case "poll": return <HowToVote />;
    case "general": return <Forum />;
    default: return null;
  }
};
const tagColors = ["#6366f1", "#0ea5e9", "#14b8a6", "#f59e0b", "#ec4899", "#22c55e"];
const initials = (name = "Student") => name.split(" ").filter(Boolean).map((part) => part[0]).join("").slice(0, 2).toUpperCase() || "S";
const cap = (text = "") => text.charAt(0).toUpperCase() + text.slice(1);

// Shared field style: small font, small radius, colored focus
const fieldSx = (color = "#4f46e5") => ({
  "& .MuiOutlinedInput-root": {
    borderRadius: R,
    fontSize: 12.5,
    bgcolor: "#fff",
    transition: "box-shadow .2s, border-color .2s",
    "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: alpha(color, 0.6) },
    "&.Mui-focused": { boxShadow: `0 0 0 3px ${alpha(color, 0.12)}` },
    "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: color, borderWidth: 1 },
  },
  "& .MuiInputLabel-root": { fontSize: 12.5 },
  "& .MuiInputLabel-root.Mui-focused": { color },
});

// Shared small button style
const btnSx = (color) => ({
  borderRadius: R,
  textTransform: "none",
  fontSize: 11.5,
  fontWeight: 600,
  py: 0.4,
  px: 1.25,
  boxShadow: "none",
  transition: `all .2s ${ease}`,
  ...(color && { color, borderColor: alpha(color, 0.45), "&:hover": { borderColor: color, bgcolor: alpha(color, 0.08), boxShadow: "none" } }),
});

const EmptyPanel = ({ children }) => <Typography sx={{ color: "#98a2b3", fontSize: 12, p: 1.5, textAlign: "center" }}>{children}</Typography>;
EmptyPanel.propTypes = { children: PropTypes.node.isRequired };

const VisibilityToggle = ({ value, onChange, disabled = false }) => {
  const options = [
    { value: "school", label: "Everyone", icon: <Public sx={{ fontSize: 14 }} /> },
    { value: "class", label: "Specific grades", icon: <Groups sx={{ fontSize: 15 }} /> },
  ];
  return (
    <Stack direction="row" alignItems="center" gap={0.8} flexWrap="wrap">
      <Typography sx={{ fontSize: 11.5, fontWeight: 600, color: muted }}>Visible to</Typography>
      {options.map((opt) => {
        const active = value === opt.value;
        return (
          <Button
            key={opt.value}
            size="small"
            disabled={disabled}
            variant={active ? "outlined" : "text"}
            startIcon={opt.icon}
            onClick={() => onChange(opt.value)}
            sx={{
              borderRadius: "999px",
              textTransform: "none",
              fontSize: 11.5,
              fontWeight: active ? 700 : 500,
              px: 1.35,
              py: 0.3,
              minHeight: 28,
              border: `1px solid ${active ? "#334155" : "#e2e8f0"}`,
              color: active ? "#0f172a" : "#64748b",
              bgcolor: active ? "#f1f5f9" : "#fff",
              "&:hover": { bgcolor: "#f8fafc", borderColor: active ? "#0f172a" : "#cbd5e1" },
            }}
          >
            {opt.label}
          </Button>
        );
      })}
    </Stack>
  );
};
VisibilityToggle.propTypes = {
  value: PropTypes.string.isRequired,
  onChange: PropTypes.func.isRequired,
  disabled: PropTypes.bool,
};

const GradeSelector = ({ classes, selectedIds, onChange, label = "Select grades" }) => {
  const toggleGrade = (id) => {
    if (selectedIds.includes(id)) onChange(selectedIds.filter((x) => x !== id));
    else onChange([...selectedIds, id]);
  };
  return (
    <Box sx={{ mt: 1, p: 1.1, borderRadius: R, bgcolor: "#f8fafc", border: `1px solid ${lineColor}` }}>
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 0.75 }}>
        <Typography sx={{ fontSize: 11, fontWeight: 700, color: ink }}>
          {label} {selectedIds.length > 0 ? `(${selectedIds.length} selected)` : ""}
        </Typography>
        {selectedIds.length > 0 && (
          <Button size="small" onClick={() => onChange([])} sx={{ textTransform: "none", fontSize: 10.5, py: 0, px: 0.5, minWidth: 0 }}>
            Clear
          </Button>
        )}
      </Stack>
      {classes.length === 0 ? (
        <Typography sx={{ fontSize: 11, color: muted }}>No active grades found for this school.</Typography>
      ) : (
        <Stack direction="row" gap={0.65} flexWrap="wrap">
          {classes.map((cls) => {
            const active = selectedIds.includes(cls._id);
            return (
              <Chip
                key={cls._id}
                size="small"
                label={cls.name}
                clickable
                onClick={() => toggleGrade(cls._id)}
                sx={{
                  borderRadius: R,
                  fontSize: 11,
                  fontWeight: active ? 700 : 500,
                  height: 24,
                  color: active ? "#fff" : "#334155",
                  bgcolor: active ? "#0f4c5c" : "#fff",
                  border: `1px solid ${active ? "#0f4c5c" : "#cbd5e1"}`,
                  "&:hover": { bgcolor: active ? "#0b3a47" : "#f1f5f9" },
                }}
              />
            );
          })}
        </Stack>
      )}
      {selectedIds.length === 0 && (
        <Typography sx={{ mt: 0.65, fontSize: 10.5, color: "#b45309" }}>
          Pick at least one grade to share this post with.
        </Typography>
      )}
    </Box>
  );
};
GradeSelector.propTypes = {
  classes: PropTypes.arrayOf(PropTypes.object).isRequired,
  selectedIds: PropTypes.arrayOf(PropTypes.string).isRequired,
  onChange: PropTypes.func.isRequired,
  label: PropTypes.string,
};

/* ---------- Post ---------- */
const PostCard = ({ post, onLike, onDelete, onComment, onEdit, onPin, onDeleteComment, onVote, canModerate, currentUserId, index = 0 }) => {
  const [text, setText] = useState("");
  const [expanded, setExpanded] = useState(false);
  const pc = typeColor(post.postType);
  const liked = typeof post.viewerLiked === "boolean"
    ? post.viewerLiked
    : post.likes?.some((id) => String(id) === String(currentUserId));
  const likeCount = post.likeCount ?? post.likes?.length ?? 0;
  const comments = post.comments || [];
  const visibleComments = expanded ? comments : comments.slice(-2);
  const hiddenCount = comments.length - visibleComments.length;

  const send = () => {
    if (!text.trim()) return;
    onComment(post._id, text.trim());
    setText("");
    setExpanded(true);
  };

  return (
    <Card
      sx={{
        position: "relative",
        overflow: "hidden",
        borderRadius: R,
        border: `1px solid ${alpha(pc, 0.22)}`,
        boxShadow: "0 1px 3px rgba(15,23,42,.05)",
        background: `linear-gradient(180deg, ${alpha(pc, 0.045)} 0%, #fff 90px)`,
        ...enter(index),
        transition: `border-color .35s, box-shadow .4s ${ease}, transform .4s ${ease}`,
        "&:hover": { borderColor: alpha(pc, 0.5), boxShadow: `0 12px 26px -16px ${alpha(pc, 0.6)}`, transform: "translateY(-2px)" },
        "&:hover .cp-delete": { opacity: 1 },
      }}
    >
      <Box sx={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 3, bgcolor: pc }} />
      <CardContent sx={{ p: 2, pl: 2.25, "&:last-child": { pb: 2 } }}>
        <Stack direction="row" justifyContent="space-between" alignItems="flex-start" gap={1}>
          <Stack direction="row" gap={1.2} sx={{ minWidth: 0 }}>
            <Avatar sx={{ width: 34, height: 34, fontSize: 12, fontWeight: 700, background: avatarBg(post.authorName), boxShadow: `0 0 0 2px #fff, 0 0 0 3px ${alpha(pc, 0.4)}` }}>{initials(post.authorName)}</Avatar>
            <Box sx={{ minWidth: 0 }}>
              <Stack direction="row" alignItems="center" gap={0.8} flexWrap="wrap">
                <Typography sx={{ fontWeight: 700, fontSize: 13, color: ink }} noWrap>{post.authorName}</Typography>
                {post.postType !== "general" && (
                  <Chip size="small" icon={typeIcon(post.postType)} label={cap(post.postType)} sx={{ borderRadius: R, bgcolor: alpha(pc, 0.12), color: darken(pc, 0.2), border: `1px solid ${alpha(pc, 0.3)}`, height: 19, fontSize: 10, fontWeight: 600, "& .MuiChip-icon": { color: "inherit", fontSize: 12 } }} />
                )}
                {post.visibility === "class" && post.targetClassNames?.length > 0 ? (
                  <Chip
                    size="small"
                    icon={<Groups sx={{ fontSize: 12 }} />}
                    label={`Grades: ${post.targetClassNames.join(", ")}`}
                    sx={{ borderRadius: R, bgcolor: alpha("#0f4c5c", 0.1), color: "#0f4c5c", border: `1px solid ${alpha("#0f4c5c", 0.25)}`, height: 19, fontSize: 10, fontWeight: 600, "& .MuiChip-icon": { color: "inherit", fontSize: 12 } }}
                  />
                ) : post.visibility === "staff" ? (
                  <Chip
                    size="small"
                    icon={<PeopleOutline sx={{ fontSize: 12 }} />}
                    label="Staff only"
                    sx={{ borderRadius: R, bgcolor: alpha("#475569", 0.1), color: "#334155", border: `1px solid ${alpha("#475569", 0.25)}`, height: 19, fontSize: 10, fontWeight: 600, "& .MuiChip-icon": { color: "inherit", fontSize: 12 } }}
                  />
                ) : null}
              </Stack>
              <Tooltip title={post.createdAt ? new Date(post.createdAt).toLocaleString() : ""} placement="bottom-start">
                <Typography sx={{ fontSize: 11, color: muted, width: "fit-content" }}>{[post.authorRole && cap(post.authorRole), relativeTime(post.createdAt)].filter(Boolean).join(" • ")}</Typography>
              </Tooltip>
            </Box>
          </Stack>
          <Stack direction="row" spacing={0.2} alignItems="center">
            {post.isPinned && <PushPin sx={{ fontSize: 14, color: "#d97706", transform: "rotate(45deg)" }} />}
            {String(post.authorId) === String(currentUserId) && onEdit && (
              <Tooltip title="Edit post">
                <IconButton size="small" aria-label="Edit post" onClick={() => onEdit(post)} sx={{ borderRadius: R, color: "#64748b", "&:hover": { color: "#4f46e5", bgcolor: alpha("#4f46e5", 0.1) } }}>
                  <EditOutlined sx={{ fontSize: 17 }} />
                </IconButton>
              </Tooltip>
            )}
            {canModerate && onPin && (
              <Tooltip title={post.isPinned ? "Unpin post" : "Pin post"}>
                <IconButton size="small" aria-label="Pin post" onClick={() => onPin(post)} sx={{ borderRadius: R, color: post.isPinned ? "#d97706" : "#64748b", "&:hover": { color: "#d97706", bgcolor: alpha("#d97706", 0.1) } }}>
                  <PushPin sx={{ fontSize: 17, transform: post.isPinned ? "rotate(45deg)" : "none" }} />
                </IconButton>
              </Tooltip>
            )}
            {(String(post.authorId) === String(currentUserId) || canModerate) && (
              <Tooltip title="Delete post">
                <IconButton className="cp-delete" size="small" aria-label="Delete post" onClick={() => onDelete(post)} sx={{ borderRadius: R, color: "#98a2b3", opacity: { xs: 1, md: 0 }, transition: "opacity .2s, color .2s", "&:hover": { color: "#dc2626", bgcolor: alpha("#dc2626", 0.1) } }}>
                  <DeleteOutline sx={{ fontSize: 17 }} />
                </IconButton>
              </Tooltip>
            )}
          </Stack>
        </Stack>

        <Typography sx={{ mt: 1.1, whiteSpace: "pre-wrap", wordBreak: "break-word", fontSize: 12.5, lineHeight: 1.6, color: "#334155" }}>{post.content}</Typography>

        {post.postType === "poll" && post.poll && (() => {
          const totalVotes = (post.poll.options || []).reduce((s, o) => s + (o.votes?.length || 0), 0);
          const ended = post.poll.endsAt && new Date(post.poll.endsAt) < new Date();
          return (
            <Box sx={{ mt: 1.4, p: 1.25, borderRadius: R, border: `1px solid ${alpha("#db2777", 0.25)}`, bgcolor: alpha("#db2777", 0.03) }}>
              <Typography sx={{ fontSize: 10.5, fontWeight: 700, color: "#db2777", textTransform: "uppercase", letterSpacing: 0.5, mb: 0.8 }}>{post.poll.question || "Poll"}</Typography>
              <Stack spacing={0.7}>
                {(post.poll.options || []).map((opt, oi) => {
                  const oc = tagColors[oi % tagColors.length];
                  const votes = opt.votes?.length || 0;
                  const pct = totalVotes ? Math.round((votes / totalVotes) * 100) : 0;
                  const mine = opt.votes?.some((v) => String(v) === String(currentUserId));
                  return (
                    <Box key={oi} onClick={() => !ended && onVote && onVote(post._id, oi)}
                      sx={{ position: "relative", overflow: "hidden", borderRadius: R, bgcolor: "#fff", border: `1px solid ${mine ? oc : lineColor}`, cursor: ended ? "default" : "pointer", transition: "all .2s", "&:hover": ended ? {} : { borderColor: oc, boxShadow: `0 2px 8px ${alpha(oc, 0.2)}` } }}>
                      <Box sx={{ position: "absolute", inset: 0, width: `${pct}%`, background: `linear-gradient(90deg, ${alpha(oc, 0.22)}, ${alpha(oc, 0.1)})`, transition: "width .6s " + ease }} />
                      <Stack direction="row" alignItems="center" spacing={1} sx={{ position: "relative", px: 1.2, py: 0.7 }}>
                        <Typography sx={{ flex: 1, fontSize: 12, fontWeight: mine ? 700 : 500, color: ink }}>{opt.text}</Typography>
                        <Typography sx={{ fontSize: 11, fontWeight: 700, color: darken(oc, 0.15) }}>{pct}%</Typography>
                        <Typography sx={{ fontSize: 10.5, color: muted }}>{votes}</Typography>
                      </Stack>
                    </Box>
                  );
                })}
              </Stack>
              <Typography sx={{ fontSize: 10.5, color: muted, mt: 0.8 }}>{totalVotes} vote{totalVotes === 1 ? "" : "s"}{ended ? " · Poll ended" : post.poll.allowMultiple ? " · Multiple choice" : " · Single choice"}</Typography>
            </Box>
          );
        })()}

        {post.media?.length > 0 && (
          <Box sx={{ mt: 1.4, display: "grid", gridTemplateColumns: post.media.length === 1 ? "1fr" : "repeat(2, 1fr)", gap: 1 }}>
            {post.media.map((item, idx) => (
              item.type === "video" ? (
                <Box key={idx} component="video" src={item.url} controls sx={{ width: "100%", maxHeight: 300, borderRadius: R, border: `1px solid ${lineColor}` }} />
              ) : item.type === "document" ? (
                <Button
                  key={idx}
                  component="a"
                  href={item.url}
                  target="_blank"
                  rel="noreferrer"
                  variant="outlined"
                  startIcon={<Description sx={{ fontSize: 16 }} />}
                  sx={{ ...btnSx("#d97706"), justifyContent: "flex-start", overflow: "hidden" }}
                >
                  {item.fileName || "Open attachment"}
                </Button>
              ) : (
                <Box key={idx} component="img" src={item.url} alt={item.caption || "Post attachment"} loading="lazy" onError={(e) => { e.currentTarget.style.display = "none"; }} sx={{ width: "100%", maxHeight: 300, objectFit: "cover", borderRadius: R, border: `1px solid ${lineColor}` }} />
              )
            ))}
          </Box>
        )}

        {post.eventRef && (
          <Stack direction="row" alignItems="center" gap={1.5} sx={{ mt: 1.4, p: 1, borderRadius: R, border: `1px solid ${alpha("#4f46e5", 0.25)}`, bgcolor: alpha("#4f46e5", 0.045) }}>
            <Box sx={{ width: 30, height: 30, flexShrink: 0, display: "grid", placeItems: "center", borderRadius: R, color: "#fff", background: "linear-gradient(135deg,#6366f1,#4338ca)" }}><EventIcon sx={{ fontSize: 17 }} /></Box>
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography noWrap sx={{ fontWeight: 700, fontSize: 12.5, color: ink }}>{post.eventRef.title}</Typography>
              <Typography noWrap sx={{ fontSize: 11, color: muted }}>{[post.eventRef.date && new Date(post.eventRef.date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }), post.eventRef.location].filter(Boolean).join(" • ")}</Typography>
            </Box>
            <Button component={Link} to="/school/communicate/events" size="small" variant="outlined" sx={btnSx("#4f46e5")}>View</Button>
          </Stack>
        )}

        <Stack direction="row" gap={0.5} alignItems="center" sx={{ mt: 1.4, pt: 1, borderTop: `1px dashed ${alpha(pc, 0.3)}` }}>
          <Button size="small" aria-pressed={liked} startIcon={liked ? <Favorite sx={{ fontSize: 15 }} /> : <FavoriteBorder sx={{ fontSize: 15 }} />} onClick={() => onLike(post._id)} sx={{ ...btnSx(), color: liked ? "#db2777" : "#667085", bgcolor: liked ? alpha("#db2777", 0.09) : "transparent", "&:hover": { bgcolor: alpha("#db2777", 0.12), color: "#db2777" } }}>
            {likeCount} {likeCount === 1 ? "like" : "likes"}
          </Button>
          <Button size="small" startIcon={<MessageOutlined sx={{ fontSize: 15 }} />} onClick={() => setExpanded((v) => !v)} sx={{ ...btnSx(), color: "#0284c7", bgcolor: expanded ? alpha("#0284c7", 0.09) : "transparent", "&:hover": { bgcolor: alpha("#0284c7", 0.12) } }}>
            {comments.length} {comments.length === 1 ? "comment" : "comments"}
          </Button>
        </Stack>

        {comments.length > 0 && (
          <Stack spacing={0.8} sx={{ mt: 1, maxHeight: expanded ? 280 : "none", overflowY: expanded ? "auto" : "visible", pr: expanded ? 0.5 : 0 }}>
            {hiddenCount > 0 && (
              <Button size="small" onClick={() => setExpanded(true)} sx={{ ...btnSx("#0284c7"), alignSelf: "flex-start", px: 0.5, border: "none" }}>View {hiddenCount} earlier {hiddenCount === 1 ? "comment" : "comments"}</Button>
            )}
            {visibleComments.map((item, i) => (
              <Stack key={item._id || i} direction="row" gap={1} alignItems="flex-start">
                <Avatar sx={{ width: 22, height: 22, fontSize: 9.5, fontWeight: 700, background: avatarBg(item.authorName), mt: 0.25 }}>{initials(item.authorName)}</Avatar>
                <Box sx={{ py: 0.5, px: 1.1, borderRadius: R, bgcolor: alpha(avatarColor(item.authorName), 0.07), borderLeft: `2px solid ${avatarColor(item.authorName)}`, minWidth: 0, flex: 1 }}>
                  <Typography sx={{ fontSize: 11.5, fontWeight: 700, color: ink }}>{item.authorName}</Typography>
                  <Typography sx={{ fontSize: 12, color: "#334155", wordBreak: "break-word" }}>{item.text}</Typography>
                </Box>
                {item._id && onDeleteComment && (String(item.authorId) === String(currentUserId) || String(post.authorId) === String(currentUserId) || canModerate) && (
                  <Tooltip title="Delete comment">
                    <IconButton size="small" aria-label="Delete comment" onClick={() => onDeleteComment(post._id, item._id)} sx={{ borderRadius: R, color: "#98a2b3", "&:hover": { color: "#dc2626", bgcolor: alpha("#dc2626", 0.08) } }}>
                      <DeleteOutline sx={{ fontSize: 14 }} />
                    </IconButton>
                  </Tooltip>
                )}
              </Stack>
            ))}
          </Stack>
        )}

        <Stack direction="row" gap={1} sx={{ mt: 1.25 }}>
          <TextField fullWidth size="small" placeholder="Write a comment…" value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }} inputProps={{ "aria-label": "Write a comment", maxLength: 300 }} sx={fieldSx("#0284c7")} />
          <Tooltip title="Send comment">
            <span>
              <IconButton aria-label="Send comment" disabled={!text.trim()} onClick={send} sx={{ borderRadius: R, color: "#fff", background: "linear-gradient(135deg,#0ea5e9,#4f46e5)", "&:hover": { filter: "brightness(1.1)" }, "&.Mui-disabled": { background: "#e2e8f0", color: "#94a3b8" } }}>
                <Send sx={{ fontSize: 16 }} />
              </IconButton>
            </span>
          </Tooltip>
        </Stack>
      </CardContent>
    </Card>
  );
};

PostCard.propTypes = { post: PropTypes.object.isRequired, onLike: PropTypes.func.isRequired, onDelete: PropTypes.func.isRequired, onComment: PropTypes.func.isRequired, onEdit: PropTypes.func, onPin: PropTypes.func, onDeleteComment: PropTypes.func, onVote: PropTypes.func, canModerate: PropTypes.bool, currentUserId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]), index: PropTypes.number };

/* ---------- Page ---------- */
export default function CampusFeed() {
  const dispatch = useDispatch();
  const { posts = [], contributors = [], people = [], classes = [], upcomingEvents = [], pagination, loading, saving, error, success } = useSelector((state) => state.campusFeed);
  const schoolData = useSelector((state) => state.school?.data);
  const composerRef = useRef(null);
  const photoInputRef = useRef(null);
  const documentInputRef = useRef(null);
  const [composerOpen, setComposerOpen] = useState(false);
  const [content, setContent] = useState("");
  const [postType, setPostType] = useState("general");
  const [visibility, setVisibility] = useState("school");
  const [targetClassIds, setTargetClassIds] = useState([]);
  const [attachment, setAttachment] = useState(null);
  const [uploadError, setUploadError] = useState("");
  const [uploadingMedia, setUploadingMedia] = useState(false);
  const [authorId, setAuthorId] = useState("");
  const [gradeId, setGradeId] = useState("");
  const [myPosts, setMyPosts] = useState(false);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [dragOver, setDragOver] = useState(false);
  const [editingPost, setEditingPost] = useState(null);
  const [editContent, setEditContent] = useState("");
  const [editVisibility, setEditVisibility] = useState("school");
  const [editTargetClassIds, setEditTargetClassIds] = useState([]);
  const [pollOptions, setPollOptions] = useState(["", ""]);
  const { user } = useContext(AuthContext) || {};
  const currentUserId = user?.id || user?._id || user?.userId;
  const canModerate = ["SCHOOL", "VICEADMIN", "VICE_ADMIN", "ADMIN"].includes(user?.role);

  useEffect(() => {
    dispatch(fetchCampusFeed({ page, limit, authorId: myPosts ? "" : authorId, gradeId, myPosts }));
  }, [dispatch, page, limit, authorId, gradeId, myPosts]);

  const greeting = new Date().getHours() < 12
    ? "Good morning"
    : new Date().getHours() < 17
      ? "Good afternoon"
      : "Good evening";
  const greetingName = user?.name || user?.username || cap(user?.role || "Campus member");
  const schoolName = schoolData?.school_name || schoolData?.name || user?.schoolName || "your campus";
  const loadCurrentFeed = () => dispatch(fetchCampusFeed({ page, limit, authorId: myPosts ? "" : authorId, gradeId, myPosts }));

  const resetComposer = () => {
    setContent("");
    setAttachment(null);
    setPostType("general");
    setVisibility("school");
    setTargetClassIds([]);
    setPollOptions(["", ""]);
    setComposerOpen(false);
  };

  const canSubmitPost = Boolean(
    content.trim()
    && !saving
    && !uploadingMedia
    && (visibility !== "class" || targetClassIds.length > 0)
    && (postType !== "poll" || pollOptions.map((o) => o.trim()).filter(Boolean).length >= 2)
  );

  const publish = () => {
    if (!canSubmitPost) return;
    const payload = {
      content: content.trim(),
      postType,
      visibility,
      targetClassIds: visibility === "class" ? targetClassIds : [],
      media: attachment ? [attachment] : [],
    };
    if (postType === "poll") {
      const opts = pollOptions.map((o) => o.trim()).filter(Boolean);
      payload.poll = { question: content.trim(), options: opts.map((text) => ({ text })) };
    }
    dispatch(publishCampusPost(payload)).then((result) => {
      if (publishCampusPost.fulfilled.match(result)) {
        if (page !== 1) setPage(1);
        else loadCurrentFeed();
        resetComposer();
      }
    });
  };

  const handleComment = (id, text) => dispatch(addCampusComment({ id, text }));
  const handleDeleteComment = (postId, commentId) => dispatch(deleteCampusComment({ id: postId, commentId }));
  const handlePin = (post) => dispatch(toggleCampusPin(post._id));
  const openEdit = (post) => {
    setEditingPost(post);
    setEditContent(post.content || "");
    setEditVisibility(post.visibility === "class" ? "class" : "school");
    setEditTargetClassIds(Array.isArray(post.targetClassIds) ? post.targetClassIds.map((id) => String(id)) : []);
  };
  const saveEdit = () => {
    if (!editingPost || !editContent.trim()) return;
    if (editVisibility === "class" && editTargetClassIds.length === 0) return;
    dispatch(updateCampusPost({
      id: editingPost._id,
      data: {
        content: editContent.trim(),
        visibility: editVisibility,
        targetClassIds: editVisibility === "class" ? editTargetClassIds : [],
      },
    }));
    setEditingPost(null);
  };
  const uploadFile = async (file) => {
    if (!file) return;
    if (file.size > 50 * 1024 * 1024) {
      setUploadError("Files must be 50 MB or smaller.");
      return;
    }
    setUploadingMedia(true);
    setUploadError("");
    try {
      const formData = new FormData();
      formData.append("asset", file);
      const token = localStorage.getItem("token");
      const response = await fetch(`${baseUrl}/campus-feed/upload`, {
        method: "POST",
        headers: { Authorization: token?.startsWith("Bearer ") ? token : `Bearer ${token || ""}` },
        body: formData,
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result?.message || "Unable to upload photo");
      setAttachment(result?.data || null);
    } catch (uploadError) {
      setUploadError(uploadError.message || "Unable to upload attachment");
    } finally {
      setUploadingMedia(false);
    }
  };
  const handleFileChange = (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (file) setComposerOpen(true);
    uploadFile(file);
  };
  const confirmDelete = () => {
    if (deleteTarget) {
      dispatch(removeCampusPost(deleteTarget._id)).then(() => {
        if (posts.length === 1 && page > 1) setPage(page - 1);
        else loadCurrentFeed();
      });
    }
    setDeleteTarget(null);
  };

  const handleDrop = (e) => {
    e.preventDefault(); setDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      setComposerOpen(true);
      uploadFile(file);
    }
  };

  const typeOptions = ["general", "event", "announcement", "poll"].map((t) => ({ value: t, label: cap(t), color: typeColor(t) }));
  const composerColor = typeColor(postType);
  const focusComposer = () => {
    setComposerOpen(true);
    setTimeout(() => composerRef.current?.focus(), 40);
  };

  return (
    <CampusShell accent="#0f4c5c">
      <Box sx={{ maxWidth: 1260, mx: "auto" }}>
        {/* Hero header */}
        <Card sx={{ mb: 2, overflow: "hidden", position: "relative", borderRadius: "10px", color: "#fff", boxShadow: "0 10px 24px -14px rgba(15,23,42,.55)", background: "linear-gradient(115deg, #1e293b 0%, #0f4c5c 52%, #9a5b3c 100%)" }}>
          <Box sx={{ position: "absolute", right: -30, top: -40, width: 150, height: 150, borderRadius: "50%", bgcolor: "rgba(255,255,255,.08)" }} />
          <Box sx={{ position: "absolute", right: 110, bottom: -60, width: 120, height: 120, borderRadius: "50%", bgcolor: "rgba(255,255,255,.06)" }} />
          <Stack direction={{ xs: "column", sm: "row" }} justifyContent="space-between" alignItems={{ xs: "flex-start", sm: "center" }} gap={2} sx={{ position: "relative", px: { xs: 2.25, md: 3 }, py: 2.25 }}>
            <Box>
              <Typography sx={{ fontSize: 10, fontWeight: 700, letterSpacing: 1.4, opacity: 0.85 }}>CAMPUS FEED</Typography>
              <Typography sx={{ mt: 0.35, fontSize: { xs: 18, md: 22 }, fontWeight: 700, lineHeight: 1.2 }}>{greeting}, {greetingName}</Typography>
              <Typography sx={{ mt: 0.4, fontSize: 12, opacity: 0.88 }}>What&apos;s happening around {schoolName}</Typography>
              <Stack direction="row" gap={0.75} sx={{ mt: 1.25 }} flexWrap="wrap">
                <Chip size="small" label={`${pagination?.total || 0} posts`} sx={{ height: 21, fontSize: 10.5, fontWeight: 600, borderRadius: R, color: "#fff", bgcolor: "rgba(255,255,255,.16)" }} />
                <Chip size="small" label={`${upcomingEvents.length} upcoming events`} sx={{ height: 21, fontSize: 10.5, fontWeight: 600, borderRadius: R, color: "#fff", bgcolor: "rgba(255,255,255,.16)" }} />
              </Stack>
            </Box>
            <Stack direction="row" spacing={1}>
              <Button
                size="small"
                variant={myPosts ? "contained" : "outlined"}
                startIcon={<PeopleOutline sx={{ fontSize: 15 }} />}
                onClick={() => {
                  setMyPosts((value) => !value);
                  setAuthorId("");
                  setPage(1);
                }}
                sx={{
                  borderRadius: "999px",
                  textTransform: "none",
                  fontSize: 12,
                  fontWeight: 600,
                  px: 1.75,
                  py: 0.55,
                  color: myPosts ? "#0f172a" : "#fff",
                  borderColor: "rgba(255,255,255,.45)",
                  bgcolor: myPosts ? "#fff" : "rgba(255,255,255,.12)",
                  boxShadow: "none",
                  "&:hover": { borderColor: "#fff", bgcolor: myPosts ? "#f8fafc" : "rgba(255,255,255,.22)", boxShadow: "none" },
                }}
              >
                My posts
              </Button>
              <Button size="small" variant="outlined" startIcon={<Refresh sx={{ fontSize: 16 }} />} onClick={loadCurrentFeed} disabled={loading} sx={{ borderRadius: "999px", textTransform: "none", fontSize: 12, fontWeight: 600, px: 1.5, color: "#fff", borderColor: "rgba(255,255,255,.45)", bgcolor: "rgba(255,255,255,.08)", "&:hover": { borderColor: "#fff", bgcolor: "rgba(255,255,255,.2)" }, "&.Mui-disabled": { color: "rgba(255,255,255,.55)", borderColor: "rgba(255,255,255,.25)" } }}>
                Refresh
              </Button>
            </Stack>
          </Stack>
        </Card>

        <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "minmax(0, 1fr) 320px" }, gap: 2, alignItems: "start" }}>
          {/* Feed column */}
          <Box>
            {/* Composer */}
            <Card sx={{ mb: 2, borderRadius: "10px", border: `1px solid ${composerOpen ? alpha(composerColor, 0.35) : lineColor}`, boxShadow: composerOpen ? "0 8px 20px -14px rgba(15,23,42,.22)" : "0 1px 3px rgba(15,23,42,.05)", transition: "border-color .25s, box-shadow .25s" }}>
              <Box onDragOver={(e) => { e.preventDefault(); setDragOver(true); setComposerOpen(true); }} onDragLeave={() => setDragOver(false)} onDrop={handleDrop}
                sx={{ p: 2, border: `2px dashed ${dragOver ? composerColor : "transparent"}`, borderRadius: "10px", transition: "border-color .2s, background-color .2s", bgcolor: dragOver ? alpha(composerColor, 0.05) : "#fff" }}>
                <Stack direction="row" gap={1.5} alignItems="flex-start">
                  <Avatar sx={{ width: 38, height: 38, fontSize: 13, fontWeight: 700, background: "linear-gradient(135deg,#e11d48,#f97316)" }}>{initials(greetingName)}</Avatar>
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    {!composerOpen ? (
                      <OutlinedInput
                        fullWidth
                        readOnly
                        onClick={focusComposer}
                        onFocus={focusComposer}
                        placeholder="Share an update, achievement or announcement with your campus..."
                        inputProps={{ "aria-label": "Start writing a post" }}
                        sx={{
                          borderRadius: "999px",
                          fontSize: 13,
                          bgcolor: "#f8fafc",
                          cursor: "text",
                          "& .MuiOutlinedInput-input": { py: 1.15, px: 2, cursor: "text" },
                          "& .MuiOutlinedInput-notchedOutline": { borderColor: "#e2e8f0" },
                          "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: "#cbd5e1" },
                        }}
                      />
                    ) : (
                      <>
                        <TextField
                          fullWidth
                          multiline
                          minRows={2}
                          maxRows={6}
                          placeholder="Share an update, achievement or announcement with your campus..."
                          value={content}
                          inputRef={composerRef}
                          onChange={(e) => setContent(e.target.value)}
                          onKeyDown={(e) => { if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) publish(); }}
                          inputProps={{ "aria-label": "Write a post", maxLength: 1000 }}
                          sx={{
                            "& .MuiOutlinedInput-root": {
                              borderRadius: "8px",
                              fontSize: 13,
                              bgcolor: "#fff",
                              "& .MuiOutlinedInput-notchedOutline": { borderColor: "#cbd5e1" },
                              "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: "#0f4c5c", borderWidth: 1.5 },
                            },
                          }}
                        />

                        <Stack direction={{ xs: "column", sm: "row" }} justifyContent="space-between" alignItems={{ xs: "flex-start", sm: "center" }} gap={1} sx={{ mt: 1.25 }}>
                          <VisibilityToggle value={visibility} onChange={setVisibility} />
                          <Typography sx={{ fontSize: 10.5, color: content.length > 900 ? "#dc2626" : "#94a3b8", fontVariantNumeric: "tabular-nums" }}>{content.length}/1000</Typography>
                        </Stack>

                        <Collapse in={visibility === "class"} unmountOnExit>
                          <GradeSelector classes={classes} selectedIds={targetClassIds} onChange={setTargetClassIds} />
                        </Collapse>

                        <Box sx={{ mt: 1.1 }}>
                          <FilterPills ariaLabel="Post type" options={typeOptions} value={postType} onChange={setPostType} />
                        </Box>

                        {attachment && (
                          <Box sx={{ position: "relative", display: "inline-block", mt: 1.1 }}>
                            {attachment.type === "image" ? (
                              <Box component="img" src={attachment.url} alt={attachment.fileName || "Selected attachment"} sx={{ display: "block", maxWidth: 220, maxHeight: 150, borderRadius: R, objectFit: "cover", border: `1px solid ${lineColor}`, bgcolor: "#f8fafc" }} />
                            ) : attachment.type === "video" ? (
                              <Box component="video" src={attachment.url} controls sx={{ display: "block", maxWidth: 280, maxHeight: 150, borderRadius: R, border: `1px solid ${lineColor}`, bgcolor: "#f8fafc" }} />
                            ) : (
                              <Stack direction="row" spacing={1} alignItems="center" sx={{ p: 1, pr: 5, border: `1px solid ${alpha("#d97706", 0.35)}`, bgcolor: alpha("#d97706", 0.06), borderRadius: R, color: ink }}>
                                <Description sx={{ fontSize: 17, color: "#d97706" }} />
                                <Typography sx={{ fontSize: 11.5 }}>{attachment.fileName || "Document attached"}</Typography>
                              </Stack>
                            )}
                            <IconButton size="small" aria-label="Remove attachment" onClick={() => setAttachment(null)} sx={{ position: "absolute", top: 4, right: 4, bgcolor: "rgba(15,23,42,.7)", "&:hover": { bgcolor: "#dc2626" }, borderRadius: R }}>
                              <DeleteOutline sx={{ fontSize: 14, color: "#fff" }} />
                            </IconButton>
                          </Box>
                        )}

                        <Collapse in={postType === "poll"} unmountOnExit>
                          <Stack spacing={0.8} sx={{ mt: 1.25 }}>
                            <Typography sx={{ fontSize: 10.5, fontWeight: 700, color: "#db2777", textTransform: "uppercase", letterSpacing: 0.4 }}>Poll options (min 2)</Typography>
                            {pollOptions.map((opt, i) => (
                              <TextField key={i} size="small" fullWidth placeholder={`Option ${i + 1}`} value={opt} inputProps={{ maxLength: 120 }}
                                onChange={(e) => setPollOptions((prev) => prev.map((o, j) => (j === i ? e.target.value : o)))}
                                sx={{ ...fieldSx(tagColors[i % tagColors.length]), "& .MuiOutlinedInput-root": { ...fieldSx(tagColors[i % tagColors.length])["& .MuiOutlinedInput-root"], borderLeft: `3px solid ${tagColors[i % tagColors.length]}` } }} />
                            ))}
                            <Stack direction="row" spacing={1}>
                              {pollOptions.length < 6 && <Button size="small" variant="text" onClick={() => setPollOptions((p) => [...p, ""])} sx={{ ...btnSx("#db2777"), border: "none" }}>+ Add option</Button>}
                              {pollOptions.length > 2 && <Button size="small" variant="text" color="error" onClick={() => setPollOptions((p) => p.slice(0, -1))} sx={{ ...btnSx(), border: "none" }}>Remove</Button>}
                            </Stack>
                          </Stack>
                        </Collapse>
                      </>
                    )}
                  </Box>
                </Stack>

                <Box sx={{ mt: 1.5, pt: 1.25, borderTop: `1px solid ${lineColor}` }}>
                  <Stack direction="row" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={1}>
                    <Stack direction="row" gap={0.75} alignItems="center" flexWrap="wrap">
                      <input ref={photoInputRef} type="file" accept="image/*,video/mp4,video/webm,video/quicktime" onChange={handleFileChange} style={{ display: "none" }} />
                      <input ref={documentInputRef} type="file" accept=".pdf,.txt,.csv,.doc,.docx,.xls,.xlsx,.ppt,.pptx" onChange={handleFileChange} style={{ display: "none" }} />
                      <Button size="small" variant="text" startIcon={<ImageIcon sx={{ fontSize: 17, color: "#16a34a" }} />} onClick={() => photoInputRef.current?.click()} disabled={uploadingMedia} sx={{ textTransform: "none", fontSize: 12, fontWeight: 600, color: "#334155", px: 1, "&:hover": { bgcolor: alpha("#16a34a", 0.08) } }}>
                        {uploadingMedia ? "Uploading..." : attachment?.type === "image" || attachment?.type === "video" ? "Change photo / video" : "Photo / Video"}
                      </Button>
                      <Button size="small" variant="text" startIcon={<Description sx={{ fontSize: 17, color: "#dc2626" }} />} onClick={() => documentInputRef.current?.click()} disabled={uploadingMedia} sx={{ textTransform: "none", fontSize: 12, fontWeight: 600, color: "#334155", px: 1, "&:hover": { bgcolor: alpha("#dc2626", 0.08) } }}>
                        {attachment?.type === "document" ? "Change document" : "Document"}
                      </Button>
                    </Stack>

                    {composerOpen && (
                      <Stack direction="row" gap={1} alignItems="center">
                        <Button size="small" variant="text" onClick={resetComposer} disabled={saving} sx={{ textTransform: "none", fontSize: 12, fontWeight: 600, color: "#64748b", px: 1.5 }}>
                          Cancel
                        </Button>
                        <Button
                          variant="contained"
                          size="small"
                          disabled={!canSubmitPost}
                          onClick={publish}
                          sx={{
                            borderRadius: "8px",
                            textTransform: "none",
                            fontSize: 12.5,
                            fontWeight: 700,
                            px: 2.5,
                            py: 0.6,
                            boxShadow: "none",
                            color: "#fff",
                            bgcolor: "#0f4c5c",
                            "&:hover": { bgcolor: "#0b3a47", boxShadow: "none" },
                            "&.Mui-disabled": { bgcolor: "#cbd5e1", color: "#fff" },
                          }}
                        >
                          {saving ? "Posting..." : "Post"}
                        </Button>
                      </Stack>
                    )}
                  </Stack>
                </Box>
              </Box>
            </Card>

            <Stack direction={{ xs: "column", sm: "row" }} justifyContent="space-between" alignItems={{ xs: "stretch", sm: "center" }} gap={1} sx={{ mb: 1.25 }}>
              <Stack direction="row" alignItems="center" gap={0.9}>
                <Box sx={{ width: 3.5, height: 16, borderRadius: "2px", background: "linear-gradient(180deg,#f97316,#ea580c)" }} />
                <Typography sx={{ fontSize: 14, fontWeight: 700, color: ink }}>Latest posts</Typography>
                <Chip size="small" label={pagination?.total || 0} sx={{ height: 19, fontSize: 10.5, fontWeight: 700, borderRadius: R, color: "#ea580c", bgcolor: alpha("#f97316", 0.12) }} />
              </Stack>
              <Stack direction={{ xs: "column", sm: "row" }} gap={1}>
                <FormControl size="small" sx={{ width: { xs: "100%", sm: 165 }, ...fieldSx("#0f4c5c") }}>
                  <InputLabel id="campus-feed-grade-filter-label">Filter by grade</InputLabel>
                  <Select
                    labelId="campus-feed-grade-filter-label"
                    label="Filter by grade"
                    value={gradeId}
                    onChange={(event) => {
                      setGradeId(event.target.value);
                      setPage(1);
                    }}
                    MenuProps={{ PaperProps: { sx: { borderRadius: R } } }}
                  >
                    <MenuItem value="" sx={{ fontSize: 12.5 }}>All grades</MenuItem>
                    <MenuItem value="everyone" sx={{ fontSize: 12.5 }}>Everyone posts</MenuItem>
                    {classes.map((cls) => (
                      <MenuItem key={cls._id} value={cls._id} sx={{ fontSize: 12.5 }}>
                        {cls.name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
                <FormControl size="small" sx={{ width: { xs: "100%", sm: 195 }, ...fieldSx("#0f4c5c") }}>
                  <InputLabel id="campus-feed-author-filter-label">Filter by person</InputLabel>
                  <Select
                    labelId="campus-feed-author-filter-label"
                    label="Filter by person"
                    value={authorId}
                    onChange={(event) => {
                      setAuthorId(event.target.value);
                      setMyPosts(false);
                      setPage(1);
                    }}
                    disabled={myPosts}
                    MenuProps={{ PaperProps: { sx: { borderRadius: R } } }}
                  >
                    <MenuItem value="" sx={{ fontSize: 12.5 }}>Everyone</MenuItem>
                    {people.map((person) => (
                      <MenuItem key={person.authorId} value={person.authorId} sx={{ fontSize: 12.5 }}>
                        {person.name}{person.role ? ` · ${cap(person.role)}` : ""}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Stack>
            </Stack>

            {/* Posts */}
            {loading && posts.length === 0 ? (
              <Stack gap={2}>
                {[0, 1, 2].map((i) => (
                  <Card key={i} sx={{ p: 2, borderRadius: R, opacity: 1 - i * 0.2 }}>
                    <Stack direction="row" gap={1.2} sx={{ mb: 1.5 }}><Skeleton variant="circular" width={34} height={34} /><Box sx={{ flex: 1 }}><Skeleton variant="text" width="30%" /><Skeleton variant="text" width="18%" /></Box></Stack>
                    <Skeleton variant="text" /><Skeleton variant="text" width="85%" /><Skeleton variant="rounded" height={100} sx={{ mt: 1.25, borderRadius: R }} />
                  </Card>
                ))}
              </Stack>
            ) : posts.length === 0 ? (
              <EmptyState
                icon={<Forum sx={{ fontSize: 28 }} />}
                title="No posts yet"
                description={myPosts || authorId || gradeId ? "No posts match your current filters. Try showing everyone." : "Be the first to share something with your campus."}
                action={myPosts || authorId || gradeId
                  ? <Button variant="outlined" onClick={() => { setMyPosts(false); setAuthorId(""); setGradeId(""); setPage(1); }} sx={btnSx("#0f4c5c")}>Show everyone</Button>
                  : <Button variant="outlined" onClick={focusComposer} sx={btnSx("#0f4c5c")}>Write a post</Button>}
              />
            ) : (
              <Stack gap={2}>
                {posts.map((post, i) => <PostCard key={post._id} index={i} post={post} onLike={(id) => dispatch(toggleCampusLike(id))} onDelete={setDeleteTarget} onComment={handleComment} onEdit={openEdit} onPin={handlePin} onDeleteComment={handleDeleteComment} onVote={(id, oi) => dispatch(voteCampusPoll({ id, optionIndex: oi }))} canModerate={canModerate} currentUserId={currentUserId} />)}
              </Stack>
            )}
            {pagination?.total > 0 && (
              <Stack direction={{ xs: "column", md: "row" }} justifyContent="space-between" alignItems="center" spacing={1.5} sx={{ mt: 2, p: 1.25, bgcolor: "#fff", border: `1px solid ${lineColor}`, borderTop: "3px solid #6366f1", borderRadius: R }}>
                <Typography sx={{ fontSize: 11, color: muted }}>
                  Showing {Math.min((page - 1) * limit + 1, pagination.total)}–{Math.min((page - 1) * limit + posts.length, pagination.total)} of {pagination.total}
                </Typography>
                <Stack direction="row" alignItems="center" spacing={1.5}>
                  <FormControl size="small" sx={{ minWidth: 92, ...fieldSx("#6366f1") }}>
                    <Select
                      aria-label="Posts per page"
                      value={limit}
                      onChange={(event) => { setLimit(Number(event.target.value)); setPage(1); }}
                      MenuProps={{ PaperProps: { sx: { borderRadius: R } } }}
                    >
                      {[5, 10, 20, 50].map((size) => <MenuItem key={size} value={size} sx={{ fontSize: 12 }}>{size} / page</MenuItem>)}
                    </Select>
                  </FormControl>
                  {pagination.totalPages > 1 && (
                    <Pagination count={pagination.totalPages} page={page} onChange={(_, value) => setPage(value)} size="small" color="primary" shape="rounded" sx={{ "& .MuiPaginationItem-root": { borderRadius: R, fontSize: 11.5 } }} />
                  )}
                </Stack>
              </Stack>
            )}
          </Box>

          {/* Side panels */}
          <Stack gap={2} sx={{ position: { md: "sticky" }, top: { md: 16 } }}>
            {loading && posts.length === 0 ? (
              <>{[0, 1].map((i) => <Card key={i} sx={{ p: 1.5, borderRadius: R }}><Skeleton variant="text" width="40%" height={22} /><Skeleton variant="rounded" height={50} sx={{ mt: 1, borderRadius: R }} /></Card>)}</>
            ) : (
              <>
                <SectionCard title="Upcoming Events" color="#0d9488" icon={<CalendarMonth sx={{ fontSize: 16 }} />}>
                  {upcomingEvents.length ? upcomingEvents.map((event, i) => { const c = tagColors[(i + 1) % tagColors.length]; const d = new Date(event.date); return (
                    <Stack key={event._id} direction="row" gap={1.2} alignItems="center" sx={{ px: 1.5, py: 0.9, borderBottom: `1px solid ${lineColor}`, borderLeft: `3px solid transparent`, transition: "all .2s", "&:hover": { bgcolor: alpha(c, 0.06), borderLeftColor: c } }}>
                      <Box sx={{ flexShrink: 0, width: 36, textAlign: "center", borderRadius: R, overflow: "hidden", border: `1px solid ${alpha(c, 0.4)}` }}>
                        <Box sx={{ bgcolor: c, color: "#fff", fontSize: 9, fontWeight: 700, lineHeight: "14px" }}>{d.toLocaleDateString("en-US", { month: "short" })}</Box>
                        <Box sx={{ fontSize: 14, fontWeight: 700, lineHeight: "20px", color: darken(c, 0.25) }}>{d.getDate()}</Box>
                      </Box>
                      <Box sx={{ minWidth: 0 }}>
                        <Typography noWrap sx={{ fontSize: 12.5, fontWeight: 600, color: ink }}>{event.title}</Typography>
                        <Typography noWrap sx={{ fontSize: 11, color: muted }}>{[d.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" }), event.location].filter(Boolean).join(" • ")}</Typography>
                      </Box>
                    </Stack>
                  ); }) : <EmptyPanel>No upcoming events.</EmptyPanel>}
                </SectionCard>

                <SectionCard title="Top Contributors" color="#d97706" icon={<EmojiEvents sx={{ fontSize: 16 }} />} bodySx={{ py: 0.5 }}>
                  {contributors.length ? contributors.map((item, i) => (
                    <Stack key={item.authorId || item.name} direction="row" alignItems="center" gap={1.2} sx={{ px: 1.5, py: 0.9, transition: "background-color .2s", "&:hover": { bgcolor: alpha(avatarColor(item.name), 0.07) } }}>
                      <Typography sx={{ width: 16, fontSize: 11.5, fontWeight: 700, color: ["#d97706", "#64748b", "#b45309"][i] || "#94a3b8", textAlign: "center" }}>{i + 1}</Typography>
                      <Avatar sx={{ width: 26, height: 26, fontSize: 10.5, fontWeight: 700, background: avatarBg(item.name) }}>{initials(item.name)}</Avatar>
                      <Typography noWrap sx={{ flex: 1, fontSize: 12.5, fontWeight: 500, color: ink }}>{item.name}</Typography>
                      <Chip size="small" label={`${item.posts} ${item.posts === 1 ? "post" : "posts"}`} sx={{ height: 18, fontSize: 10, fontWeight: 600, borderRadius: R, color: "#047857", bgcolor: alpha("#059669", 0.1) }} />
                    </Stack>
                  )) : <EmptyPanel>No contributors yet.</EmptyPanel>}
                </SectionCard>
              </>
            )}
          </Stack>
        </Box>
      </Box>


      {/* Edit post */}
      <Dialog open={Boolean(editingPost)} onClose={() => setEditingPost(null)} fullWidth maxWidth="sm" PaperProps={{ sx: { borderRadius: R, borderTop: "3px solid #0f4c5c" } }}>
        <DialogTitle sx={{ fontSize: 15, fontWeight: 700 }}>Edit post</DialogTitle>
        <DialogContent>
          <TextField autoFocus fullWidth multiline minRows={3} maxRows={8} label="Post content" value={editContent} onChange={(e) => setEditContent(e.target.value)} inputProps={{ maxLength: 2000 }} sx={{ mt: 1, ...fieldSx("#0f4c5c") }} />
          <Box sx={{ mt: 1.5 }}>
            <VisibilityToggle value={editVisibility} onChange={setEditVisibility} />
            <Collapse in={editVisibility === "class"} unmountOnExit>
              <GradeSelector classes={classes} selectedIds={editTargetClassIds} onChange={setEditTargetClassIds} />
            </Collapse>
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button variant="outlined" onClick={() => setEditingPost(null)} sx={btnSx("#64748b")}>Cancel</Button>
          <Button variant="contained" onClick={saveEdit} disabled={!editContent.trim() || (editVisibility === "class" && editTargetClassIds.length === 0)} sx={{ ...btnSx(), color: "#fff", bgcolor: "#0f4c5c", "&:hover": { bgcolor: "#0b3a47" }, "&.Mui-disabled": { background: "#e2e8f0", color: "#94a3b8" } }}>Save</Button>
        </DialogActions>
      </Dialog>

      <ConfirmDialog open={Boolean(deleteTarget)} title="Delete this post?" description="The post, its likes and comments will be removed for everyone. This can't be undone." confirmLabel="Delete post" onConfirm={confirmDelete} onCancel={() => setDeleteTarget(null)} />

      <Snackbar open={Boolean(error || success || uploadError)} autoHideDuration={4000} onClose={() => { setUploadError(""); dispatch(clearCampusFeedNotice()); }} anchorOrigin={{ vertical: "bottom", horizontal: "right" }}>
        <Alert severity={error || uploadError ? "error" : "success"} variant="filled" onClose={() => { setUploadError(""); dispatch(clearCampusFeedNotice()); }} sx={{ borderRadius: R, fontSize: 12.5 }}>{error || uploadError || success}</Alert>
      </Snackbar>
    </CampusShell>
  );
}