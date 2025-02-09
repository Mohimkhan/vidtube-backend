import { Router } from "express";
import { verifyUser } from "../middlewares/auth.middleware.js";
import {
  addComment,
  updateComment,
} from "../controllers/comment.controller.js";

const commentRouter = Router();

commentRouter.post("/:videoId", verifyUser, addComment);

commentRouter.post("/:videoId/update/:commentId", verifyUser, updateComment);

export default commentRouter;
