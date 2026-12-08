export function inquiryDelivery() {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const to = process.env.CONTACT_TO_EMAIL?.split(",")
    .map((address) => address.trim())
    .filter(Boolean);
  const from = process.env.CONTACT_FROM_EMAIL?.trim();

  return apiKey && to?.length && from ? { apiKey, to, from } : null;
}
