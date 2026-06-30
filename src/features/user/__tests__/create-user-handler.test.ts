import { vi, describe, test, expect } from "vitest";
import { Request } from "express";
import AppResponse from "../../../app-response.js";
import { createUserHandler } from "../create-user.js";
import * as redisClient from "../../../redis-client.js";

const expectedUUID = "9eae10bf-6e57-401e-a194-608e98f13950";

vi.mock("node:crypto", () => ({
  randomUUID: vi.fn(() => expectedUUID),
}));

vi.mock("../../../redis-client.js");
const setupRedisMock = () => {
  const mockRedisClient = redisClient as unknown as {
    default: {
      json: {
        set: typeof vi.fn;
      };
    };
  };
  mockRedisClient.default = {
    json: {
      set: vi.fn() as unknown as typeof vi.fn,
    },
  };
  return mockRedisClient;
};

describe("Create user handler", () => {
  test("can create user", async () => {
    const req = {
      body: {
        email: "john@redis.com",
        firstName: "John",
        lastName: "Smith",
      },
    } as unknown as Request;
    const res = {
      status: vi.fn(() => res),
      json: vi.fn(),
      locals: {
        logger: {
          customMetric: vi.fn(),
        },
      },
    } as unknown as AppResponse;

    const mockRedisClient = setupRedisMock();

    await createUserHandler(req, res);

    expect(mockRedisClient.default.json.set).toBeCalledWith(
      `user:${expectedUUID}`,
      "$",
      {
        ...req.body,
      }
    );

    expect(res.locals.logger.customMetric).toBeCalledWith("User Created", {
      id: expectedUUID,
    });

    expect(res.json).toBeCalledWith({
      email: "john@redis.com",
      firstName: "John",
      lastName: "Smith",
      _id: expectedUUID,
    });
  });
});
