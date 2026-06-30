import { vi, describe, test, expect } from "vitest";
import { Request } from "express";
import AppResponse from "../../../app-response.js";
import { getReadinessHandler } from "../get-readiness.js";
import * as redisClient from "../../../redis-client.js";

vi.mock("../../../redis-client.js");
const setupRedisMock = (isReady: boolean) => {
  const mockRedisClient = redisClient as unknown as {
    default: {
      isReady: boolean;
    };
  };
  mockRedisClient.default = {
    isReady,
  };
};

describe("Readiness handler", () => {
  test("is ready when redis is ready", async () => {
    const req = {} as unknown as Request;
    const res = {
      status: vi.fn(() => res),
      end: vi.fn(),
    } as unknown as AppResponse;

    setupRedisMock(true);

    await getReadinessHandler(req, res);

    expect(res.status).toBeCalledWith(200);
    expect(res.end).toHaveBeenCalledOnce();
  });

  test("is not ready when ready is not ready", async () => {
    const req = {} as unknown as Request;
    const res = {
      status: vi.fn(() => res),
      end: vi.fn(),
    } as unknown as AppResponse;

    setupRedisMock(false);

    await getReadinessHandler(req, res);

    expect(res.status).toBeCalledWith(503);
    expect(res.end).toHaveBeenCalledOnce();
  });
});
