// Sends a WhatsApp alert to the owner when a demo request arrives.
// Never throws: a failed notification must not break the student's form submission.
//
// NOTIFY_PROVIDER=callmebot  -> free, personal number (one-time activation, see README)
// NOTIFY_PROVIDER=telegram  -> free Telegram bot (very reliable, 3-minute setup)
// NOTIFY_PROVIDER=cloud      -> Meta WhatsApp Business Cloud API (official, needs Meta business setup)

function buildText(r) {
  return [
    '🎓 New Free Demo Request',
    `Name: ${r.name}`,
    `Phone: ${r.phone}`,
    `Email: ${r.email || '-'}`,
    `Course: ${r.course}`,
    `Time: ${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}`
  ].join('\n');
}

async function sendViaCallMeBot(to, text) {
  const url = 'https://api.callmebot.com/whatsapp.php?' + new URLSearchParams({
    phone: to, text, apikey: process.env.CALLMEBOT_API_KEY || ''
  });
  const res = await fetch(url);
  if (!res.ok) throw new Error('CallMeBot HTTP ' + res.status + ' ' + (await res.text()).slice(0, 200));
}

async function sendViaCloudApi(to, r, text) {
  const tpl = process.env.WHATSAPP_TEMPLATE_NAME;
  const body = tpl
    ? { messaging_product: 'whatsapp', to, type: 'template', template: {
        name: tpl, language: { code: process.env.WHATSAPP_TEMPLATE_LANG || 'en' },
        components: [{ type: 'body', parameters: [r.name, r.phone, r.email || '-', r.course]
          .map(t => ({ type: 'text', text: String(t) })) }] } }
    : { messaging_product: 'whatsapp', to, type: 'text', text: { body: text } };
  const res = await fetch(`https://graph.facebook.com/v21.0/${process.env.WHATSAPP_PHONE_NUMBER_ID}/messages`, {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + process.env.WHATSAPP_TOKEN, 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
  if (!res.ok) throw new Error('WhatsApp Cloud HTTP ' + res.status + ' ' + (await res.text()).slice(0, 300));
}

async function sendViaTelegram(text) {
  const res = await fetch(`https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chat_id: process.env.TELEGRAM_CHAT_ID, text })
  });
  if (!res.ok) throw new Error('Telegram HTTP ' + res.status + ' ' + (await res.text()).slice(0, 200));
}

async function notifyOwner(request) {
  const to = (process.env.NOTIFY_WHATSAPP_TO || '').replace(/\D/g, '');
  const provider = process.env.NOTIFY_PROVIDER;
  if (!provider) return;
  if (provider === 'telegram') {
    try { await sendViaTelegram(buildText(request)); } catch (err) { console.error('Telegram notification failed:', err.message); }
    return;
  }
  if (!to) return;
  try {
    const text = buildText(request);
    if (provider === 'callmebot') await sendViaCallMeBot(to, text);
    else if (provider === 'cloud') await sendViaCloudApi(to, request, text);
    else console.warn('Unknown NOTIFY_PROVIDER:', provider);
  } catch (err) {
    console.error('WhatsApp notification failed:', err.message);
  }
}

module.exports = { notifyOwner, buildText };
