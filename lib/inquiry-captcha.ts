import { inquiryAction, type InquiryType } from "./inquiry";

export function inquiryCaptchaConfig() {
  const siteKey = process.env.RECAPTCHA_SITE_KEY?.trim();
  const projectId = process.env.RECAPTCHA_PROJECT_ID?.trim();
  const apiKey = process.env.RECAPTCHA_API_KEY?.trim();

  return siteKey && projectId && apiKey ? { siteKey, projectId, apiKey } : null;
}

type Assessment = {
  tokenProperties?: { valid?: boolean; hostname?: string; action?: string };
  riskAnalysis?: { score?: number };
};

export async function verifyInquiryCaptcha(
  config: NonNullable<ReturnType<typeof inquiryCaptchaConfig>>,
  token: string,
  type: InquiryType,
  hostname: string,
) {
  const action = inquiryAction(type);
  const project = encodeURIComponent(config.projectId);
  const response = await fetch(
    `https://recaptchaenterprise.googleapis.com/v1/projects/${project}/assessments`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Goog-Api-Key": config.apiKey,
      },
      body: JSON.stringify({
        event: { token, siteKey: config.siteKey, expectedAction: action },
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    },
  );
  if (!response.ok) {
    throw new Error(`reCAPTCHA assessment returned HTTP ${response.status}`);
  }

  const assessment = (await response.json()) as Assessment | null;
  const tokenProperties = assessment?.tokenProperties;
  const score = assessment?.riskAnalysis?.score;
  return (
    tokenProperties?.valid === true &&
    tokenProperties.action === action &&
    tokenProperties.hostname === hostname &&
    typeof score === "number" &&
    score >= 0.5 &&
    score <= 1
  );
}
