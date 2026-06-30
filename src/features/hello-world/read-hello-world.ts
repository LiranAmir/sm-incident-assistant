import express, { Request } from "express";
import AppResponse from "../../app-response.js";

const helloWorldRouter = express.Router();

helloWorldRouter.get("/", async (req: Request, res: AppResponse) => {
  res.locals.logger.info("Info message logged");
  res.locals.logger.debug("Debug message logged");
  res.send("Hello, world!");
});

export default helloWorldRouter;
