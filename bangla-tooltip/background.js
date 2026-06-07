// background.js — service worker v3.2

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.type === 'TRANSLATE') {
    translateWord(msg.word)
      .then(result => sendResponse({ ok: true, ...result }))
      .catch(err   => sendResponse({ ok: false, error: err.message }));
    return true;
  }
});

async function translateWord(word) {
  // ── Step 1: Bengali meaning via Google Translate ──
  let bangla = null;
  try {
    const url  = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=bn&dt=t&q=${encodeURIComponent(word)}`;
    const res  = await fetch(url);
    const data = await res.json();
    const t    = (data[0] || []).map(p => p[0]).join('').trim();
    if (t && /[\u0980-\u09FF]/.test(t)) bangla = t;
  } catch {}

  if (!bangla) throw new Error('অনুবাদ পাওয়া যায়নি');

  // ── Step 2: POS + synonyms from Dictionary API ──
  // Only use synonyms that share the SAME part of speech as the top meaning
  let pos = '', synonyms = [];
  try {
    const res = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word)}`);
    if (res.ok) {
      const data     = await res.json();
      const meanings = data[0]?.meanings || [];
      
      // Pick the first (most common) meaning
      const primary  = meanings[0];
      pos            = primary?.partOfSpeech || '';

      // Only pull synonyms from that SAME part-of-speech meaning
      // so we don't mix e.g. adjective synonyms into a preposition entry
      const samePOS = meanings.filter(m => m.partOfSpeech === pos);
      const synSet  = new Set();
      for (const m of samePOS) {
        for (const s of (m.synonyms || [])) synSet.add(s);
        for (const d of (m.definitions || [])) {
          for (const s of (d.synonyms || [])) synSet.add(s);
        }
        if (synSet.size >= 5) break;
      }
      synonyms = [...synSet].slice(0, 5);
    }
  } catch {}

  return { bangla, pos, synonyms };
}
