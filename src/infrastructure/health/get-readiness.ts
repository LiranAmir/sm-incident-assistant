import express, { Request } from "express";
import AppResponse from "../../app-response.js";
import redisClient from "../../redis-client.js";

const router = express.Router();

export const getReadinessHandler = async (req: Request, res: AppResponse) => {
  const isReady = redisClient.isReady;

  if (isReady) {
    res.status(200).end();
  } else {
    res.status(503).end();
  }
};

export default router.get("/readiness", getReadinessHandler);
