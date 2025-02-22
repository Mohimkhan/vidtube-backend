import { Router } from "express";
import { verifyUser } from "../middlewares/auth.middleware.js";
import {
  deleteVideo,
  getVideoById,
  publishAVideo,
  togglePublishStatus,
  updateVideo,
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
videoRouter.patch(
  "/:videoId/toggle_publish_status",
  verifyUser,
  togglePublishStatus
);

videoRouter.patch("/:videoId/update", verifyUser, updateVideo);
videoRouter.delete("/:videoId", verifyUser, deleteVideo);

export default videoRouter;
