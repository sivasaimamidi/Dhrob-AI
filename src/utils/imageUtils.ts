/**
 * Image processing utilities for Dhrob AI
 * Handles client-side optimization, resizing, and clipboard extraction.
 */

const MAX_IMAGE_DIMENSION = 1568;
const JPEG_QUALITY = 0.82;

/**
 * Validates whether a file is an acceptable image format.
 */
export function isImageFile(file: File): boolean {
  return file.type.startsWith('image/');
}

/**
 * Formats byte size into human readable string (e.g. "240 KB").
 */
export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
}

/**
 * Reads and optionally compresses/resizes an image file to a base64 Data URL.
 * Ensures the payload stays lightweight for fast network transmission and
 * avoids serverless body size limits while retaining high visual fidelity.
 */
export function processImageFile(
  file: File,
  maxDimension = MAX_IMAGE_DIMENSION,
  quality = JPEG_QUALITY
): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!isImageFile(file)) {
      return reject(new Error('File "' + file.name + '" is not a supported image format.'));
    }

    const reader = new FileReader();

    reader.onerror = () => {
      reject(new Error('Failed to read image file: ' + file.name));
    };

    reader.onload = () => {
      const result = reader.result as string;

      // For SVGs or GIFs with potential animations, preserve original data URL
      if (file.type === 'image/svg+xml' || file.type === 'image/gif') {
        return resolve(result);
      }

      // Resize and compress large raster images using canvas
      const img = new Image();
      img.onerror = () => {
        // Fallback to original data URL if image decoding fails
        resolve(result);
      };

      img.onload = () => {
        try {
          let { width, height } = img;

          // Check if downscaling is needed
          if (width > maxDimension || height > maxDimension) {
            if (width > height) {
              height = Math.round((height * maxDimension) / width);
              width = maxDimension;
            } else {
              width = Math.round((width * maxDimension) / height);
              height = maxDimension;
            }
          }

          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;

          const ctx = canvas.getContext('2d');
          if (!ctx) {
            return resolve(result);
          }

          // Use high quality image smoothing
          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = 'high';
          ctx.drawImage(img, 0, 0, width, height);

          // Output as JPEG for efficient compression
          const compressedDataUrl = canvas.toDataURL('image/jpeg', quality);
          resolve(compressedDataUrl);
        } catch {
          // If canvas tainted or fails, fallback to original
          resolve(result);
        }
      };

      img.src = result;
    };

    reader.readAsDataURL(file);
  });
}

/**
 * Extracts image files from a clipboard paste event.
 */
export function extractImagesFromClipboard(
  event: React.ClipboardEvent | ClipboardEvent
): File[] {
  const items = event.clipboardData?.items;
  if (!items) return [];

  const imageFiles: File[] = [];

  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    if (item.kind === 'file' && item.type.startsWith('image/')) {
      const file = item.getAsFile();
      if (file) {
        imageFiles.push(file);
      }
    }
  }

  return imageFiles;
}

/**
 * Extracts image files from a DragEvent.
 */
export function extractImagesFromDrop(event: React.DragEvent | DragEvent): File[] {
  const files = event.dataTransfer?.files;
  if (!files) return [];

  const imageFiles: File[] = [];
  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    if (isImageFile(file)) {
      imageFiles.push(file);
    }
  }

  return imageFiles;
}
