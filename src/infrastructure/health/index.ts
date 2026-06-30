import express from "express";
import getLiveness from "./get-liveness.js";
import getReadiness from "./get-readiness.js";

const router = express.Router();
router.use(getLiveness);
router.use(getReadiness);

export default router;
