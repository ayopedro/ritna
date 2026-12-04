import type {
  ConfirmationEmailItem,
  ConfirmationEmailPayload,
  PreorderRecord,
} from '@/app/lib/types';
import { RESEND_EMAIL_URL } from '@/app/lib/constants';
import { EMAIL_COLORS as c, FONT_STACK, MONO_STACK, escapeHtml, renderEmail } from './email-shell';

export function buildConfirmationEmail(
  order: PreorderRecord,
  items: ConfirmationEmailItem[],
  from: string,
  support: string,
): ConfirmationEmailPayload {
  const money = (amount: number) => `NGN ${amount.toLocaleString('en-NG')}`;
  const address = [
    order.shippingFullName,
    order.shippingAddressLine1,
    order.shippingAddressLine2,
    `${order.shippingCity}, ${order.shippingState}`,
  ].filter(Boolean) as string[];
  const itemRows = items
    .map(
      (item) => `<tr>
        <td style="padding:14px 0;border-bottom:1px solid ${c.hairline};font-family:${FONT_STACK};font-size:15px;line-height:22px;color:${c.ink}">
          <span style="font-weight:600">${escapeHtml(item.title)} × ${item.quantity}</span><br>
          <span style="font-size:13px;color:${c.muted}">${escapeHtml(money(item.unitPrice))} each</span>
        </td>
        <td align="right" valign="top" style="padding:14px 0;border-bottom:1px solid ${c.hairline};font-family:${FONT_STACK};font-size:15px;line-height:22px;font-weight:600;color:${c.ink};white-space:nowrap">${escapeHtml(money(item.unitPrice * item.quantity))}</td>
      </tr>`,
    )
    .join('');
  const body = `
    <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin:0 0 18px">
      <tr><td bgcolor="${c.successTint}" style="background:${c.successTint};border-radius:999px;padding:6px 12px;font-family:${FONT_STACK};font-size:13px;font-weight:700;color:${c.success}">&#10003;&nbsp; Payment received</td></tr>
    </table>
    <h1 style="margin:0 0 12px;font-family:${FONT_STACK};font-size:28px;line-height:34px;font-weight:700;letter-spacing:-0.02em;color:${c.ink}">Preorder confirmed</h1>
    <p style="margin:0 0 8px;font-size:16px;line-height:26px;color:${c.body}">Hello ${escapeHtml(order.shippingFullName)},</p>
    <p style="margin:0 0 28px;font-size:16px;line-height:26px;color:${c.body}">Your payment is confirmed. Thank you for preordering RITNA.</p>

    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" bgcolor="${c.panel}" style="background:${c.panel};border:1px solid ${c.hairline};border-radius:14px;margin:0 0 28px">
      <tr>
        <td style="padding:16px 20px;font-family:${FONT_STACK}">
          <p style="margin:0 0 4px;font-size:12px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:${c.muted}">Order reference</p>
          <p style="margin:0;font-family:${MONO_STACK};font-size:16px;font-weight:700;letter-spacing:0.04em;word-break:break-all;color:${c.ink}">${escapeHtml(order.reference)}</p>
        </td>
      </tr>
    </table>

    <p style="margin:0 0 4px;font-size:12px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:${c.muted}">Order summary</p>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="border-collapse:collapse">
      ${itemRows}
      <tr>
        <td style="padding:18px 0 0;font-family:${FONT_STACK};font-size:15px;font-weight:600;color:${c.body}">Amount paid</td>
        <td align="right" style="padding:18px 0 0;font-family:${FONT_STACK};font-size:24px;line-height:30px;font-weight:700;letter-spacing:-0.01em;color:${c.ink};white-space:nowrap">${escapeHtml(money(order.totalAmount))}</td>
      </tr>
    </table>

    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:32px 0 0;border-top:1px solid ${c.hairline}">
      <tr>
        <td style="padding:24px 0 0;font-family:${FONT_STACK}">
          <p style="margin:0 0 8px;font-size:12px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:${c.muted}">Delivery address</p>
          <p style="margin:0;font-size:15px;line-height:24px;color:${c.body}">${address.map(escapeHtml).join('<br>')}</p>
        </td>
      </tr>
    </table>`;
  return {
    from,
    to: [order.shippingEmail],
    reply_to: support,
    subject: `Your RITNA preorder ${order.reference} is confirmed`,
    text: [
      `Hello ${order.shippingFullName},`,
      '',
      'Your payment is confirmed. Thank you for preordering RITNA.',
      `Order reference: ${order.reference}`,
      '',
      ...items.map(
        (item) =>
          `${item.title} × ${item.quantity} — ${money(item.unitPrice * item.quantity)}`,
      ),
      '',
      `Amount paid: ${money(order.totalAmount)}`,
      '',
      'Delivery address:',
      order.shippingFullName,
      order.shippingAddressLine1,
      order.shippingAddressLine2,
      `${order.shippingCity}, ${order.shippingState}`,
      '',
      `For help with your order, reply to this email or contact ${support}.`,
    ]
      .filter((line) => line !== null && line !== undefined)
      .join('\n'),
    html: renderEmail({
      title: 'Preorder confirmed',
      preheader: `Payment received for ${order.reference}. Here is your order summary.`,
      body,
      footer: `<p style="margin:0">Need help with your order? Reply to this email or contact <a href="mailto:${escapeHtml(support)}" style="color:${c.brand};text-decoration:none;font-weight:600">${escapeHtml(support)}</a>.</p>`,
    }),
  };
}

export async function sendConfirmationEmail(
  payload: ConfirmationEmailPayload,
  orderId: string,
) {
  if (!process.env.RESEND_API_KEY)
    throw new Error('Email service is not configured.');
  const response = await fetch(RESEND_EMAIL_URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      'Content-Type': 'application/json',
      'Idempotency-Key': `preorder-confirmation/${orderId}`,
    },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(10000),
  });
  const result = await response.json();
  if (!response.ok || typeof result.id !== 'string')
    throw new Error('Confirmation email was not accepted.');
  return result.id;
}
