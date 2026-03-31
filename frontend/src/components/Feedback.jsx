import VersionHistory from "./VersionHistory";

function ScoreRing({ score }) {
  const dashOffset = 314 - (314 * score) / 100;

  return (
    <div className="relative flex h-40 w-40 items-center justify-center">
      <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
        <circle cx="60" cy="60" r="50" className="fill-none stroke-white/10" strokeWidth="10" />
        <circle
          cx="60"
          cy="60"
          r="50"
          className="fill-none stroke-cyan-300"
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray="314"
          strokeDashoffset={dashOffset}
        />
      </svg>
      <div className="absolute text-center">
        <div className="text-4xl font-semibold text-white">{score}</div>
        <div className="text-xs uppercase tracking-[0.25em] text-slate-300">ATS Score</div>
      </div>
    </div>
  );
}

function Feedback({
  analysis,
  canExportAndSave,
  matchResult,
  improvedLines,
  selectedLines,
  improving,
  versions,
  savingVersion,
  deletingVersionId,
  loadingVersions,
  exporting,
  onReplaceLine,
  onApplyBulletSuggestion,
  onExport,
  onSaveVersion,
  onLoadVersion,
  onDeleteVersion,
}) {
  return (
    <section className="relative overflow-hidden rounded-[32px] border border-white/15 bg-white/10 p-6 shadow-glass backdrop-blur-xl">
      <div className="absolute -right-12 top-10 h-32 w-32 rounded-full bg-cyan-300/20 blur-3xl" />
      <div className="absolute bottom-8 left-6 h-24 w-24 rounded-full bg-rose-400/20 blur-3xl" />
      <div className="relative z-10 space-y-6">
        <div>
          <p className="text-sm uppercase tracking-[0.3em] text-cyan-100/70">AI Feedback</p>
          <h2 className="mt-2 text-2xl font-semibold text-white">Actionable resume insights</h2>
        </div>

        {matchResult ? (
          <div className="rounded-[28px] border border-white/10 bg-slate-950/25 p-5">
            <div className="mb-4 flex items-center justify-between gap-3">
              <div>
                <h3 className="text-lg font-semibold text-white">Job Match</h3>
                <p className="mt-1 text-sm text-slate-300">{matchResult.alignment_summary}</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/10 px-4 py-3 text-center">
                <p className="text-3xl font-semibold text-white">{matchResult.match_score}</p>
                <p className="text-[10px] uppercase tracking-[0.25em] text-slate-300">Match Score</p>
              </div>
            </div>

            <div className="grid gap-4 xl:grid-cols-2">
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <p className="text-xs uppercase tracking-[0.25em] text-slate-400">Matched Keywords</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {matchResult.matched_keywords.map((keyword, i) => (
                    <span key={`${keyword}-${i}`} className="rounded-full border border-emerald-300/20 bg-emerald-300/10 px-3 py-1 text-xs text-emerald-100">
                      {keyword}
                    </span>
                  ))}
                </div>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <p className="text-xs uppercase tracking-[0.25em] text-slate-400">Missing Keywords</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {matchResult.missing_keywords.map((keyword, i) => (
                    <span key={`${keyword}-${i}`} className="rounded-full border border-amber-300/20 bg-amber-300/10 px-3 py-1 text-xs text-amber-100">
                      {keyword}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-4 grid gap-4 xl:grid-cols-2">
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <p className="text-xs uppercase tracking-[0.25em] text-slate-400">Keyword Gap Analysis</p>
                <ul className="mt-3 space-y-2 text-sm text-slate-200">
                  {matchResult.keyword_recommendations.map((item, i) => (
                    <li key={`${item}-${i}`}>{item}</li>
                  ))}
                </ul>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <p className="text-xs uppercase tracking-[0.25em] text-slate-400">Recommended Edits</p>
                <ul className="mt-3 space-y-2 text-sm text-slate-200">
                  {matchResult.recommended_edits.map((item, i) => (
                    <li key={`${item}-${i}`}>{item}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        ) : null}

        {analysis ? (
          <>
            <div className="grid gap-5 rounded-[28px] border border-white/10 bg-slate-950/30 p-5 xl:grid-cols-[auto,1fr]">
              <ScoreRing score={analysis.ats_score} />
              <div className="space-y-3">
                <p className="text-sm text-slate-200">{analysis.summary}</p>
                <div>
                  <p className="mb-2 text-xs uppercase tracking-[0.25em] text-slate-400">Suggested keywords</p>
                  <div className="flex flex-wrap gap-2">
                    {analysis.keywords.map((keyword) => (
                      <span
                        key={keyword}
                        className="rounded-full border border-cyan-200/25 bg-cyan-200/10 px-3 py-1 text-xs font-medium text-cyan-50"
                      >
                        {keyword}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="grid gap-4 xl:grid-cols-2">
              <div className="rounded-[28px] border border-white/10 bg-slate-950/25 p-5">
                <h3 className="text-lg font-semibold text-white">Key Issues</h3>
                <ul className="mt-4 space-y-3 text-sm text-slate-200">
                  {analysis.issues.map((issue) => (
                    <li key={issue} className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
                      {issue}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-[28px] border border-white/10 bg-slate-950/25 p-5">
                <h3 className="text-lg font-semibold text-white">Section Feedback</h3>
                <div className="mt-4 space-y-3">
                  {analysis.section_feedback.map((item) => (
                    <div key={`${item.section}-${item.feedback}`} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                      <div className="mb-2 flex items-center justify-between gap-3">
                        <span className="font-medium text-white">{item.section}</span>
                        <span className="rounded-full border border-white/10 px-2 py-1 text-[10px] uppercase tracking-[0.25em] text-slate-300">
                          {item.priority}
                        </span>
                      </div>
                      <p className="text-sm text-slate-200">{item.feedback}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="rounded-[28px] border border-white/10 bg-slate-950/25 p-5">
              <h3 className="text-lg font-semibold text-white">Improved Bullet Points</h3>
              <p className="mt-2 text-sm text-slate-400">From this analysis run. Replace updates the resume line that matches the original text; use Inline Replace below for any line you pick in Weak line review.</p>
              <div className="mt-4 space-y-3">
                {analysis.improved_bullet_points.map((item, i) => (
                  <div key={`${item.original}-${item.improved}-${i}`} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                    <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Original</p>
                    <p className="mt-1 text-sm text-slate-300">{item.original}</p>
                    <p className="mt-3 text-xs uppercase tracking-[0.2em] text-cyan-200">Improved</p>
                    <p className="mt-1 text-sm font-medium text-white">{item.improved}</p>
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                      <p className="text-xs text-slate-400">{item.rationale}</p>
                      <button
                        type="button"
                        onClick={() => onApplyBulletSuggestion(item)}
                        className="shrink-0 rounded-full border border-cyan-200/30 bg-cyan-300/15 px-4 py-2 text-sm font-semibold text-cyan-50 transition hover:bg-cyan-300/25"
                      >
                        Replace In Resume
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-[28px] border border-white/10 bg-slate-950/25 p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="text-lg font-semibold text-white">Inline Replace Diff View</h3>
                {improving ? <span className="text-sm text-cyan-100 animate-pulseSoft">Improving selection...</span> : null}
              </div>
              <ol className="mt-3 list-inside list-decimal space-y-1 text-sm text-slate-400">
                <li>In the left column, use Weak line review to select one or more lines.</li>
                <li>Click Improve — results show here as original vs improved pairs.</li>
                <li>Click Replace In Resume to swap that line in your draft (indentation is kept).</li>
              </ol>
              {improvedLines.length ? (
                <div className="mt-4 space-y-3">
                  {improvedLines.map((item, i) => (
                    <div key={`${item.matchLine ?? item.original}-${item.improved}-${i}`} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                      <div className="grid gap-4 xl:grid-cols-2">
                        <div className="rounded-2xl border border-white/10 bg-slate-950/30 p-4">
                          <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Original</p>
                          <p className="mt-2 text-sm text-slate-300">{item.original}</p>
                        </div>
                        <div className="rounded-2xl border border-cyan-200/15 bg-cyan-300/10 p-4">
                          <p className="text-xs uppercase tracking-[0.2em] text-cyan-200">Improved</p>
                          <p className="mt-2 text-sm font-medium text-white">{item.improved}</p>
                        </div>
                      </div>
                      <div className="mt-3 flex items-center justify-between gap-3">
                        <p className="text-xs text-slate-400">{item.rationale}</p>
                        <button
                          type="button"
                          onClick={() => onReplaceLine(item)}
                          className="rounded-full border border-cyan-200/30 bg-cyan-300/15 px-4 py-2 text-sm font-semibold text-cyan-50 transition hover:bg-cyan-300/25"
                        >
                          Replace In Resume
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="mt-4 rounded-2xl border border-dashed border-white/15 px-4 py-8 text-center text-sm text-slate-300">
                  {selectedLines.length
                    ? "Press Improve to generate diff-ready replacements for the selected lines."
                    : "Pick one or more resume lines on the left to generate stronger versions."}
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="rounded-[28px] border border-dashed border-white/15 bg-slate-950/20 px-6 py-14 text-center text-slate-300">
            Run an analysis to see ATS scoring, flagged issues, keywords, and targeted bullet rewrites.
          </div>
        )}

        <VersionHistory
          versions={versions}
          loadingVersions={loadingVersions}
          savingVersion={savingVersion}
          deletingVersionId={deletingVersionId}
          canSave={canExportAndSave}
          onSaveVersion={onSaveVersion}
          onLoadVersion={onLoadVersion}
          onDeleteVersion={onDeleteVersion}
        />

        {canExportAndSave ? (
          <div className="flex flex-wrap items-center justify-end gap-3 border-t border-white/10 pt-5">
            <button
              type="button"
              onClick={() => onExport("pdf")}
              disabled={exporting === "pdf"}
              className="inline-flex min-w-[11rem] justify-center rounded-full border border-white/10 bg-white/10 px-4 py-2 text-sm font-semibold text-white hover:bg-white/15 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {exporting === "pdf" ? "Exporting PDF..." : "Export PDF"}
            </button>
            <button
              type="button"
              onClick={() => onExport("docx")}
              disabled={exporting === "docx"}
              className="inline-flex min-w-[11rem] justify-center rounded-full border border-white/10 bg-white/10 px-4 py-2 text-sm font-semibold text-white hover:bg-white/15 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {exporting === "docx" ? "Exporting DOCX..." : "Export DOCX"}
            </button>
          </div>
        ) : null}
      </div>
    </section>
  );
}

export default Feedback;
