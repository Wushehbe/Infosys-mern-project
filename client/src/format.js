const tz = { timeZone: "Asia/Kolkata" };

export const fmtINR = (n) => "₹" + Number(n || 0).toLocaleString("en-IN");

export const fmtDate = (d) =>
  new Date(d).toLocaleDateString("en-IN", { ...tz, day: "2-digit", month: "short", year: "numeric" });

export const fmtTime = (d) =>
  new Date(d).toLocaleTimeString("en-IN", { ...tz, hour: "2-digit", minute: "2-digit" });

export const fmtDateTime = (d) =>
  new Date(d).toLocaleString("en-IN", { ...tz, dateStyle: "medium", timeStyle: "short" });

export const duration = (a, b) => {
  const m = Math.round((new Date(b) - new Date(a)) / 60000);
  return `${Math.floor(m / 60)}h ${m % 60}m`;
};