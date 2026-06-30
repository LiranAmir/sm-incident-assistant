import express, { Request } from "express";
import Joi from "joi";
import redisClient from "../../redis-client.js";
import validateHandler from "../../middleware/validate-handler.js";
import AppResponse from "../../app-response.js";

const router = express.Router();

const updateUserSchema = Joi.object({
  params: Joi.object({
    id: Joi.string().guid().required(),
  }).required(),
  body: Joi.object({
    firstName: Joi.string().required(),
    lastName: Joi.string().required(),
  }).required(),
});

const updateUserHandler = async (req: Request, res: AppResponse) => {
  const key = `user:${req.params.id}`;
  const currentUser = await redisClient.json.get(key);
  const { firstName, lastName } = req.body;

  await redisClient.json.set(key, "$", {
    ...(currentUser as object),
    firstName,
    lastName,
  });

  res.locals.logger.customMetric("User Updated", { id: req.params.id });

  res.json({ ...(currentUser as object), firstName, lastName });
};

export default router.put(
  "/user/:id",
  validateHandler(updateUserSchema),
  updateUserHandler
);
