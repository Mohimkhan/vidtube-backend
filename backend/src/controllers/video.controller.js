import { Video } from "../models/video.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { uploadOnCloudinary } from "../utils/cloudinary.js";

/**
 * TODO: Thumbnail should be generated ‍and there are some work to do
 */

export const publishAVideo = asyncHandler(async (req, res) => {
  const { title, description } = req.body;
  const userId = req.user._id;
  const videoLocalPath = req.file.path;

  if (!title || !description) {
    throw new ApiError(401, "Title and description are required");
  }

  if (title.trim().length < 1 || description.trim().length < 1) {
    throw new ApiError(
      401,
      "Title and description must contain at least 1 character"
    );
  }

  if (!videoLocalPath) {
    throw new ApiError(401, "Video is required");
  }

  try {
    const uploadedVideo = await uploadOnCloudinary(videoLocalPath);

    const video = await Video.create({
      videoFile: uploadedVideo?.secure_url,
      thumbnail: uploadedVideo?.url,
      title,
      description,
      duration: uploadedVideo?.duration,
      owner: userId,
    });

    return res.status(200).json(
      new ApiResponse(
        200,
        {
          video: {
            title: video?.title,
            description: video?.description,
            views: video?.views,
            isPublished: video?.isPublished,
            videoUrl: video?.videoFile,
            duration: video?.duration,
            thumbnail: video?.thumbnail,
          },
        },
        "Video uploaded successfully"
      )
    );
  } catch (error) {
    throw new ApiError(
      error?.statusCode ?? 500,
      error?.message ?? "Something went wrong while creating video"
    );
  }
});
