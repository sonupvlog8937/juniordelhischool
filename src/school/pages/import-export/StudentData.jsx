import React, { useRef, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Link,
  Snackbar,
  Stack,
  Typography,
} from "@mui/material";
import * as XLSX from "xlsx";
import { useDispatch, useSelector } from "react-redux";
import { clearImportExportNotice, importStudentData } from "../../../state/importExportSlice";

const ACCENT = "#4f46e5";
const ACCENT_HOVER = "#4338ca";
const MAX_FILE_BYTES = 50 * 1024 * 1024; // 50MB

const SAMPLE_HEADERS = [
  // Admission & Identity
  "admission_no", "first_name", "last_name", "student_class", "section", "roll_no",
  "admission_session", "admission_date", "registration_no", "username", "student_status",
  "student_type", "apaar_id", "pen_number", "ledger_folio_no", "biometric_id", "biometric_shift",
  // Personal & Demographic
  "date_of_birth", "gender", "category", "religion", "caste", "nationality",
  "aadhar_no", "blood_group", "house_name", "height_cm", "weight_kg", "disability",
  // Parent & Contact
  "father_name", "mother_name", "guardian_name", "sms_number", "whatsapp_number",
  "other_number", "email",
  // Address
  "student_current_address", "student_permanent_address", "city", "state", "pincode",
  // Transport, Hostel & Health
  "mode_of_transport", "hostel_room_type", "health_allergies", "recent_medical_issues",
  "additional_info",
];

const SAMPLE_ROWS = [
  [
    "101", "Aarav", "Kumar", "Pre Nc", "A", "1",
    "2026-2027", "16-01-2026", "101", "PB101", "CURRENTLY STUDYING",
    "General", "123456789012", "PEN20260001", "LF-01", "1001", "Shift-1",
    "15-05-2020", "Male", "General", "Hindu", "Rajput", "Indian",
    "234567890123", "O+", "Blue", "108", "18", "None",
    "Rajesh Kumar", "Sunita Devi", "", "9876543210", "9876543210",
    "", "parent.aarav@example.com",
    "Main Road, Paibigha", "Main Road, Paibigha", "Gaya", "Bihar", "824206",
    "Bus", "", "None", "None", "",
  ],
  [
    "102", "Ananya", "Kumari", "LKG", "A", "2",
    "2026-2027", "18-01-2026", "102", "PB102", "CURRENTLY STUDYING",
    "General", "987654321098", "PEN20260002", "LF-02", "1002", "Shift-1",
    "22-08-2019", "Female", "OBC", "Hindu", "Yadav", "Indian",
    "345678901234", "B+", "Red", "112", "20", "None",
    "Manoj Kumar", "Priya Devi", "", "9123456789", "9123456789",
    "", "parent.ananya@example.com",
    "Station Road, Paibigha", "Station Road, Paibigha", "Gaya", "Bihar", "824206",
    "Self", "", "None", "None", "",
  ],
];

const TEXT_FORMAT_COLUMNS = new Set([
  "admission_no",
  "registration_no",
  "admission_date",
  "date_of_birth",
  "aadhar_no",
  "apaar_id",
  "pen_number",
  "sms_number",
  "whatsapp_number",
  "other_number",
  "pincode",
]);

