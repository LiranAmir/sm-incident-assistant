import { beforeEach, describe, expect, test } from "vitest";
import request from "supertest";
import express from "express";
import rootRouter from "../read-hello-world.js";
import { createMockApp } from "../../../mocks.js";

describe("router", () => {
  let app: express.Express | null = null;

  beforeEach(() => {
    app = createMockApp();
    app.use(rootRouter);
  });

  test("returns root route", async () => {
    const response = await request(app).get("/");
    expect(response.status).toEqual(200);
    expect(response.text).toEqual("Hello, world!");
  });
});
