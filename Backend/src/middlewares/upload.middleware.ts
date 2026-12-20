import path from "node:path";
import multer from "multer";
import { ValidationError } from "../errors";

const MAX_PAYMENT_PROOF_SIZE = 1 * 1024 * 1024;
const ALLOWED_EXTENSIONS = new Set([".jpg", ".png"]);
const ALLOWED_MIME_TYPES = new Set(["image/jpeg", "image/png"]);

const paymentProofUpload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_PAYMENT_PROOF_SIZE,
  },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (!ALLOWED_EXTENSIONS.has(ext) || !ALLOWED_MIME_TYPES.has(file.mimetype)) {
      return cb(new ValidationError("Only .jpg and .png files are allowed."));
    }
    cb(null, true);
  },
});

export const uploadPaymentProof = paymentProofUpload.single("file");
