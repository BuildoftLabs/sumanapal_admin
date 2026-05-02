const CLOUD_NAME = "dcogunzot";
const UPLOAD_PRESET = "dt sumanapal"; // Unsigned preset

/**
 * Uploads a file to Cloudinary and returns the secure URL.
 * @param {File} file - The file to upload
 * @param {string} folder - Cloudinary folder name (e.g. "services", "blogs")
 * @returns {Promise<string>} - The secure URL of the uploaded image
 */
export async function uploadToCloudinary(file, folder = "general") {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("upload_preset", UPLOAD_PRESET);
  formData.append("folder", `sumanapal/${folder}`);

  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`,
    { method: "POST", body: formData }
  );

  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error?.message ?? "Cloudinary upload failed");
  }

  const data = await res.json();
  return data.secure_url;
}

/**
 * Uploads a video file to Cloudinary.
 */
export async function uploadVideoToCloudinary(file, folder = "general") {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("upload_preset", UPLOAD_PRESET);
  formData.append("folder", `sumanapal/${folder}`);
  formData.append("resource_type", "video");

  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/video/upload`,
    { method: "POST", body: formData }
  );

  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error?.message ?? "Cloudinary video upload failed");
  }

  const data = await res.json();
  return data.secure_url;
}
