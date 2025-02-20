import { Router } from "express";
import { verifyUser } from "../middlewares/auth.middleware.js";
import { publishAVideo } from "../controllers/video.controller.js";
import { upload } from "../middlewares/multer.middleware.js";

const videoRouter = Router();

videoRouter.post(
  "/upload",
  [
    verifyUser,
    upload.fields([
      {
        name: "video",
        maxCount: 1,
      },
      {
        name: "thumbnail",
        maxCount: 1,
      },
    ]),
  ],
  publishAVideo
);

export default videoRouter;
