import type { UploadApiResponse } from "cloudinary";
import cloudinary from "../configs/cloudinary.config";
import { AppError } from "../errors";

interface UploadOptions {
  folder?: string;
  transformation?: object[];
}

export async function uploadImageToCloudinary(
  buffer: Buffer,
  options: UploadOptions = {},
): Promise<UploadApiResponse> {
  const { folder = "sewaa/uploads" } = options;

  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: "image",
        transformation: options.transformation,
      },
      (error, result) => {
        if (error || !result) {
          return reject(
            new AppError(
              `Failed to upload image to Cloudinary: ${error?.message || "Unknown error"}`,
              500,
            ),
          );
        }
        resolve(result);
      },
    );

    uploadStream.end(buffer);
  });
}

export async function deleteImageFromCloudinary(publicId: string): Promise<void> {
  await cloudinary.uploader.destroy(publicId, { resource_type: "image" });
}
