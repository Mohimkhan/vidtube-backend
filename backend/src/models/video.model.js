import mongoose, { Schema } from "mongoose";
import mongooseAggregatePaginate from "mongoose-aggregate-paginate-v2";

const videoSchema = new Schema(
  {
    videoFile: {
      type: String, // cloudinary url
      required: [true, "Video is required"],
    },
    thumbnail: {
      type: String, // cloudinary url
      required: [true, "Thumbnail is required"],
    },
    title: {
      type: String,
      required: [true, "Title is required"],
      maxLength: [100, "Title cannot exceed 100 characters."],
      minLength: [1, "Title must contain at least 1 character."],
    },

    description: {
      type: String,
      required: [true, "Description is required"],
      maxLength: [100, "Title cannot exceed 100 characters."],
      minLength: [1, "Title must contain at least 1 character."],
    },
    duration: {
      type: Number, // cloudinary url
      required: true,
    },
    views: {
      type: Number,
      default: 0,
    },
    isPublished: {
      type: Boolean,
      default: true,
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
  },
  { timestamps: true }
);

videoSchema.plugin(mongooseAggregatePaginate);

export const Video =
  mongoose.models.Video || mongoose.model("Video", videoSchema);
