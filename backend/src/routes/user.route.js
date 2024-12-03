import { Router } from "express";
import {
  changeCurrentPassword,
  loginUser,
  logoutUser,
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
userRouter.post("/change_password", verifyUser, changeCurrentPassword);

userRouter.post(
  "/update_avatar",
  [verifyUser, upload.single("avatar")],
  updateUserAvatar
);

userRouter.post(
  "/update_coverImage",
  [verifyUser, upload.single("coverImage")],
  updateUserCoverImage
);

export default userRouter;
