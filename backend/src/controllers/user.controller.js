import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { User } from "../models/user.model.js";
import {
  deleteFromCloudinary,
  uploadOnCloudinary,
} from "../utils/cloudinary.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { options } from "../constants.js";
import jwt from "jsonwebtoken";

const generateAccessAndRefereshTokens = async (userId) => {
  try {
    const user = await User.findOne(userId);
    const accessToken = user.generateAccessToken();
    const refreshToken = user.generateRefreshToken();

    user.refreshToken = refreshToken;
    await user.save({ validateBeforeSave: false });

    return { accessToken, refreshToken };
  } catch (error) {
    throw new ApiError(
      500,
      "Something went wrong while generating referesh and access token"
    );
  }
};

export const registerUser = asyncHandler(async (req, res) => {
  // get all the details
  const { username, email, fullname, password } = req.body;
  // check if any field is missing or empty
  const fields = [username, email, fullname, password];
  const IsEmptyValue = fields.some((field) => field?.trim() === undefined);

  if (IsEmptyValue) {
    throw new ApiError(400, "All fields are required");
  }

  // check if user already exist
  const existedUser = await User.findOne({ $or: [{ username }, { email }] });

  if (existedUser) {
    throw new ApiError(500, "User already exist");
  }
  // check if avatar and cover image are there
  let avatarLocalPath;
  let coverImageLocalPath;
  if (req.files && Array.isArray(req.files.avatar)) {
    if (req.files.avatar.length > 0) {
      avatarLocalPath = req.files.avatar[0].path;
    }

    if (req.files.coverImage.length > 0) {
      coverImageLocalPath = req.files.coverImage[0].path;
    }
  }

  if (!avatarLocalPath) {
    throw new ApiError(400, "Avatar file is required");
  }

  // upload on cloudinary
  const avatar = await uploadOnCloudinary(avatarLocalPath);
  const coverImage = await uploadOnCloudinary(coverImageLocalPath);

  // create user object
  const user = await User.create({
    username: username.toLowerCase(),
    avatar: avatar?.url,
    coverImage: coverImage?.url || "",
    email,
    fullname,
    password,
  });

  // check if user really created and if is created then return it without the password and refreshToken field
  const createdUser = await User.findById(user._id).select(
    "-password -refreshToken"
  );

  if (!createdUser) {
    throw new ApiError(500, "Something went wrong while registering the user");
  }

  return res
    .status(201)
    .json(new ApiResponse(201, createdUser, "User registered Successfully"));
});

export const loginUser = asyncHandler(async (req, res) => {
  // get all the details
  const { username, email, password } = req.body;
  // check if any field is missing or empty
  const fields = [username, email];
  const IsEmptyValue = fields.some((field) => field?.trim() === undefined);

  if (IsEmptyValue) {
    throw new ApiError(400, "All fields are required");
  }

  const existedUser = await User.findOne({ $or: [{ username }, { email }] });

  if (!existedUser) {
    throw new ApiError(404, "User doesn't exist's");
  }

  const isPasswordValid = await existedUser.isPasswordCorrect(password);

  if (!isPasswordValid) {
    throw new ApiError(401, "Invalid user credentials");
  }

  const { accessToken, refreshToken } = await generateAccessAndRefereshTokens(
    existedUser._id
  );

  const loggedInUser = await User.findById(existedUser._id).select(
    "-password -refreshToken"
  );

  return res
    .status(200)
    .cookie("accessToken", accessToken, options)
    .cookie("refreshToken", refreshToken, options)
    .json(
      new ApiResponse(
        200,
        { user: loggedInUser, accessToken, refreshToken },
        "User logged In Successfully"
      )
    );
});

export const logoutUser = asyncHandler(async (req, res) => {
  try {
    await User.findByIdAndUpdate(
      req?.user?._id,
      {
        $unset: {
          refreshToken: 1, // this removes the field from document
        },
      },
      {
        new: true,
      }
    );

    return res
      .status(200)
      .clearCookie("accessToken", options)
      .clearCookie("refreshToken", options)
      .json(new ApiResponse(200, {}, "User logout"));
  } catch (error) {
    throw new ApiError(
      500,
      error?.message ?? "Something went wrong while user logout"
    );
  }
});

