import { vi, describe, test, expect } from "vitest";
import { Request } from "express";
import AppResponse from "../../../app-response.js";
import { getLivenessHandler } from "../get-liveness.js";

vi.mock("#package.json", () => ({
  default: {
    version: "1.2.1",
  },
}));

describe("Liveness handler", () => {
  test("responds with api version", async () => {
    const req = {} as unknown as Request;
    const res = {
      json: vi.fn(),
    } as unknown as AppResponse;

    await getLivenessHandler(req, res);

    expect(res.json).toHaveBeenCalledWith({ apiVersion: "1.2.1" });
  });
});
