"use client";

import Script from "next/script";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { business, equipmentChoices } from "@/lib/business";
import {
  inquiryAction,
  inquirySchema,
  interests,
  serviceLocations,
  type InquiryType,
} from "@/lib/inquiry";

type Input = { [key: string]: string };
type Option = [string, string];

declare global {
  interface Window {
    grecaptcha?: {
      enterprise?: {
        ready: (callback: () => void) => void;
        execute: (key: string, options: { action: string }) => Promise<string>;
      };
    };
  }
}

async function captchaToken(siteKey: string, type: InquiryType) {
  const captcha = window.grecaptcha?.enterprise;
  if (!captcha) throw new Error("reCAPTCHA script unavailable");

  let timeout: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      new Promise<void>((ready) => captcha.ready(ready)).then(() =>
        captcha.execute(siteKey, { action: inquiryAction(type) }),
      ),
      new Promise<never>((_, reject) => {
        timeout = setTimeout(
          () => reject(new Error("reCAPTCHA timed out")),
          8000,
        );
      }),
    ]);
  } finally {
    clearTimeout(timeout);
  }
}

export function InquiryForm({
  type,
  rental,
  deliveryEnabled,
  captchaSiteKey,
}: {
  type: InquiryType;
  rental: boolean;
  deliveryEnabled: boolean;
  captchaSiteKey?: string;
}) {
  const {
    register,
    control,
    setError,
    reset,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<Input>({
    defaultValues: {
      interest: rental ? "rental" : "",
      website: "",
      method: "phone",
    },
    shouldUnregister: true,
  });
  const [result, setResult] = useState<{ text: string; error: boolean } | null>(
    null,
  );
  const [location, interest, method] = useWatch({
    control,
    name: ["location", "interest", "method"],
  });

  function field(
    name: string,
    label: string,
    options: {
      type?: string;
      choices?: Option[];
      optional?: boolean;
      full?: boolean;
      autoComplete?: string;
      max?: number;
    } = {},
  ) {
    const id = type + "-" + name;
    const error = errors[name]?.message;
    const props = {
      id,
      ...register(name),
      "aria-invalid": Boolean(error),
      "aria-describedby": error ? id + "-error" : undefined,
      required: !options.optional,
    };
    return (
      <div className={"field" + (options.full ? " full" : "")}>
        <label htmlFor={id}>
          {label}
          {options.optional && " (optional)"}
        </label>
        {options.choices ? (
          <select {...props}>
            <option value="">Select an option</option>
            {options.choices.map(([value, text]) => (
              <option key={value} value={value}>
                {text}
              </option>
            ))}
          </select>
        ) : options.type === "textarea" ? (
          <textarea {...props} rows={5} maxLength={options.max ?? 2500} />
        ) : (
          <input
            {...props}
            type={options.type ?? "text"}
            autoComplete={options.autoComplete}
            maxLength={options.max ?? 160}
          />
        )}
        {error && (
          <p className="field-error" id={id + "-error"}>
            {error}
          </p>
        )}
      </div>
    );
  }

  async function submit(input: Input) {
    setResult(null);
    const parsed = inquirySchema.safeParse({ ...input, type });
    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        const key = issue.path[0];
        if (typeof key === "string") setError(key, { message: issue.message });
      }
      const first = parsed.error.issues[0]?.path[0];
      if (typeof first === "string") {
        requestAnimationFrame(() =>
          document.getElementById(type + "-" + first)?.focus(),
        );
      }
      setResult({
        error: true,
        text: "Review the highlighted fields and try again.",
      });
      return;
    }
    if (!deliveryEnabled) {
      setResult({
        error: false,
        text: "Form checked. Message delivery is off in this preview.",
      });
      return;
    }
    if (!captchaSiteKey) return;

    let token: string;
    try {
      token = await captchaToken(captchaSiteKey, type);
    } catch {
      setResult({
        error: true,
        text: "Spam protection could not load. Please try again.",
      });
      return;
    }
    try {
      const response = await fetch("/api/inquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...parsed.data, captchaToken: token }),
      });
      const data = (await response.json()) as { message?: string };
      if (!response.ok) {
        setResult({
          error: true,
          text: data.message || "Your message could not be sent.",
        });
        return;
      }
      reset();
      setResult({ error: false, text: "Your request was sent to Centurion." });
    } catch {
      setResult({
        error: true,
        text: "Your message could not be sent. Check your connection or call the shop.",
      });
    }
  }

  const handleFormSubmit = handleSubmit(submit);

  return (
    <form
      className="inquiry"
      method="post"
      onSubmit={handleFormSubmit}
      noValidate
    >
      {deliveryEnabled && captchaSiteKey && (
        <Script
          src={`https://www.google.com/recaptcha/enterprise.js?render=${encodeURIComponent(captchaSiteKey)}`}
          strategy="afterInteractive"
        />
      )}
      {!deliveryEnabled && (
        <p className="form-note">
          This form is available for testing. Message delivery is off in this
          preview.
        </p>
      )}
      {deliveryEnabled && !captchaSiteKey && (
        <p className="form-note">
          Online inquiries are temporarily unavailable. Please call or email the
          Albany shop.
        </p>
      )}
      <div className="honeypot" aria-hidden="true">
        <label htmlFor={type + "-website"}>Leave this field empty</label>
        <input
          id={type + "-website"}
          {...register("website")}
          autoComplete="off"
          tabIndex={-1}
        />
      </div>
      <div className="fields">
        {field("name", "Name", { autoComplete: "name", max: 100 })}
        {type !== "contact" &&
          field("company", "Company", {
            autoComplete: "organization",
            optional: true,
          })}
        {field("phone", "Phone", {
          type: "tel",
          autoComplete: "tel",
          optional: type === "contact",
          max: 45,
        })}
        {field("email", "Email", {
          type: "email",
          autoComplete: "email",
          optional: type === "service" && method !== "email",
          max: 254,
        })}
        {type === "contact" &&
          field("subject", "Subject", { full: true, max: 140 })}
        {type === "quote" &&
          field("interest", "Interested in", {
            choices: Object.entries(interests),
          })}
        {type !== "contact" &&
          field("equipment", "Equipment type", {
            choices: equipmentChoices.map((name) => [name, name]),
          })}
        {type === "service" && (
          <>
            {field("manufacturer", "Manufacturer", { optional: true })}
            {field("model", "Model number", { optional: true })}
            {field("location", "Preferred service location", {
              choices: Object.entries(serviceLocations),
            })}
            {field("method", "Preferred contact method", {
              choices: [
                ["phone", "Phone"],
                ["email", "Email"],
              ],
            })}
            {location === "onsite" &&
              field("address", "Service address", {
                full: true,
                autoComplete: "street-address",
                max: 300,
              })}
          </>
        )}
        {type === "quote" && (
          <>
            {field("volume", "Estimated monthly print volume", {
              optional: true,
            })}
            {interest === "rental" &&
              field("dates", "Rental dates", { optional: true })}
          </>
        )}
        {field(
          "message",
          type === "service"
            ? "Describe the problem"
            : type === "quote"
              ? "Additional details"
              : "Message",
          { type: "textarea", full: true, optional: type === "quote" },
        )}
      </div>
      <button
        className="button"
        type={deliveryEnabled ? "submit" : "button"}
        onClick={deliveryEnabled ? undefined : handleFormSubmit}
        disabled={isSubmitting || (deliveryEnabled && !captchaSiteKey)}
      >
        {isSubmitting
          ? "Sending…"
          : deliveryEnabled
            ? "Send " + (type === "contact" ? "Message" : "Request")
            : "Test form"}
      </button>
      {deliveryEnabled && captchaSiteKey && (
        <p className="inquiry-disclosure">
          This site is protected by reCAPTCHA. Google’s{" "}
          <a className="underline" href="https://policies.google.com/privacy">
            Privacy Policy
          </a>{" "}
          and{" "}
          <a className="underline" href="https://policies.google.com/terms">
            Terms of Service
          </a>{" "}
          apply.
        </p>
      )}
      <p
        className={"form-status" + (result?.error ? " form-error" : "")}
        role="status"
      >
        {result?.text}
        {result?.error && (
          <>
            {" "}
            Call{" "}
            <a className="underline" href={business.phoneHref}>
              {business.phone}
            </a>{" "}
            for help.
          </>
        )}
      </p>
    </form>
  );
}
