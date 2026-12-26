import React from 'react';
import PropTypes from 'prop-types';
import { Box, Typography } from '@mui/material';
import { PRINT_BRAND, resolvePrintSchool } from './schoolPrintHeader';

const exactColors = { WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact' };

export default function SchoolPrintHeader({
  school = null,
  docTitle = '',
  subTitle = '',
  rightSlot = null,
  compact = false,
  showLogo = true,
  showAffiliation = false,
}) {
  const s = resolvePrintSchool(school);
  const logoSize = compact ? 52 : 70;
  const sideWidth = compact ? 60 : 78;

  const contactParts = [];
  if (showAffiliation && s.affiliationNo) contactParts.push(`Affiliation No: ${s.affiliationNo}`);
  if (s.email) contactParts.push(`Email: ${s.email}`);
  if (s.phone) contactParts.push(`Ph: ${s.phone}`);

  return (
    <Box sx={{ width: '100%', mb: compact ? 1 : 1.5, ...exactColors }}>
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: `${sideWidth}px 1fr ${sideWidth}px`,
          alignItems: 'center',
          gap: compact ? 1 : 1.5,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-start' }}>
          {showLogo ? (
            s.logo ? (
              <Box
                component="img"
                src={s.logo}
                alt="School Logo"
                sx={{
                  width: logoSize,
                  height: logoSize,
                  objectFit: 'contain',
                  borderRadius: '50%',
                  border: '2px solid #e2e8f0',
                  bgcolor: '#fff',
                  p: '2px',
                  display: 'block',
                }}
              />
            ) : (
              <Box
                sx={{
                  width: logoSize - 4,
                  height: logoSize - 4,
                  borderRadius: '50%',
                  border: `2px solid ${PRINT_BRAND.nameColor}`,
                  bgcolor: '#ecfdf5',
                  color: PRINT_BRAND.nameColor,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 900,
                  fontSize: compact ? '0.9rem' : '1.15rem',
                  ...exactColors,
                }}
              >
                {(s.shortCode || 'SC').slice(0, 2)}
              </Box>
            )
          ) : null}
        </Box>

        <Box sx={{ textAlign: 'center', minWidth: 0 }}>
          {s.wordmark ? (
            <Box
              component="img"
              src={s.wordmark}
              alt={s.name}
              sx={{
                display: 'block',
                mx: 'auto',
                mb: '3px',
                maxHeight: compact ? 36 : 52,
                maxWidth: '100%',
                width: 'auto',
                objectFit: 'contain',
              }}
            />
          ) : (
            <Typography
              sx={{
                m: 0,
                fontSize: compact ? '14.5px' : '20px',
                fontWeight: 900,
                color: PRINT_BRAND.nameColor,
                letterSpacing: compact ? '0.4px' : '0.6px',
                textTransform: 'uppercase',
                lineHeight: 1.18,
                '@media print': {
                  color: `${PRINT_BRAND.nameColor} !important`,
                  fontSize: compact ? '11.5pt' : '15.5pt',
                },
                ...exactColors,
              }}
            >
              {s.name}
            </Typography>
          )}
          {s.address ? (
            <Typography
              sx={{
                mt: '3px',
                fontSize: compact ? '9.5px' : '11.2px',
                fontWeight: 700,
                color: PRINT_BRAND.addressColor,
                letterSpacing: '0.25px',
                lineHeight: 1.35,
                '@media print': {
                  color: `${PRINT_BRAND.addressColor} !important`,
                  fontSize: compact ? '7.5pt' : '8.8pt',
                },
                ...exactColors,
              }}
            >
              {s.address}
            </Typography>
          ) : null}
          {contactParts.length > 0 ? (
            <Typography
              sx={{
                mt: '3px',
                fontSize: compact ? '8.8px' : '10.2px',
                fontWeight: 600,
                color: PRINT_BRAND.metaColor,
                lineHeight: 1.4,
                '@media print': {
                  fontSize: compact ? '7pt' : '8pt',
                },
              }}
            >
              {contactParts.join('  |  ')}
            </Typography>
          ) : null}
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end' }}>
          {rightSlot || null}
        </Box>
      </Box>

      <Box
        sx={{
          height: compact ? '2.5px' : '3px',
          width: '100%',
          background: PRINT_BRAND.stripeGradient,
          borderRadius: '2px',
          mt: compact ? '6px' : '9px',
          mb: docTitle ? (compact ? '6px' : '9px') : 0,
          ...exactColors,
        }}
      />

      {docTitle ? (
        <Box sx={{ textAlign: 'center', mb: 0.75 }}>
          <Box
            component="span"
            sx={{
              display: 'inline-block',
              fontSize: compact ? '11px' : '13px',
              fontWeight: 800,
              color: '#0f172a',
              textTransform: 'uppercase',
              letterSpacing: '0.6px',
              px: compact ? 1.25 : 1.75,
              py: '2px',
              borderBottom: `2px solid ${PRINT_BRAND.nameColor}`,
              bgcolor: '#f0fdf4',
              borderRadius: '3px 3px 0 0',
              ...exactColors,
            }}
          >
            {docTitle}
          </Box>
          {subTitle ? (
            <Typography sx={{ fontSize: '10.5px', fontWeight: 700, color: '#334155', mt: '3px' }}>
              {subTitle}
            </Typography>
          ) : null}
        </Box>
      ) : null}
    </Box>
  );
}

SchoolPrintHeader.propTypes = {
  school: PropTypes.object,
  docTitle: PropTypes.string,
  subTitle: PropTypes.string,
  rightSlot: PropTypes.node,
  compact: PropTypes.bool,
  showLogo: PropTypes.bool,
  showAffiliation: PropTypes.bool,
};
