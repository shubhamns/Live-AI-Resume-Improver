const getSeverityStyle = (severity) => {
  if (severity === "high") {
    return "border-rose-400/70 bg-rose-500/15 text-rose-100";
  }
  if (severity === "medium") {
    return "border-amber-300/70 bg-amber-400/15 text-amber-50";
  }
  return "border-cyan-300/70 bg-cyan-400/10 text-cyan-50";
};

function Editor({
  uploadSlot,
  resumeText,
  setResumeText,
  jobRole,
  setJobRole,
  jobDescription,
  setJobDescription,
  weakLines,
  selectedLines,
  onToggleLine,
  onImprove,
  onMatchJob,
  improving,
  matching,
}) {
  const resumeLines = resumeText
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  const highlighted = weakLines.reduce((acc, item) => {
    acc[item.line_text] = item;
    return acc;
  }, {});

  return (
    <section className="relative overflow-hidden rounded-[36px] border border-white/10 bg-white/10 p-6 shadow-glass backdrop-blur-xl">
      <div className="absolute inset-0 glass-grid opacity-[0.05]" />
      <div className="absolute -left-10 top-24 h-28 w-28 rounded-full bg-cyan-300/12 blur-3xl" />
      <div className="absolute right-0 top-0 h-44 w-44 rounded-full bg-white/5 blur-3xl" />
      <div className="absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-white/70 to-transparent" />
      <div className="relative z-10">
        <div className="mb-6">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.28em] text-slate-300">
              <span className="h-2 w-2 rounded-full bg-mint" />
              Resume Workspace
            </div>
            <h2 className="mt-3 text-2xl font-semibold text-white sm:text-[2rem]">Build from a draft, then refine every line with clarity</h2>
            <p className="mt-2 max-w-xl text-sm leading-6 text-slate-300">
              Use one flexible workspace for uploads, pasted text, quick edits, job matching, and focused improvements before or after AI analysis.
            </p>
          </div>
        </div>

        <div className="mb-5 grid gap-3 sm:grid-cols-3">
          <div className="rounded-[24px] border border-white/10 bg-white/[0.04] p-4">
            <p className="text-[11px] uppercase tracking-[0.25em] text-slate-400">Input Options</p>
            <p className="mt-2 text-sm font-medium text-white">Bring in text or a resume file</p>
          </div>
          <div className="rounded-[24px] border border-white/10 bg-white/[0.04] p-4">
            <p className="text-[11px] uppercase tracking-[0.25em] text-slate-400">Job Matching</p>
            <p className="mt-2 text-sm font-medium text-white">Compare your resume against a job description</p>
          </div>
          <div className="rounded-[24px] border border-white/10 bg-white/[0.04] p-4">
            <p className="text-[11px] uppercase tracking-[0.25em] text-slate-400">Targeted Rewrite</p>
            <p className="mt-2 text-sm font-medium text-white">Rewrite weak bullets with one click</p>
          </div>
        </div>

        <div className="grid gap-4">
          {uploadSlot}

          <div className="grid gap-4 rounded-[30px] border border-white/10 bg-slate-950/25 p-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-white">Resume editor</p>
                <p className="mt-1 text-xs text-slate-400">Paste, review, or fine-tune uploaded text before analysis, matching, export, or version save.</p>
              </div>
              <span className="min-w-[144px] rounded-full border border-white/10 bg-white/5 px-5 py-2 text-center text-[11px] uppercase tracking-[0.25em] text-slate-300">
                Dual Input
              </span>
            </div>

            <label className="grid gap-2">
              <span className="text-sm font-medium text-slate-100">Target role</span>
              <input
                value={jobRole}
                onChange={(event) => setJobRole(event.target.value)}
                placeholder="Frontend Developer"
                className="rounded-2xl border border-white/10 bg-slate-950/35 px-4 py-3 text-slate-50 outline-none ring-0 placeholder:text-slate-400 focus:border-cyan-300/60"
              />
            </label>

            <label className="grid gap-2">
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm font-medium text-slate-100">Job description</span>
                <button
                  type="button"
                  onClick={onMatchJob}
                  disabled={matching || !jobDescription.trim() || !resumeText.trim()}
                  className="rounded-full border border-cyan-200/30 bg-cyan-300/15 px-4 py-2 text-sm font-semibold text-cyan-50 transition hover:bg-cyan-300/25 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {matching ? "Matching..." : "Match Job"}
                </button>
              </div>
              <textarea
                value={jobDescription}
                onChange={(event) => setJobDescription(event.target.value)}
                placeholder="Paste the job description here to compare against your resume..."
                rows={8}
                className="rounded-[24px] border border-white/10 bg-slate-950/35 px-4 py-4 text-sm leading-7 text-slate-50 outline-none placeholder:text-slate-400 focus:border-cyan-300/60"
              />
            </label>

            <label className="grid gap-2">
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm font-medium text-slate-100">Resume content</span>
                <span className="text-xs text-slate-400">{resumeText.trim() ? `${resumeText.trim().length} chars` : "Start typing or upload a file"}</span>
              </div>
              <textarea
                value={resumeText}
                onChange={(event) => setResumeText(event.target.value)}
                placeholder="Paste your current resume here..."
                rows={18}
                className="min-h-[420px] rounded-[28px] border border-white/10 bg-slate-950/35 px-4 py-4 text-sm leading-7 text-slate-50 outline-none placeholder:text-slate-400 focus:border-cyan-300/60"
              />
            </label>
          </div>
        </div>

        <div className="mt-6 rounded-[30px] border border-white/10 bg-slate-950/25 p-4">
          <div className="mb-4 flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1 pr-2">
              <p className="text-sm font-semibold text-white">Weak line review</p>
              <p className="text-xs text-slate-300">Select lines here, click Improve, then use Replace In Resume in Inline Replace Diff View on the right.</p>
            </div>
            <button
              type="button"
              onClick={onImprove}
              disabled={!selectedLines.length || improving}
              className="inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded-full border border-cyan-200/30 bg-cyan-300/15 px-5 py-2.5 text-sm font-semibold text-cyan-50 hover:bg-cyan-300/25 disabled:cursor-not-allowed disabled:opacity-70 min-w-[10.5rem]"
            >
              {improving ? "Improving..." : `Improve${selectedLines.length > 1 ? ` (${selectedLines.length})` : ""}`}
            </button>
          </div>

          <div className="flex max-h-[280px] flex-col gap-3 overflow-y-auto pr-1">
            {resumeLines.length > 0 ? (
              resumeLines.map((line, index) => {
                const issue = highlighted[line];
                const isSelected = selectedLines.includes(line);

                return (
                  <button
                    key={`${line}-${index}`}
                    type="button"
                    onClick={() => onToggleLine(line)}
                    className={`rounded-2xl border px-4 py-3 text-left text-sm transition duration-200 ${
                      isSelected
                        ? "border-white/60 bg-white/15 text-white shadow-[0_12px_30px_rgba(15,23,42,0.18)]"
                        : issue
                          ? getSeverityStyle(issue.severity)
                          : "border-white/10 bg-white/5 text-slate-200 hover:bg-white/10"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <span>{line}</span>
                      <div className="flex items-center gap-2">
                        {isSelected ? (
                          <span className="rounded-full border border-current/30 px-2 py-1 text-[10px] font-bold uppercase tracking-[0.2em]">
                            selected
                          </span>
                        ) : null}
                        {issue ? (
                          <span className="rounded-full border border-current/30 px-2 py-1 text-[10px] font-bold uppercase tracking-[0.2em]">
                            {issue.severity}
                          </span>
                        ) : null}
                      </div>
                    </div>
                    {issue ? <p className="mt-2 text-xs opacity-80">{issue.reason}</p> : null}
                  </button>
                );
              })
            ) : (
              <div className="rounded-2xl border border-dashed border-white/15 px-4 py-8 text-center text-sm text-slate-300">
                Your resume lines will appear here for quick selection and AI improvement.
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export default Editor;
