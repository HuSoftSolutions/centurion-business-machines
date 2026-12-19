import { z } from "zod";
import { equipmentChoices } from "./business";

const phone = z
  .string()
  .trim()
  .max(45)
  .refine(
    (value) => value.replace(/\D/g, "").length >= 7,
    "Enter a phone number with at least seven digits.",
  );
const email = z
  .string()
  .trim()
  .max(254)
  .pipe(z.email("Enter a valid email address."));
const name = z.string().trim().min(2, "Enter your name.").max(100);
const message = z
  .string()
  .trim()
  .min(5, "Enter at least five characters.")
  .max(2500);
const optionalText = z.string().trim().max(160).optional();
const equipment = z.enum(equipmentChoices, {
  error: "Choose an equipment category.",
});
const shared = { name, website: z.string().max(200).optional() };

export const interests = {
  new: "Purchasing new equipment",
  used: "Purchasing used equipment",
  leasing: "Leasing",
  rental: "Renting",
  unsure: "Not sure",
} as const;
export const serviceLocations = {
  onsite: "At my location",
  shop: "Bring to your shop",
  unsure: "Not sure",
} as const;

export const inquirySchema = z
  .discriminatedUnion("type", [
    z.object({
      ...shared,
      type: z.literal("contact"),
      email,
      phone: z.union([z.literal(""), phone]).optional(),
      subject: z.string().trim().min(2, "Enter a subject.").max(140),
      message,
    }),
    z.object({
      ...shared,
      type: z.literal("service"),
      phone,
      email: z.union([z.literal(""), email]).optional(),
      company: optionalText,
      equipment,
      manufacturer: optionalText,
      model: optionalText,
      message,
      location: z.enum(["onsite", "shop", "unsure"], {
        error: "Choose a service location.",
      }),
      address: z.string().trim().max(300).optional(),
      method: z.enum(["phone", "email"], { error: "Choose a contact method." }),
    }),
    z.object({
      ...shared,
      type: z.literal("quote"),
      phone,
      email,
      company: optionalText,
      interest: z.enum(["new", "used", "leasing", "rental", "unsure"], {
        error: "Choose an option.",
      }),
      equipment,
      volume: optionalText,
      dates: optionalText,
      message: z.string().trim().max(2500).optional(),
    }),
  ])
  .superRefine((inquiry, context) => {
    if (
      inquiry.type === "service" &&
      inquiry.location === "onsite" &&
      !inquiry.address
    ) {
      context.addIssue({
        code: "custom",
        path: ["address"],
        message: "Enter the address where service is needed.",
      });
    }
    if (
      inquiry.type === "service" &&
      inquiry.method === "email" &&
      !inquiry.email
    ) {
      context.addIssue({
        code: "custom",
        path: ["email"],
        message: "Enter your email address or choose phone contact.",
      });
    }
  });

export type InquiryType = "contact" | "service" | "quote";
export type Inquiry = z.infer<typeof inquirySchema>;

export function inquiryAction(type: InquiryType) {
  return `inquiry_${type}`;
}

export const inquiryTitles = {
  contact: "General inquiry",
  service: "Service request",
  quote: "Equipment quote",
};
