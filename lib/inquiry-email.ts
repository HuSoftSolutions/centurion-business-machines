import {
  inquiryTitles,
  interests,
  serviceLocations,
  type Inquiry,
} from "./inquiry";

type Field = {
  label: string;
  value?: string;
  link?: "email" | "phone";
};

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function requestDetails(inquiry: Inquiry): Field[] {
  switch (inquiry.type) {
    case "contact":
      return [{ label: "Subject", value: inquiry.subject }];
    case "service":
      return [
        { label: "Equipment type", value: inquiry.equipment },
        { label: "Manufacturer", value: inquiry.manufacturer },
        { label: "Model number", value: inquiry.model },
        {
          label: "Service location",
          value: serviceLocations[inquiry.location],
        },
        { label: "Service address", value: inquiry.address },
      ];
    case "quote":
      return [
        { label: "Interested in", value: interests[inquiry.interest] },
        { label: "Equipment type", value: inquiry.equipment },
        { label: "Monthly print volume", value: inquiry.volume },
        { label: "Rental dates", value: inquiry.dates },
      ];
  }
}

function renderValue(value: string, link?: Field["link"]) {
  const text = escapeHtml(value).replace(/\r\n|\r|\n/g, "<br>");
  const href =
    link === "email"
      ? "mailto:" + encodeURIComponent(value).replace("%40", "@")
      : link === "phone"
        ? "tel:" + (value.startsWith("+") ? "+" : "") + value.replace(/\D/g, "")
        : undefined;

  return href
    ? `<a href="${escapeHtml(href)}" style="color:#185493;text-decoration:underline">${text}</a>`
    : text;
}

function renderSection(title: string, fields: Field[]) {
  const rows = fields
    .map(({ label, value, link }) =>
      value
        ? `<tr>
             <th scope="row" width="31%" valign="top" style="padding:10px 12px 10px 0;border-top:1px solid #e2e8ef;color:#486079;font-size:13px;font-weight:bold;text-align:left;line-height:1.45">${label}</th>
             <td valign="top" style="padding:9px 0;border-top:1px solid #e2e8ef;color:#142c42;font-size:15px;line-height:1.5;overflow-wrap:anywhere;word-break:break-word">${renderValue(value, link)}</td>
           </tr>`
        : "",
    )
    .join("");

  return `<h2 style="margin:0 0 10px;color:#142c42;font-size:17px;line-height:1.3">${title}</h2>
          <table width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:0 0 24px;table-layout:fixed;border-bottom:1px solid #e2e8ef">${rows}</table>`;
}

export function renderInquiryEmail(inquiry: Inquiry) {
  const title = inquiryTitles[inquiry.type];
  const subject = "Centurion website — " + title;
  const headline = "New " + title.toLowerCase();
  const messageLabel =
    inquiry.type === "contact"
      ? "Message"
      : inquiry.type === "service"
        ? "Problem description"
        : "Additional details";

  const contact: Field[] = [
    { label: "Name", value: inquiry.name },
    {
      label: "Company",
      value: "company" in inquiry ? inquiry.company : undefined,
    },
    { label: "Email", value: inquiry.email, link: "email" },
    { label: "Phone", value: inquiry.phone, link: "phone" },
    {
      label: "Preferred contact method",
      value:
        inquiry.type === "service"
          ? inquiry.method === "email"
            ? "Email"
            : "Phone"
          : undefined,
    },
  ];
  const details = requestDetails(inquiry);
  const footer = "Submitted through the Centurion Business Machines website.";
  const action = inquiry.email
    ? "Reply to this email to reach the sender."
    : "Use the phone number above to reach the sender.";
  const sections = [
    { title: "Contact information", fields: contact },
    { title: "Request details", fields: details },
  ];

  const text = [
    headline,
    ...sections.flatMap(({ title: heading, fields }) => [
      "",
      heading,
      ...fields.flatMap(({ label, value }) =>
        value ? [label + ": " + value] : [],
      ),
    ]),
    ...(inquiry.message ? ["", messageLabel, inquiry.message] : []),
    "",
    action,
    footer,
  ].join("\n");

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${subject}</title>
</head>
<body style="margin:0;padding:0;background:#edf2f7;color:#142c42;font-family:Arial,Helvetica,sans-serif">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" bgcolor="#edf2f7" style="background:#edf2f7">
    <tr>
      <td align="center" style="padding:24px 12px">
        <!--[if mso]><table role="presentation" width="600" cellspacing="0" cellpadding="0" border="0"><tr><td><![endif]-->
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" bgcolor="#ffffff" style="max-width:600px;background:#ffffff;border:1px solid #d8e2ec;border-radius:8px">
          <tr>
            <td bgcolor="#142c42" style="padding:26px 24px;background:#142c42;border-radius:7px 7px 0 0">
              <p style="margin:0 0 10px;color:#c1dcf1;font-size:12px;font-weight:bold;letter-spacing:1.1px;line-height:1.5;text-transform:uppercase">Centurion Business Machines</p>
              <h1 style="margin:0;color:#ffffff;font-size:28px;line-height:1.2">${headline}</h1>
            </td>
          </tr>
          <tr>
            <td style="padding:24px 24px 12px">
              ${sections.map(({ title: heading, fields }) => renderSection(heading, fields)).join("")}
              ${
                inquiry.message
                  ? `<h2 style="margin:0 0 10px;color:#142c42;font-size:17px;line-height:1.3">${messageLabel}</h2>
                <p style="margin:0 0 14px;padding:16px;background:#f0f5fa;border-left:3px solid #185493;color:#142c42;font-size:15px;line-height:1.55;overflow-wrap:anywhere;word-break:break-word">${renderValue(inquiry.message)}</p>`
                  : ""
              }
            </td>
          </tr>
          <tr>
            <td bgcolor="#f5f8fb" style="padding:16px 24px;background:#f5f8fb;border-top:1px solid #d8e2ec;border-radius:0 0 7px 7px">
              <p style="margin:0 0 4px;color:#142c42;font-size:13px;font-weight:bold;line-height:1.5">${action}</p>
              <p style="margin:0;color:#486079;font-size:12px;line-height:1.5">${footer}</p>
            </td>
          </tr>
        </table>
        <!--[if mso]></td></tr></table><![endif]-->
      </td>
    </tr>
  </table>
</body>
</html>`;

  return { subject, text, html };
}
