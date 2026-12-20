import QRCode from "qrcode";

/**
 * Generates an ISO-standard scannable SVG QR code completely locally
 * (zero third-party network calls, crisp vector rendering at any DPI or print scale).
 */
export async function generateQrSvg(
  text: string,
  options?: { darkColor?: string; lightColor?: string; margin?: number }
): Promise<string> {
  return QRCode.toString(text, {
    type: "svg",
    margin: options?.margin ?? 1,
    errorCorrectionLevel: "M",
    color: {
      dark: options?.darkColor ?? "#0A0D16",
      light: options?.lightColor ?? "#FFFFFF",
    },
  });
}

export async function generateQrDataUrl(
  text: string,
  options?: { darkColor?: string; lightColor?: string; width?: number }
): Promise<string> {
  return QRCode.toDataURL(text, {
    margin: 1,
    width: options?.width ?? 220,
    errorCorrectionLevel: "M",
    color: {
      dark: options?.darkColor ?? "#0A0D16",
      light: options?.lightColor ?? "#FFFFFF",
    },
  });
}
