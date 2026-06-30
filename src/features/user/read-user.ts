import express, { Request } from "express";
import Joi from "joi";
import redisClient from "../../redis-client.js";
import validateHandler from "../../middleware/validate-handler.js";
import AppResponse from "../../app-response.js";

const router = express.Router();

const readUserSchema = Joi.object({
  params: Joi.object({
    id: Joi.string().guid().required(),
  }).required(),
});

export const readUserHandler = async (req: Request, res: AppResponse) => {
  const key = `user:${req.params.id}`;
  const exists = await redisClient.exists(key);

  if (!exists) {
    res.status(404).end();
  } else {
    const response = await redisClient.json.get(key);
    res.json(response);
  }
};

export default router.get(
  "/user/:id",
  validateHandler(readUserSchema),
  readUserHandler
);
