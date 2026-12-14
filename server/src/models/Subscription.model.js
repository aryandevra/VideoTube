import { Schema, model } from "mongoose";

const subscriptionSchema = new Schema(
  {
    subscriber: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: [true, "subscriber is required"],
    },
    channel: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: [true, "channel is required"],
    },
  },
  { timestamps: true }
);

subscriptionSchema.index({ subscriber: 1, channel: 1 }, { unique: true });

subscriptionSchema.index({ channel: 1, createdAt: -1 });
subscriptionSchema.index({ subscriber: 1, createdAt: -1 });

const Subscription = model("Subscription", subscriptionSchema);

export default Subscription;
