import { createLogger, LogLevels } from "@redislabsdev/logger";
import packageJson from "#package.json" assert { type: "json" };

const logger = createLogger(packageJson.name, {
  logLevel: (process.env.LOG_LEVEL as LogLevels) ?? "info",
  version: packageJson.version,
});

export default logger;
