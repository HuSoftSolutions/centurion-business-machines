import { isIP } from "node:net";
import { Resend } from "resend";
import { inquirySchema } from "@/lib/inquiry";
import {
  inquiryCaptchaConfig,
  verifyInquiryCaptcha,
} from "@/lib/inquiry-captcha";
import { renderInquiryEmail } from "@/lib/inquiry-email";
import { siteUrl } from "@/lib/business";
import { inquiryDelivery } from "@/lib/inquiry-delivery";

const limit = 5;
const windowMs = 15 * 60 * 1000;
const bodyLimit = 24_000;
const attempts = new Map<string, { count: number; expires: number }>();

function rateLimited(ip: string) {
  const now = Date.now();
  for (const [key, value] of attempts) {
    if (now >= value.expires) attempts.delete(key);
  }
  const bucket = attempts.get(ip);
  if (bucket) return ++bucket.count > limit;
  if (attempts.size >= 5000) return true;
  attempts.set(ip, { count: 1, expires: now + windowMs });
  return false;
}

function failure(message: string, status: number) {
  return Response.json({ message }, { status });
}

function submissionOrigin(request: Request) {
  const fetchSite = request.headers.get("sec-fetch-site");
  if (fetchSite && fetchSite !== "same-origin") return null;

  const value = request.headers.get("origin");
  if (!value) return null;
  try {
    const origin = new URL(value);
    if (
      origin.origin === siteUrl.origin ||
      (["http:", "https:"].includes(origin.protocol) &&
        origin.host === request.headers.get("host"))
    ) {
      return origin;
    }
  } catch {
    return null;
  }
  return null;
}

export async function POST(request: Request) {
  const origin = submissionOrigin(request);
  if (!origin) {
    return failure(
      "Please submit this request from the Centurion website.",
      403,
    );
  }
  if (
    !request.headers
      .get("content-type")
      ?.toLowerCase()
      .startsWith("application/json")
  ) {
    return failure("Submit your request as JSON.", 415);
  }

  const forwarded =
    process.env.VERCEL === "1"
      ? request.headers.get("x-vercel-forwarded-for")?.split(",")[0]?.trim()
      : undefined;
  const ip = forwarded && isIP(forwarded) ? forwarded : "local";
  if (rateLimited(ip))
    return failure("Too many attempts. Try again in a few minutes.", 429);

  const reader = request.body?.getReader();
  if (!reader) return failure("Enter your request details and try again.", 400);
  let body = "";
  try {
    const decoder = new TextDecoder();
    let size = 0;
    for (
      let chunk = await reader.read();
      !chunk.done;
      chunk = await reader.read()
    ) {
      size += chunk.value.byteLength;
      if (size > bodyLimit) {
        await reader.cancel();
        return failure("Your request is too long.", 413);
      }
      body += decoder.decode(chunk.value, { stream: true });
    }
    body += decoder.decode();
  } catch {
    return failure("Your request could not be read. Try again.", 400);
  }

  let input: unknown;
  try {
    input = JSON.parse(body);
  } catch {
    return failure("Your request could not be read. Try again.", 400);
  }
  const parsed = inquirySchema.safeParse(input);
  if (!parsed.success || parsed.data.website)
    return failure("Check the information you entered and try again.", 400);

  const delivery = inquiryDelivery();
  const captcha = inquiryCaptchaConfig();
  if (!delivery || !captcha) {
    return failure(
      "Online inquiries are unavailable. Please call or email the Albany shop.",
      503,
    );
  }

  const inquiry = parsed.data;
  const token = (input as { captchaToken?: unknown }).captchaToken;
  const verificationFailed =
    "Spam protection could not verify your request. Please try again.";
  if (typeof token !== "string" || !token.trim()) {
    return failure(verificationFailed, 403);
  }
  try {
    if (
      !(await verifyInquiryCaptcha(
        captcha,
        token,
        inquiry.type,
        origin.hostname,
      ))
    ) {
      return failure(verificationFailed, 403);
    }
  } catch {
    console.error("Google reCAPTCHA assessment could not be completed.");
    return failure(
      "Spam protection is temporarily unavailable. Please try again.",
      503,
    );
  }

  try {
    const { error } = await new Resend(delivery.apiKey).emails.send({
      from: delivery.from,
      to: delivery.to,
      replyTo: inquiry.email || undefined,
      ...renderInquiryEmail(inquiry),
    });
    if (error)
      return failure(
        "Email delivery is unavailable. Your request was not sent.",
        502,
      );
    return Response.json({ message: "Your request was sent." });
  } catch {
    return failure(
      "Email delivery is unavailable. Your request was not sent.",
      502,
    );
  }
}
