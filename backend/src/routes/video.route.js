import { Router } from "express";
import { verifyUser } from "../middlewares/auth.middleware.js";
import {
  getVideoById,
  publishAVideo,
  togglePublishStatus,
} from "../controllers/video.controller.js";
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
videoRouter.get(
  "/:videoId/toggle_publish_status",
  verifyUser,
  togglePublishStatus
);

export default videoRouter;
