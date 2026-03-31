import { useEffect, useState } from "react";
import Editor from "../components/Editor";
import Feedback from "../components/Feedback";
import HeroBadge from "../components/HeroBadge";
import Toast from "../components/Toast";
import UploadResume from "../components/UploadResume";
import { useResumeActions } from "../hooks/useResumeActions";
import { useAppDispatch, useAppSelector } from "../hooks/useRedux";
import {
  clearError,
  clearReplaceNotice,
  clearVersionSaveNotice,
  clearVersionDeleteNotice,
  fetchVersionsThunk,
  selectResumeState,
  setJobDescription,
  setJobRole,
  setResumeText,
  toggleSelectedLine,
} from "../store/slices/resumeSlice";

function Home() {
  const dispatch = useAppDispatch();
  const [toast, setToast] = useState({ message: "", title: "Error", variant: "error" });
  const {
    resumeText,
    jobRole,
    jobDescription,
    analysis,
    matchResult,
    selectedLines,
    improvedLines,
    versions,
    loading,
    improving,
    uploading,
    matching,
    savingVersion,
    loadingVersions,
    exporting,
    uploadedFileName,
    uploadedFileType,
    error,
    replaceNotice,
    versionSaveNotice,
    versionDeleteNotice,
    deletingVersionId,
  } = useAppSelector(selectResumeState);
  const {
    handleAnalyze,
    handleImprove,
    handleUpload,
    handleMatchJob,
    handleReplaceLine,
    handleApplyBulletSuggestion,
    handleExport,
    handleSaveVersion,
    handleLoadVersion,
    handleDeleteVersion,
  } = useResumeActions();

  useEffect(() => {
    dispatch(fetchVersionsThunk());
  }, [dispatch]);

  useEffect(() => {
    if (!error) return;
    setToast({ message: error, title: "Error", variant: "error" });
    dispatch(clearError());
  }, [error, dispatch]);

  useEffect(() => {
    if (!replaceNotice) return;
    setToast({
      message: replaceNotice.message,
      title: replaceNotice.variant === "success" ? "Resume updated" : "Replace did not apply",
      variant: replaceNotice.variant,
    });
    dispatch(clearReplaceNotice());
  }, [replaceNotice, dispatch]);

  useEffect(() => {
    if (!versionSaveNotice) return;
    setToast({
      message: versionSaveNotice.message,
      title: "Version saved",
      variant: versionSaveNotice.variant,
    });
    dispatch(clearVersionSaveNotice());
  }, [versionSaveNotice, dispatch]);

  useEffect(() => {
    if (!versionDeleteNotice) return;
    setToast({
      message: versionDeleteNotice.message,
      title: "Version deleted",
      variant: versionDeleteNotice.variant,
    });
    dispatch(clearVersionDeleteNotice());
  }, [versionDeleteNotice, dispatch]);

  useEffect(() => {
    if (!toast.message) return undefined;
    const timeoutId = window.setTimeout(() => {
      setToast({ message: "", title: "Error", variant: "error" });
    }, 4000);
    return () => window.clearTimeout(timeoutId);
  }, [toast.message]);

  const onFileSelect = (file) => {
    handleUpload(file);
  };

  return (
    <main className="min-h-screen overflow-hidden bg-app px-4 py-10 text-white sm:px-6 lg:px-8">
      <Toast
        message={toast.message}
        title={toast.title}
        variant={toast.variant}
        onClose={() => setToast({ message: "", title: "Error", variant: "error" })}
      />
      <div className="mx-auto max-w-7xl">
        <div className="mb-10 grid gap-6 xl:grid-cols-[1.1fr,0.9fr] xl:items-end">
          <div className="max-w-3xl">
            <HeroBadge />
            <h1 className="mt-4 text-4xl font-semibold tracking-tight text-white sm:text-5xl xl:text-6xl">
              Turn any resume into a sharper, stronger, ATS-ready application
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-7 text-slate-200">
              Paste your resume or upload a PDF or DOCX, instantly extract the content, and get actionable AI feedback, keyword guidance, cleaner bullet rewrites, job matching, version history, and exports in one streamlined workspace.
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-3 xl:grid-cols-1">
            <div className="rounded-[28px] border border-white/10 bg-white/[0.08] p-4 backdrop-blur-xl">
              <p className="text-[11px] uppercase tracking-[0.28em] text-slate-400">Input</p>
              <p className="mt-2 text-lg font-semibold text-white">Paste or Upload</p>
              <p className="mt-1 text-sm text-slate-300">Start with raw text or bring in a resume file without changing your workflow.</p>
            </div>
            <div className="rounded-[28px] border border-white/10 bg-white/[0.08] p-4 backdrop-blur-xl">
              <p className="text-[11px] uppercase tracking-[0.28em] text-slate-400">Matching</p>
              <p className="mt-2 text-lg font-semibold text-white">JD Comparison</p>
              <p className="mt-1 text-sm text-slate-300">Measure fit, surface keyword gaps, and get recommendations tied to the role.</p>
            </div>
            <div className="rounded-[28px] border border-white/10 bg-white/[0.08] p-4 backdrop-blur-xl">
              <p className="text-[11px] uppercase tracking-[0.28em] text-slate-400">Delivery</p>
              <p className="mt-2 text-lg font-semibold text-white">Export and History</p>
              <p className="mt-1 text-sm text-slate-300">Save checkpoints, compare improvements, and export polished resume files.</p>
            </div>
          </div>
        </div>

        <div className="grid gap-6 xl:grid-cols-[1.15fr,0.95fr]">
          <Editor
            uploadSlot={
              <UploadResume
                uploadedFileName={uploadedFileName}
                uploadedFileType={uploadedFileType}
                uploading={uploading}
                loading={loading}
                canAnalyze={Boolean(resumeText.trim())}
                onFileSelect={onFileSelect}
                onAnalyze={handleAnalyze}
              />
            }
            resumeText={resumeText}
            setResumeText={(value) => dispatch(setResumeText(value))}
            jobRole={jobRole}
            setJobRole={(value) => dispatch(setJobRole(value))}
            jobDescription={jobDescription}
            setJobDescription={(value) => dispatch(setJobDescription(value))}
            weakLines={analysis?.weak_lines || []}
            selectedLines={selectedLines}
            onToggleLine={(value) => dispatch(toggleSelectedLine(value))}
            onImprove={handleImprove}
            onMatchJob={handleMatchJob}
            improving={improving}
            matching={matching}
          />
          <Feedback
            analysis={analysis}
            canExportAndSave={Boolean(analysis)}
            matchResult={matchResult}
            improvedLines={improvedLines}
            selectedLines={selectedLines}
            improving={improving}
            versions={versions}
            savingVersion={savingVersion}
            deletingVersionId={deletingVersionId}
            loadingVersions={loadingVersions}
            exporting={exporting}
            onReplaceLine={handleReplaceLine}
            onApplyBulletSuggestion={handleApplyBulletSuggestion}
            onExport={handleExport}
            onSaveVersion={handleSaveVersion}
            onLoadVersion={handleLoadVersion}
            onDeleteVersion={handleDeleteVersion}
          />
        </div>
      </div>
    </main>
  );
}

export default Home;
