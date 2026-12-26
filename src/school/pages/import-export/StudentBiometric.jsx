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
import { clearImportExportNotice, importStudentBiometric } from "../../../state/importExportSlice";

const ACCENT = "#0d9488";
const ACCENT_HOVER = "#0f766e";
const MAX_FILE_BYTES = 50 * 1024 * 1024; // 50MB

const SAMPLE_HEADERS = ["username", "biometric_id", "biometric_shift"];
const SAMPLE_ROWS = [
  ["PB001", "1001", "Shift-1"],
  ["PB002", "1002", "Shift-2"],
  ["PB003", "1003", "Shift-1"],
  ["PB004", "1004", "Shift-1"],
  ["PB005", "1005", "Shift-2"],
];

const INSTRUCTION_ROWS = [
  ["Column Name", "Required", "Format / Allowed Values", "Example"],
  ["username", "Yes", "Existing student username in the school", "PB001"],
  ["biometric_id", "Yes", "Biometric device user ID (Text)", "1001"],
  ["biometric_shift", "No", "Shift name assigned to the student", "Shift-1"],
];

const computeColumnWidths = (aoa, minW = 16, maxW = 54) => {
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

export default function StudentBiometric() {
  const dispatch = useDispatch();
  const fileInputRef = useRef(null);
  const { saving = false, biometricResult = null, error = null, success = null } = useSelector(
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

    for (let rowIdx = 1; rowIdx <= SAMPLE_ROWS.length; rowIdx += 1) {
      const addr = XLSX.utils.encode_cell({ r: rowIdx, c: 1 });
      const existing = worksheet[addr];
      if (existing) {
        existing.t = "s";
        existing.v = String(existing.v ?? "");
        existing.z = "@";
      }
    }

    const instructionsSheet = XLSX.utils.aoa_to_sheet(INSTRUCTION_ROWS);
    instructionsSheet["!cols"] = computeColumnWidths(INSTRUCTION_ROWS);
    instructionsSheet["!rows"] = [{ hpt: 24 }, ...INSTRUCTION_ROWS.slice(1).map(() => ({ hpt: 19 }))];
    if (instructionsSheet["!ref"]) {
      instructionsSheet["!autofilter"] = { ref: instructionsSheet["!ref"] };
    }

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Biometric");
    XLSX.utils.book_append_sheet(workbook, instructionsSheet, "Instructions");
    XLSX.writeFile(workbook, "student_biometric_sample.xlsx");
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      setLocalError("Please choose an Excel/CSV file first.");
      return;
    }
    setLocalError("");

    try {
      const buffer = await selectedFile.arrayBuffer();
      const workbook = XLSX.read(buffer, { type: "array" });
      const firstSheet = workbook.SheetNames[0];
      if (!firstSheet) {
        setLocalError("The selected file contains no sheets.");
        return;
      }

      const rawRows = XLSX.utils.sheet_to_json(workbook.Sheets[firstSheet], { defval: "" });
      const rows = rawRows.filter((row) =>
        Object.values(row || {}).some((val) => val !== null && val !== undefined && String(val).trim() !== "")
      );
      if (!rows.length) {
        setLocalError("No biometric rows found in the selected file.");
        return;
      }

      const result = await dispatch(
        importStudentBiometric({
          fileName: selectedFile.name,
          rows,
        })
      );

      if (!result.error) {
        setSelectedFile(null);
        if (fileInputRef.current) fileInputRef.current.value = "";
      }
    } catch (err) {
      setLocalError(err?.message || "Unable to read the selected file.");
    }
  };

  return (
    <Box sx={{ p: { xs: 2, md: 3 }, background: "linear-gradient(160deg, #f0fdfa 0%, #f8fafc 45%, #fff7ed 100%)", minHeight: "calc(100vh - 64px)" }}>
      <Card
        elevation={0}
        sx={{
          borderRadius: "4px",
          borderTop: "3px solid #0d9488",
          maxWidth: 760,
          mx: "auto",
          border: "1px solid #e5e7eb",
          boxShadow: "0 4px 14px rgba(15, 23, 42, 0.07)",
          backgroundColor: "#ffffff",
        }}
      >
        <CardContent sx={{ p: { xs: 2.5, md: 3 } }}>
          <Typography
            sx={{ fontSize: "13px", fontWeight: 700, color: "#0f766e", background: "#f0fdfa", borderLeft: "4px solid #2563eb", borderRadius: "3px", px: 1.25, py: 0.75, mb: 1.5 }}
          >
            Upload Student Biometric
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
                "&:hover": { borderColor: "#0d9488", backgroundColor: "#f0fdfa" },
                display: "flex",
                alignItems: "center",
                border: "2px dashed #0d948866",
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
                  color: "#0f766e",
                  backgroundColor: "#f0fdfa",
                  borderColor: "#0d9488",
                  flexShrink: 0,
                  borderRadius: "3px",
                  py: 0.25,
                  px: 1.25,
                  mr: 1.25,
                  minWidth: "auto",
                  "&:hover": { backgroundColor: "#fff", borderColor: "#0f766e" },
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
                background: `linear-gradient(90deg, ${ACCENT}, #2563eb)`,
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

          {localError && (
            <Alert severity="error" sx={{ mt: 2, fontSize: "12.5px", borderRadius: "4px" }}>
              {localError}
            </Alert>
          )}

          {biometricResult && (
            <Alert severity="success" sx={{ mt: 2, fontSize: "12.5px", borderRadius: "4px" }}>
              {`Updated: ${biometricResult.updatedCount || 0}, Skipped: ${biometricResult.skippedCount || 0}`}
              {biometricResult.errors?.length > 0 && (
                <Box component="ul" sx={{ m: 0, mt: 1, pl: 2.5, fontSize: "12px" }}>
                  {biometricResult.errors.map((errMsg, idx) => (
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