const INSTRUCTION_ROWS = [
  ["Column Name", "Required", "Format / Allowed Values", "Example"],
  ["admission_no", "Yes", "Unique admission number (Text). Re-uploading same admission_no updates the record.", "101"],
  ["first_name", "Yes", "Student first name", "Aarav"],
  ["last_name", "No", "Student last name (leave blank if none, do not put 0)", "Kumar"],
  ["student_class", "Yes", "Class name (created automatically if not already present)", "Pre Nc"],
  ["section", "No", "Class section", "A"],
  ["roll_no", "No", "Roll number", "1"],
  ["admission_session", "No", "Academic session format YYYY-YYYY", "2026-2027"],
  ["admission_date", "No", "DD-MM-YYYY (Text recommended; Excel dates also supported)", "16-01-2026"],
  ["date_of_birth", "No", "DD-MM-YYYY (Text recommended; Excel dates also supported)", "15-05-2020"],
  ["registration_no", "No", "School registration number", "101"],
  ["username", "No", "Student portal/login username", "PB101"],
  ["student_status", "No", "CURRENTLY STUDYING, DROPOUT, or PASSOUT (default: CURRENTLY STUDYING)", "CURRENTLY STUDYING"],
  ["student_type", "No", "General, RTE, or None", "General"],
  ["apaar_id", "No", "12-digit APAAR ID (Text)", "123456789012"],
  ["pen_number", "No", "Permanent Education Number (PEN)", "PEN20260001"],
  ["ledger_folio_no", "No", "Ledger folio number", "LF-01"],
  ["biometric_id", "No", "Biometric device ID", "1001"],
  ["biometric_shift", "No", "Biometric shift name", "Shift-1"],
  ["gender", "No", "Male, Female, or Other", "Male"],
  ["category", "No", "General, OBC, SC, ST, EWS", "General"],
  ["religion", "No", "Student religion", "Hindu"],
  ["caste", "No", "Student caste", "Rajput"],
  ["nationality", "No", "Default: Indian", "Indian"],
  ["aadhar_no", "No", "12-digit Aadhar number (Text)", "234567890123"],
  ["blood_group", "No", "A+, A-, B+, B-, AB+, AB-, O+, O-", "O+"],
  ["house_name", "No", "School house name", "Blue"],
  ["height_cm", "No", "Height in cm", "108"],
  ["weight_kg", "No", "Weight in kg", "18"],
  ["disability", "No", "None or disability details", "None"],
  ["father_name", "No", "Father's full name", "Rajesh Kumar"],
  ["mother_name", "No", "Mother's full name", "Sunita Devi"],
  ["guardian_name", "No", "Guardian's full name (if applicable)", ""],
  ["sms_number", "No", "10-digit mobile number for SMS (Text)", "9876543210"],
  ["whatsapp_number", "No", "10-digit WhatsApp number (Text)", "9876543210"],
  ["other_number", "No", "Alternate 10-digit contact number (Text)", ""],
  ["email", "No", "Email address", "parent.aarav@example.com"],
  ["student_current_address", "No", "Current residential address", "Main Road, Paibigha"],
  ["student_permanent_address", "No", "Permanent residential address", "Main Road, Paibigha"],
  ["city", "No", "City / Town name", "Gaya"],
  ["state", "No", "State name", "Bihar"],
  ["pincode", "No", "6-digit postal code (Text)", "824206"],
  ["mode_of_transport", "No", "Self, Bus, Van, Auto (default: Self)", "Bus"],
  ["hostel_room_type", "No", "Hostel room type if availing hostel", ""],
  ["health_allergies", "No", "Known allergies or None", "None"],
  ["recent_medical_issues", "No", "Recent medical issues or None", "None"],
  ["additional_info", "No", "Any extra notes", ""],
];

const computeColumnWidths = (aoa, minW = 14, maxW = 42) => {
  const colCount = aoa[0]?.length || 0;
  return Array.from({ length: colCount }, (_, colIdx) => {
    let maxLen = minW;
    for (const row of aoa) {
      const len = String(row[colIdx] ?? "").length;
      if (len + 3 > maxLen) maxLen = len + 3;
    }
    return { wch: Math.min(maxLen, maxW) };
  });
};

const DATE_FIELD_KEYS = new Set([
  "admission_date",
  "date_of_birth",
  "date_of_leaving",
  "admissiondate",
  "dateofbirth",
]);

