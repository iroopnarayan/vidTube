import mongoose, { isValidObjectId } from "mongoose";
import { Tweet } from "../models/tweet.models.js";
import { User } from "../models/user.models.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

//TODO: create tweet
const createTweet = asyncHandler(async (req, res) => {
  const { content } = req.body;
  if (!content) {
    throw new ApiError(400, "Content is required");
  }
  const tweet = await Tweet.create({
    content,
    owner: req.user._id,
  });
  res
    .status(200)
    .json(new ApiResponse(201, tweet, "Tweet created successfully"));
});

// TODO: get user tweets
const getUserTweets = asyncHandler(async (req, res) => {
  const { userId } = req.params;
  if (!isValidObjectId(userId)) {
    throw new ApiError(400, "Invalid user ID");
  }
  const tweets = await Tweet.find({ owner: userId }).sort({
    createdAt: -1,
  });
  res
    .status(200)
    .json(new ApiResponse(200, tweets, "User tweets fetched successfully"));
});

//TODO: update tweet
const updateTweet = asyncHandler(async (req, res) => {
  const { tweetId } = req.params;
  const { content } = req.body;
  if (!isValidObjectId(tweetId)) {
    throw new ApiError(400, "Invalid User ID");
  }
  if (!content) {
    throw new ApiError(404, "Tweet content is required");
  }
  const tweet = await Tweet.findById(tweetId);
  if (!tweet) {
    throw new ApiError(404, "Tweet not found");
  }
  if (String(tweet.owner) !== String(req.user._id)) {
    throw new ApiError(403, "Unauthorized");
  }
  tweet.content = content;
  await tweet.save();
  res
    .status(200)
    .json(new ApiResponse(200, tweet, "Tweet updated successfully"));
});

//TODO: delete tweet
const deleteTweet = asyncHandler(async (req, res) => {
  const { tweetId } = req.params;
  if (!isValidObjectId(tweetId)) {
    throw new ApiError(400, "Invalid tweet ID");
  }
  const tweet = await Tweet.findById(tweetId);
  if (!tweet) {
    throw new ApiError(404, "Tweet not found");
  }
  if (String(tweet.owner) !== String(req.user._id)) {
    throw new ApiError(403, "Unauthorized");
  }
  await tweet.deleteOne();
  res
    .status(200)
    .json(new ApiResponse(200, null, "Tweet deleted successfully"));
});

export { createTweet, getUserTweets, updateTweet, deleteTweet };
