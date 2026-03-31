import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import {
  analyzeResume,
  deleteResumeVersion,
  fetchResumeVersionById,
  fetchResumeVersions,
  improveResumeLine,
  matchJobDescription,
  saveResumeVersion,
} from "../../axios/resumeApi";
import { getAxiosErrorMessage } from "../../utils/apiError";
import { starterResume, starterRole } from "../../utils/constants";

const getErrorMessage = (error, fallbackMessage) => getAxiosErrorMessage(error, fallbackMessage);

export const analyzeResumeThunk = createAsyncThunk(
  "resume/analyze",
  async (_, { getState, rejectWithValue }) => {
    const { resumeText, jobRole } = getState().resume;

    try {
      return await analyzeResume({
        resume_text: resumeText,
        job_role: jobRole,
      });
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, "Unable to analyze the resume right now."));
    }
  },
);

export const improveResumeThunk = createAsyncThunk(
  "resume/improve",
  async (_, { getState, rejectWithValue }) => {
    const { selectedLines, resumeText, jobRole } = getState().resume;

    if (!selectedLines.length) {
      return rejectWithValue("Select one or more resume lines before requesting an improvement.");
    }

    try {
      return await Promise.all(
        selectedLines.map((line) =>
          improveResumeLine({
            selected_line: line,
            resume_context: resumeText,
            job_role: jobRole,
          }),
        ),
      );
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, "Unable to improve the selected lines right now."));
    }
  },
);

export const matchJobThunk = createAsyncThunk(
  "resume/matchJob",
  async (_, { getState, rejectWithValue }) => {
    const { resumeText, jobRole, jobDescription } = getState().resume;

    if (!jobDescription.trim()) {
      return rejectWithValue("Paste a job description before running job matching.");
    }
    if (resumeText.trim().length < 30) {
      return rejectWithValue("Resume text must be at least 30 characters for job matching.");
    }
    if (jobDescription.trim().length < 30) {
      return rejectWithValue("Job description must be at least 30 characters for matching.");
    }

    try {
      return await matchJobDescription({
        resume_text: resumeText,
        job_description: jobDescription,
        job_role: jobRole,
      });
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, "Unable to match the resume to the job description right now."));
    }
  },
);

export const saveVersionThunk = createAsyncThunk(
  "resume/saveVersion",
  async (_, { getState, rejectWithValue }) => {
    const { resumeText, jobRole, jobDescription, analysis } = getState().resume;
    const title = `${jobRole || "Resume"} Snapshot`;

    try {
      return await saveResumeVersion({
        title,
        resume_text: resumeText,
        job_role: jobRole,
        job_description: jobDescription,
        analysis_snapshot: analysis,
      });
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, "Unable to save this resume version right now."));
    }
  },
);

export const fetchVersionsThunk = createAsyncThunk(
  "resume/fetchVersions",
  async (_, { rejectWithValue }) => {
    try {
      return await fetchResumeVersions();
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, "Unable to load resume versions right now."));
    }
  },
);

export const loadVersionThunk = createAsyncThunk(
  "resume/loadVersion",
  async (versionId, { rejectWithValue }) => {
    try {
      return await fetchResumeVersionById(versionId);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, "Unable to load the selected version right now."));
    }
  },
);

export const deleteVersionThunk = createAsyncThunk(
  "resume/deleteVersion",
  async (versionId, { rejectWithValue }) => {
    try {
      await deleteResumeVersion(versionId);
      return versionId;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, "Unable to delete this version right now."));
    }
  },
);

