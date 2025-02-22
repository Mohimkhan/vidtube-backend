import { Video } from "../models/video.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { uploadOnCloudinary } from "../utils/cloudinary.js";

export const publishAVideo = asyncHandler(async (req, res) => {
  const { title, description } = req.body;
  const userId = req.user?._id;

  if (!title || !description) {
    throw new ApiError(401, "Title and description are required");
  }

  if (title.trim().length < 1 || description.trim().length < 1) {
    throw new ApiError(
      401,
      "Title and description must contain at least 1 character"
    );
  }

  // check if video and thumbnai are there
  let videoLocalPath;
  let thumbnailLocalPath;
  if (
    req.files &&
    (Array.isArray(req.files.video) || Array.isArray(req.files.thumbnail))
  ) {
    if (req.files.video.length > 0) {
      videoLocalPath = req.files.video[0].path;
    }

    if (req.files.thumbnail.length > 0) {
      thumbnailLocalPath = req.files.thumbnail[0].path;
    }
  }

  if (!videoLocalPath) {
    throw new ApiError(401, "Video is required");
  }

  if (!thumbnailLocalPath) {
    throw new ApiError(401, "thumbnail is required");
  }

  try {
    const uploadedVideo = await uploadOnCloudinary(videoLocalPath);
    const uploadThumbnail = await uploadOnCloudinary(thumbnailLocalPath);

    const video = await Video.create({
      videoFile: uploadedVideo?.secure_url,
      thumbnail: uploadThumbnail?.secure_url,
      title,
      description,
      duration: uploadedVideo?.duration,
      owner: userId,
    });

    return res.status(201).json(
      new ApiResponse(
        201,
        {
          video,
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

export const getVideoById = asyncHandler(async (req, res) => {
  const { videoId } = req.params;

  if (!videoId) {
    throw new ApiError(401, "Provided video Id is not correct");
  }

  try {
    const video = await Video.findById(videoId);

    if (!video) {
      throw new ApiError(404, "Video not found");
    }

    return res
      .status(200)
      .json(new ApiResponse(200, { video }, "Successfully fetched video"));
  } catch (error) {
    throw new ApiError(
      error?.statusCode ?? 500,
      error?.message ?? "Something went wrong while fetching video"
    );
  }
});

export const updateVideo = asyncHandler(async (req, res) => {
  /**
   * TODO[FIX]: User can update thumnail also
   */

  const { videoId } = req.params;
  const { title, description } = req.body;
  const userId = req.user?._id;

  if (!title || !description) {
    throw new ApiError(401, "title or description can not be empty");
  }

  if (title.trim().length < 1 || description.trim().length < 1) {
    throw new ApiError(
      401,
      "Title and description must contain at least 1 character"
    );
  }

  try {
    const video = await Video.findById(videoId);

    if (!video) {
      throw new ApiError(404, "Video not found");
    }

    if (video.owner.toString() !== userId.toString()) {
      throw new ApiError(403, "You are not authorized to update the video");
    }

    // update the video with latest title and description and return update video without the owner property
    const updatedVideo = await Video.findOneAndUpdate(
      {
        $and: [{ _id: videoId }, { owner: userId }],
      },
      {
        $set: {
          title,
          description,
        },
      },
      {
        new: true,
        projection: {
          owner: 0,
        },
      }
    );

    return res
      .status(200)
      .json(
        new ApiResponse(
          200,
          { video: updatedVideo },
          "Successfully updated video"
        )
      );
  } catch (error) {
    throw new ApiError(
      error?.statusCode ?? 500,
      error?.message ?? "Something went wrong while updating video"
    );
  }
});

export const togglePublishStatus = asyncHandler(async (req, res) => {
  const { videoId } = req.params;
  const userId = req.user?._id;

  if (!videoId) {
    throw new ApiError(401, "Provided video Id is not correct");
  }

  try {
    const video = await Video.findById(videoId);

    if (!video) {
      throw new ApiError(404, "Video not found");
    }

    if (video.owner.toString() !== userId.toString()) {
      throw new ApiError(
        403,
        "You are unauthorize to toggle the publish status of this video"
      );
    }

    const updatedVideo = await Video.findOneAndUpdate(
      {
        $and: [{ _id: videoId }, { owner: userId }],
      },
      {
        $set: {
          isPublished: !video.isPublished,
        },
      },
      {
        new: true,
        projection: {
          owner: 0,
        },
      }
    );

    return res
      .status(200)
      .json(
        new ApiResponse(
          200,
          { video: updatedVideo },
          "Successfully updated video publish status"
        )
      );
  } catch (error) {
    throw new ApiError(
      error?.statusCode ?? 500,
      error?.message ??
        "Something went wrong while toggling video publish status"
    );
  }
});

export const deleteVideo = asyncHandler(async (req, res) => {
  const { videoId } = req.params;
  const userId = req.user._id;

  if (!videoId) {
    throw new ApiError(401, "Provided video Id is not correct");
  }

  try {
    const video = await Video.findById(videoId);

    if (!video) {
      throw new ApiError(404, "Video not found or it might be deleted already");
    }

    if (video.owner.toString() !== userId.toString()) {
      throw new ApiError(403, "You are not authorize to delete the video");
    }

    const deletedVideo = await Video.findOneAndDelete({
      $and: [{ _id: videoId }, { owner: userId }],
    });

    return res
      .status(200)
      .json(
        new ApiResponse(
          200,
          { video: deletedVideo },
          "Successfully deleted video"
        )
      );
  } catch (error) {
    throw new ApiError(
      error?.statusCode ?? 500,
      error?.message ?? "Something went wrong while deleting video"
    );
  }
});
