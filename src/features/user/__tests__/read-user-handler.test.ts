import { vi, describe, test, expect } from "vitest";
import { Request } from "express";
import AppResponse from "../../../app-response.js";
import { readUserHandler } from "../read-user.js";
import * as redisClient from "../../../redis-client.js";

const userId = "e5cdcf1e-6688-4d3f-b1fd-4736ef6f0601";

vi.mock("../../../redis-client.js");
const setupRedisMock = (exists: boolean) => {
  const mockRedisClient = redisClient as unknown as {
    default: {
      exists: typeof vi.fn;
      json: {
        get: typeof vi.fn;
      };
    };
  };
  mockRedisClient.default = {
    exists: vi.fn(() => exists) as unknown as typeof vi.fn,
    json: {
      get: vi.fn(() => ({
        user: "John",
      })) as unknown as typeof vi.fn,
    },
  };
};

describe("Read user handler", () => {
  test("can read user", async () => {
    const req = {
      params: {
        id: userId,
      },
    } as unknown as Request;
    const res = {
      status: vi.fn(() => res),
      json: vi.fn(),
    } as unknown as AppResponse;

    setupRedisMock(true);

    await readUserHandler(req, res);

    expect(res.json).toBeCalledWith({ user: "John" });
  });

  test("sends 404 if user does not exist", async () => {
    const req = {
      params: {
        id: userId,
      },
    } as unknown as Request;
    const res = {
      status: vi.fn(() => res),
      json: vi.fn(),
      end: vi.fn(),
    } as unknown as AppResponse;

    setupRedisMock(false);

    await readUserHandler(req, res);

    expect(res.json).not.toBeCalled();
    expect(res.status).toBeCalledWith(404);
    expect(res.end).toBeCalled();
  });
});
