import fs from "fs";
import { fileTypeFromFile } from "file-type";
import cloudinary from "../config/cloudinary.js";

/**
 * Pauses execution for a specified duration.
 *
 * @param {number} ms - Delay duration in milliseconds.
 * @returns {Promise<void>} Resolves after the delay has elapsed.
 */
const delay = ms => new Promise(resolve => setTimeout(resolve, ms));

/**
 * Validates a local file's media type and uploads it to Cloudinary.
 * The local file is removed after the upload attempt.
 *
 * @param {string} filePath - Path to the local file to upload.
 * @param {"image"|"video"} allowedType - Media type permitted for the upload.
 * @returns {Promise<object|null>} Cloudinary upload response, or null when the
 *   path is missing or the upload fails.
 * @throws {Error} If the media type argument is invalid.
 */
export const uploadOnCloudinary = async (filePath, allowedType) => {
  if (!filePath) {
    return null;
  }
  if (!["image", "video"].includes(allowedType)) {
    throw new Error("invalid file type argument");
  }

  try {
    const type = await fileTypeFromFile(filePath);
    if (type?.mime.split("/")[0] !== allowedType) {
      throw new Error(`only ${allowedType} files are allowed`);
    }

    const response = await cloudinary.uploader.upload(filePath, {
      resource_type: allowedType,
    });

    await fs.promises.rm(filePath, { force: true });

    return response;
  } catch (err) {
    console.error(`File Upload Error: ${err.message}`);
    await fs.promises.rm(filePath, { force: true });

    return null;
  }
};

/**
 * Deletes an image or video asset from Cloudinary, retrying transient failures
 * with exponential backoff.
 *
 * @param {string} publicId - Public ID of the Cloudinary asset to delete.
 * @param {"image"|"video"} resourceType - Cloudinary resource type.
 * @param {number} [maxRetries=3] - Number of retries after the initial attempt.
 * @returns {Promise<object|null>} Cloudinary deletion response, or null when
 *   the public ID is missing.
 * @throws {Error} If the resource type is invalid or all deletion attempts fail.
 */
export const deleteFromCloudinary = async (
  publicId,
  resourceType,
  maxRetries = 3
) => {
  if (!publicId) {
    return null;
  }

  if (!["image", "video"].includes(resourceType)) {
    throw new Error("invalid file type argument");
  }

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const response = await cloudinary.uploader.destroy(publicId, {
        resource_type: resourceType,
      });

      return response;
    } catch (err) {
      console.error(
        `Cloudinary delete attempt ${attempt + 1} failed: ${err.message}`
      );

      if (attempt === maxRetries) {
        throw err;
      }

      await delay(1000 * 2 ** attempt);
    }
  }
};
