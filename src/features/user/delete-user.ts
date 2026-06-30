import express, { Request } from "express";
import Joi from "joi";
import redisClient from "../../redis-client.js";
import validateHandler from "../../middleware/validate-handler.js";
import AppResponse from "../../app-response.js";

const router = express.Router();

const deleteUserSchema = Joi.object({
  params: Joi.object({
    id: Joi.string().guid().required(),
  }).required(),
});

const deleteEntityHandler = async (req: Request, res: AppResponse) => {
  const key = `user:${req.params.id}`;

  await redisClient.json.del(key);

  res.locals.logger.customMetric("User Deleted", { id: req.params.id });

  res.status(204).json({});
};

export default router.delete(
  "/user/:id",
  validateHandler(deleteUserSchema),
  deleteEntityHandler
);
