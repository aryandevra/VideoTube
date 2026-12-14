import { model, Schema } from "mongoose";
import aggregatePaginate from "mongoose-aggregate-paginate-v2";

const videoSchema = new Schema(
  {
    videoFile: {
      secureUrl: {
        type: String,
        required: [true, "video.secureUrl is required"],
      },
      publicId: {
        type: String,
        required: [true, "video.publicId is required"],
      },
    },
    thumbnail: {
      secureUrl: {
        type: String,
        required: [true, "thumbnail.secureUrl is required"],
      },
      publicId: {
        type: String,
        required: [true, "thumbnail.publicId is required"],
      },
    },
    owner: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: [true, "owner is required"],
    },
    title: {
      type: String,
      required: [true, "title is required"],
      trim: true,
      maxlength: [100, "title must be at most 100 characters long"],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, "description must be at most 500 characters long"],
    },
    duration: {
      type: Number,
      required: [true, "duration is required"],
    },
    views: {
      type: Number,
      default: 0,
    },
    isPublished: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

videoSchema.index({ isPublished: 1, createdAt: -1 });
videoSchema.index({ owner: 1, createdAt: -1 });

videoSchema.plugin(aggregatePaginate);

const Video = model("Video", videoSchema);

export default Video;
