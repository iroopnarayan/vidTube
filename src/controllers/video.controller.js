import mongoose, { isValidObjectId } from "mongoose";
import { Video } from "../models/video.models.js";
import { User } from "../models/user.models.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { uploadOnCloudinary } from "../utils/cloudinary.js";

//TODO: get all videos based on query, sort, pagination
const getAllVideos = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10, query, sortBy, sortType, userId } = req.query;
  const filter = {};
  if (query) {
    filter.title = { $regex: query, $options: "i" };
  }
  if (userId && isValidObjectId(userId)) {
    filter.owner = userId;
  }
  const sort = {};
  sort[sortBy] = sortType === "asc" ? 1 : -1;
  const videos = await Video.find(filter)
    .sort(sort)
    .skip((page - 1) * limit)
    .limit(Number(limit));
  const total = await Video.countDocuments(filter);
  res.status(200).json(
    new ApiResponse(
      200,
      {
        videos,
        total,
        page: Number(page),
        limit: Number(limit),
        totalPages: Math.ceil(total / limit),
      },
      "Videos fetched successfully"
    )
  );
});

// TODO: get video, upload to cloudinary, create video
const publishAVideo = asyncHandler(async (req, res) => {
  const { title, description } = req.body;
  if (!title) {
    throw new ApiError(400, "Title is required");
  }
  if (!description) {
    throw new ApiError(400, "Description is required");
  }
  // if (!req.file) {
  //   throw new ApiError(400, "Video file is required");
  // }
  // const videoUpload = await uploadOnCloudinary(req.file.path, "video");
  console.log("Files received:", req.files);

  if (
    !req.files ||
    !req.files.videoFile ||
    !req.files.videoFile[0] ||
    !req.files.thumbnail ||
    !req.files.thumbnail[0]
  ) {
    throw new ApiError(400, "Both video file and thumbnail is required");
  }
  // const videoFilePath = req.files.videoFile[0].path;
  const videoUpload = await uploadOnCloudinary(
    req.files.videoFile[0].path,
    "video"
  );
  const thumbnailUpload = await uploadOnCloudinary(
    req.files.thumbnail[0].path,
    "image"
  );

  if (!videoUpload || !videoUpload.url) {
    throw new ApiError(500, "Video upload failed");
  }
  if (!thumbnailUpload || !thumbnailUpload.url) {
    throw new ApiError(500, "Thumbnail upload failed");
  }

  //Duration handling - if cloudinary returns otw set default to 60
  const duration =
    videoUpload && videoUpload.duration ? Math.round(videoUpload.duration) : 60;
  console.log({
    videoFile: videoUpload.url,
    thumbnail: thumbnailUpload.url,
  });

  const video = await Video.create({
    title,
    description,
    owner: req.user._id,
    videoFile: videoUpload.url,
    thumbnail: thumbnailUpload.url || "",
    duration,
    isPublished: true,
  });
  res
    .status(201)
    .json(new ApiResponse(201, video, "Video published successfully"));
});

//TODO: get video by id
const getVideoById = asyncHandler(async (req, res) => {
  const { videoId } = req.params;
  if (!isValidObjectId(videoId)) {
    throw new ApiError(400, "Invalid video Id");
  }
  const video = await Video.findById(videoId).populate("owner");
  if (!video) {
    throw new ApiError(404, "Video not found");
  }
  res
    .status(200)
    .json(new ApiResponse(200, video, "video fetched successfully"));
});

//TODO: update video details like title, description, thumbnail
const updateVideo = asyncHandler(async (req, res) => {
  const { videoId } = req.params;
  const { title, description } = req.body;
  if (!isValidObjectId(videoId)) {
    throw new ApiError(400, "Invalid video ID");
  }
  const video = await Video.findById(videoId);
  if (!video) {
    throw new ApiError(404, "Video not found");
  }
  if (String(video.owner) !== String(req.user._id)) {
    throw new ApiError(403, "Unauthorized");
  }
  if (title) video.title = title;
  if (description) video.description = description;
  if (req.file) {
    const upload = await uploadOnCloudinary(req.file.path, "Thumbnail");
    if (upload && upload.url) {
      video.thumbnail = upload.url;
    }
  }
  await video.save();
  res
    .status(200)
    .json(new ApiResponse(200, video, "video updated successfully"));
});

//TODO: delete video
const deleteVideo = asyncHandler(async (req, res) => {
  const { videoId } = req.params;
  if (!isValidObjectId(videoId)) {
    throw new ApiError(400, "Invalid video Id");
  }

  const video = await Video.findById(videoId);
  if (!video) {
    throw new ApiError(404, "Video not found");
  }
  if (String(video.owner) !== String(req.user._id)) {
    throw new ApiError(403, "Unauthorized");
  }
  await video.deleteOne();
  res
    .status(200)
    .json(new ApiResponse(200, null, "Video deleted successfully"));
});

const togglePublishStatus = asyncHandler(async (req, res) => {
  const { videoId } = req.params;
  if (!isValidObjectId(videoId)) {
    throw new ApiError(400, "Invalid Video ID");
  }
  const video = await Video.findById(videoId);
  if (!video) {
    throw new ApiError(404, "Video not found");
  }
  if (String(video.owner) !== String(req.user._id)) {
    throw new ApiError(403, "Unauthorized");
  }
  video.isPublished = !video.isPublished;
  await video.save();
  res
    .status(200)
    .json(
      new ApiResponse(
        200,
        video,
        `Video ${video.published ? "published" : "unpublished"} successfully`
      )
    );
});

export {
  getAllVideos,
  publishAVideo,
  getVideoById,
  updateVideo,
  deleteVideo,
  togglePublishStatus,
};
