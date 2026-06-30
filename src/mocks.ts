import { vi } from "vitest";
import express from "express";

export const createMockApp = () => {
  const app = express();
  app.use((req, res, next) => {
    res.locals.logger = {
      error: vi.fn(),
      warn: vi.fn(),
      info: vi.fn(),
      http: vi.fn(),
      verbose: vi.fn(),
      debug: vi.fn(),
      silly: vi.fn(),
      customMetric: vi.fn(),
    };
    next();
  });

  return app;
};
