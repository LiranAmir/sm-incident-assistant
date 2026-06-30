import express, { Request } from "express";
import { randomUUID } from "node:crypto";
import Joi from "joi";
import validateHandler from "../../middleware/validate-handler.js";
import redisClient from "../../redis-client.js";
import AppResponse from "../../app-response.js";

const router = express.Router();

export const createSubscriptionSchema = Joi.object({
  body: Joi.object({
    accountId: Joi.string().guid().required(),
    subscriptionName: Joi.string().required(),
  }).required(),
});

const readSubscriptionHandler = async (req: Request, res: AppResponse) => {
  const newId = randomUUID();
  const key = `subscription:${newId}`;
  const { accountId, subscriptionName } = req.body;

  await redisClient.json.set(key, "$", { accountId, subscriptionName });

  res.status(201).json({ accountId, subscriptionName, _id: newId });
};

export default router.post(
  "/subscription",
  validateHandler(createSubscriptionSchema),
  readSubscriptionHandler
);
