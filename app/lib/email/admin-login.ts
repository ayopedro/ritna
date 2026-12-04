import { EMAIL_COLORS as c, FONT_STACK, emailButton, escapeHtml, renderEmail } from './email-shell';

export const ADMIN_LOGIN_LINK_MINUTES = 5;

export function buildAdminLoginEmail({ url, from, to }: { url: string; from: string; to: string }) {
  const minutes = ADMIN_LOGIN_LINK_MINUTES;
  const body = `
    <h1 style="margin:0 0 12px;font-family:${FONT_STACK};font-size:28px;line-height:34px;font-weight:700;letter-spacing:-0.02em;color:${c.ink}">Sign in to your dashboard</h1>
    <p style="margin:0 0 28px;font-size:16px;line-height:26px;color:${c.body}">Use the button below to sign in to the RITNA admin dashboard as <strong style="color:${c.ink}">${escapeHtml(to)}</strong>.</p>
    ${emailButton(url, 'Sign in to RITNA admin')}
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" bgcolor="${c.panel}" style="background:${c.panel};border:1px solid ${c.hairline};border-radius:14px;margin:28px 0 0">
      <tr>
        <td style="padding:16px 20px;font-family:${FONT_STACK};font-size:14px;line-height:22px;color:${c.body}">
          <strong style="color:${c.ink}">&#9201;&nbsp; Expires in ${minutes} minutes.</strong> The link can be used once.
        </td>
      </tr>
    </table>
    <p style="margin:24px 0 6px;font-size:13px;line-height:20px;color:${c.muted}">Button not working? Paste this link into your browser:</p>
    <p style="margin:0;font-size:13px;line-height:20px;word-break:break-all"><a href="${escapeHtml(url)}" style="color:${c.brand};text-decoration:none">${escapeHtml(url)}</a></p>`;

  return {
    from,
    to: [to],
    subject: 'Sign in to RITNA admin',
    text: `Sign in to your RITNA admin dashboard:\n\n${url}\n\nThis link expires in ${minutes} minutes and can be used once. If you did not request this email, ignore it.`,
    html: renderEmail({
      title: 'Sign in to RITNA admin',
      preheader: `Your sign-in link expires in ${minutes} minutes.`,
      eyebrow: 'Admin sign-in',
      body,
      footer: `<p style="margin:0">Didn't request this? You can safely ignore this email. Nobody can sign in without the link.</p>`,
    }),
  };
}
