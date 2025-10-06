import mongoose, { mongo } from "mongoose";
import { Comment } from "../models/comment.models.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const getVideoComments = asyncHandler(async (req, res) => {
  //TODO: get all comments for a video
  const { videoId } = req.params;
  const { page = 1, limit = 10 } = req.query;

  //validate videoId
  if (!mongoose.Types.ObjectId.isValid(videoId)) {
    throw new ApiError(400, "Invalid video ID");
  }

  //paginate commens , sorted by lates first
  const comments = await Comment.find({ video: videoId })
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(Number(limit));

  //also count total for pagination info
  const totalComments = await Comment.countDocuments({ video: videoId });
  res.status(200).json(
    new ApiResponse(
      200,
      {
        comments,
        total: totalComments,
        page: Number(page),
        limit: Number(limit),
        totalPages: Math.ceil(totalComments / limit),
      },
      "Comments fetched Successfully"
    )
  );
});

const addComment = asyncHandler(async (req, res) => {
  // TODO: add a comment to a video
  const { videoId } = req.params;
  const { commentText } = req.body;
  if (!commentText || !videoId) {
    throw new ApiError(400, "Comment text and video ID required");
  }
  if (!mongoose.Types.ObjectId.isValid(videoId)) {
    throw new ApiError(400, "Invalid video ID");
  }

  //Assume req.user._id ia available due to authentication middleware
  const comment = await Comment.create({
    content: commentText,
    video: videoId,
    owner: req.user._id,
  });
  res
    .status(201)
    .json(new ApiResponse(201, comment, "Comment addd successfully"));
});

const updateComment = asyncHandler(async (req, res) => {
  // TODO: update a comment
  const { commentId } = req.params;
  const { commentText } = req.body;

  if (!commentText) {
    throw new ApiError(400, "Comment text required");
  }
  if (!mongoose.Types.ObjectId.isValid(commentId)) {
    throw new ApiError(400, "Invalid comment ID");
  }

  //find comments and validate ownership
  const comment = await Comment.findById(commentId);
  if (!comment) {
    throw new ApiError(400, "Comment not found");
  }
  //
  //only owner can update
  if (String(comment.owner) !== String(req.user._id)) {
    throw new ApiError(403, "Unauthorized User");
  }

  comment.content = commentText;
  await comment.save();

  res
    .status(200)
    .json(new ApiResponse(200, comment, "Comment updated successfully"));
});

const deleteComment = asyncHandler(async (req, res) => {
  // TODO: delete a comment
  const { commentId } = req.params;
  if (!mongoose.Types.ObjectId.isValid(commentId)) {
    throw new ApiError(400, "Invalid comment ID");
  }

  //find comment and validate ownershp
  const comment = await Comment.findById(commentId);
  if (!comment) {
    throw new ApiError(400, "comment not found");
  }

  //only owner can delete
  if (String(comment.owner) !== String(req.user._id)) {
    throw new ApiError(400, "Unauthorized User");
  }
  await comment.deleteOne();
  res
    .status(200)
    .json(new ApiResponse(200, null, "Comment deleted succesfully"));
});

export { getVideoComments, addComment, updateComment, deleteComment };
