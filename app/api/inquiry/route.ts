import { isIP } from "node:net";
import { Resend } from "resend";
import {
  inquirySchema,
  inquiryTitles,
  interests,
  serviceLocations,
} from "@/lib/inquiry";
import { siteUrl } from "@/lib/business";

const limit = 5;
const windowMs = 15 * 60 * 1000;
const bodyLimit = 24_000;
const attempts = new Map<string, { count: number; expires: number }>();
const labels: Record<string, string> = {
  name: "Name",
  email: "Email",
  phone: "Phone",
  company: "Company",
  equipment: "Equipment type",
  subject: "Subject",
  message: "Details",
  manufacturer: "Manufacturer",
  model: "Model",
  location: "Service location",
  address: "Service address",
  method: "Preferred contact method",
  interest: "Interested in",
  volume: "Monthly print volume",
  dates: "Rental dates",
};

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

function isSameOrigin(request: Request) {
  const fetchSite = request.headers.get("sec-fetch-site");
  if (fetchSite && fetchSite !== "same-origin") return false;

  const value = request.headers.get("origin");
  if (!value) return false;
  try {
    const origin = new URL(value);
    return (
      origin.origin === siteUrl.origin ||
      (["http:", "https:"].includes(origin.protocol) &&
        origin.host === request.headers.get("host"))
    );
  } catch {
    return false;
  }
}

export async function POST(request: Request) {
  if (!isSameOrigin(request)) {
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

  const { RESEND_API_KEY, CONTACT_TO_EMAIL, CONTACT_FROM_EMAIL } = process.env;
  if (!RESEND_API_KEY || !CONTACT_TO_EMAIL || !CONTACT_FROM_EMAIL) {
    return failure(
      "Email delivery is disabled in this preview. Your request was not sent.",
      503,
    );
  }

  const inquiry = parsed.data;
  const values = {
    ...inquiry,
    ...(inquiry.type === "service"
      ? { location: serviceLocations[inquiry.location] }
      : {}),
    ...(inquiry.type === "quote"
      ? { interest: interests[inquiry.interest] }
      : {}),
  };
  const text = Object.entries(values)
    .flatMap(([key, value]) =>
      labels[key] && value ? [labels[key] + ": " + value] : [],
    )
    .join("\n");
  try {
    const { error } = await new Resend(RESEND_API_KEY).emails.send({
      from: CONTACT_FROM_EMAIL,
      to: CONTACT_TO_EMAIL,
      replyTo: inquiry.email || undefined,
      subject: "Centurion website — " + inquiryTitles[inquiry.type],
      text,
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
