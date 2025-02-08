import { Router } from "express";
import { verifyUser } from "../middlewares/auth.middleware.js";
import { addComment } from "../controllers/comment.controller.js";

const commentRouter = Router();

commentRouter.post(
  "/:videoId",
  verifyUser,
  addComment
);

export default commentRouter;
