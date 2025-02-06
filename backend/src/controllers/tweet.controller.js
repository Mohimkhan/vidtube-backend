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

  if (content?.trim().length < 1) {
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
      error?.statusCode ?? 500,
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
      error?.statusCode ?? 500,
      error?.message ?? "Something went wrong while fetching the user tweets"
    );
  }
});

export const updateTweet = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const { tweetId } = req.params;
  const { content: newContent } = req.body;

  try {
    if (!newContent || newContent?.trim().length < 1) {
      throw new ApiError(400, "Content is missing");
    }

    const existedTweet = await Tweet.findById(tweetId);

    if (!existedTweet) {
      throw new ApiError(404, "No tweet found for the specified Id");
    }

    if (existedTweet.owner.toString() !== userId.toString()) {
      throw new ApiError(403, "You are not authorized to update this tweet");
    }

    if (existedTweet.content === newContent) {
      throw new ApiError(400, "New content not found, Try updating it");
    }

    const updatedTweet = await Tweet.findOneAndUpdate(
      { _id: tweetId },
      { $set: { content: newContent } },
      { new: true, projection: { owner: 0 } }
    );

    return res
      .status(200)
      .json(
        new ApiResponse(
          200,
          { tweet: updatedTweet },
          "User tweet updated successfully"
        )
      );
  } catch (error) {
    throw new ApiError(
      error?.statusCode ?? 500,
      error?.message ?? "Something went wrong while updating the tweet"
    );
  }
});

export const deleteTweet = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const { tweetId } = req.params;

  try {
    const existedTweet = await Tweet.findById(tweetId);

    if (!existedTweet) {
      throw new ApiError(404, "Not found tweet with specified Id");
    }

    if (existedTweet.owner.toString() !== userId.toString()) {
      throw new ApiError(403, "You are not authorized to delete this tweet");
    }

    const deletedTweet = await Tweet.findByIdAndDelete(tweetId).select(
      "-owner"
    );

    return res
      .status(200)
      .json(
        new ApiResponse(
          200,
          { tweet: deletedTweet },
          "Tweet deleted successfully"
        )
      );
  } catch (error) {
    throw new ApiError(
      error?.statusCode ?? 500,
      error?.message ?? "Something went wrong while deleting the tweet"
    );
  }
});
