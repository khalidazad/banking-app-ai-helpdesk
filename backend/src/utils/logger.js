const isDev = process.env.NODE_ENV !== "production";

function fmt(level, msg, meta = {}) {
  if (isDev) {
    const colors = { info: "\x1b[36m", warn: "\x1b[33m", error: "\x1b[31m" };
    const m = Object.keys(meta).length ? " " + JSON.stringify(meta) : "";
    return `${colors[level]}[${level.toUpperCase()}]\x1b[0m ${msg}${m}`;
  }
  return JSON.stringify({ level, message: msg, ...meta, ts: new Date().toISOString() });
}

const logger = {
  info:  (msg, meta) => console.log(fmt("info", msg, meta)),
  warn:  (msg, meta) => console.warn(fmt("warn", msg, meta)),
  error: (msg, meta) => console.error(fmt("error", msg, meta)),
};

export default logger;