export const changeCurrentPassword = asyncHandler(async (req, res) => {
  const { oldPassword, newPassword, confPassword } = req.body;

  const user = await User.findById(req?.user?._id);

  const isPasswordValid = await user.isPasswordCorrect(oldPassword);

  if (!isPasswordValid) {
    throw new ApiError(401, "Old password didn't match");
  }

  if (newPassword !== confPassword) {
    throw new ApiError(401, "New password doesn't match confirm password");
  }

  user.password = newPassword;
  await user.save({ validateBeforeSave: false });

  return res
    .status(200)
    .json(new ApiResponse(200, {}, "Your password has been changed!"));
});

export const updateUserAvatar = asyncHandler(async (req, res) => {
  try {
    //                                                                            _________public_id______
    // example_url: http://res.cloudinary.com/sjfklsd245/image/upload/v3253252532/azspeerulmysep7dmnnd.jpg - not exist's

    const newAvatarLocalPath = req.file?.path;

    if (!newAvatarLocalPath) {
      throw new ApiError(401, "Avatar path is required");
    }

    const user = await User.findOne(req.user?._id);
    const prevAvatarUrl = user.avatar;

    const prevAvatar_public_id = prevAvatarUrl?.slice(
      prevAvatarUrl.lastIndexOf("/") + 1,
      prevAvatarUrl.lastIndexOf(".")
    );

    const newAvatar = await uploadOnCloudinary(newAvatarLocalPath);

    if (!newAvatar?.url) {
      throw new ApiError(500, "Avatar upload failed");
    }

    user.avatar = newAvatar?.url;
    await user.save({ validateBeforeSave: false });

    await deleteFromCloudinary(prevAvatar_public_id);

    return res
      .status(200)
      .json(
        new ApiResponse(
          200,
          { avatar: user.avatar },
          "New Avatar uploaded successfully"
        )
      );
  } catch (error) {
    throw new ApiError(500, error?.message ?? "Error while uploading Avatar");
  }
});

export const updateUserCoverImage = asyncHandler(async (req, res) => {
  try {
    //                                                                            _________public_id______
    // example_url: http://res.cloudinary.com/sjfklsd245/image/upload/v3253252532/azspeerulmysep7dmnnd.jpg - not exist's

    const newCoverImageLocalPath = req.file?.path;

    if (!newCoverImageLocalPath) {
      throw new ApiError(401, "Cover image path is required");
    }

    const user = await User.findOne(req.user?._id);
    const prevCoverImageUrl = user.coverImage;

    const prevCoverImage_public_id = prevCoverImageUrl?.slice(
      prevCoverImageUrl.lastIndexOf("/") + 1,
      prevCoverImageUrl.lastIndexOf(".")
    );

    const newCoverImage = await uploadOnCloudinary(newCoverImageLocalPath);

    if (!newCoverImage?.url) {
      throw new ApiError(500, "Cover Image upload failed");
    }

    user.coverImage = newCoverImage?.url;
    await user.save({ validateBeforeSave: false });

    await deleteFromCloudinary(prevCoverImage_public_id);

    return res
      .status(200)
      .json(
        new ApiResponse(
          200,
          { coverImage: user.coverImage },
          "New Cover Image uploaded successfully"
        )
      );
  } catch (error) {
    throw new ApiError(
      500,
      error?.message ?? "Error while uploading Cover Image"
    );
  }
});

export const getCurrentUser = asyncHandler(async (req, res) => {
  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        { user: req?.user ?? {} },
        "Current User Fetched Successfully"
      )
    );
});

