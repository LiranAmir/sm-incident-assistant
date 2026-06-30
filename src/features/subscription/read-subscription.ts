import express, { Request } from "express";
import Joi from "joi";
import redisClient from "../../redis-client.js";
import validateHandler from "../../middleware/validate-handler.js";
import AppResponse from "../../app-response.js";

const router = express.Router();

const readSubscriptionSchema = Joi.object({
  params: Joi.object({
    id: Joi.string().guid().required(),
  }),
});

const readSubscriptionHandler = async (req: Request, res: AppResponse) => {
  const key = `subscription:${req.params.id}`;

  const exists = await redisClient.exists(key);
  if (!exists) {
    res.status(404).end();
  } else {
    const response = await redisClient.json.get(key);
    res.json(response);
  }
};

export default router.get(
  "/subscription/:id",
  validateHandler(readSubscriptionSchema),
  readSubscriptionHandler
);
