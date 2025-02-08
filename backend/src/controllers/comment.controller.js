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
    throw new ApiError(401, "Tweet must contain at least 1 character");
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
