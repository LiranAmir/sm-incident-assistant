import express from "express";
import "express-async-errors";
import morgan from "morgan";
import { attachLogger } from "@redislabsdev/logger";
import swaggerUi from "swagger-ui-express";
import { connect } from "./redis-client.js";
import errorHandler from "./middleware/error-handler.js";
import healthRouter from "./infrastructure/health/index.js";
import helloWorldRouter from "./features/hello-world/index.js";
import userRouter from "./features/user/index.js";
import subscriptionRouter from "./features/subscription/index.js";
import logger from "./logger.js";
import AppResponse from "./app-response.js";
import packageJson from "#package.json" assert { type: "json" };

const isDevelopment = process.env.NODE_ENV?.toLowerCase() === "development";
const app = express();

await connect();

// middleware
app.use(attachLogger(logger));
app.use(
  morgan(
    (tokens, req, res: AppResponse) => {
      const correlationId = res.locals.logger?.correlationId;
      return JSON.stringify({
        method: tokens.method(req, res),
        route: tokens.url(req, res),
        hostname: req.hostname,
        timestamp: tokens.date(req, res, "iso"),
        logger_name: packageJson.name,
        version: packageJson.version,
        status_code: tokens.status(req, res),
        message: "Request completed.",
        query: req.query,
        response_time: tokens["response-time"](req, res),
        total_time: tokens["total-time"](req, res),
        remote_address: tokens["remote-addr"](req, res),
        user_agent: tokens["user-agent"](req, res),
        referrer: tokens["referrer"](req, res),
        content_length: tokens["res"](req, res, "content-length"),
        http_version: tokens["http-version"](req, res),
        correlation_id: correlationId,
      });
    },
    {
      skip: (req) => {
        return (
          req.url.startsWith("/readiness") || req.url.startsWith("/liveness")
        );
      },
    }
  )
);
app.use(express.json());

// session-less routers
app.use(healthRouter);

/**
 * To add session management to your API, install the @redislabsdev/session
 * package. Read the README for install steps and usage at:
 * https://github.com/redislabsdev/cloud-nodejs-shared/tree/main/packages/session
 */
// app.use(attachSession("https://app-sm.my-namespace.sm-qa.qa.redislabs.com/"));

/**
 * To add events stream client to your API, install the @redislabsdev/events-stream-client
 * package. Read the README for install steps and usage at:
 * https://github.com/redislabsdev/cloud-nodejs-shared/tree/main/packages/events-stream-client
 */
// app.use(eventsStreamClient(packageJson.name, "https://cloud-events-stream-api-service/events"));

// place routers dependent on session after attachSession middleware
app.use(helloWorldRouter);
app.use(userRouter);
app.use(subscriptionRouter);

const port = process.env.PORT || 8081;
if (isDevelopment) {
  const { default: generateSwagger } = await import("./generate-swagger.js");
  const swaggerJson = await generateSwagger(port);
  app.use("/doc", swaggerUi.serve, swaggerUi.setup(swaggerJson));
}

// order is important here. use after routers to handle errors that occur in them
app.use(errorHandler(isDevelopment));

const server = app.listen(port, () => {
  logger.debug("Server started", { port });
});

process.on("SIGTERM", () => {
  logger.debug("SIGTERM received: Completing requests and closing server");
  server.close(() => {
    logger.debug("Server closed");
  });
});
