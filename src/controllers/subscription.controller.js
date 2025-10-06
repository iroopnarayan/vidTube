import mongoose, { isValidObjectId } from "mongoose";
import { User } from "../models/user.models.js";
import { Subscription } from "../models/subscription.models.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

// TODO: toggle subscription
const toggleSubscription = asyncHandler(async (req, res) => {
  const { channelId } = req.params;
  if (!isValidObjectId(channelId)) {
    throw new ApiError(400, "Invalid channel ID");
  }
  const subscriberId = await req.user._id;
  if (String(subscriberId) === String(channelId)) {
    throw new ApiError(400, "Cannot subscriber to your own channel");
  }
  const existingSub = await Subscription.findOne({
    channel: channelId,
    subscriber: subscriberId,
  });
  if (existingSub) {
    await existingSub.deleteOne();
    return res
      .status(200)
      .json(new ApiResponse(200, null, "Unsubscribed successfully"));
  }
  await Subscription.create({ channel: channelId, subscriber: subscriberId });
  res.status(200).json(new ApiResponse(201, null, "Subscribed successfully"));
});

// controller to return subscriber list of a channel
const getUserChannelSubscribers = asyncHandler(async (req, res) => {
  const { channelId } = req.params;
  if (!isValidObjectId(channelId)) {
    throw new ApiError(400, "Invalid channel ID");
  }
  const subscriptions = await Subscription.find({
    channel: channelId,
  }).populate("subscriber");
  const subscribers = subscriptions.map((sub) => sub.subscriber);
  res
    .status(200)
    .json(
      new ApiResponse(
        200,
        { subscribers },
        "Channel subscribers fetched successfully"
      )
    );
});

// controller to return channel list to which user has subscribed
const getSubscribedChannels = asyncHandler(async (req, res) => {
  // const { subscriberId } = req.params;
  const subscriberId = req.user._id;
  const subscription = await Subscription.find({
    subscriber: subscriberId,
  }).populate("channel");
  const channels = subscription.map((sub) => sub.channel);
  res
    .status(200)
    .json(
      new ApiResponse(
        200,
        { channels },
        "Subscribed channels fetched successfully"
      )
    );
});

export { toggleSubscription, getUserChannelSubscribers, getSubscribedChannels };
