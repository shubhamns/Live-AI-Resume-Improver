function Toast({ message, title = "Error", variant = "error", onClose }) {
  if (!message) {
    return null;
  }
  const isSuccess = variant === "success";
  const shell = isSuccess
    ? "border-emerald-300/30 bg-slate-950/90"
    : "border-rose-300/25 bg-slate-950/90";
  const iconWrap = isSuccess ? "bg-emerald-500/15 text-emerald-200" : "bg-rose-500/15 text-rose-200";

  return (
    <div className="pointer-events-none fixed right-5 top-5 z-50 w-full max-w-sm">
      <div className={`pointer-events-auto rounded-[24px] border p-4 shadow-[0_20px_60px_rgba(2,6,23,0.45)] backdrop-blur-xl ${shell}`}>
        <div className="flex items-start gap-3">
          <div className={`mt-0.5 flex h-9 w-9 items-center justify-center rounded-full ${iconWrap}`}>
            {isSuccess ? (
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M20 6 9 17l-5-5" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 9v4" />
                <path d="M12 17h.01" />
                <path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z" />
              </svg>
            )}
          </div>
          <div className="flex-1">
            <p className="text-sm font-semibold text-white">{title}</p>
            <p className="mt-1 text-sm leading-6 text-slate-300">{message}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1 text-slate-400 transition hover:bg-white/10 hover:text-white"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="m18 6-12 12" />
              <path d="m6 6 12 12" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}

export default Toast;
