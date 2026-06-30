import { vi, beforeEach, describe, expect, test } from "vitest";
import { NextFunction, Request } from "express";
import Joi from "joi";
import AppResponse from "../../app-response.js";
import validateHandler from "../validate-handler.js";

describe("validateHandler", () => {
  let req: Request;
  let res: AppResponse;
  let next: NextFunction;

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
    next = vi.fn() as unknown as NextFunction;
  });

  test("request parameters validation successful", () => {
    const schema = Joi.object({
      params: Joi.object({
        id: Joi.string().required(),
      }),
    });
    const handler = validateHandler(schema);

    req.params = { id: "1" };
    req.body = {};

    handler(req, res, next);

    expect(next).toBeCalledTimes(1);
    expect(res.status).toBeCalledTimes(0);
    expect(res.json).toBeCalledTimes(0);
  });

  test("request parameters validation unsuccessful", () => {
    const schema = Joi.object({
      params: Joi.object({
        id: Joi.string().required(),
      }),
    });
    const handler = validateHandler(schema);

    req.params = { testId: "1" };
    req.body = {};

    handler(req, res, next);

    expect(next).toBeCalledTimes(0);
    expect(res.status).toBeCalledWith(400);
    expect(res.json).toBeCalledWith({
      errors: [
        { message: '"params.id" is required' },
        { message: '"params.testId" is not allowed' },
      ],
    });
  });

  test("request body validation successful", () => {
    const schema = Joi.object({
      body: Joi.object({
        test: Joi.number().required(),
      }),
    });
    const handler = validateHandler(schema);

    req.params = {};
    req.body = { test: 1 };

    handler(req, res, next);

    expect(next).toBeCalledTimes(1);
    expect(res.status).toBeCalledTimes(0);
    expect(res.json).toBeCalledTimes(0);
  });

  test("request body validation unsuccessful", () => {
    const schema = Joi.object({
      body: Joi.object({
        test: Joi.number().required(),
      }),
    });
    const handler = validateHandler(schema);

    req.params = {};
    req.body = { test: "abc" };

    handler(req, res, next);

    expect(next).toBeCalledTimes(0);
    expect(res.status).toBeCalledWith(400);
    expect(res.json).toBeCalledWith({
      errors: [{ message: '"body.test" must be a number' }],
    });
  });

  test("request parameters and body validation successful", () => {
    const schema = Joi.object({
      params: Joi.object({
        id: Joi.string().required(),
      }),
      body: Joi.object({
        test: Joi.number().required(),
      }),
    });
    const handler = validateHandler(schema);

    req.params = { id: "2" };
    req.body = { test: 2 };

    handler(req, res, next);

    expect(next).toBeCalledTimes(1);
    expect(res.status).toBeCalledTimes(0);
    expect(res.json).toBeCalledTimes(0);
  });

  test("request parameters and body validation unsuccessful", () => {
    const schema = Joi.object({
      params: Joi.object({
        testId: Joi.string().required(),
      }),
      body: Joi.object({
        test: Joi.number().required(),
      }),
    });
    const handler = validateHandler(schema);

    req.params = { id: "2" };
    req.body = { test: "def" };

    handler(req, res, next);

    expect(next).toBeCalledTimes(0);
    expect(res.status).toBeCalledWith(400);
    expect(res.json).toBeCalledWith({
      errors: [
        { message: '"params.testId" is required' },
        { message: '"params.id" is not allowed' },
        { message: '"body.test" must be a number' },
      ],
    });
  });
});
