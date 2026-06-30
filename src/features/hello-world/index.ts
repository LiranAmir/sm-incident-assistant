import express from "express";
import readHelloWorld from "./read-hello-world.js";

const router = express.Router();
router.use(readHelloWorld);

export default router;
