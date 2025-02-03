import { Router } from "express";
import { createTweet } from "../controllers/tweet.controller.js";
import { verifyUser } from "../middlewares/auth.middleware.js";

const tweetRouter = Router();

tweetRouter.post("/create", verifyUser, createTweet);

export default tweetRouter;
