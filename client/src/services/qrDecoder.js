import jsQR from 'jsqr';

/**
 * Validates an uploaded file for image format and size
 */
export const validateImageFile = (file) => {
  const validTypes = ['image/png', 'image/jpeg', 'image/jpg'];
  const maxSize = 10 * 1024 * 1024; // 10MB

  if (!validTypes.includes(file.type)) {
    return {
      isValid: false,
      error: `Invalid file format "${file.type || 'unknown'}". Please upload a PNG, JPG, or JPEG image.`
    };
  }

  if (file.size > maxSize) {
    return {
      isValid: false,
      error: `File size too large (${(file.size / (1024 * 1024)).toFixed(2)} MB). Maximum allowed size is 10 MB.`
    };
  }

  return { isValid: true };
};

/**
 * Classify decoded QR code string into actionable payload types
 */
export const classifyPayload = (content) => {
  if (!content || typeof content !== 'string') {
    return { type: 'UNKNOWN', isUrl: false, preview: '' };
  }

  const trimmed = content.trim();

  // URL (HTTP, HTTPS, FTP)
  if (/^(https?|ftp):\/\/[^\s/$.?#].[^\s]*$/i.test(trimmed)) {
    try {
      const parsed = new URL(trimmed);
      return {
        type: 'URL',
        isUrl: true,
        protocol: parsed.protocol.replace(':', ''),
        domain: parsed.hostname,
        path: parsed.pathname,
        hasParams: Boolean(parsed.search),
        preview: trimmed
      };
    } catch {
      return { type: 'MALFORMED_URL', isUrl: true, preview: trimmed };
    }
  }

  // WiFi Configuration (WIFI:S:SSID;T:WPA;P:password;;)
  if (trimmed.startsWith('WIFI:')) {
    return {
      type: 'WIFI',
      isUrl: false,
      preview: trimmed
    };
  }

  // Email link (mailto:target@example.com)
  if (trimmed.startsWith('mailto:')) {
    return {
      type: 'EMAIL',
      isUrl: false,
      preview: trimmed
    };
  }

  // Telephone link (tel:+1234567890)
  if (trimmed.startsWith('tel:')) {
    return {
      type: 'TELEPHONE',
      isUrl: false,
      preview: trimmed
    };
  }

  // SMS link
  if (trimmed.startsWith('smsto:') || trimmed.startsWith('sms:')) {
    return {
      type: 'SMS',
      isUrl: false,
      preview: trimmed
    };
  }

  // Contact Card (vCard)
  if (trimmed.startsWith('BEGIN:VCARD')) {
    return {
      type: 'VCARD',
      isUrl: false,
      preview: 'vCard Electronic Business Card'
    };
  }

  // Default: Plain Text / Data
  return {
    type: 'TEXT',
    isUrl: false,
    preview: trimmed.length > 80 ? `${trimmed.substring(0, 80)}...` : trimmed
  };
};

/**
 * Decode a single image File object using Canvas and jsQR in the browser
 */
export const decodeQRImageClient = (file) => {
  return new Promise((resolve) => {
    const validation = validateImageFile(file);
    if (!validation.isValid) {
      return resolve({
        id: `scan-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
        filename: file.name,
        filesize: file.size,
        success: false,
        error: validation.error,
        previewUrl: null
      });
    }

    const reader = new FileReader();

    reader.onload = (e) => {
      const dataUrl = e.target.result;
      const img = new Image();

      img.onload = () => {
        try {
          const canvas = document.createElement('canvas');
          const ctx = canvas.getContext('2d');
          canvas.width = img.width;
          canvas.height = img.height;
          ctx.drawImage(img, 0, 0);

          const imageData = ctx.getImageData(0, 0, img.width, img.height);
          const qrCode = jsQR(imageData.data, imageData.width, imageData.height);

          if (!qrCode || !qrCode.data) {
            return resolve({
              id: `scan-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
              filename: file.name,
              filesize: file.size,
              dimensions: { width: img.width, height: img.height },
              success: false,
              error: 'No QR code could be detected in this image. Please ensure the QR code is not blurry, cropped, or obstructed.',
              previewUrl: dataUrl
            });
          }

          const payload = classifyPayload(qrCode.data);

          return resolve({
            id: `scan-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
            filename: file.name,
            filesize: file.size,
            dimensions: { width: img.width, height: img.height },
            success: true,
            rawContent: qrCode.data,
            payload,
            previewUrl: dataUrl,
            timestamp: new Date().toLocaleTimeString()
          });
        } catch (canvasErr) {
          return resolve({
            id: `scan-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
            filename: file.name,
            filesize: file.size,
            success: false,
            error: `Canvas processing error: ${canvasErr.message}`,
            previewUrl: dataUrl
          });
        }
      };

      img.onerror = () => {
        resolve({
          id: `scan-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
          filename: file.name,
          filesize: file.size,
          success: false,
          error: 'Corrupted image file: Could not parse image data.',
          previewUrl: null
        });
      };

      img.src = dataUrl;
    };

    reader.onerror = () => {
      resolve({
        id: `scan-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
        filename: file.name,
        filesize: file.size,
        success: false,
        error: 'Failed to read image file from disk.',
        previewUrl: null
      });
    };

    reader.readAsDataURL(file);
  });
};
