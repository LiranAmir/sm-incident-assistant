import express from "express";
import createSubscription from "./create-subscription.js";
import readSubscription from "./read-subscription.js";

const router = express.Router();
router.use(createSubscription);
router.use(readSubscription);

export default router;
