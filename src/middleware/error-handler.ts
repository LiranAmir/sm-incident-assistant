import { Request, NextFunction } from "express";
import AppResponse from "../app-response.js";

const errorHandler =
  (showStack: boolean) =>
  (err: Error, req: Request, res: AppResponse, _next: NextFunction) => {
    res.locals.logger.error("Unhandled error", err);
    res.status(500).json({
      error: {
        message: err.message,
        stack: showStack ? err.stack : undefined,
      },
    });
  };

export default errorHandler;
