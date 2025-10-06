import mongoose from "mongoose";
import { Video } from "../models/video.models.js";
import { Subscription } from "../models/subscription.models.js";
import { Like } from "../models/like.models.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const getChannelStats = asyncHandler(async (req, res) => {
  // TODO: Get the channel stats like total video views, total subscribers, total videos, total likes etc.

  const channelId = req.user._id;

  //total videos uploaded by the channel
  const totalVideos = await Video.countDocuments({ owner: channelId });

  //total views accros all channel videos
  const videos = await Video.find({ owner: channelId }, "views");
  const totalViews = videos.reduce((sum, video) => sum + (video.views || 0), 0);

  //total subscribers(user who subscibed to this channel)
  const totalSubscribers = await Subscription.countDocuments({
    channel: channelId,
  });

  //Total likes acroos all channel videos
  const videoIds = videos.map((video) => video._id);
  const totalLikes = await Like.countDocuments({ video: { $in: videoIds } });

  res.status(200).json(
    new ApiResponse(
      200,
      {
        totalVideos,
        totalViews,
        totalSubscribers,
        totalLikes,
      },
      "Channel stats fetched successfully"
    )
  );
});

const getChannelVideos = asyncHandler(async (req, res) => {
  // TODO: Get all the videos uploaded by the channel
  const channelId = req.user._id;
  const { page = 1, limit = 10 } = req.query;

  //find videos uploaded by the channel, paginated and sorted by lates
  const videos = await Video.find({ owner: channelId })
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(Number(limit));

  //count total videos for pagination
  const totalVideos = await Video.countDocuments({ owner: channelId });
  res.status(200).json(
    new ApiResponse(
      200,
      {
        videos,
        total: totalVideos,
        page: Number(page),
        limit: Number(limit),
        totalPages: Math.ceil(totalVideos / limit),
      },
      "Channel videos fetched successfully"
    )
  );
});

export { getChannelStats, getChannelVideos };
