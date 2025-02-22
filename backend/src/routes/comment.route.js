import { Router } from "express";
import { verifyUser } from "../middlewares/auth.middleware.js";
import {
  addComment,
  deleteComment,
  updateComment,
} from "../controllers/comment.controller.js";

const commentRouter = Router();

commentRouter.post("/:videoId", verifyUser, addComment);
commentRouter.patch("/:videoId/update/:commentId", verifyUser, updateComment);
commentRouter.delete("/:videoId/delete/:commentId", verifyUser, deleteComment);

export default commentRouter;
