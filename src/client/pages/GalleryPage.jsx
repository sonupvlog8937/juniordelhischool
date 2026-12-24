import { useState } from 'react';
import {
  Box,
  Button,
  Container,
  Dialog,
  Grid2,
  IconButton,
  Typography,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import ZoomInIcon from '@mui/icons-material/ZoomIn';
import {
  BRAND_TOKENS,
  GALLERY_CATEGORIES,
  GALLERY_IMAGES,
  SCHOOL_INFO,
} from '../data/schoolData';
import { PageBanner, RainbowBar } from '../components/shared/PublicUi';

const { R, COLORS, DISPLAY_FONT } = BRAND_TOKENS;

export default function GalleryPage() {
  const [category, setCategory] = useState('All');
  const [lightbox, setLightbox] = useState(null);

  const filtered =
    category === 'All'
      ? GALLERY_IMAGES
      : GALLERY_IMAGES.filter((img) => img.category === category);

  return (
    <Box sx={{ bgcolor: '#FFFFFF', width: '100%' }}>
      <PageBanner
        badge="Campus Life & Events"
        title="Photo Gallery"
        subtitle="Explore real photographs of our Paibigha campus, smart classroom, computer lab, Montessori learning, and joyful celebrations."
        breadcrumb="Gallery"
        accent={COLORS.violet}
        image="/images/jds/flower-mosaic-craft.jpg"
        cta={{ label: 'Visit Our Campus', to: '/contact' }}
      />

      <Container maxWidth="lg" sx={{ py: { xs: 6, md: 9 } }}>
        {/* Featured Campus Video */}
        <Box
          sx={{
            mb: 5,
            p: { xs: 2, md: 3 },
            bgcolor: COLORS.dark,
            border: `2px solid ${COLORS.dark}`,
            borderTop: `4px solid ${COLORS.yellow}`,
            borderRadius: R,
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', md: '1fr 1.15fr' },
            gap: 3,
            alignItems: 'center',
          }}
        >
          <Box sx={{ color: '#FFFFFF' }}>
            <Typography sx={{ fontSize: '0.7rem', fontWeight: 800, color: COLORS.yellow, letterSpacing: '0.1em', textTransform: 'uppercase', mb: 0.75 }}>
              Featured Campus Video
            </Typography>
            <Typography sx={{ fontFamily: DISPLAY_FONT, fontWeight: 800, fontSize: { xs: '1.35rem', md: '1.75rem' }, lineHeight: 1.2, mb: 1.25 }}>
              Experience Life at Junior Delhi School, Paibigha
            </Typography>
            <Typography sx={{ fontSize: '0.88rem', color: '#CBD5E1', lineHeight: 1.65 }}>
              Watch real moments of our joyful celebrations, active students, caring educators, and
              vibrant campus atmosphere.
            </Typography>
          </Box>
          <Box sx={{ border: `2px solid ${COLORS.yellow}`, borderRadius: R, overflow: 'hidden', bgcolor: '#000000' }}>
            <Box
              component="video"
              controls
              playsInline
              preload="metadata"
              poster="/images/jds/independence-day-group.jpg"
              src={SCHOOL_INFO.campusVideo}
              sx={{ width: '100%', maxHeight: 360, display: 'block' }}
            />
          </Box>
        </Box>

        {/* Filter Bar */}
        <Box
          sx={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 1,
            mb: 4,
            pb: 2,
            borderBottom: `2px solid ${COLORS.border}`,
          }}
        >
          {GALLERY_CATEGORIES.map((cat) => {
            const active = category === cat;
            const count =
              cat === 'All'
                ? GALLERY_IMAGES.length
                : GALLERY_IMAGES.filter((img) => img.category === cat).length;
            return (
              <Button
                key={cat}
                onClick={() => {
                  setCategory(cat);
                  setLightbox(null);
                }}
                disableElevation
                sx={{
                  borderRadius: R,
                  textTransform: 'none',
                  fontFamily: DISPLAY_FONT,
                  fontWeight: 700,
                  fontSize: '0.82rem',
                  px: 2.1,
                  py: 0.85,
                  bgcolor: active ? COLORS.green : COLORS.cream,
                  color: active ? '#FFFFFF' : COLORS.ink,
                  border: `1.5px solid ${active ? COLORS.green : COLORS.border}`,
                  '&:hover': {
                    bgcolor: active ? COLORS.greenDark : COLORS.greenSoft,
                    borderColor: COLORS.green,
                  },
                }}
              >
                {cat} ({count})
              </Button>
            );
          })}
        </Box>

        {/* Photo Grid */}
        <Grid2 container spacing={2.5}>
          {filtered.map((img, idx) => (
            <Grid2 size={{ xs: 12, sm: 6, md: 4 }} key={img.src}>
              <Box
                onClick={() => setLightbox(idx)}
                sx={{
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  cursor: 'pointer',
                  bgcolor: '#FFFFFF',
                  border: `1px solid ${COLORS.border}`,
                  borderTop: `4px solid ${img.color}`,
                  borderRadius: R,
                  overflow: 'hidden',
                  transition: 'transform 0.22s ease, box-shadow 0.22s ease',
                  '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow: `6px 6px 0px ${img.color}33`,
                  },
                  '&:hover .zoomBadge': { opacity: 1 },
                }}
              >
                <Box sx={{ position: 'relative', height: 260, overflow: 'hidden', bgcolor: COLORS.dark }}>
                  <Box
                    component="img"
                    src={img.src}
                    alt={img.title}
                    loading="lazy"
                    sx={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                      objectPosition: img.objectPosition || 'center 15%',
                      display: 'block',
                    }}
                  />
                  <Box
                    className="zoomBadge"
                    sx={{
                      position: 'absolute',
                      top: 12,
                      right: 12,
                      width: 34,
                      height: 34,
                      borderRadius: R,
                      bgcolor: COLORS.yellow,
                      color: COLORS.ink,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      opacity: 0,
                      transition: 'opacity 0.2s ease',
                    }}
                  >
                    <ZoomInIcon fontSize="small" />
                  </Box>
                </Box>
                <Box sx={{ p: 2, flex: 1 }}>
                  <Typography sx={{ fontSize: '0.66rem', fontWeight: 800, color: img.color, textTransform: 'uppercase', letterSpacing: '0.09em' }}>
                    {img.category}
                  </Typography>
                  <Typography sx={{ fontFamily: DISPLAY_FONT, fontWeight: 800, fontSize: '1.05rem', color: COLORS.ink, mt: 0.35, mb: 0.5 }}>
                    {img.title}
                  </Typography>
                  <Typography sx={{ fontSize: '0.82rem', color: COLORS.body, lineHeight: 1.55 }}>
                    {img.caption}
                  </Typography>
                </Box>
              </Box>
            </Grid2>
          ))}
        </Grid2>
      </Container>

      {/* Lightbox Dialog */}
      <Dialog
        open={lightbox !== null}
        onClose={() => setLightbox(null)}
        maxWidth="lg"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: R,
            bgcolor: COLORS.dark,
            border: `2px solid ${COLORS.yellow}`,
            m: { xs: 1.5, sm: 3 },
          },
        }}
      >
        {lightbox !== null && filtered[lightbox] && (
          <Box sx={{ position: 'relative', p: { xs: 1, sm: 2 } }}>
            <IconButton
              aria-label="Close"
              onClick={() => setLightbox(null)}
              sx={{
                position: 'absolute',
                top: 12,
                right: 12,
                zIndex: 3,
                borderRadius: R,
                bgcolor: COLORS.red,
                color: '#FFFFFF',
                '&:hover': { bgcolor: COLORS.redDark },
              }}
            >
              <CloseIcon fontSize="small" />
            </IconButton>
            <IconButton
              aria-label="Previous"
              onClick={() => setLightbox((i) => (i - 1 + filtered.length) % filtered.length)}
              sx={{
                position: 'absolute',
                left: 12,
                top: '50%',
                transform: 'translateY(-50%)',
                zIndex: 3,
                borderRadius: R,
                bgcolor: 'rgba(11,31,26,0.85)',
                color: '#FFFFFF',
                border: '1px solid rgba(255,255,255,0.4)',
                '&:hover': { bgcolor: COLORS.green },
              }}
            >
              <ChevronLeftIcon />
            </IconButton>
            <IconButton
              aria-label="Next"
              onClick={() => setLightbox((i) => (i + 1) % filtered.length)}
              sx={{
                position: 'absolute',
                right: 12,
                top: '50%',
                transform: 'translateY(-50%)',
                zIndex: 3,
                borderRadius: R,
                bgcolor: 'rgba(11,31,26,0.85)',
                color: '#FFFFFF',
                border: '1px solid rgba(255,255,255,0.4)',
                '&:hover': { bgcolor: COLORS.green },
              }}
            >
              <ChevronRightIcon />
            </IconButton>
            <Box
              component="img"
              src={filtered[lightbox].src}
              alt={filtered[lightbox].title}
              sx={{ width: '100%', maxHeight: '76vh', objectFit: 'contain', display: 'block', mx: 'auto' }}
            />
            <Box sx={{ pt: 1.5, textAlign: 'center' }}>
              <Typography sx={{ fontFamily: DISPLAY_FONT, fontWeight: 700, fontSize: '1.08rem', color: COLORS.yellow }}>
                {filtered[lightbox].title}
              </Typography>
              <Typography sx={{ fontSize: '0.84rem', color: '#E2E8F0', mt: 0.25 }}>
                {filtered[lightbox].caption}
              </Typography>
            </Box>
          </Box>
        )}
      </Dialog>

      <RainbowBar height={4} />
    </Box>
  );
}
