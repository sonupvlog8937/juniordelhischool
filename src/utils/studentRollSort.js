/**
 * Numeric ordering for roll number strings (e.g. "1", "02", "12-A" -> first number run).
 * Blank / missing / "-" / "--" / "N/A" / "NA" roll numbers always sort to the bottom.
 */
const MISSING_ROLL_REGEX = /^(?:--?|n\/a|na)$/i;

const pickRawRollValue = (itemOrVal) => {
  if (itemOrVal === null || itemOrVal === undefined) return "";
  if (typeof itemOrVal !== "object") return itemOrVal;
  const candidates = [
    itemOrVal.rollNumber,
    itemOrVal.rollNo,
    itemOrVal.roll_number,
    itemOrVal.roll,
    itemOrVal.student?.rollNumber,
    itemOrVal.student?.rollNo,
    itemOrVal.student?.roll_number,
    itemOrVal.member?.roll_number,
    itemOrVal.applicant?.roll_number,
    itemOrVal.data?.rollNumber,
    itemOrVal.data?.rollNo,
  ];
  for (const c of candidates) {
    if (c !== null && c !== undefined && String(c).trim() !== "") {
      return c;
    }
  }
  return "";
};

export const extractRollMeta = (itemOrVal) => {
  const v = pickRawRollValue(itemOrVal);
  const raw = String(v ?? "").trim();
  if (!raw || MISSING_ROLL_REGEX.test(raw)) {
    return { rank: 2, num: Number.POSITIVE_INFINITY, raw: "" };
  }
  const m = raw.match(/\d+/);
  if (m) {
    const n = Number.parseFloat(m[0]);
    if (Number.isFinite(n)) {
      return { rank: 0, num: n, raw };
    }
  }
  return { rank: 1, num: Number.POSITIVE_INFINITY, raw };
};

export const compareRollValues = (valA, valB, dir = 1) => {
  const a = extractRollMeta(valA);
  const b = extractRollMeta(valB);
  if (a.rank !== b.rank) return a.rank - b.rank;
  if (a.rank === 0 && a.num !== b.num) return (a.num - b.num) * dir;
  if (a.raw !== b.raw) {
    return a.raw.localeCompare(b.raw, undefined, { numeric: true, sensitivity: "base" }) * dir;
  }
  return 0;
};

const pickAdmissionNo = (item) => {
  if (!item || typeof item !== "object") return "";
  return String(item.admissionNo ?? item.admNo ?? item.student?.admissionNo ?? "").trim();
};

const pickStudentName = (item) => {
  if (!item || typeof item !== "object") return "";
  const fullFirstLast = [item.firstName, item.lastName].filter(Boolean).join(" ").trim();
  const nestedFirstLast = [item.student?.firstName, item.student?.lastName].filter(Boolean).join(" ").trim();
  return String(
    item.name ||
    item.studentName ||
    fullFirstLast ||
    nestedFirstLast ||
    item.student?.name ||
    item.label ||
    ""
  ).trim();
};

const compareAdmissionNo = (a, b, dir = 1) => {
  const metaA = extractRollMeta(pickAdmissionNo(a));
  const metaB = extractRollMeta(pickAdmissionNo(b));
  if (metaA.rank !== metaB.rank) return metaA.rank - metaB.rank;
  if (metaA.rank === 0 && metaA.num !== metaB.num) return (metaA.num - metaB.num) * dir;
  if (metaA.raw !== metaB.raw) {
    return metaA.raw.localeCompare(metaB.raw, undefined, { numeric: true, sensitivity: "base" }) * dir;
  }
  return 0;
};

export const compareStudentsByRoll = (a, b, dir = 1) => {
  const rollCmp = compareRollValues(a, b, dir);
  if (rollCmp !== 0) return rollCmp;

  const admCmp = compareAdmissionNo(a, b, 1);
  if (admCmp !== 0) return admCmp;

  const nameA = pickStudentName(a).toLowerCase();
  const nameB = pickStudentName(b).toLowerCase();
  if (nameA !== nameB) return nameA.localeCompare(nameB);

  return String(a?._id ?? a?.id ?? "").localeCompare(String(b?._id ?? b?.id ?? ""));
};

export const sortStudentsByRoll = (list = [], dir = 1) => {
  if (!Array.isArray(list)) return [];
  return [...list].sort((a, b) => compareStudentsByRoll(a, b, dir));
};
