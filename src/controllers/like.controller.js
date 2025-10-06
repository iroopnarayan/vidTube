import mongoose, { isValidObjectId } from "mongoose";
import { Like } from "../models/like.models.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

//TODO: toggle like on video
const toggleVideoLike = asyncHandler(async (req, res) => {
  const { videoId } = req.params;
  if (!isValidObjectId(videoId)) {
    throw new ApiError(400, "Invalid video ID");
  }

  const userId = req.user._id;
  const existingLike = await Like.findOne({ video: videoId, likedBy: userId });
  if (existingLike) {
    await existingLike.deleteOne();
    return res
      .status(200)
      .json(new ApiResponse(200, null, "Video unliked successfully"));
  }

  await Like.create({ video: videoId, likedBy: userId });
  res.status(201).json(new ApiResponse(201, null, "Video like succesfully"));
});

//TODO: toggle like on comment
const toggleCommentLike = asyncHandler(async (req, res) => {
  const { commentId } = req.params;
  if (!isValidObjectId(commentId)) {
    throw new ApiError(400, "Invalid comment ID");
  }
  const userId = req.user._id;
  const existingLike = await Like.findOne({
    comment: commentId,
    likedBy: userId,
  });
  if (existingLike) {
    await existingLike.deleteOne();
    return res
      .status(200)
      .json(new ApiResponse(200, null, "Comment unliked successfully"));
  }
  await Like.create({ comment: commentId, likedBy: userId });
  res
    .status(200)
    .json(new ApiResponse(201, null, "Comment liked successfully"));
});

//TODO: toggle like on tweet
const toggleTweetLike = asyncHandler(async (req, res) => {
  const { tweetId } = req.params;
  if (!isValidObjectId(tweetId)) {
    throw new ApiError(400, "Invalid tweet ID");
  }
  const userId = req.user._id;
  const existingLike = await Like.findOne({ tweet: tweetId, likedBy: userId });
  if (existingLike) {
    await existingLike.deleteOne();
    return res
      .status(200)
      .json(new ApiResponse(200, null, "Tweet unliked successfully"));
  }
  await Like.create({ tweet: tweetId, likedBy: userId });
  res.status(200).json(new ApiResponse(200, null, "Tweet liked successfully"));
});

//TODO: get all liked videos
const getLikedVideos = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const like = await Like.find({
    likedBy: userId,
    video: { $exists: true },
  }).populate("video");
  const likedVideos = like.map((like) => like.video);
  res
    .status(200)
    .json(
      new ApiResponse(200, { likedVideos }, "Likes videos fetched successfully")
    );
});

export { toggleCommentLike, toggleTweetLike, toggleVideoLike, getLikedVideos };
