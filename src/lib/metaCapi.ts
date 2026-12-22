import crypto from "crypto";

interface CapiLeadParams {
  eventId: string;
  phone: string;
  clientIp?: string;
  userAgent?: string;
  fbc?: string;
  fbp?: string;
  sourceUrl: string;
  packageName?: string;
}

const META_CAPI_TIMEOUT_MS = 5000;

// SHA-256 helper for hashing PII per Meta specifications (normalized, trimmed, lowercase)
function hashSha256(val: string): string {
  return crypto.createHash("sha256").update(val.trim().toLowerCase()).digest("hex");
}

function isValidPixelId(pixelId: string | undefined): pixelId is string {
  if (!pixelId) return false;
  const trimmed = pixelId.trim();
  if (!trimmed || trimmed.includes("YOUR_") || trimmed === "0000000000") return false;
  return /^\d{5,25}$/.test(trimmed);
}

export async function sendMetaConversionsApiEvent(params: CapiLeadParams): Promise<boolean> {
  const pixelId = process.env.NEXT_PUBLIC_FACEBOOK_PIXEL_ID?.trim();
  const accessToken = process.env.FACEBOOK_CONVERSIONS_API_ACCESS_TOKEN?.trim();

  // Disabled by default unless explicitly configured in server environment variables.
  if (!isValidPixelId(pixelId) || !accessToken) {
    return false;
  }

  try {
    // Format VN phone with country code (84xxx) for Meta
    let formattedPhone = params.phone.replace(/\D/g, "");
    if (formattedPhone.startsWith("0")) {
      formattedPhone = "84" + formattedPhone.slice(1);
    }
    const hashedPhone = hashSha256(formattedPhone);

    // Send access_token in POST JSON body instead of URL query string so credentials
    // never leak into proxy logs, access logs, or error stack URLs.
    const payload = {
      access_token: accessToken,
      data: [
        {
          event_name: "Lead",
          event_time: Math.floor(Date.now() / 1000),
          event_id: params.eventId,
          event_source_url: params.sourceUrl,
          action_source: "website",
          user_data: {
            ph: [hashedPhone],
            client_ip_address: params.clientIp,
            client_user_agent: params.userAgent,
            fbc: params.fbc || undefined,
            fbp: params.fbp || undefined,
          },
          custom_data: {
            content_name: params.packageName || "Internet FPT Consultation",
            currency: "VND",
          },
        },
      ],
    };

    const url = `https://graph.facebook.com/v19.0/${pixelId}/events`;
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(META_CAPI_TIMEOUT_MS),
    });

    if (!response.ok) {
      console.warn(`Meta CAPI HTTP failure: status=${response.status}`);
      return false;
    }

    return true;
  } catch (error) {
    const name = error instanceof Error ? error.name : "Error";
    console.warn(`Meta CAPI dispatch error: ${name}`);
    return false;
  }
}
