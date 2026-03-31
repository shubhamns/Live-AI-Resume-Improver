function VersionHistory({
  versions,
  loadingVersions,
  savingVersion,
  deletingVersionId,
  canSave,
  onSaveVersion,
  onLoadVersion,
  onDeleteVersion,
}) {
  const onDeleteClick = (version) => {
    if (!window.confirm(`Delete "${version.title}"? This cannot be undone.`)) return;
    onDeleteVersion(version.id);
  };

  return (
    <div className="rounded-[28px] border border-white/10 bg-slate-950/25 p-5">
      <div className="flex flex-nowrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-lg font-semibold text-white">Resume Version History</p>
          <p className="mt-1 text-sm text-slate-300">Save checkpoints and restore older resume drafts when needed.</p>
        </div>
        {canSave ? (
          <button
            type="button"
            onClick={onSaveVersion}
            disabled={savingVersion}
            className="shrink-0 whitespace-nowrap rounded-full border border-white/10 bg-white/10 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/15 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {savingVersion ? "Saving..." : "Save Version"}
          </button>
        ) : null}
      </div>

      <div className="mt-4 space-y-3">
        {loadingVersions ? (
          <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-8 text-center text-sm text-slate-300">
            Loading saved versions...
          </div>
        ) : versions.length ? (
          versions.map((version) => (
            <div key={version.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/5 p-4">
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-white">{version.title}</p>
                <p className="mt-1 text-xs text-slate-400">
                  {version.job_role || "General role"} • {new Date(version.updated_at).toLocaleString()}
                </p>
              </div>
              <div className="flex shrink-0 flex-wrap items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => onLoadVersion(version.id)}
                  disabled={deletingVersionId === version.id}
                  className="rounded-full border border-cyan-200/30 bg-cyan-300/15 px-4 py-2 text-sm font-semibold text-cyan-50 transition hover:bg-cyan-300/25 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Load
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteClick(version)}
                  disabled={deletingVersionId === version.id}
                  className="rounded-full border border-rose-300/35 bg-rose-500/15 px-4 py-2 text-sm font-semibold text-rose-100 transition hover:bg-rose-500/25 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {deletingVersionId === version.id ? "Deleting..." : "Delete"}
                </button>
              </div>
            </div>
          ))
        ) : (
          <div className="rounded-2xl border border-dashed border-white/15 px-4 py-8 text-center text-sm text-slate-300">
            Save your first version to build resume history.
          </div>
        )}
      </div>
    </div>
  );
}

export default VersionHistory;
