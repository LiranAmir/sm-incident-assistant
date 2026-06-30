import express from "express";
import createUser from "./create-user.js";
import readUser from "./read-user.js";
import updateUser from "./update-user.js";
import deleteUser from "./delete-user.js";

const router = express.Router();
router.use(createUser);
router.use(readUser);
router.use(updateUser);
router.use(deleteUser);

export default router;
