import store from '../state/store';
import { baseUrl } from '../environment';

export const PRINT_BRAND = {
  nameColor: '#0B8A3E',
  addressColor: '#DC2626',
  metaColor: '#334155',
  goldColor: '#F59E0B',
  borderColor: '#CBD5E1',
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

  const logo = resolveSchoolLogoUrl(
    exp.logo ||
    exp.school_image ||
    exp.schoolImage ||
    rx.school_image ||
    rx.logo ||
    ls.school_image ||
    ls.school?.school_image ||
    ''
  );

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

  return { name, address, email, phone, logo, affiliationNo, principalSignature, shortCode };
}

export function getSchoolPrintHeaderCss() {
  return `
    * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
    .sph-wrap { width: 100%; margin-bottom: 10px; }
    .sph-header {
      display: grid;
      grid-template-columns: 78px 1fr 78px;
      align-items: center;
      gap: 12px;
      width: 100%;
    }
    .sph-header.sph-compact {
      grid-template-columns: 58px 1fr 58px;
      gap: 8px;
    }
    .sph-logo-col {
      display: flex;
      align-items: center;
      justify-content: flex-start;
    }
    .sph-logo {
      width: 70px;
      height: 70px;
      object-fit: contain;
      border-radius: 50%;
      border: 2px solid #e2e8f0;
      background: #ffffff;
      padding: 2px;
      display: block;
    }
    .sph-compact .sph-logo {
      width: 52px;
      height: 52px;
    }
    .sph-logo-fallback {
      width: 66px;
      height: 66px;
      border-radius: 50%;
      border: 2px solid ${PRINT_BRAND.nameColor};
      background: #ecfdf5;
      color: ${PRINT_BRAND.nameColor} !important;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 900;
      font-size: 19px;
      letter-spacing: 0.5px;
    }
    .sph-compact .sph-logo-fallback {
      width: 48px;
      height: 48px;
      font-size: 14px;
    }
    .sph-center {
      text-align: center;
      min-width: 0;
    }
    .sph-name {
      margin: 0;
      font-size: 20px;
      font-weight: 900;
      color: ${PRINT_BRAND.nameColor} !important;
      letter-spacing: 0.6px;
      text-transform: uppercase;
      line-height: 1.18;
    }
    .sph-compact .sph-name {
      font-size: 14.5px;
      letter-spacing: 0.4px;
    }
    .sph-address {
      margin: 3px 0 0;
      font-size: 11.2px;
      font-weight: 700;
      color: ${PRINT_BRAND.addressColor} !important;
      letter-spacing: 0.25px;
      line-height: 1.35;
    }
    .sph-compact .sph-address {
      font-size: 9.5px;
      margin-top: 2px;
    }
    .sph-contact {
      margin: 3px 0 0;
      font-size: 10.2px;
      font-weight: 600;
      color: ${PRINT_BRAND.metaColor} !important;
      line-height: 1.4;
    }
    .sph-compact .sph-contact {
      font-size: 8.8px;
      margin-top: 2px;
    }
    .sph-right {
      display: flex;
      align-items: center;
      justify-content: flex-end;
    }
    .sph-right img.sph-stu-photo,
    .sph-stu-photo {
      width: 68px;
      height: 78px;
      object-fit: cover;
      border: 1.5px solid #cbd5e1;
      border-radius: 4px;
      background: #f8fafc;
      display: block;
    }
    .sph-compact .sph-stu-photo {
      width: 50px;
      height: 58px;
    }
    .sph-divider {
      height: 3px;
      width: 100%;
      background: ${PRINT_BRAND.stripeGradient} !important;
      border-radius: 2px;
      margin: 9px 0 10px;
    }
    .sph-compact .sph-divider {
      height: 2.5px;
      margin: 6px 0 7px;
    }
    .sph-doc-title-wrap {
      text-align: center;
      margin: 4px 0 10px;
    }
    .sph-doc-title {
      display: inline-block;
      font-size: 13.5px;
      font-weight: 800;
      color: #0f172a;
      text-transform: uppercase;
      letter-spacing: 0.6px;
      padding: 3px 14px;
      border-bottom: 2px solid ${PRINT_BRAND.nameColor};
      background: #f0fdf4 !important;
      border-radius: 3px 3px 0 0;
    }
    .sph-compact .sph-doc-title {
      font-size: 11px;
      padding: 2px 10px;
    }
    .sph-doc-subtitle {
      font-size: 10.5px;
      font-weight: 700;
      color: #334155;
      margin-top: 3px;
    }
    .sph-thermal-wrap {
      text-align: center;
      margin-bottom: 6px;
    }
    .sph-thermal-wrap .sph-logo {
      width: 46px;
      height: 46px;
      margin: 0 auto 4px;
    }
    .sph-thermal-wrap .sph-logo-fallback {
      width: 44px;
      height: 44px;
      font-size: 13px;
      margin: 0 auto 4px;
    }
    .sph-thermal-wrap .sph-name {
      font-size: 13px;
      letter-spacing: 0.35px;
    }
    .sph-thermal-wrap .sph-address {
      font-size: 9px;
      margin-top: 2px;
    }
    .sph-thermal-wrap .sph-contact {
      font-size: 8.5px;
      margin-top: 2px;
    }
    .sph-thermal-wrap .sph-divider {
      height: 2px;
      margin: 5px 0 6px;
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

  if (thermal) {
    return `
      <div class="sph-thermal-wrap">
        ${logoHtml}
        <h1 class="sph-name">${escPrint(s.name)}</h1>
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
          <h1 class="sph-name">${escPrint(s.name)}</h1>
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
