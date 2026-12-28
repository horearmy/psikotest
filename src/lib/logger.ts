type Level = "info" | "warn" | "error";

function write(level: Level, message: string, meta?: Record<string, unknown>) {
  const line = JSON.stringify({ ts: new Date().toISOString(), level, msg: message, ...meta });
  if (process.env.NODE_ENV === "production") {
    if (level === "error") console.error(line);
    else if (level === "warn") console.warn(line);
    else console.log(line);
  } else if (level === "error") {
    console.error(line);
  }
}

export const logInfo = (message: string, meta?: Record<string, unknown>) => write("info", message, meta);
export const logWarn = (message: string, meta?: Record<string, unknown>) => write("warn", message, meta);
export const logError = (message: string, meta?: Record<string, unknown>) => write("error", message, meta);