import { Router } from "express";
import {
  createTweet,
  getUserTweets,
  updateTweet,
} from "../controllers/tweet.controller.js";
import { verifyUser } from "../middlewares/auth.middleware.js";

const tweetRouter = Router();

tweetRouter.post("/create", verifyUser, createTweet);
tweetRouter.get("/user_tweets", verifyUser, getUserTweets);
tweetRouter.patch("/update/:tweetId", verifyUser, updateTweet);

export default tweetRouter;
