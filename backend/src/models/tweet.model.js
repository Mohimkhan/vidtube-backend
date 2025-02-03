import mongoose, { Schema } from "mongoose";

const tweetSchema = new Schema(
  {
    content: {
      type: String,
      required: true,
      maxlength: [280, "Tweet cannot exceed 280 characters."],
      minlength: [1, "Tweet must contain at least 1 character."],
      trim: true,
    },
    owner: {
      type: Schema.Types.ObjectId,
      ref: "User",
    },
  },
  { timestamps: true }
);

export const Tweet =
  mongoose.models.Tweet || mongoose.model("Tweet", tweetSchema);
