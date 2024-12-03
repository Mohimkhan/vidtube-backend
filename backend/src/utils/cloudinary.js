import { v2 as cloudinary } from "cloudinary";
import fs from "fs";
import { ApiError } from "./ApiError.js";

// Configuration
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_CLOUD_API_KEY,
  api_secret: process.env.CLOUDINARY_CLOUD_API_SECRET, // Click 'View Credentials' below to copy your API secret
});

// upload image
const uploadOnCloudinary = async (localFilePath) => {
  try {
    if (!localFilePath) return null;
    //upload the file on cloudinary
    const response = await cloudinary.uploader.upload(localFilePath, {
      resource_type: "auto",
    });
    // file has been uploaded successfully
    fs.unlinkSync(localFilePath);
    return response;
  } catch (error) {
    fs.unlinkSync(localFilePath); // remove the locally saved temporary file as the upload operation got failed
    return null;
  }
};

// destroy an asset
export const deleteFromCloudinary = async (public_id) => {
  try {
    if (!public_id) {
      throw new ApiError(401, "Public_id is required");
    }

    const options = { invalidate: true };

    const response = await cloudinary.uploader
      .destroy(public_id, options)
      .then((result) => result);

    if (response.result !== "ok") {
      throw new ApiError(500, "Error while deleting the old avatar");
    }

    return response; // {result: "ok"}
  } catch (error) {
    throw new ApiError(501, error?.message ?? "Error while deleting old asset");
  }
};

export { uploadOnCloudinary };
