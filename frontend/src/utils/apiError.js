export function formatApiErrorDetail(detail) {
  if (detail == null) return "";
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail)) {
    return detail
      .map((item) => {
        if (item != null && typeof item === "object" && typeof item.msg === "string") return item.msg;
        if (typeof item === "string") return item;
        return "";
      })
      .filter(Boolean)
      .join(" ");
  }
  if (typeof detail === "object" && typeof detail.msg === "string") return detail.msg;
  return "";
}

export function getAxiosErrorMessage(error, fallback) {
  const d = formatApiErrorDetail(error?.response?.data?.detail);
  if (d) return d;
  return typeof error?.message === "string" ? error.message : fallback;
}
