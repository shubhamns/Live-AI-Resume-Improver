import {
  exportResumeDocx,
  exportResumePdf,
  uploadResumeFile,
} from "../axios/resumeApi";
import { useAppDispatch, useAppSelector } from "./useRedux";
import {
  analyzeResumeThunk,
  clearError,
  deleteVersionThunk,
  fetchVersionsThunk,
  improveResumeThunk,
  loadVersionThunk,
  matchJobThunk,
  replaceImprovedLine,
  saveVersionThunk,
  selectResumeState,
  setError,
  setExporting,
  setUploadedResume,
  setUploading,
} from "../store/slices/resumeSlice";
import { getAxiosErrorMessage } from "../utils/apiError";
import { EXPORT_TITLE } from "../utils/constants";

const downloadBlob = (blob, filename) => {
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
};

export const useResumeActions = () => {
  const dispatch = useAppDispatch();
  const { resumeText } = useAppSelector(selectResumeState);

  return {
    handleAnalyze: () => dispatch(analyzeResumeThunk()),
    handleImprove: () => dispatch(improveResumeThunk()),
    handleMatchJob: () => dispatch(matchJobThunk()),
    handleSaveVersion: () => dispatch(saveVersionThunk()),
    handleFetchVersions: () => dispatch(fetchVersionsThunk()),
    handleLoadVersion: (versionId) => dispatch(loadVersionThunk(versionId)),
    handleDeleteVersion: (versionId) => dispatch(deleteVersionThunk(versionId)),
    handleReplaceLine: (payload) => dispatch(replaceImprovedLine(payload)),
    handleApplyBulletSuggestion: (item) =>
      dispatch(
        replaceImprovedLine({
          original: item.original,
          improved: item.improved,
          rationale: item.rationale,
          matchLine: item.original,
          clearFromDiff: false,
        }),
      ),
    handleUpload: async (file) => {
      const extension = file?.name?.split(".").pop()?.toLowerCase();
      if (!file || !["pdf", "docx"].includes(extension || "")) {
        const message = "Unsupported file type. Please upload a PDF or DOCX resume.";
        dispatch(setError(message));
        return { success: false, message };
      }

      dispatch(setUploading(true));
      dispatch(clearError());

      try {
        const data = await uploadResumeFile(file);
        dispatch(
          setUploadedResume({
            filename: data.filename,
            fileType: data.file_type,
            extractedText: data.extracted_text,
          }),
        );
        return { success: true, message: "" };
      } catch (error) {
        const message = getAxiosErrorMessage(error, "Resume extraction failed. Please try another file.");
        dispatch(setError(message));
        return { success: false, message };
      } finally {
        dispatch(setUploading(false));
      }
    },
    handleExport: async (type) => {
      if (!resumeText.trim()) {
        dispatch(setError("Add resume content before exporting."));
        return;
      }

      dispatch(setExporting(type));
      dispatch(clearError());

      try {
        const payload = {
          resume_text: resumeText,
          title: EXPORT_TITLE,
          filename: EXPORT_TITLE,
        };

        const response =
          type === "pdf"
            ? await exportResumePdf(payload)
            : await exportResumeDocx(payload);

        downloadBlob(response.data, `${EXPORT_TITLE}.${type}`);
      } catch (error) {
        dispatch(setError(getAxiosErrorMessage(error, `Unable to export ${type.toUpperCase()} right now.`)));
      } finally {
        dispatch(setExporting(""));
      }
    },
  };
};