const formatUtcDateIfValid = (year, month, day) => {
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  const d = new Date(Date.UTC(year, month - 1, day));
  if (
    Number.isNaN(d.getTime()) ||
    d.getUTCFullYear() !== year ||
    d.getUTCMonth() !== month - 1 ||
    d.getUTCDate() !== day
  ) {
    return null;
  }
  return `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
};

const normalizeExcelDate = (val) => {
  if (val === null || val === undefined || val === "") return "";

  if (typeof val === "number" && Number.isFinite(val) && val >= 1 && val < 2958466) {
    const parsed = XLSX.SSF.parse_date_code(val);
    if (parsed && parsed.y && parsed.m && parsed.d) {
      return `${String(parsed.y).padStart(4, "0")}-${String(parsed.m).padStart(2, "0")}-${String(parsed.d).padStart(2, "0")}`;
    }
    return val;
  }

  if (typeof val === "string") {
    const str = val.trim();
    if (!str) return "";

    if (/^\d+(\.\d+)?$/.test(str)) {
      const num = Number(str);
      if (Number.isFinite(num) && num >= 1 && num < 2958466) {
        const parsed = XLSX.SSF.parse_date_code(num);
        if (parsed && parsed.y && parsed.m && parsed.d) {
          return `${String(parsed.y).padStart(4, "0")}-${String(parsed.m).padStart(2, "0")}-${String(parsed.d).padStart(2, "0")}`;
        }
      }
      return val;
    }

    const dmy = str.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})$/);
    if (dmy) {
      let day = Number(dmy[1]);
      let month = Number(dmy[2]);
      const year = Number(dmy[3]);
      if (month > 12 && day <= 12) {
        [day, month] = [month, day];
      }
      return formatUtcDateIfValid(year, month, day) || val;
    }

    const ymd = str.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})$/);
    if (ymd) {
      const year = Number(ymd[1]);
      const month = Number(ymd[2]);
      const day = Number(ymd[3]);
      return formatUtcDateIfValid(year, month, day) || val;
    }
  }

  return val;
};

export default function StudentData() {
  const dispatch = useDispatch();
  const fileInputRef = useRef(null);
  const { saving = false, importResult = null, error = null, success = null } = useSelector(
    (state) => state.importExport || {}
  );

  const [selectedFile, setSelectedFile] = useState(null);
  const [localError, setLocalError] = useState("");

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];
    setLocalError("");
    if (!file) {
      setSelectedFile(null);
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      setLocalError("File size exceeds maximum limit of 50MB.");
      setSelectedFile(null);
      event.target.value = "";
      return;
    }
    setSelectedFile(file);
  };

  const handleDownloadSample = (e) => {
    e.preventDefault();
    const sheetData = [SAMPLE_HEADERS, ...SAMPLE_ROWS];
    const worksheet = XLSX.utils.aoa_to_sheet(sheetData);
    worksheet["!cols"] = computeColumnWidths(sheetData);
    worksheet["!rows"] = [{ hpt: 24 }, ...SAMPLE_ROWS.map(() => ({ hpt: 20 }))];
    if (worksheet["!ref"]) {
      worksheet["!autofilter"] = { ref: worksheet["!ref"] };
    }

    SAMPLE_HEADERS.forEach((header, colIdx) => {
      if (!TEXT_FORMAT_COLUMNS.has(header)) return;
      for (let rowIdx = 1; rowIdx <= SAMPLE_ROWS.length; rowIdx += 1) {
        const addr = XLSX.utils.encode_cell({ r: rowIdx, c: colIdx });
        const existing = worksheet[addr];
        if (existing) {
          existing.t = "s";
          existing.v = String(existing.v ?? "");
          existing.z = "@";
        }
      }
    });

    const instructionsSheet = XLSX.utils.aoa_to_sheet(INSTRUCTION_ROWS);
    instructionsSheet["!cols"] = computeColumnWidths(INSTRUCTION_ROWS, 16, 68);
    instructionsSheet["!rows"] = [{ hpt: 24 }, ...INSTRUCTION_ROWS.slice(1).map(() => ({ hpt: 19 }))];
    if (instructionsSheet["!ref"]) {
      instructionsSheet["!autofilter"] = { ref: instructionsSheet["!ref"] };
    }

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Students");
    XLSX.utils.book_append_sheet(workbook, instructionsSheet, "Instructions");
    XLSX.writeFile(workbook, "student_data_sample.xlsx");
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      setLocalError("Please choose an Excel/CSV file first.");
      return;
    }
    setLocalError("");

    try {
      console.log("Reading file:", selectedFile.name, selectedFile.type, selectedFile.size);
      const buffer = await selectedFile.arrayBuffer();
      console.log("File buffer read successfully, size:", buffer.byteLength);
      
      const workbook = XLSX.read(buffer, { type: "array" });
      const firstSheet = workbook.SheetNames[0];
      if (!firstSheet) {
        setLocalError("The selected file contains no sheets.");
        return;
      }

      const rawRows = XLSX.utils.sheet_to_json(workbook.Sheets[firstSheet], { defval: "" });
      const nonEmptyRows = rawRows.filter((row) =>
        Object.values(row || {}).some((val) => val !== null && val !== undefined && String(val).trim() !== "")
      );
      const rows = nonEmptyRows.map((row) => {
        const normalized = {};
        for (const [key, value] of Object.entries(row || {})) {
          const trimmedKey = String(key || "").trim();
          if (!trimmedKey) continue;
          const snakeKey = trimmedKey.toLowerCase().replace(/[\s-]+/g, "_");
          normalized[trimmedKey] = DATE_FIELD_KEYS.has(snakeKey) ? normalizeExcelDate(value) : value;
        }
        return normalized;
      });
      console.log("Parsed rows from Excel:", rows.length, "rows");
      console.log("First row sample:", rows[0]);
      
      if (!rows.length) {
        setLocalError("No student rows found in the selected file.");
        return;
      }

      console.log("Dispatching importStudentData with", rows.length, "rows");
      const result = await dispatch(
        importStudentData({
          fileName: selectedFile.name,
          rows,
        })
      );

      console.log("Import result:", result);
      
      if (!result.error) {
        setSelectedFile(null);
        if (fileInputRef.current) fileInputRef.current.value = "";
      }
    } catch (err) {
      console.error("Error during file upload:", err);
      setLocalError(err?.message || "Unable to read the selected file.");
    }
  };

  return (
    <Box sx={{ p: { xs: 2, md: 3 }, background: "linear-gradient(160deg, #eef2ff 0%, #f8fafc 45%, #fff7ed 100%)", minHeight: "calc(100vh - 64px)" }}>
      <Card
        elevation={0}
        sx={{
          borderRadius: "4px",
          borderTop: "3px solid #4f46e5",
          maxWidth: 760,
          mx: "auto",
          border: "1px solid #e5e7eb",
          boxShadow: "0 4px 14px rgba(15, 23, 42, 0.07)",
          backgroundColor: "#ffffff",
        }}
      >
        <CardContent sx={{ p: { xs: 2.5, md: 3 } }}>
          <Typography
            sx={{ fontSize: "13px", fontWeight: 700, color: "#4338ca", background: "#eef2ff", borderLeft: "4px solid #db2777", borderRadius: "3px", px: 1.25, py: 0.75, mb: 1.5 }}
          >
            Upload Student
          </Typography>

          <Stack direction={{ xs: "column", sm: "row" }} spacing={1} sx={{ mb: 1.5 }}>
            {[
              ["1. Download the sample", "#eff6ff", "#1d4ed8"],
              ["2. Fill in your data", "#fff7ed", "#c2410c"],
              ["3. Choose the file and upload", "#ecfdf5", "#047857"],
            ].map(([text, bg, color]) => (
              <Box key={text} sx={{ flex: 1, fontSize: "12px", fontWeight: 600, textAlign: "center", p: 0.75, borderRadius: "3px", backgroundColor: bg, color }}>
                {text}
              </Box>
            ))}
          </Stack>

          <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} alignItems={{ xs: "stretch", sm: "center" }}>
            <Box
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                const file = e.dataTransfer.files?.[0];
                if (!file) return;
                if (!/\.(xlsx|xls|csv)$/i.test(file.name)) {
                  setLocalError("Please drop an Excel or CSV file.");
                  return;
                }
                handleFileChange({ target: { files: [file], value: "" } });
              }}
              sx={{
                flex: 1,
                transition: "all .2s ease",
                "&:hover": { borderColor: "#4f46e5", backgroundColor: "#eef2ff" },
                display: "flex",
                alignItems: "center",
                border: "2px dashed #4f46e566",
                borderRadius: "4px",
                px: 1,
                py: 1,
                minWidth: { xs: "100%", sm: 290 },
                backgroundColor: "#ffffff",
              }}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".xlsx,.xls,.csv"
                hidden
                onChange={handleFileChange}
              />
              <Button
                variant="outlined"
                size="small"
                onClick={() => fileInputRef.current?.click()}
                sx={{
                  textTransform: "none",
                  fontSize: "12px",
                  color: "#4338ca",
                  backgroundColor: "#eef2ff",
                  borderColor: "#4f46e5",
                  flexShrink: 0,
                  borderRadius: "3px",
                  py: 0.25,
                  px: 1.25,
                  mr: 1.25,
                  minWidth: "auto",
                  "&:hover": { backgroundColor: "#fff", borderColor: "#4338ca" },
                }}
              >
                Choose File
              </Button>
              <Typography
                sx={{
                  fontSize: "12.5px",
                  color: selectedFile ? "#1e293b" : "#64748b",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
              >
                {selectedFile ? selectedFile.name : "Drop file here or choose"}
              </Typography>
            </Box>

            <Button
              variant="contained"
              onClick={handleUpload}
              disabled={saving}
              sx={{
                background: `linear-gradient(90deg, ${ACCENT}, #db2777)`,
                color: "#fff",
                transition: "all .2s ease",
                "&:hover": { backgroundColor: ACCENT_HOVER, transform: "translateY(-1px)" },
                "&.Mui-disabled": { opacity: 0.55, color: "#fff" },
                textTransform: "none",
                fontWeight: 500,
                fontSize: "12px",
                borderRadius: "4px",
                px: 2.5,
                height: 35,
                boxShadow: "none",
              }}
            >
              {saving ? "Uploading..." : "Upload"}
            </Button>
          </Stack>

          <Typography sx={{ fontSize: "11.5px", color: "#64748b", mt: 0.75, mb: 1.25 }}>
            Max file size: 50MB
          </Typography>

          <Link
            href="#download-sample"
            underline="hover"
            onClick={handleDownloadSample}
            sx={{
              display: "inline-block",
              fontSize: "12px",
              color: "#1d4ed8",
              backgroundColor: "#eff6ff",
              border: "1px solid #bfdbfe",
              borderRadius: "3px",
              px: 1.25,
              py: 0.5,
              cursor: "pointer",
              fontWeight: 600,
            }}
          >
            Download Sample
          </Link>

          <Box
            sx={{
              mt: 1.5,
              p: 1.25,
              borderRadius: "4px",
              backgroundColor: "#f8fafc",
              border: "1px solid #e2e8f0",
            }}
          >
            <Typography sx={{ fontSize: "11.5px", color: "#334155", lineHeight: 1.55 }}>
              <strong>Required columns:</strong> <code>admission_no</code>, <code>first_name</code>, <code>student_class</code>
              {" · "}
              <strong>Date format:</strong> <code>DD-MM-YYYY</code> (e.g. <code>16-01-2026</code>)
              <br />
              Sample file includes a clean <strong>Students</strong> sheet and an <strong>Instructions</strong> sheet with column formats.
            </Typography>
          </Box>

          {localError && (
            <Alert severity="error" sx={{ mt: 2, fontSize: "12.5px", borderRadius: "4px" }}>
              {localError}
            </Alert>
          )}

          {importResult && (
            <Alert severity="success" sx={{ mt: 2, fontSize: "12.5px", borderRadius: "4px" }}>
              {`Imported: ${importResult.importedCount || 0}, Updated: ${importResult.updatedCount || 0}, Skipped: ${importResult.skippedCount || 0}`}
              {importResult.errors?.length > 0 && (
                <Box component="ul" sx={{ m: 0, mt: 1, pl: 2.5, fontSize: "12px" }}>
                  {importResult.errors.map((errMsg, idx) => (
                    <li key={idx}>{errMsg}</li>
                  ))}
                </Box>
              )}
            </Alert>
          )}
        </CardContent>
      </Card>

      {/* Notifications */}
      <Snackbar
        open={Boolean(error)}
        autoHideDuration={4000}
        onClose={() => dispatch(clearImportExportNotice())}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert
          severity="error"
          onClose={() => dispatch(clearImportExportNotice())}
          variant="filled"
        >
          {error}
        </Alert>
      </Snackbar>

      <Snackbar
        open={Boolean(success)}
        autoHideDuration={3000}
        onClose={() => dispatch(clearImportExportNotice())}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert
          severity="success"
          onClose={() => dispatch(clearImportExportNotice())}
          variant="filled"
        >
          {success}
        </Alert>
      </Snackbar>
    </Box>
  );
}