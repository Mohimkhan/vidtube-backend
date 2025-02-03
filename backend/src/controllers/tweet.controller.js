import { Tweet } from "../models/tweet.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const createTweet = asyncHandler(async (req, res) => {
  const { content } = req.body;
  const userId = req.user._id;

  if (!content) {
    throw new ApiError(401, "Content is missing");
  }

  if (!content?.trim().length < 1) {
    throw new ApiError(401, "Tweet must contain at least 1 character");
  }

  try {
    await Tweet.create({
      content,
      owner: userId,
    });

    return res
      .status(201)
      .json(new ApiResponse(201, {}, "Tweet created successfully"));
  } catch (error) {
    throw new ApiError(
      502,
      error?.message ?? "Something went wrong while creating tweet"
    );
  }
});

export const getUserTweets = asyncHandler(async (req, res) => {
  const userId = req.user._id;

  try {
    const tweets = await Tweet.find({
      owner: userId,
    }).select("-owner");

    return res
      .status(200)
      .json(
        new ApiResponse(200, { tweets }, "User tweets fetch successfullyF")
      );
  } catch (error) {
    throw new ApiError(
      503,
      error?.message ?? "Something went wrong while fetching the user tweets"
    );
  }
});
