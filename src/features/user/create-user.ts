import express, { Request } from "express";
import Joi from "joi";
import { randomUUID } from "node:crypto";
import redisClient from "../../redis-client.js";
import validateHandler from "../../middleware/validate-handler.js";
import AppResponse from "../../app-response.js";

const router = express.Router();

const createUserSchema = Joi.object({
  body: Joi.object({
    email: Joi.string().email().required(),
    firstName: Joi.string().required(),
    lastName: Joi.string().required(),
  }).required(),
});

export const createUserHandler = async (req: Request, res: AppResponse) => {
  const newId = randomUUID();
  const key = `user:${newId}`;
  const { email, firstName, lastName } = req.body;

  await redisClient.json.set(key, "$", { email, firstName, lastName });

  res.locals.logger.customMetric("User Created", { id: newId });

  res.status(201).json({ email, firstName, lastName, _id: newId });
};

export default router.post(
  "/user",
  validateHandler(createUserSchema),
  createUserHandler
);
