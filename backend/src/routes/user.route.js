import { Router } from "express";
import {
  changeCurrentPassword,
  changeFullName,
  getCurrentUser,
  getUserChannelDetails,
  getUserWatchHistory,
  loginUser,
  logoutUser,
  refreshAccessToken,
  registerUser,
  updateUserAvatar,
  updateUserCoverImage,
} from "../controllers/user.controller.js";
import { upload } from "../middlewares/multer.middleware.js";
import { verifyUser } from "../middlewares/auth.middleware.js";

const userRouter = Router();

userRouter.post(
  "/register",
  upload.fields([
    {
      name: "avatar",
      maxCount: 1,
    },
    {
      name: "coverImage",
      maxCount: 1,
    },
  ]),
  registerUser
);

userRouter.post("/login", loginUser);
userRouter.post("/logout", verifyUser, logoutUser);
userRouter.patch("/change_password", verifyUser, changeCurrentPassword);

userRouter.patch(
  "/update_avatar",
  [verifyUser, upload.single("avatar")],
  updateUserAvatar
);

userRouter.patch(
  "/update_coverImage",
  [verifyUser, upload.single("coverImage")],
  updateUserCoverImage
);

userRouter.get("/current_user", verifyUser, getCurrentUser);
userRouter.post("/refreshAccessToken", refreshAccessToken);
userRouter.patch("/change_fullname", verifyUser, changeFullName);
userRouter.post("/c/:username", getUserChannelDetails);
userRouter.post("/user_history", verifyUser, getUserWatchHistory);

export default userRouter;
