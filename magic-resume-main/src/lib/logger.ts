type LogLevel = "debug" | "info" | "warn" | "error"

interface LogEntry {
  level: LogLevel
  message: string
  timestamp: string
  data?: Record<string, unknown>
}

const LOG_LEVELS: Record<LogLevel, number> = {
  debug: 0,
  info: 1,
  warn: 2,
  error: 3,
}

const isProduction = import.meta.env.PROD

const LOG_COLORS: Record<LogLevel, string> = {
  debug: "\x1b[36m",
  info: "\x1b[32m",
  warn: "\x1b[33m",
  error: "\x1b[31m",
}

const RESET_COLOR = "\x1b[0m"

function formatTimestamp(): string {
  return new Date().toISOString()
}

function formatMessage(level: LogLevel, message: string, data?: Record<string, unknown>): LogEntry {
  return {
    level,
    message,
    timestamp: formatTimestamp(),
    ...(data && { data }),
  }
}

function shouldLog(level: LogLevel): boolean {
  if (isProduction && level === "debug") {
    return false
  }
  return true
}

function consoleOutput(entry: LogEntry): void {
  const prefix = `[${entry.timestamp}] [${entry.level.toUpperCase()}]`
  const color = LOG_COLORS[entry.level]
  
  const formattedPrefix = `${color}${prefix}${RESET_COLOR}`
  
  switch (entry.level) {
    case "debug":
      console.debug(formattedPrefix, entry.message, entry.data ?? "")
      break
    case "info":
      console.info(formattedPrefix, entry.message, entry.data ?? "")
      break
    case "warn":
      console.warn(formattedPrefix, entry.message, entry.data ?? "")
      break
    case "error":
      console.error(formattedPrefix, entry.message, entry.data ?? "")
      break
  }
}

function log(level: LogLevel, message: string, data?: Record<string, unknown>): void {
  if (!shouldLog(level)) {
    return
  }
  
  const entry = formatMessage(level, message, data)
  consoleOutput(entry)
  
  if (isProduction && level === "error") {
    sendToErrorTracking(entry)
  }
}

function sendToErrorTracking(entry: LogEntry): void {
  if (typeof window !== "undefined" && window.navigator.onLine) {
    const errorData = {
      level: entry.level,
      message: entry.message,
      timestamp: entry.timestamp,
      data: entry.data,
      url: window.location.href,
      userAgent: window.navigator.userAgent,
    }
    
    console.debug("[Logger] Error tracking data:", errorData)
  }
}

const logger = {
  debug(message: string, data?: Record<string, unknown>): void {
    log("debug", message, data)
  },

  info(message: string, data?: Record<string, unknown>): void {
    log("info", message, data)
  },

  warn(message: string, data?: Record<string, unknown>): void {
    log("warn", message, data)
  },

  error(message: string, data?: Record<string, unknown>): void {
    log("error", message, data)
  },

  group(label: string): void {
    if (!isProduction) {
      console.group(label)
    }
  },

  groupEnd(): void {
    if (!isProduction) {
      console.groupEnd()
    }
  },

  time(label: string): void {
    if (!isProduction) {
      console.time(label)
    }
  },

  timeEnd(label: string): void {
    if (!isProduction) {
      console.timeEnd(label)
    }
  },

  table(data: unknown[]): void {
    if (!isProduction) {
      console.table(data)
    }
  },
}

export { logger }
export type { LogLevel, LogEntry }
