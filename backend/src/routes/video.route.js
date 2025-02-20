import { Router } from "express";
import { verifyUser } from "../middlewares/auth.middleware.js";
import { getVideoById, publishAVideo } from "../controllers/video.controller.js";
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

videoRouter.get("/:videoId", getVideoById);

export default videoRouter;
