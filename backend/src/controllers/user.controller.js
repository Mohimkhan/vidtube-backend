import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { User } from "../models/user.model.js";
import { uploadOnCloudinary } from "../utils/cloudinary.js";
import { ApiResponse } from "../utils/ApiResponse.js";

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