export const refreshAccessToken = asyncHandler(async (req, res) => {
  try {
    const incomingRefreshToken =
      req.cookies?.refreshToken || req.body?.refreshToken;

    if (!incomingRefreshToken) {
      throw new ApiError(401, "unauthorized request");
    }

    const decodedRefreshToken = jwt.verify(
      incomingRefreshToken,
      process.env.REFRESH_TOKEN_SECRET
    );

    if (!decodedRefreshToken) {
      throw new ApiError(401, "Invalid Refresh Token or Expired");
    }

    const user = await User.findById(decodedRefreshToken?._id);

    if (!user) {
      throw new ApiError(401, "Invalid refresh token, user not found");
    }

    if (user.refreshToken !== incomingRefreshToken) {
      throw new ApiError(401, "Refresh token is expired or used");
    }

    const accessToken = user.generateAccessToken();

    return res
      .status(200)
      .cookie("accessToken", accessToken)
      .json(new ApiResponse(200, { accessToken }, "Access Token Refreshed"));
  } catch (error) {
    throw new ApiError(401, error?.message ?? "Invalid Refresh Token");
  }
});

export const changeFullName = asyncHandler(async (req, res) => {
  try {
    const { fullname } = req.body;

    if (!fullname) {
      throw new ApiError(400, "Fullname is required");
    }

    const existedUser = await User.findById(req?.user?._id);

    if (!existedUser) {
      throw new ApiError(404, "User not found");
    }

    if (existedUser.fullname === fullname) {
      return res
        .status(400)
        .json(new ApiResponse(400, null, "Fullname is same as previous"));
    }

    const user = await User.findByIdAndUpdate(
      req?.user?._id,
      {
        $set: {
          fullname: fullname?.toLowerCase(),
        },
      },
      { new: true }
    ).select("-password -refreshToken");

    if (!user) {
      throw new ApiError(404, "User not found");
    }

    return res.status(200).json(new ApiResponse(200, user, "Fullname updated"));
  } catch (error) {
    throw new ApiError(500, error?.message ?? "Error while updating fullname");
  }
});

export const getUserChannelDetails = asyncHandler(async (req, res) => {
  const { username } = req.params;

  if (!username?.trim()) {
    throw new ApiError(400, "username is missing");
  }

  const channel = await User.aggregate([
    {
      $match: { username: username?.toLowerCase() },
    },
    {
      $lookup: {
        from: "subscriptions",
        localField: "_id",
        foreignField: "channel",
        as: "subscribers",
      },
    },
    {
      $lookup: {
        from: "subscriptions",
        localField: "_id",
        foreignField: "subscriber",
        as: "subscribedTo",
      },
    },
    {
      $addFields: {
        subscribersCount: {
          $size: "$subscribers",
        },
        channelsSubscribedToCount: {
          $size: "$subscribedTo",
        },
        isSubscribed: {
          $cond: {
            if: { $in: [req.user?._id, "$subscribers.subscriber"] },
            then: true,
            else: false,
          },
        },
      },
    },
    {
      $project: {
        fullName: 1,
        username: 1,
        subscribersCount: 1,
        channelsSubscribedToCount: 1,
        isSubscribed: 1,
        avatar: 1,
        coverImage: 1,
        email: 1,
      },
    },
  ]);

  if (!channel?.length) {
    throw new ApiError(404, "channel does not exists");
  }

  return res
    .status(200)
    .json(
      new ApiResponse(200, channel[0], "User channel fetched successfully")
    );
});

export const getUserWatchHistory = asyncHandler(async (req, res) => {
  const user = await User.aggregate([
    {
      $match: {
        _id: new mongoose.Types.ObjectId(req.user._id),
      },
    },
    {
      $lookup: {
        from: "videos",
        localField: "watchHistory",
        foreignField: "_id",
        as: "watchHistory",
        pipeline: [
          {
            $lookup: {
              from: "users",
              localField: "owner",
              foreignField: "_id",
              as: "owner",
              pipeline: [
                {
                  $project: {
                    fullName: 1,
                    username: 1,
                    avatar: 1,
                  },
                },
              ],
            },
          },
          {
            $addFields: {
              owner: {
                $first: "$owner",
              },
            },
          },
        ],
      },
    },
  ]);

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        user[0].watchHistory,
        "Watch history fetched successfully"
      )
    );
});
