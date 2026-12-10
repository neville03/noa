export const fmt = (n: number) => Math.round(n).toLocaleString("en-US");
export const ugx = (n: number) => "UGX " + fmt(n);
export const short = (n: number) =>
  n >= 1e9 ? (n / 1e9).toFixed(1) + "B" : n >= 1e6 ? (n / 1e6).toFixed(1) + "M" : n >= 1e3 ? Math.round(n / 1e3) + "K" : String(n);

const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const DOW = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const startOfDay = (d: Date) => {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
};

export const daysFromNow = (d: Date) => Math.round((startOfDay(d).getTime() - startOfDay(new Date()).getTime()) / 864e5);

export const fDay = (d: Date) => DOW[d.getDay()] + " " + d.getDate() + " " + MON[d.getMonth()];

export const rel = (d: Date) => {
  const x = daysFromNow(d);
  return x === 0 ? "Today" : x === 1 ? "Tomorrow" : x === -1 ? "Yesterday" : fDay(d);
};

export const ago = (d: Date) => {
  const m = Math.round((Date.now() - d.getTime()) / 6e4);
  if (m < 1) return "just now";
  if (m < 60) return m + " min ago";
  const h = Math.round(m / 60);
  if (h < 24) return h + " h ago";
  const dd = Math.round(h / 24);
  return dd === 1 ? "yesterday" : dd + " days ago";
};

export const monthShort = (i: number) => MON[i];

export const toDateInput = (d: Date) => d.toISOString().slice(0, 10);

export const greeting = () => {
  const h = new Date().getHours();
  return h < 12 ? "Morning" : h < 17 ? "Afternoon" : "Evening";
};

export const waLink = (phone: string, text: string) => {
  const digits = phone.replace(/\D/g, "").replace(/^0/, "256");
  return "https://wa.me/" + digits + "?text=" + encodeURIComponent(text);
};
