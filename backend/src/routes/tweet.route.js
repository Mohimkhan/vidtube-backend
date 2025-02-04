import { Router } from "express";
import {
  createTweet,
  deleteTweet,
  getUserTweets,
  updateTweet,
} from "../controllers/tweet.controller.js";
import { verifyUser } from "../middlewares/auth.middleware.js";

const tweetRouter = Router();

// for all below routes
tweetRouter.use(verifyUser);

tweetRouter.post("/create", createTweet);
tweetRouter.get("/user_tweets", getUserTweets);
tweetRouter.patch("/update/:tweetId", updateTweet);
tweetRouter.delete("/delete/:tweetId", deleteTweet);

export default tweetRouter;
