// Números ya enviados, para la página pública newsletter.html (título, fecha y enlace al archivo de Mailchimp).
import { mc, env, json } from './_mailchimp.mjs';

export default async () => {
  try {
    const d = await mc(`/campaigns?status=sent&list_id=${env('MAILCHIMP_LIST_ID')}&count=100&sort_field=send_time&sort_dir=DESC&fields=campaigns.settings.title,campaigns.settings.subject_line,campaigns.send_time,campaigns.long_archive_url`);
    const issues = (d.campaigns || []).map(c => ({ title: c.settings?.subject_line || c.settings?.title, ts: Date.parse(c.send_time) || null, url: c.long_archive_url }));
    return new Response(JSON.stringify({ issues }), { headers: { 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=300' } });
  } catch {
    return json({ issues: [] }, 502);
  }
};
