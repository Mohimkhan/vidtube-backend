import { Router } from "express";
import { createTweet, getUserTweets } from "../controllers/tweet.controller.js";
import { verifyUser } from "../middlewares/auth.middleware.js";

const tweetRouter = Router();

tweetRouter.post("/create", verifyUser, createTweet);
tweetRouter.get("/user_tweets", verifyUser, getUserTweets);

export default tweetRouter;