const resumeSlice = createSlice({
  name: "resume",
  initialState: {
    resumeText: starterResume,
    jobRole: starterRole,
    jobDescription: "",
    analysis: null,
    matchResult: null,
    selectedLines: [],
    improvedLines: [],
    versions: [],
    loading: false,
    improving: false,
    uploading: false,
    matching: false,
    savingVersion: false,
    deletingVersionId: null,
    loadingVersions: false,
    exporting: "",
    uploadedFileName: "",
    uploadedFileType: "",
    error: "",
    replaceNotice: null,
    versionSaveNotice: null,
    versionDeleteNotice: null,
  },
  reducers: {
    setResumeText(state, action) {
      state.resumeText = action.payload;
    },
    setJobRole(state, action) {
      state.jobRole = action.payload;
    },
    setJobDescription(state, action) {
      state.jobDescription = action.payload;
    },
    toggleSelectedLine(state, action) {
      const line = action.payload;
      if (state.selectedLines.includes(line)) {
        state.selectedLines = state.selectedLines.filter((item) => item !== line);
      } else {
        state.selectedLines.push(line);
      }
    },
    setUploading(state, action) {
      state.uploading = action.payload;
    },
    setUploadedResume(state, action) {
      state.resumeText = action.payload.extractedText;
      state.uploadedFileName = action.payload.filename;
      state.uploadedFileType = action.payload.fileType;
      state.analysis = null;
      state.matchResult = null;
      state.improvedLines = [];
      state.selectedLines = [];
      state.error = "";
      state.replaceNotice = null;
      state.versionSaveNotice = null;
      state.versionDeleteNotice = null;
    },
    replaceImprovedLine(state, action) {
      const { improved, matchLine, original, clearFromDiff = true } = action.payload;
      const ref = String(matchLine ?? original ?? "").trim();
      if (!ref || improved == null) {
        state.replaceNotice = {
          variant: "error",
          message: "Could not apply this replace. Try running Improve again.",
        };
        return;
      }
      const lines = state.resumeText.split("\n");
      const idx = lines.findIndex((l) => l.trim() === ref);
      let applied = false;
      if (idx >= 0) {
        const indentMatch = lines[idx].match(/^\s*/);
        const indent = indentMatch ? indentMatch[0] : "";
        lines[idx] = indent + String(improved).trim();
        state.resumeText = lines.join("\n");
        applied = true;
      } else if (original && state.resumeText.includes(original)) {
        state.resumeText = state.resumeText.replace(original, improved);
        applied = true;
      }
      if (applied) {
        if (clearFromDiff) {
          state.improvedLines = state.improvedLines.filter((item) => String(item.matchLine ?? item.original ?? "").trim() !== ref);
          state.selectedLines = state.selectedLines.filter((line) => line.trim() !== ref);
        }
        state.replaceNotice = {
          variant: "success",
          message: "Your resume text on the left was updated with the improved line.",
        };
      } else {
        state.replaceNotice = {
          variant: "error",
          message: "No matching line found in your resume. The editor text may have changed—fix the line to match, then try again.",
        };
      }
    },
    clearReplaceNotice(state) {
      state.replaceNotice = null;
    },
    clearVersionSaveNotice(state) {
      state.versionSaveNotice = null;
    },
    clearVersionDeleteNotice(state) {
      state.versionDeleteNotice = null;
    },
    setExporting(state, action) {
      state.exporting = action.payload;
    },
    clearError(state) {
      state.error = "";
    },
    setError(state, action) {
      state.error = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(analyzeResumeThunk.pending, (state) => {
        state.loading = true;
        state.error = "";
        state.improvedLines = [];
      })
      .addCase(analyzeResumeThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.analysis = action.payload;
        state.selectedLines = action.payload.weak_lines?.[0]?.line_text ? [action.payload.weak_lines[0].line_text] : [];
      })
      .addCase(analyzeResumeThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Unable to analyze the resume right now.";
      })
      .addCase(improveResumeThunk.pending, (state) => {
        state.improving = true;
        state.error = "";
      })
      .addCase(improveResumeThunk.fulfilled, (state, action) => {
        state.improving = false;
        state.improvedLines = action.payload.map((item, i) => ({
          ...item,
          matchLine: state.selectedLines[i],
        }));
      })
      .addCase(improveResumeThunk.rejected, (state, action) => {
        state.improving = false;
        state.error = action.payload || "Unable to improve the selected lines right now.";
      })
      .addCase(matchJobThunk.pending, (state) => {
        state.matching = true;
        state.error = "";
      })
      .addCase(matchJobThunk.fulfilled, (state, action) => {
        state.matching = false;
        const p = action.payload && typeof action.payload === "object" ? action.payload : {};
        const rawScore = p.match_score;
        const n = typeof rawScore === "number" ? rawScore : Number(rawScore);
        const matchScore = Number.isFinite(n) ? Math.min(100, Math.max(0, Math.round(n))) : 0;
        state.matchResult = {
          match_score: matchScore,
          matched_keywords: Array.isArray(p.matched_keywords) ? p.matched_keywords.map(String) : [],
          missing_keywords: Array.isArray(p.missing_keywords) ? p.missing_keywords.map(String) : [],
          keyword_recommendations: Array.isArray(p.keyword_recommendations) ? p.keyword_recommendations.map(String) : [],
          alignment_summary: p.alignment_summary != null ? String(p.alignment_summary) : "",
          recommended_edits: Array.isArray(p.recommended_edits) ? p.recommended_edits.map(String) : [],
        };
      })
      .addCase(matchJobThunk.rejected, (state, action) => {
        state.matching = false;
        state.error = action.payload || "Unable to match the resume to the job description right now.";
      })
      .addCase(saveVersionThunk.pending, (state) => {
        state.savingVersion = true;
        state.error = "";
      })
      .addCase(saveVersionThunk.fulfilled, (state, action) => {
        state.savingVersion = false;
        state.versions.unshift(action.payload);
        state.versionSaveNotice = {
          variant: "success",
          message: `Saved "${action.payload.title || "Resume snapshot"}". Load it anytime from version history.`,
        };
      })
      .addCase(saveVersionThunk.rejected, (state, action) => {
        state.savingVersion = false;
        state.error = action.payload || "Unable to save this resume version right now.";
      })
      .addCase(fetchVersionsThunk.pending, (state) => {
        state.loadingVersions = true;
      })
      .addCase(fetchVersionsThunk.fulfilled, (state, action) => {
        state.loadingVersions = false;
        state.versions = action.payload;
      })
      .addCase(fetchVersionsThunk.rejected, (state, action) => {
        state.loadingVersions = false;
        state.error = action.payload || "Unable to load resume versions right now.";
      })
      .addCase(loadVersionThunk.fulfilled, (state, action) => {
        state.resumeText = action.payload.resume_text;
        state.jobRole = action.payload.job_role || "";
        state.jobDescription = action.payload.job_description || "";
        state.analysis = action.payload.analysis_snapshot;
        state.improvedLines = [];
        state.selectedLines = [];
        state.replaceNotice = null;
        state.versionSaveNotice = null;
        state.versionDeleteNotice = null;
      })
      .addCase(loadVersionThunk.rejected, (state, action) => {
        state.error = action.payload || "Unable to load the selected version right now.";
      })
      .addCase(deleteVersionThunk.pending, (state, action) => {
        state.deletingVersionId = action.meta.arg;
        state.error = "";
      })
      .addCase(deleteVersionThunk.fulfilled, (state, action) => {
        state.deletingVersionId = null;
        const id = action.payload;
        state.versions = state.versions.filter((v) => v.id !== id);
        state.versionDeleteNotice = {
          variant: "success",
          message: "That version was removed from your history.",
        };
      })
      .addCase(deleteVersionThunk.rejected, (state, action) => {
        state.deletingVersionId = null;
        state.error = action.payload || "Unable to delete this version right now.";
      });
  },
});

export const {
  setResumeText,
  setJobRole,
  setJobDescription,
  toggleSelectedLine,
  setUploading,
  setUploadedResume,
  replaceImprovedLine,
  setExporting,
  clearError,
  setError,
  clearReplaceNotice,
  clearVersionSaveNotice,
  clearVersionDeleteNotice,
} = resumeSlice.actions;

export const selectResumeState = (state) => state.resume;

export default resumeSlice.reducer;
