import { Comment } from "../models/comment.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const addComment = asyncHandler(async (req, res) => {
  const { content } = req.body;
  const userId = req.user._id;
  const { videoId } = req.params;

  if (!videoId) {
    throw new ApiError(401, "Video ID is missing");
  }

  if (!content) {
    throw new ApiError(401, "Content is missing");
  }

  if (content?.trim().length < 1) {
    throw new ApiError(401, "Comment must contain at least 1 character");
  }

  try {
    const newComment = await Comment.create({
      content,
      owner: userId,
      video: videoId,
    });

    // Use `.toObject()` and delete unwanted fields before sending response
    const { video, owner, ...filteredComment } = newComment.toObject();

    return res
      .status(201)
      .json(
        new ApiResponse(
          201,
          { comment: filteredComment },
          "Comment created successfully"
        )
      );
  } catch (error) {
    throw new ApiError(
      error?.statusCode ?? 500,
      error?.message ?? "Something went wrong while creating comment"
    );
  }
});

export const updateComment = asyncHandler(async (req, res) => {
  const { content: newContent } = req.body;
  const userId = req.user._id;
  const { videoId, commentId } = req.params;

  try {
    if (!videoId) {
      throw new ApiError(401, "Video ID is missing");
    }

    if (!commentId) {
      throw new ApiError(401, "Comment ID is missing");
    }

    if (!newContent) {
      throw new ApiError(401, "Content is missing");
    }

    if (newContent?.trim().length < 1) {
      throw new ApiError(401, "Comment must contain at least 1 character");
    }

    const existingComment = await Comment.findOne({
      $and: [{ _id: commentId, video: videoId }],
    });

    if (!existingComment) {
      throw new ApiError(404, "Comment not found, check the ID's carefully");
    }

    if (existingComment.owner.toString() !== userId.toString()) {
      throw new ApiError(403, "You are not authorized to update this comment");
    }

    const updatedComment = await Comment.findOneAndUpdate(
      { $and: [{ _id: commentId }, { owner: userId }, { video: videoId }] },
      { content: newContent },
      { new: true, projection: { owner: 0 } }
    );

    return res
      .status(200)
      .json(
        new ApiResponse(
          200,
          { comment: updatedComment },
          "Comment updated successfully"
        )
      );
  } catch (error) {
    throw new ApiError(
      error?.statusCode ?? 500,
      error?.message ?? "Something went wrong while updating comment"
    );
  }
});

export const deleteComment = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const { videoId, commentId } = req.params;

  try {
    if (!videoId) {
      throw new ApiError(401, "Video ID is missing");
    }

    if (!commentId) {
      throw new ApiError(401, "Comment ID is missing");
    }

    const existingComment = await Comment.findOne({
      $and: [{ _id: commentId, video: videoId }],
    });

    if (!existingComment) {
      throw new ApiError(
        404,
        "Comment not found, check the ID's carefully or it might be deleted already"
      );
    }

    if (existingComment.owner.toString() !== userId.toString()) {
      throw new ApiError(403, "You are not authorized to delete this comment");
    }

    const deletedComment = await Comment.findOneAndDelete(
      { $and: [{ _id: commentId }, { owner: userId }, { video: videoId }] },
      {
        projection: { owner: 0 },
      }
    );

    return res
      .status(200)
      .json(
        new ApiResponse(
          200,
          { comment: deletedComment },
          "Comment updated successfully"
        )
      );
  } catch (error) {
    throw new ApiError(
      error?.statusCode ?? 500,
      error?.message ?? "Something went wrong while deleting comment"
    );
  }
});
