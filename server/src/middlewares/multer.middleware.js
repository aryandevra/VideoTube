import crypto from "crypto";
import path from "path";
import multer from "multer";

const storage = multer.diskStorage({
  /**
   * Selects the local destination for uploaded files.
   *
   * @param {object} _req - Express request receiving the file.
   * @param {object} _file - Uploaded file metadata.
   * @param {Function} cb - Multer callback receiving the destination.
   * @returns {void}
   */
  destination: function (_req, _file, cb) {
    cb(null, "./public/uploads");
  },
  /**
   * Generates a collision-resistant filename and keeps its original extension.
   *
   * @param {object} _req - Express request receiving the file.
   * @param {object} file - Uploaded file metadata.
   * @param {Function} cb - Multer callback receiving the generated filename.
   * @returns {void}
   */
  filename: function (_req, file, cb) {
    const ext = path.extname(file.originalname);
    const randomName = `${crypto.randomUUID()}${ext}`;
    cb(null, randomName);
  },
});

const upload = multer({ storage });

export default upload;
