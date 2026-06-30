import { Response } from "express";
import { CustomLogger } from "@redislabsdev/logger";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AppResponse<ResBody = any> = Response<
  ResBody,
  {
    logger: CustomLogger;
  }
>;

export default AppResponse;
