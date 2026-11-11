import jsQR from 'jsqr';
import Jimp from 'jimp';

/**
 * Classify decoded QR code string into actionable payload types
 */
export const classifyPayload = (content) => {
  if (!content || typeof content !== 'string') {
    return { type: 'UNKNOWN', isUrl: false, preview: '' };
  }

  const trimmed = content.trim();

  // URL Detection (HTTP, HTTPS, FTP)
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

  // Email action (mailto:victim@target.com?subject=...)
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

  // SMS message (smsto:1234:message)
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
 * Decode a QR code from a raw image Buffer
 * Uses Jimp to extract RGBA pixel array, then jsQR to decode the matrix
 */
export const decodeQRFromBuffer = async (buffer, filename = 'qr-upload.png') => {
  try {
    const image = await Jimp.read(buffer);
    const { width, height, data } = image.bitmap;

    // jsQR expects a Uint8ClampedArray of RGBA values
    const clampedArray = new Uint8ClampedArray(data);
    const qrResult = jsQR(clampedArray, width, height);

    if (!qrResult || !qrResult.data) {
      return {
        success: false,
        filename,
        error: 'No QR code could be found or decoded in this image. Please ensure the QR code is clear, well-lit, and uncropped.'
      };
    }

    const payloadInfo = classifyPayload(qrResult.data);

    return {
      success: true,
      filename,
      dimensions: { width, height },
      rawContent: qrResult.data,
      payload: payloadInfo,
      scannedAt: new Date().toISOString()
    };
  } catch (err) {
    return {
      success: false,
      filename,
      error: `Failed to process image: ${err.message}`
    };
  }
};
