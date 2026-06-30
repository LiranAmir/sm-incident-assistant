import Joi from "joi";
import { Request, NextFunction } from "express";
import AppResponse from "../app-response.js";

const validateHandler =
  (schema: Joi.Schema) =>
  (req: Request, res: AppResponse, next: NextFunction) => {
    const { params, body } = req;
    const requestParams = Object.keys(params).length > 0 ? { params } : null;
    const requestBody = Object.keys(body).length > 0 ? { body } : null;

    const { error } = schema.validate(
      {
        ...requestParams,
        ...requestBody,
      },
      { abortEarly: false } // return all errors instead of just the first one
    );

    if (!error) {
      next();
    } else {
      const { details } = error;
      res.status(400).json({
        errors: details.map(({ message }) => ({ message })),
      });
    }
  };

export default validateHandler;
