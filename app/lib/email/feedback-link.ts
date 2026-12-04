import { EMAIL_COLORS as c, FONT_STACK, emailButton, escapeHtml, renderEmail } from './email-shell';

export const FEEDBACK_LINK_DAYS = 7;

export function buildFeedbackLinkEmail({
  url,
  from,
  to,
  firstName,
  replyTo,
}: {
  url: string;
  from: string;
  to: string;
  firstName: string;
  replyTo?: string;
}) {
  const days = FEEDBACK_LINK_DAYS;
  const body = `
    <h1 style="margin:0 0 12px;font-family:${FONT_STACK};font-size:28px;line-height:34px;font-weight:700;letter-spacing:-0.02em;color:${c.ink}">How did you find the book?</h1>
    <p style="margin:0 0 12px;font-size:16px;line-height:26px;color:${c.body}">Hello ${escapeHtml(firstName)},</p>
    <p style="margin:0 0 28px;font-size:16px;line-height:26px;color:${c.body}">Thank you for buying <em>Rumbles in the New Academy</em>. Your rating and a few words help other readers decide, and the author reads every one.</p>
    ${emailButton(url, 'Share your feedback')}
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" bgcolor="${c.panel}" style="background:${c.panel};border:1px solid ${c.hairline};border-radius:14px;margin:28px 0 0">
      <tr>
        <td style="padding:16px 20px;font-family:${FONT_STACK};font-size:14px;line-height:22px;color:${c.body}">
          This link is just for you, works once, and expires in ${days} days. Feedback may be shown on the website after review, under the name you choose.
        </td>
      </tr>
    </table>
    <p style="margin:24px 0 6px;font-size:13px;line-height:20px;color:${c.muted}">Button not working? Paste this link into your browser:</p>
    <p style="margin:0;font-size:13px;line-height:20px;word-break:break-all"><a href="${escapeHtml(url)}" style="color:${c.brand};text-decoration:none">${escapeHtml(url)}</a></p>`;
  return {
    from,
    to: [to],
    ...(replyTo ? { reply_to: replyTo } : {}),
    subject: 'Your RITNA feedback link',
    text: `Hello ${firstName},\n\nThank you for buying Rumbles in the New Academy. Share your feedback here:\n\n${url}\n\nThis link works once and expires in ${days} days. If you did not request it, ignore this email.`,
    html: renderEmail({
      title: 'Share your feedback',
      preheader: `Your personal feedback link expires in ${days} days.`,
      eyebrow: 'Verified buyer',
      body,
      footer: `<p style="margin:0">Didn't ask for this? You can ignore it. Nobody can leave feedback without this link.</p>`,
    }),
  };
}
