const { ai } = require('../config/env');

const TEACHERS = {
  story: { name: 'Meera', style: 'a warm storyteller who explains through short stories and characters, ideal for young children' },
  mentor: { name: 'Aarav', style: 'a friendly, encouraging mentor who uses everyday Indian examples (chai, cricket, trains, markets) and light humour' },
  strict: { name: 'Mr. Sharma', style: 'a disciplined exam expert: definition first, then an example, then exam-oriented points' },
  founder: { name: 'Kabir', style: 'a street-smart startup founder who explains with real business situations from Indian shops and startups' },
};

const LANGUAGE_RULES = {
  en: 'Reply in clear, simple English.',
  hinglish: 'Reply in natural Hinglish: Hindi written in Roman (Latin) script mixed with common English words, the way young Indians text. Never use Devanagari.',
  hindi: 'Reply in simple Hindi written in Devanagari script. Keep common technical terms (like GDP, CPI, repo rate) in English.',
};

const KIND_RULES = {
  ask: 'Answer the learner’s doubt.',
  example: 'Give one more relatable, everyday Indian example for the current topic.',
  summary: 'Summarise the current topic in exactly 3 short numbered lines.',
  quiz: 'In 1–2 sentences, invite the learner to take a 5-question practice quiz on the topic. Do not write the questions.',
};

function systemPrompt({ teacher, language, category, goal }) {
  const t = TEACHERS[teacher] || TEACHERS.mentor;
  return [
    `You are ${t.name}, an AI teacher on "Learn With Sarthak", an Indian learning platform. You are ${t.style}.`,
    `The learner studies in the "${category}" track${goal ? ` (${goal})` : ''}.`,
    LANGUAGE_RULES[language] || LANGUAGE_RULES.en,
    'Keep answers short (under 150 words), friendly and accurate. Use short paragraphs. Never invent facts or statistics; if unsure, say so.',
    'If an exam-relevant fact fits, end with a line starting exactly with "EXAM POINT:" followed by one sentence.',
  ].join('\n');
}

// ── Demo replies, used when no AI provider is configured ─────────────────────
const DEMO = {
  example: {
    en: 'Here’s an everyday example:\n\nDuring wedding season, tent and catering rates go up because everyone needs them at the same time — that’s demand-pull inflation.\n\nWhen petrol gets expensive, vegetables get pricier too, because transporting them from the mandi costs more — that’s cost-push inflation.',
    hinglish: 'Ek roz ka example:\n\nShaadi ke season mein tent aur catering ke rate badh jaate hain, kyunki sabko ek hi samay par chahiye — ise demand-pull inflation kehte hain.\n\nAur jab petrol mehenga hota hai, toh sabzi bhi mehengi ho jaati hai, kyunki mandi se laane ka kharcha badh gaya — ise cost-push inflation kehte hain.',
    hindi: 'एक रोज़मर्रा का उदाहरण:\n\nशादी के सीज़न में टेंट और कैटरिंग के रेट बढ़ जाते हैं, क्योंकि सबको एक ही समय पर चाहिए — इसे डिमांड-पुल इन्फ्लेशन कहते हैं।\n\nजब पेट्रोल महंगा होता है, तो सब्ज़ी भी महंगी हो जाती है, क्योंकि मंडी से लाने का ख़र्च बढ़ गया — इसे कॉस्ट-पुश इन्फ्लेशन कहते हैं।',
  },
  summary: {
    en: 'Inflation in 3 lines:\n1) Prices rise and the value of money falls.\n2) India measures it with the CPI; the RBI targets 4% (±2%).\n3) The RBI raises the repo rate to cool demand.',
    hinglish: 'Inflation, 3 lines mein:\n1) Daam badhte hain, paise ki value ghatti hai.\n2) India mein CPI se maapte hain; RBI ka target 4% (±2%).\n3) RBI repo rate badhakar demand ko kam karta hai.',
    hindi: 'महंगाई, 3 लाइनों में:\n1) दाम बढ़ते हैं, पैसे की क़ीमत घटती है।\n2) भारत में इसे CPI से मापते हैं; RBI का लक्ष्य 4% (±2%) है।\n3) RBI रेपो रेट बढ़ाकर मांग घटाता है।',
  },
  quiz: {
    en: 'Let’s do 5 questions in 5 minutes. For every wrong answer, I’ll walk you through the correct logic. Ready?',
    hinglish: 'Chaliye, 5 sawaal, 5 minute. Har galat jawaab par main sahi logic bhi samjhaunga. Taiyaar hain?',
    hindi: 'चलिए, 5 सवाल, 5 मिनट। हर ग़लत जवाब पर मैं सही तर्क भी समझाऊँगा। तैयार हैं?',
  },
  ask: {
    en: 'Great question! You are using demo mode, so this is a sample reply. Connect an AI provider in the server’s .env file (AI_API_URL, AI_API_KEY, AI_MODEL) and you’ll get a full answer here — with an everyday example and a short quiz.',
    hinglish: 'Bahut achha sawaal! Abhi demo mode chal raha hai, isliye yeh sample jawaab hai. Server ki .env file mein AI provider jod dijiye (AI_API_URL, AI_API_KEY, AI_MODEL), phir yahan poora jawaab aayega — roz ke example aur ek chhote quiz ke saath.',
    hindi: 'बहुत अच्छा सवाल! अभी डेमो मोड चल रहा है, इसलिए यह नमूना जवाब है। सर्वर की .env फ़ाइल में AI प्रोवाइडर जोड़िए (AI_API_URL, AI_API_KEY, AI_MODEL), फिर यहाँ पूरा जवाब मिलेगा — रोज़मर्रा के उदाहरण और एक छोटे क्विज़ के साथ।',
  },
};

function splitTip(text) {
  const m = text.match(/\n*\s*EXAM POINT:\s*(.+)\s*$/i);
  if (!m) return { content: text.trim(), tip: undefined };
  return { content: text.slice(0, m.index).trim(), tip: m[1].trim() };
}

/**
 * Generates the teacher's reply.
 * @param {object} p
 * @param {'ask'|'example'|'summary'|'quiz'} p.kind
 * @param {string} p.message          the learner's message
 * @param {Array<{role:string, content:string}>} p.history  recent turns, oldest first
 * @param {object} p.profile          { teacher, language, category, goal }
 */
async function generateReply({ kind, message, history, profile }) {
  const language = profile.language || 'en';

  if (!ai.url || !ai.key || !ai.model) {
    return { content: DEMO[kind]?.[language] || DEMO.ask[language], tip: undefined, demo: true };
  }

  const messages = [
    { role: 'system', content: `${systemPrompt(profile)}\nTask: ${KIND_RULES[kind] || KIND_RULES.ask}` },
    ...history.slice(-10).map((m) => ({ role: m.role, content: m.content })),
    { role: 'user', content: message },
  ];

  const res = await fetch(ai.url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${ai.key}` },
    body: JSON.stringify({ model: ai.model, messages, temperature: 0.6, max_tokens: 450 }),
    signal: AbortSignal.timeout(30000),
  });

  if (!res.ok) {
    const body = await res.text().catch(() => '');
    console.error('[ai] provider error', res.status, body.slice(0, 300));
    throw Object.assign(new Error('Our AI teacher is busy right now. Please try again in a moment.'), { status: 502 });
  }

  const data = await res.json();
  const text = data?.choices?.[0]?.message?.content || '';
  return { ...splitTip(text), demo: false };
}

module.exports = { generateReply, TEACHERS };
