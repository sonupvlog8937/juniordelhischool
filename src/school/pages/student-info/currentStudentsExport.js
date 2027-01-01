import * as XLSX from 'xlsx';
import { getSchoolPrintHeaderCss, renderSchoolPrintHeaderHtml } from '../../../utils/schoolPrintHeader';

const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export const fmtDateDash = (v) => {
  if (!v) return '';
  const d = new Date(v);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n) => String(n).padStart(2, '0');
  return `${pad(d.getDate())}-${pad(d.getMonth() + 1)}-${d.getFullYear()}`;
};

export const fmtDateIso = (v) => {
  if (!v) return '-';
  const d = new Date(v);
  if (Number.isNaN(d.getTime())) return '-';
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

export const studentFullName = (s) => `${s?.firstName || ''} ${s?.lastName || ''}`.trim();
export const studentUsername = (s) => s?.username || s?.studentUser?.email?.split('@')[0] || '';
export const studentContact = (s) => s?.smsNumber || s?.mobileNumber || s?.whatsappNumber || '';
export const studentClassLabel = (s) => s?.class?.class_text || s?.class?.name || '';

export const ALL_EXCEL_COLUMNS = [
  { key: 'username', label: 'Username', group: 'Identity', get: (s) => studentUsername(s) },
  { key: 'admissionNo', label: 'Admission No.', group: 'Identity', get: (s) => s.admissionNo || '' },
  { key: 'admissionSession', label: 'Session', group: 'Identity', get: (s) => s.admissionSession || '' },
  { key: 'studentStatus', label: 'Student Status', group: 'Identity', get: (s) => s.studentStatus || s.status || '' },
  { key: 'registrationNo', label: 'Registration No.', group: 'Identity', get: (s) => s.registrationNo || '' },
  { key: 'ledgerFolioNo', label: 'Ledger Folio No.', group: 'Identity', get: (s) => s.ledgerFolioNo || '' },
  { key: 'biometricId', label: 'Biometric Id No.', group: 'Identity', get: (s) => s.biometricId || '' },
  { key: 'biometricShift', label: 'Biometric Shift', group: 'Identity', get: (s) => s.biometricShift || '' },
  { key: 'apaarId', label: 'Apaar ID', group: 'Govt IDs', get: (s) => s.apaarId || '' },
  { key: 'penNumber', label: 'PEN Number', group: 'Govt IDs', get: (s) => s.penNumber || '' },
  { key: 'aadharNumber', label: 'Aadhar Number', group: 'Govt IDs', get: (s) => s.aadharNumber || '' },
  { key: 'name', label: 'Student Name', group: 'Academic', get: (s) => studentFullName(s) },
  { key: 'class', label: 'Class', group: 'Academic', get: (s) => studentClassLabel(s) },
  { key: 'section', label: 'Section', group: 'Academic', get: (s) => s.section || '' },
  { key: 'rollNumber', label: 'Roll No.', group: 'Academic', get: (s) => s.rollNumber || '' },
  { key: 'studentType', label: 'Student Type', group: 'Academic', get: (s) => s.studentType || 'None' },
  { key: 'admissionDate', label: 'Date of Admission', group: 'Academic', get: (s) => fmtDateDash(s.admissionDate) },
  { key: 'fatherName', label: "Father's Name", group: 'Contact', get: (s) => s.fatherName || '' },
  { key: 'motherName', label: "Mother's Name", group: 'Contact', get: (s) => s.motherName || '' },
  { key: 'contact', label: 'Contact / SMS No.', group: 'Contact', get: (s) => studentContact(s) },
  { key: 'whatsappNumber', label: 'WhatsApp No.', group: 'Contact', get: (s) => s.whatsappNumber || '' },
  { key: 'otherNumber', label: 'Other Number', group: 'Contact', get: (s) => s.otherNumber || s.alternateMobileNumber || '' },
  { key: 'email', label: 'Email', group: 'Contact', get: (s) => s.email || '' },
  { key: 'gender', label: 'Gender', group: 'Personal', get: (s) => s.gender || '' },
  { key: 'dateOfBirth', label: 'Date of Birth', group: 'Personal', get: (s) => fmtDateDash(s.dateOfBirth) },
  { key: 'religion', label: 'Religion', group: 'Personal', get: (s) => s.religion || '' },
  { key: 'caste', label: 'Caste', group: 'Personal', get: (s) => s.caste || '' },
  { key: 'category', label: 'Category', group: 'Personal', get: (s) => s.category || '' },
  { key: 'house', label: 'House Name', group: 'Personal', get: (s) => s.house || '' },
  { key: 'bloodGroup', label: 'Blood Group', group: 'Personal', get: (s) => s.bloodGroup || '' },
  { key: 'nationality', label: 'Nationality', group: 'Personal', get: (s) => s.nationality || '' },
  { key: 'disability', label: 'Disability', group: 'Personal', get: (s) => s.disability || '' },
  { key: 'height', label: 'Height (cm)', group: 'Personal', get: (s) => s.height || '' },
  { key: 'weight', label: 'Weight (kg)', group: 'Personal', get: (s) => s.weight || '' },
  { key: 'modeOfTransport', label: 'Mode of Transport', group: 'Facilities', get: (s) => s.modeOfTransport || '' },
  { key: 'pickupPoint', label: 'Stoppage Name', group: 'Facilities', get: (s) => s.pickupPoint || '' },
  { key: 'hostelRoomType', label: 'Hostel Room Type', group: 'Facilities', get: (s) => s.hostelRoomType || '' },
  { key: 'address', label: 'Current Address', group: 'Address', get: (s) => s.address || '' },
  { key: 'permanentAddress', label: 'Permanent Address', group: 'Address', get: (s) => s.permanentAddress || '' },
  { key: 'city', label: 'City', group: 'Address', get: (s) => s.city || '' },
  { key: 'state', label: 'State', group: 'Address', get: (s) => s.state || '' },
  { key: 'pincode', label: 'PIN Code', group: 'Address', get: (s) => s.pincode || '' },
];

export const DEFAULT_EXPORT_KEYS = [
  'username', 'admissionNo', 'name', 'class', 'section', 'rollNumber', 'fatherName',
  'contact', 'studentType', 'biometricId', 'biometricShift',
];

export function exportStudentsExcel(students = [], selectedKeys = DEFAULT_EXPORT_KEYS, fileName = 'students-list.xlsx') {
  const cols = ALL_EXCEL_COLUMNS.filter((c) => selectedKeys.includes(c.key));
  const header = ['S.No', ...cols.map((c) => c.label)];
  const aoa = [
    header,
    ...students.map((s, idx) => [idx + 1, ...cols.map((c) => c.get(s))]),
  ];
  const ws = XLSX.utils.aoa_to_sheet(aoa);
  ws['!cols'] = [{ wch: 6 }, ...cols.map((c) => ({ wch: Math.max(14, c.label.length + 4) }))];
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Students');
  XLSX.writeFile(wb, fileName);
}

export function printStudentList(students = [], extraCols = {}, school = null) {
  const w = window.open('', '_blank', 'width=1100,height=740');
  if (!w) return false;

  const cols = [
    { label: 'S.No', val: (_, i) => i + 1 },
    { label: 'Username', val: (s) => studentUsername(s) || '-' },
    { label: 'Class', val: (s) => studentClassLabel(s) || '-' },
    { label: 'Sec', val: (s) => s.section || '-' },
    { label: 'Roll', val: (s) => s.rollNumber || '-' },
    { label: 'Name', val: (s) => studentFullName(s) || '-', left: true },
    { label: 'Father Name', val: (s) => s.fatherName || '-', left: true },
    { label: 'Contact No.', val: (s) => studentContact(s) || '-' },
    { label: 'Admission No.', val: (s) => s.admissionNo || '-' },
    ...(extraCols.biometric ? [
      { label: 'Biometric', val: (s) => s.biometricId || '-' },
      { label: 'Shift', val: (s) => s.biometricShift || '-' },
    ] : []),
    { label: 'Type', val: (s) => s.studentType || 'None' },
    ...(extraCols.dob ? [{ label: 'DOB', val: (s) => fmtDateDash(s.dateOfBirth) || '-' }] : []),
    ...(extraCols.doa ? [{ label: 'Admission Date', val: (s) => fmtDateDash(s.admissionDate) || '-' }] : []),
    ...(extraCols.address ? [{ label: 'Address', val: (s) => s.address || '-', left: true }] : []),
    ...(extraCols.pen ? [{ label: 'PEN No.', val: (s) => s.penNumber || '-' }] : []),
    ...(extraCols.apaar ? [{ label: 'Apaar ID', val: (s) => s.apaarId || '-' }] : []),
  ];

  const head = cols.map((c) => `<th>${esc(c.label)}</th>`).join('');
  const body = students.map((s, i) => `<tr>${cols.map((c) => `<td${c.left ? ' style="text-align:left"' : ''}>${esc(c.val(s, i))}</td>`).join('')}</tr>`).join('');

  w.document.write(`<!doctype html><html><head><title>Student List</title><style>
    @page{size:A4 landscape;margin:8mm}
    body{font-family:'Segoe UI',Arial,sans-serif;color:#0f172a;font-size:10px;margin:0;background:#fff}
    ${getSchoolPrintHeaderCss({ page: 'A4 landscape', margin: '8mm' })}
    .meta{display:flex;justify-content:space-between;margin-bottom:6px;font-size:10.5px;font-weight:700;color:#1e293b}
    table{width:100%;border-collapse:collapse;border:1.8px solid #334155}
    th,td{border:1.2px solid #475569;padding:4px 5px;text-align:center;word-break:break-word}
    th{background:#0B8A3E;color:#fff;font-size:9.5px;text-transform:uppercase;font-weight:700;letter-spacing:.25px}
    tr:nth-child(even){background:#f8fafc}
  </style></head><body>
    ${renderSchoolPrintHeaderHtml(school, { docTitle: 'Student List' })}
    <div class="meta"><span>Total Students: ${students.length}</span><span>Printed: ${esc(fmtDateDash(new Date()))}</span></div>
    <table><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table>
    <script>window.onload=function(){window.print();}</script>
  </body></html>`);
  w.document.close();
  return true;
}

/** Prints official Admission Details sheet(s) — 1 student per A4 page matching the ERP Admission Details PDF. */
export function printStudentProfiles(students = [], school = null, { showAffiliation = true } = {}) {
  const w = window.open('', '_blank', 'width=920,height=800');
  if (!w) return false;

  const pairRow = (l1, v1, l2, v2) => `
    <tr>
      <td class="lbl">${esc(l1)}</td><td class="sep">:</td><td class="val">${esc(v1 || '')}</td>
      <td class="lbl">${esc(l2)}</td><td class="sep">:</td><td class="val">${esc(v2 || '')}</td>
    </tr>`;

  const fullRow = (l, v) => `
    <tr>
      <td class="lbl">${esc(l)}</td><td class="sep">:</td><td class="val" colspan="4">${esc(v || '')}</td>
    </tr>`;

  const pages = students.map((s) => {
    const isRte = String(s.studentType || '').toUpperCase() === 'RTE';
    const photoHtml = s.photo ? `<img class="sph-stu-photo" src="${esc(s.photo)}" alt="Student" />` : '';
    return `<div class="page">
      ${renderSchoolPrintHeaderHtml(school, {
        rightHtml: photoHtml,
        docTitle: 'Admission Details',
        showAffiliation,
      })}

      <table class="info">
        ${pairRow('Session', s.admissionSession, 'Username', studentUsername(s))}
        ${pairRow("Student's Name", studentFullName(s), 'Religion', s.religion)}
        ${pairRow('Date of Birth', fmtDateDash(s.dateOfBirth), 'Category', s.category)}
        ${pairRow("Student's Aadhar No.", s.aadharNumber, 'Caste', s.caste)}
        ${pairRow('PEN Number', s.penNumber, 'Apaar No', s.apaarId)}
        ${pairRow('Class', studentClassLabel(s), 'Gender', s.gender)}
        ${pairRow('Section', s.section, 'House', s.house)}
        ${pairRow('Roll No.', s.rollNumber, 'Blood Group', s.bloodGroup)}
        ${pairRow('Admission No.', s.admissionNo, 'Height(cm)', s.height)}
        ${pairRow('Date of Admission', fmtDateDash(s.admissionDate), 'Weight(Kg)', s.weight)}
        ${pairRow('Student Type', s.studentType && s.studentType !== 'None' ? s.studentType : (isRte ? 'RTE' : ''), 'Disability', s.disability)}
        ${pairRow('Registration No.', s.registrationNo, 'Nationality', s.nationality || 'Indian')}
        ${pairRow('Mobile No.', studentContact(s), 'Transport', s.modeOfTransport || 'Self')}
        ${pairRow('Whatsapp No.', s.whatsappNumber, 'Email Id', s.email)}
        ${pairRow("Father's Name", s.fatherName, "Mother's Name", s.motherName)}
        ${pairRow('Biometric Id No.', s.biometricId, 'Biometric Shift', s.biometricShift)}
        ${pairRow('Ledger Folio No.', s.ledgerFolioNo, 'Stoppage Name', s.pickupPoint)}
        ${pairRow("Guardian's Name", s.guardianName, 'Hostel Room Type', s.hostelRoomType)}
        ${fullRow('Current Address', [s.address, s.city, s.state, s.pincode].filter(Boolean).join(', '))}
        ${fullRow('Permanent Address', s.permanentAddress || s.address)}
        ${fullRow('Additional Information', [s.additionalInfo, s.healthAllergies && `Allergies: ${s.healthAllergies}`, s.recentMedicalIssues && `Medical: ${s.recentMedicalIssues}`].filter(Boolean).join(' | '))}
      </table>

      <div class="sigs">
        <div class="sig-item"><div class="sig-line">Parent's Signature</div></div>
        <div class="sig-item"><div class="sig-line">Student's Signature</div></div>
        <div class="sig-item"><div class="sig-line">Authorized Signature<br/><span>(with Seal)</span></div></div>
      </div>
    </div>`;
  }).join('');

  w.document.write(`<!doctype html><html><head><title>Admission Details</title><style>
    @page{size:A4 portrait;margin:7mm}
    body{font-family:'Segoe UI',Arial,Helvetica,sans-serif;color:#111827;margin:0;background:#fff}
    ${getSchoolPrintHeaderCss({ page: 'A4 portrait', margin: '7mm' })}
    .page{width:100%;max-width:100%;box-sizing:border-box;page-break-after:always;page-break-inside:avoid;break-inside:avoid;border:2px solid #334155;border-top:4px solid #0B8A3E;border-radius:4px;padding:12px 14px 14px;margin:0 0 10px}
    .page:last-child{page-break-after:auto;margin-bottom:0}
    table.info{width:100%;table-layout:fixed;border-collapse:collapse;font-size:10.6px;margin-top:4px;border:1.8px solid #334155}
    table.info tr:nth-child(even){background:#f8fafc}
    table.info td{padding:4.6px 6px;vertical-align:top;border-bottom:1.1px solid #94a3b8;word-break:break-word;overflow-wrap:anywhere}
    table.info td:nth-child(4){border-left:1.2px solid #64748b}
    table.info td.lbl{width:21%;font-weight:700;color:#0f172a;white-space:normal}
    table.info td.sep{width:2%;font-weight:700;text-align:center;color:#64748b}
    table.info td.val{width:27%;color:#1e293b;font-weight:500}
    .sigs{display:flex;justify-content:space-between;gap:20px;margin-top:42px;font-size:11px;font-weight:700;text-align:center}
    .sig-item{flex:1;max-width:180px}
    .sig-line{border-top:1.5px solid #334155;padding-top:5px;color:#0f172a}
    .sigs span{font-weight:600;font-size:9.5px;color:#475569}
    @media print { .page{width:100% !important;max-width:100% !important;margin:0 0 8px !important;border:2px solid #334155 !important;border-top:4px solid #0B8A3E !important;} .page:last-child{margin-bottom:0 !important;} }
  </style></head><body>${pages}<script>window.onload=function(){window.print();}</script></body></html>`);
  w.document.close();
  return true;
}
