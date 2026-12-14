import { model, Schema } from "mongoose";
import bcrypt from "bcryptjs";
import { DEFAULT_AVATAR, DEFAULT_COVERIMAGE } from "../constants/index.js";

const userSchema = new Schema(
  {
    name: {
      type: String,
      trim: true,
      required: [true, "name is required"],
      minLength: [3, "name must be at least 3 characters long"],
    },
    description: {
      type: String,
      trim: true,
      default: "",
      maxLength: [500, "description must be at most 500 characters long"],
    },
    username: {
      type: String,
      trim: true,
      lowercase: true,
      required: [true, "username is required"],
      minLength: [3, "username must be at least 3 characters long"],
      maxLength: [20, "username must be at most 20 characters long"],
      match: [
        /^[a-z][a-z0-9._]*$/,
        "username must start with a letter and contain only letters(a-z), numbers(0-9), periods(.), and underscores(_)",
      ],
      unique: true,
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      required: [true, "email is required"],
      match: [
        /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/,
        "invalid email",
      ],
      unique: true,
    },
    password: {
      type: String,
      required: [true, "password is required"],
      select: false,
    },
    avatar: {
      secureUrl: {
        type: String,
        default: DEFAULT_AVATAR,
      },
      publicId: {
        type: String,
        default: null,
      },
    },
    coverImage: {
      secureUrl: {
        type: String,
        default: DEFAULT_COVERIMAGE,
      },
      publicId: {
        type: String,
        default: null,
      },
    },
    refreshToken: {
      type: String,
      select: false,
    },
    watchHistory: [
      {
        type: Schema.Types.ObjectId,
        ref: "Video",
      },
    ],
  },
  { timestamps: true }
);

/**
 * Hashes the password before saving when the password field has changed.
 *
 * @returns {Promise<void>} Resolves when password hashing is complete.
 */
userSchema.pre("save", async function () {
  if (!this.isModified("password")) {
    return;
  }
  this.password = await bcrypt.hash(this.password, 12);
});

/**
 * Compares a candidate password with the stored password hash.
 *
 * @param {string} password - Plain-text password to check.
 * @returns {Promise<boolean>} Whether the candidate matches the stored hash.
 */
userSchema.methods.isPasswordCorrect = async function (password) {
  return await bcrypt.compare(password, this.password);
};

const User = model("User", userSchema);

export default User;
