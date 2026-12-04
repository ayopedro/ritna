/**
 * Shared, client-safe email shell. Table layout and inline styles only: Gmail,
 * Outlook and Apple Mail ignore or strip most <style>, flexbox and grid.
 */

export const escapeHtml = (value: string) =>
  value.replace(
    /[&<>'"]/g,
    (character) =>
      ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        "'": '&#39;',
        '"': '&quot;',
      })[character]!,
  );

export const EMAIL_COLORS = {
  page: '#f6f7fb',
  card: '#ffffff',
  ink: '#0f172a',
  body: '#334155',
  muted: '#64748b',
  hairline: '#e2e8f0',
  panel: '#f8fafc',
  brand: '#2563eb',
  brandDark: '#1e3a8a',
  success: '#047857',
  successTint: '#ecfdf5',
} as const;

export const FONT_STACK =
  "'Open Sans',-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";
export const MONO_STACK = "'Fira Mono',SFMono-Regular,Menlo,Consolas,monospace";

/** A bulletproof button: padded table cell, so it renders in Outlook too. */
export function emailButton(href: string, label: string) {
  const url = escapeHtml(href);
  return `<table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin:0 auto">
  <tr>
    <td align="center" bgcolor="${EMAIL_COLORS.brand}" style="border-radius:12px;background:${EMAIL_COLORS.brand}">
      <a href="${url}" target="_blank" style="display:inline-block;padding:14px 28px;font-family:${FONT_STACK};font-size:15px;font-weight:700;line-height:20px;color:#ffffff;text-decoration:none;border-radius:12px">${escapeHtml(label)}</a>
    </td>
  </tr>
</table>`;
}

export function renderEmail({
  title,
  preheader,
  eyebrow,
  body,
  footer,
}: {
  /** Document <title>; plain text. */
  title: string;
  /** Inbox preview line; plain text. */
  preheader: string;
  /** Small caps line above the card content; plain text. */
  eyebrow?: string;
  /** Trusted HTML for the card body (escape any user input before passing it). */
  body: string;
  /** Trusted HTML shown under the card. */
  footer?: string;
}) {
  const c = EMAIL_COLORS;
  return `<!doctype html>
<html lang="en" xmlns="http://www.w3.org/1999/xhtml">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width,initial-scale=1">
    <meta name="x-apple-disable-message-reformatting">
    <meta name="color-scheme" content="light only">
    <meta name="supported-color-schemes" content="light">
    <title>${escapeHtml(title)}</title>
  </head>
  <body style="margin:0;padding:0;background:${c.page};-webkit-text-size-adjust:100%;-ms-text-size-adjust:100%">
    <div style="display:none;max-height:0;max-width:0;overflow:hidden;opacity:0;mso-hide:all;font-size:1px;line-height:1px;color:${c.page}">${escapeHtml(preheader)}&#8199;&#65279;&#847;&#8199;&#65279;&#847;&#8199;&#65279;&#847;&#8199;&#65279;&#847;&#8199;&#65279;&#847;</div>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" bgcolor="${c.page}" style="background:${c.page}">
      <tr>
        <td align="center" style="padding:32px 12px">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:600px">
            <tr>
              <td style="padding:0 4px 20px">
                <table role="presentation" cellspacing="0" cellpadding="0" border="0">
                  <tr>
                    <td width="36" height="36" align="center" valign="middle" bgcolor="${c.brand}" style="width:36px;height:36px;border-radius:10px;background:${c.brand};font-family:${FONT_STACK};font-size:16px;font-weight:700;color:#ffffff">R</td>
                    <td style="padding-left:12px;font-family:${FONT_STACK};font-size:15px;font-weight:700;letter-spacing:0.12em;color:${c.ink}">RITNA</td>
                  </tr>
                </table>
              </td>
            </tr>
            <tr>
              <td bgcolor="${c.card}" style="background:${c.card};border:1px solid ${c.hairline};border-radius:20px;overflow:hidden">
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                  <tr><td height="6" bgcolor="${c.brand}" style="height:6px;line-height:6px;font-size:0;background:${c.brand}">&nbsp;</td></tr>
                  <tr>
                    <td style="padding:36px 32px 32px;font-family:${FONT_STACK};color:${c.body}">
                      ${eyebrow ? `<p style="margin:0 0 10px;font-size:12px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:${c.brand}">${escapeHtml(eyebrow)}</p>` : ''}
                      ${body}
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
            <tr>
              <td align="center" style="padding:24px 16px 8px;font-family:${FONT_STACK};font-size:12px;line-height:18px;color:${c.muted}">
                ${footer ?? ''}
                <p style="margin:12px 0 0;color:#94a3b8">RITNA &middot; Rumbles In The New Academy</p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}
