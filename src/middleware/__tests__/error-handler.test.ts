import { vi, beforeEach, describe, expect, test } from "vitest";
import { Request } from "express";
import AppResponse from "../../app-response.js";
import errorHandler from "../error-handler.js";

describe("errorHandler", () => {
  let req: Request;
  let res: AppResponse;

  beforeEach(() => {
    req = {} as unknown as Request;
    res = {
      json: vi.fn(),
      status: vi.fn(() => res),
      locals: {
        logger: {
          error: vi.fn(),
        },
      },
    } as unknown as AppResponse;
  });

  test("logs error and renders error json", () => {
    const error = new Error("Test Error");
    const handler = errorHandler(true);
    handler(error, req, res, () => {
      return;
    });

    expect(res.locals.logger.error).toBeCalledWith("Unhandled error", error);
    expect(res.status).toBeCalledWith(500);
    expect(res.json).toBeCalledWith({
      error: {
        message: "Test Error",
        stack: error.stack,
      },
    });
  });

  test("can turn off stack trace", () => {
    const error = new Error("Test Error");
    const handler = errorHandler(false);
    handler(error, req, res, () => {
      return;
    });

    expect(res.json).toBeCalledWith({
      error: {
        message: "Test Error",
        stack: undefined,
      },
    });
  });
});
