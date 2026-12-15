function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export interface SupportRequestData {
  name: string;
  email: string;
  topic: string;
  message: string;
}

export function supportRequestHtml({ name, email, topic, message }: SupportRequestData) {
  const safeName = escapeHtml(name);
  const safeEmail = escapeHtml(email);
  const safeTopic = escapeHtml(topic);
  const safeMessage = escapeHtml(message).replace(/\n/g, "<br/>");

  return `
  <div style="background-color:#0b0f1a;padding:40px 20px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#e5e7eb;">
    <div style="max-width:560px;margin:0 auto;background-color:#131a2b;border:1px solid rgba(255,255,255,0.08);border-radius:16px;padding:36px;">
      <div style="margin-bottom:20px;">
        <div style="display:inline-block;background:#10b981;border-radius:10px;padding:10px 14px;font-weight:700;font-size:14px;color:#03140c;">Legnoova Support</div>
      </div>
      <h1 style="font-size:22px;margin:0 0 4px;color:#fff;">New support request</h1>
      <p style="font-size:14px;color:#9ca3af;margin:0 0 24px;">${safeTopic}</p>

      <table style="width:100%;border-collapse:collapse;margin-bottom:20px;">
        <tr style="background:rgba(255,255,255,0.04);">
          <td style="padding:10px 12px;font-size:12px;color:#9ca3af;text-transform:uppercase;letter-spacing:0.04em;">Name</td>
          <td style="padding:10px 12px;font-size:14px;color:#fff;text-align:right;">${safeName}</td>
        </tr>
        <tr>
          <td style="padding:10px 12px;font-size:12px;color:#9ca3af;text-transform:uppercase;letter-spacing:0.04em;">Email</td>
          <td style="padding:10px 12px;font-size:14px;color:#fff;text-align:right;">${safeEmail}</td>
        </tr>
        <tr style="background:rgba(255,255,255,0.04);">
          <td style="padding:10px 12px;font-size:12px;color:#9ca3af;text-transform:uppercase;letter-spacing:0.04em;">Topic</td>
          <td style="padding:10px 12px;font-size:14px;color:#fff;text-align:right;">${safeTopic}</td>
        </tr>
      </table>

      <div style="background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.06);border-radius:12px;padding:16px;margin-bottom:24px;">
        <p style="font-size:12px;color:#6b7280;margin:0 0 8px;text-transform:uppercase;letter-spacing:0.04em;">Message</p>
        <p style="font-size:14px;color:#d1d5db;margin:0;line-height:1.7;">${safeMessage}</p>
      </div>

      <p style="font-size:12px;color:#6b7280;margin:0;border-top:1px solid rgba(255,255,255,0.08);padding-top:16px;">
        Reply directly to this email to answer ${safeName}. Replies go to ${safeEmail}.
      </p>
    </div>
  </div>
  `;
}

export function supportRequestText({ name, email, topic, message }: SupportRequestData) {
  return [
    `Legnoova Support — New support request`,
    ``,
    `Name: ${name}`,
    `Email: ${email}`,
    `Topic: ${topic}`,
    ``,
    message,
    ``,
    `Reply directly to this email to answer ${name}.`,
  ].join("\n");
}

export function supportAckHtml({ name, message, supportEmail }: { name: string; message: string; supportEmail: string }) {
  const safeName = escapeHtml(name);
  const safeMessage = escapeHtml(message).replace(/\n/g, "<br/>");
  const safeSupportEmail = escapeHtml(supportEmail);

  return `
  <div style="background-color:#0b0f1a;padding:40px 20px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#e5e7eb;">
    <div style="max-width:520px;margin:0 auto;background-color:#131a2b;border:1px solid rgba(255,255,255,0.08);border-radius:16px;padding:36px;">
      <div style="margin-bottom:20px;">
        <div style="display:inline-block;background:#10b981;border-radius:10px;padding:10px 14px;font-weight:700;font-size:14px;color:#03140c;">Legnoova Support</div>
      </div>
      <h1 style="font-size:22px;margin:0 0 8px;color:#fff;">We received your message</h1>
      <p style="font-size:14px;line-height:1.7;color:#9ca3af;margin:0 0 24px;">
        Hi ${safeName}, thanks for reaching out. Our support team has received your message and will reply within 1 business day. You can reply to this email at any time.
      </p>

      <div style="background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.06);border-radius:12px;padding:16px;margin-bottom:24px;">
        <p style="font-size:12px;color:#6b7280;margin:0 0 8px;text-transform:uppercase;letter-spacing:0.04em;">Your message</p>
        <p style="font-size:14px;color:#d1d5db;margin:0;line-height:1.7;">${safeMessage}</p>
      </div>

      <p style="font-size:12px;color:#6b7280;margin:0;border-top:1px solid rgba(255,255,255,0.08);padding-top:16px;text-align:center;">
        Legnoova Support · <a href="mailto:${safeSupportEmail}" style="color:#10b981;text-decoration:none;">${safeSupportEmail}</a>
      </p>
    </div>
  </div>
  `;
}

export function supportAckText({ name, message, supportEmail }: { name: string; message: string; supportEmail: string }) {
  return [
    `Legnoova Support — We received your message`,
    ``,
    `Hi ${name}, thanks for reaching out. Our support team has received your message and will reply within 1 business day.`,
    ``,
    `Your message:`,
    message,
    ``,
    `Legnoova Support · ${supportEmail}`,
  ].join("\n");
}
