import { useRef, useState } from "react";

const ACCEPTED_TYPES = ".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document";

const typeConfig = {
  pdf: {
    label: "PDF",
    badge: "bg-rose-400/15 text-rose-100 border-rose-300/30",
    icon: (
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
        <path d="M14 3v5h5" />
        <path d="M8 15h8M8 11h4" />
      </svg>
    ),
  },
  docx: {
    label: "DOCX",
    badge: "bg-cyan-300/15 text-cyan-50 border-cyan-200/30",
    icon: (
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
        <path d="M14 3v5h5" />
        <path d="M8 15l1.6-4L11.2 15l1.6-4L14.4 15" />
      </svg>
    ),
  },
};

function UploadResume({
  uploadedFileName,
  uploadedFileType,
  uploading,
  loading,
  canAnalyze,
  onFileSelect,
  onAnalyze,
}) {
  const inputRef = useRef(null);
  const [dragActive, setDragActive] = useState(false);

  const config = typeConfig[uploadedFileType] || typeConfig.docx;

  const handleFiles = (files) => {
    const nextFile = files?.[0];
    if (nextFile) {
      onFileSelect(nextFile);
    }
  };

  return (
    <div className="grid gap-4">
      <div
        onDragOver={(event) => {
          event.preventDefault();
          setDragActive(true);
        }}
        onDragLeave={() => setDragActive(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragActive(false);
          handleFiles(event.dataTransfer.files);
        }}
        className={`group relative overflow-hidden rounded-[30px] border border-dashed p-5 transition duration-300 ${
          dragActive
            ? "border-cyan-200/60 bg-cyan-300/12 shadow-[0_24px_70px_rgba(34,211,238,0.18)]"
            : "border-white/15 bg-slate-950/25 hover:border-white/25 hover:bg-white/[0.07]"
        }`}
      >
        <div className="absolute inset-x-5 top-0 h-px bg-gradient-to-r from-transparent via-white/60 to-transparent" />
        <div className="absolute -right-10 top-6 h-28 w-28 rounded-full bg-cyan-300/10 blur-3xl transition duration-300 group-hover:bg-cyan-300/20" />
        <div className="relative z-10 flex flex-col gap-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="max-w-xl">
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.28em] text-slate-300">
                <span className="h-2 w-2 rounded-full bg-cyan-300" />
                Upload Mode
              </div>
              <p className="text-base font-semibold text-white">Upload your resume and extract the content in seconds</p>
              <p className="mt-2 text-sm leading-6 text-slate-300">
                Drag in a PDF or DOCX, or browse from your device. We’ll pull the text into the editor so you can review it before analysis.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <input
                ref={inputRef}
                type="file"
                accept={ACCEPTED_TYPES}
                className="hidden"
                onChange={(event) => handleFiles(event.target.files)}
              />
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                disabled={uploading}
                className="min-w-[164px] rounded-full border border-white/10 bg-white/10 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/15 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {uploading ? "Uploading..." : "Choose File"}
              </button>
            </div>
          </div>

          <div className="grid gap-3 md:grid-cols-3">
            <div className="rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3">
              <p className="text-[11px] uppercase tracking-[0.25em] text-slate-400">Accepted</p>
              <p className="mt-2 text-sm font-medium text-white">PDF or DOCX resumes</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3">
              <p className="text-[11px] uppercase tracking-[0.25em] text-slate-400">Auto Fill</p>
              <p className="mt-2 text-sm font-medium text-white">Editor fills automatically</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3">
              <p className="text-[11px] uppercase tracking-[0.25em] text-slate-400">Flexible</p>
              <p className="mt-2 text-sm font-medium text-white">You can still paste and edit</p>
            </div>
          </div>

        </div>
      </div>

      <div className="flex flex-col gap-3 rounded-[24px] border border-white/10 bg-slate-950/25 p-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-xl text-sm leading-6 text-slate-300">
          Upload a file or paste content below, then run the same analysis flow from this single action.
        </p>
        <button
          type="button"
          onClick={onAnalyze}
          disabled={loading || !canAnalyze}
          className="inline-flex min-w-[220px] items-center justify-center gap-2 self-end rounded-full bg-white px-6 py-3 text-sm font-semibold text-slate-950 shadow-[0_12px_30px_rgba(255,255,255,0.16)] transition hover:scale-[1.01] disabled:cursor-not-allowed disabled:bg-white/50"
        >
          {loading ? (
            <>
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-slate-400 border-t-slate-950" />
              Analyzing...
            </>
          ) : (
            "Analyze Resume"
          )}
        </button>
      </div>

      {uploadedFileName ? (
        <div className="flex items-center justify-between gap-4 rounded-[24px] border border-white/10 bg-gradient-to-r from-white/[0.08] to-white/[0.03] p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-white/10 text-white shadow-[0_10px_30px_rgba(15,23,42,0.25)]">
              {config.icon}
            </div>
            <div>
              <p className="text-sm font-semibold text-white">{uploadedFileName}</p>
              <p className="mt-1 text-xs text-slate-400">Resume extracted and ready for analysis</p>
            </div>
          </div>
          <span className={`rounded-full border px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.25em] ${config.badge}`}>
            {config.label}
          </span>
        </div>
      ) : null}
    </div>
  );
}

export default UploadResume;
