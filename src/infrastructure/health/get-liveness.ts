import express, { Request } from "express";
import AppResponse from "../../app-response.js";
import packageJson from "#package.json" assert { type: "json" };

const router = express.Router();

export const getLivenessHandler = async (req: Request, res: AppResponse) => {
  const apiVersion = packageJson.version;
  res.json({ apiVersion });
};

export default router.get("/liveness", getLivenessHandler);
