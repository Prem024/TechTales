/**
 * Resolves an image path from the backend into a fully qualified URL,
 * handling arrays of strings, relative paths, and default fallbacks.
 * 
 * @param {string|string[]} image - The image URL/path from the backend
 * @returns {string} - The resolved absolute image URL
 */
export const getImageUrl = (image) => {
  const defaultAvatar = "https://cdn-icons-png.flaticon.com/512/149/149071.png";
  
  if (!image) return defaultAvatar;
  
  // Extract first image if it is an array
  const imgStr = Array.isArray(image) ? image[0] : image;
  
  if (!imgStr || typeof imgStr !== 'string') {
    return defaultAvatar;
  }
  
  // If it's already an absolute HTTP/HTTPS URL
  if (imgStr.startsWith("http://") || imgStr.startsWith("https://")) {
    return imgStr;
  }
  
  // Resolve relative server upload path
  const baseUrl = import.meta.env.VITE_API_BASE_URL || "http://localhost:6002";
  
  // Clean backslashes (common in Windows paths) and leading slashes
  const cleanPath = imgStr.replace(/\\/g, "/").replace(/^\//, "");
  
  return `${baseUrl}/${cleanPath}`;
};

export const ALLOWED_IMAGE_ACCEPT = ".jpg,.jpeg,.png,.svg,.webp";
export const ALLOWED_IMAGE_MIME_TYPES = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/svg+xml",
  "image/webp",
];
const ALLOWED_IMAGE_EXT_REGEX = /\.(jpe?g|png|svg|webp)$/i;
export const MAX_IMAGE_SIZE_BYTES = 2 * 1024 * 1024;

/**
 * Validates an uploaded image file for allowed format and max size (2MB).
 *
 * @param {File} file
 * @returns {string|null} Error message if invalid, or null if valid
 */
export const validateImageFile = (file) => {
  if (!file) return "No file selected";

  const isAllowedMime = ALLOWED_IMAGE_MIME_TYPES.includes(file.type);
  const isAllowedExt = ALLOWED_IMAGE_EXT_REGEX.test(file.name || "");

  if (!(file.type ? isAllowedMime : isAllowedExt)) {
    return "Only JPG, JPEG, PNG, SVG, and WEBP images are allowed";
  }

  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    return "Image size must be less than 2MB";
  }

  return null;
};

/**
 * Normalizes blog HTML content by replacing non-breaking spaces and rewriting
 * accidental localhost upload URLs to the configured API base URL.
 *
 * @param {string} html
 * @returns {string}
 */
export const normalizeContentHtml = (html) => {
  if (!html) return "";
  const baseUrl = (import.meta.env?.VITE_API_BASE_URL || "http://localhost:6002").replace(/\/+$/, "");
  return html
    .replace(/&nbsp;/g, " ")
    .replace(/https?:\/\/localhost:\d+\/uploads\//gi, `${baseUrl}/uploads/`);
};
