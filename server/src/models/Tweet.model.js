import { model, Schema } from "mongoose";
import aggregatePaginate from "mongoose-aggregate-paginate-v2";

const tweetSchema = new Schema(
  {
    content: {
      type: String,
      required: [true, "content is required"],
      trim: true,
    },
    owner: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: [true, "owner is required"],
    },
  },
  { timestamps: true }
);

tweetSchema.index({ owner: 1, createdAt: -1 });

tweetSchema.plugin(aggregatePaginate);

const Tweet = model("Tweet", tweetSchema);

export default Tweet;
