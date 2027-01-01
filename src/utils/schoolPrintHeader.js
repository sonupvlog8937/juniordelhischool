import store from '../state/store';
import { baseUrl } from '../environment';

export const PRINT_BRAND = {
  nameColor: '#0B8A3E',
  addressColor: '#DC2626',
  metaColor: '#334155',
  goldColor: '#F59E0B',
  borderColor: '#334155',
  stripeGradient:
    'linear-gradient(90deg, #0B8A3E 0%, #0B8A3E 62%, #F59E0B 62%, #F59E0B 76%, #DC2626 76%, #DC2626 100%)',
  nameRgb: [11, 138, 62],
  addressRgb: [220, 38, 38],
  goldRgb: [245, 158, 11],
};

export const escPrint = (v) =>
  String(v ?? '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  }[c]));

export function getSchoolWordmarkUrl(schoolName = '') {
  if (/junior\s+delhi\s+school/i.test(String(schoolName || ''))) {
    const origin = typeof window !== 'undefined' && window.location?.origin ? window.location.origin : '';
    return `${origin}/images/jds/logo-alt.jpg`;
  }
  return '';
}

export function resolveSchoolLogoUrl(rawLogo) {
  const val = String(rawLogo || '').trim();
  if (!val) return '';
  if (/^(https?:\/\/|data:image\/|blob:)/i.test(val)) return val;
  const serverRoot = String(baseUrl || '').replace(/\/api\/?$/, '');
  const cleaned = val.replace(/^\/+/, '').replace(/\\/g, '/');
  if (cleaned.startsWith('images/')) return `${serverRoot}/${cleaned}`;
  if (cleaned.startsWith('uploaded/')) return `${serverRoot}/images/${cleaned}`;
  return `${serverRoot}/images/uploaded/school/${cleaned}`;
}

export function resolvePrintSchool(explicitSchool = null) {
  let reduxSchool = null;
  try {
    reduxSchool = store?.getState?.()?.school?.data || null;
  } catch {
    reduxSchool = null;
  }

  let lsUser = null;
  try {
    const raw = typeof localStorage !== 'undefined' ? localStorage.getItem('user') : null;
    if (raw) lsUser = JSON.parse(raw);
  } catch {
    lsUser = null;
  }

  const exp = explicitSchool && typeof explicitSchool === 'object' ? explicitSchool : {};
  const rx = reduxSchool && typeof reduxSchool === 'object' ? reduxSchool : {};
  const ls = lsUser && typeof lsUser === 'object' ? lsUser : {};

  const name = String(
    exp.name ||
    exp.school_name ||
    exp.schoolName ||
    rx.school_name ||
    rx.name ||
    ls.school_name ||
    ls.schoolName ||
    ls.school?.school_name ||
    ls.school?.name ||
    'SCHOOL'
  ).trim();

  const rxFullAddress = [rx.address, rx.city, rx.state, rx.pincode].filter(Boolean).join(', ');
  const address = String(
    exp.schoolInfoAddress ||
    exp.address ||
    exp.schoolAddress ||
    rx.address ||
    rxFullAddress ||
    ls.schoolAddress ||
    ls.school?.address ||
    ''
  ).trim();

  const email = String(
    exp.email ||
    exp.schoolEmail ||
    rx.email ||
    ls.schoolEmail ||
    ls.school?.email ||
    ''
  ).trim();

  const phone = String(
    exp.phone ||
    exp.officeNo ||
    exp.helpNo ||
    exp.schoolPhone ||
    rx.phone ||
    rx.officeNo ||
    rx.helpNo ||
    ls.schoolPhone ||
    ls.school?.phone ||
    ''
  ).trim();

  const origin = typeof window !== 'undefined' && window.location?.origin ? window.location.origin : '';
  const rawLogoResolved = resolveSchoolLogoUrl(
    exp.logo ||
    exp.school_image ||
    exp.schoolImage ||
    rx.school_image ||
    rx.logo ||
    ls.school_image ||
    ls.school?.school_image ||
    ''
  );
  const logo = rawLogoResolved || (/junior\s+delhi\s+school/i.test(name) ? `${origin}/images/jds/logo-circle.jpg` : '');
  const wordmark = getSchoolWordmarkUrl(name);

  const affiliationNo = String(exp.affiliationNo || rx.affiliationNo || '').trim();
  const principalSignature = resolveSchoolLogoUrl(
    exp.principalSignature || rx.principalSignature || ''
  );
  const shortCode = String(
    exp.shortCode ||
    exp.shortName ||
    rx.shortName ||
    name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('')
  ).trim().toUpperCase();

  return { name, address, email, phone, logo, wordmark, affiliationNo, principalSignature, shortCode };
}

export function getSchoolPrintHeaderCss(options = {}) {
  const { page = '', margin = '8mm', thermal = false } = options || {};
  const isLandscape = /landscape/i.test(page);
  const isThermal = Boolean(thermal || /80mm/i.test(page));
  const pageRule = page ? `@page { size: ${page}; margin: ${margin}; }` : '';
  const landscapeTableRule = isLandscape
    ? `table { font-size: 9.8px !important; } th, td { padding: 4px 5px !important; }`
    : '';

  return `
    ${pageRule}
    *, *::before, *::after {
      box-sizing: border-box;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
    .sph-wrap { width: 100%; max-width: 100%; margin-bottom: 8px; }
    .sph-header {
      display: grid;
      grid-template-columns: 70px 1fr 70px;
      align-items: center;
      gap: 10px;
      width: 100%;
    }
    .sph-header.sph-compact {
      grid-template-columns: 56px 1fr 56px;
      gap: 8px;
    }
    .sph-logo-col {
      display: flex;
      align-items: center;
      justify-content: flex-start;
    }
    .sph-logo {
      width: 62px;
      height: 62px;
      object-fit: contain;
      border-radius: 50%;
      border: 2px solid #e2e8f0;
      background: #ffffff;
      padding: 2px;
      display: block;
    }
    .sph-compact .sph-logo {
      width: 50px;
      height: 50px;
    }
    .sph-logo-fallback {
      width: 60px;
      height: 60px;
      border-radius: 50%;
      border: 2px solid ${PRINT_BRAND.nameColor};
      background: #ecfdf5;
      color: ${PRINT_BRAND.nameColor} !important;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 900;
      font-size: 18px;
      letter-spacing: 0.5px;
    }
    .sph-compact .sph-logo-fallback {
      width: 46px;
      height: 46px;
      font-size: 14px;
    }
    .sph-center {
      text-align: center;
      min-width: 0;
    }
    .sph-wordmark {
      display: block;
      margin: 0 auto 3px;
      max-height: 52px;
      max-width: 100%;
      width: auto;
      object-fit: contain;
    }
    .sph-compact .sph-wordmark {
      max-height: 36px;
      margin-bottom: 2px;
    }
    .sph-thermal-wrap .sph-wordmark {
      max-height: 32px;
      margin-bottom: 2px;
    }
    .sph-name {
      margin: 0;
      font-size: 18.5px;
      font-weight: 900;
      color: ${PRINT_BRAND.nameColor} !important;
      letter-spacing: 0.5px;
      text-transform: uppercase;
      line-height: 1.18;
      word-break: break-word;
    }
    .sph-compact .sph-name {
      font-size: 14px;
      letter-spacing: 0.35px;
    }
    .sph-address {
      margin: 3px 0 0;
      font-size: 10.6px;
      font-weight: 700;
      color: ${PRINT_BRAND.addressColor} !important;
      letter-spacing: 0.2px;
      line-height: 1.32;
      word-break: break-word;
    }
    .sph-compact .sph-address {
      font-size: 9.2px;
      margin-top: 2px;
    }
    .sph-contact {
      margin: 2px 0 0;
      font-size: 9.8px;
      font-weight: 600;
      color: ${PRINT_BRAND.metaColor} !important;
      line-height: 1.35;
      word-break: break-word;
    }
    .sph-compact .sph-contact {
      font-size: 8.6px;
      margin-top: 2px;
    }
    .sph-right {
      display: flex;
      align-items: center;
      justify-content: flex-end;
    }
    .sph-right img.sph-stu-photo,
    .sph-stu-photo {
      width: 64px;
      height: 74px;
      object-fit: cover;
      border: 1.5px solid #cbd5e1;
      border-radius: 4px;
      background: #f8fafc;
      display: block;
    }
    .sph-compact .sph-stu-photo {
      width: 48px;
      height: 56px;
    }
    .sph-divider {
      height: 3px;
      width: 100%;
      background: ${PRINT_BRAND.stripeGradient} !important;
      border-radius: 2px;
      margin: 7px 0 8px;
    }
    .sph-compact .sph-divider {
      height: 2.5px;
      margin: 5px 0 6px;
    }
    .sph-doc-title-wrap {
      text-align: center;
      margin: 3px 0 8px;
    }
    .sph-doc-title {
      display: inline-block;
      font-size: 13px;
      font-weight: 800;
      color: #0f172a;
      text-transform: uppercase;
      letter-spacing: 0.55px;
      padding: 3px 14px;
      border-bottom: 2px solid ${PRINT_BRAND.nameColor};
      background: #f0fdf4 !important;
      border-radius: 3px 3px 0 0;
    }
    .sph-compact .sph-doc-title {
      font-size: 10.8px;
      padding: 2px 10px;
    }
    .sph-doc-subtitle {
      font-size: 10px;
      font-weight: 700;
      color: #334155;
      margin-top: 2px;
    }
    .sph-thermal-wrap {
      text-align: center;
      margin-bottom: 6px;
    }
    .sph-thermal-wrap .sph-logo {
      width: 44px;
      height: 44px;
      margin: 0 auto 4px;
    }
    .sph-thermal-wrap .sph-logo-fallback {
      width: 42px;
      height: 42px;
      font-size: 13px;
      margin: 0 auto 4px;
    }
    .sph-thermal-wrap .sph-name {
      font-size: 12.8px;
      letter-spacing: 0.3px;
    }
    .sph-thermal-wrap .sph-address {
      font-size: 8.8px;
      margin-top: 2px;
    }
    .sph-thermal-wrap .sph-contact {
      font-size: 8.4px;
      margin-top: 2px;
    }
    .sph-thermal-wrap .sph-divider {
      height: 2px;
      margin: 5px 0 6px;
    }
    @media print {
      html {
        width: 100% !important;
        max-width: 100% !important;
        margin: 0 !important;
        padding: 0 !important;
        background: #ffffff !important;
      }
      body {
        width: 100% !important;
        max-width: 100% !important;
        margin: 0 !important;
        padding: ${isThermal ? '1.5mm' : '2mm'} !important;
        overflow: visible !important;
        background: #ffffff !important;
        box-sizing: border-box !important;
      }
      body:not(:has(.page, .sheet, .box, .card, .card-box, .cert-frame, .dual-wrap, .inv-wrap, .thermal-page, .thermal)) {
        width: auto !important;
        margin: 2mm !important;
        padding: 3.5mm 4mm !important;
        border: 2px solid #334155 !important;
        border-top: 4px solid #0B8A3E !important;
        border-radius: 4px !important;
        box-decoration-break: clone;
        -webkit-box-decoration-break: clone;
      }
      table {
        width: 100% !important;
        max-width: 100% !important;
        border-collapse: collapse !important;
        border: 1.8px solid #334155 !important;
      }
      table:not(.info) th,
      table:not(.info) td {
        border: 1.2px solid #475569 !important;
        word-break: break-word;
        overflow-wrap: break-word;
      }
      table.info {
        border: 1.8px solid #334155 !important;
      }
      img { max-width: 100%; }
      ${landscapeTableRule}
    }
  `;
}

export function renderSchoolPrintHeaderHtml(explicitSchool = null, options = {}) {
  const {
    rightHtml = '',
    docTitle = '',
    subTitle = '',
    compact = false,
    thermal = false,
    showLogo = true,
    showAffiliation = false,
  } = options || {};

  const s = resolvePrintSchool(explicitSchool);
  const logoHtml = showLogo
    ? s.logo
      ? `<img class="sph-logo" src="${escPrint(s.logo)}" alt="Logo" />`
      : `<div class="sph-logo-fallback">${escPrint((s.shortCode || 'SC').slice(0, 2))}</div>`
    : '';

  const contactParts = [];
  if (showAffiliation && s.affiliationNo) contactParts.push(`Affiliation No: ${escPrint(s.affiliationNo)}`);
  if (s.email) contactParts.push(`Email: ${escPrint(s.email)}`);
  if (s.phone) contactParts.push(`Ph: ${escPrint(s.phone)}`);
  const contactLine = contactParts.join('  |  ');

  const titleHtml = docTitle
    ? `<div class="sph-doc-title-wrap">
         <div class="sph-doc-title">${escPrint(docTitle)}</div>
         ${subTitle ? `<div class="sph-doc-subtitle">${escPrint(subTitle)}</div>` : ''}
       </div>`
    : '';

  const titleBrandHtml = s.wordmark
    ? `<img class="sph-wordmark" src="${escPrint(s.wordmark)}" alt="${escPrint(s.name)}" />`
    : `<h1 class="sph-name">${escPrint(s.name)}</h1>`;

  if (thermal) {
    return `
      <div class="sph-thermal-wrap">
        ${logoHtml}
        ${titleBrandHtml}
        ${s.address ? `<div class="sph-address">${escPrint(s.address)}</div>` : ''}
        ${contactLine ? `<div class="sph-contact">${contactLine}</div>` : ''}
        <div class="sph-divider"></div>
        ${titleHtml}
      </div>
    `;
  }

  return `
    <div class="sph-wrap${compact ? ' sph-compact' : ''}">
      <div class="sph-header${compact ? ' sph-compact' : ''}">
        <div class="sph-logo-col">${logoHtml}</div>
        <div class="sph-center">
          ${titleBrandHtml}
          ${s.address ? `<div class="sph-address">${escPrint(s.address)}</div>` : ''}
          ${contactLine ? `<div class="sph-contact">${contactLine}</div>` : ''}
        </div>
        <div class="sph-right">${rightHtml || ''}</div>
      </div>
      <div class="sph-divider"></div>
      ${titleHtml}
    </div>
  `;
}
