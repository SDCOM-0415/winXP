// Workers do not inherit the page's import map.
const proofUrl = new URL('./loss-proof.js', import.meta.url);
proofUrl.search = new URL(import.meta.url).search;
const proof = import(proofUrl).catch(() => null);

self.onmessage = async ({ data: { revision, state, afterMove } }) => {
  let result = 'unknown';
  try { result = (await proof)?.proveSolitaire(state) ?? 'unknown'; }
  catch { /* An incomplete search cannot prove a loss. */ }
  self.postMessage({ revision, result, afterMove });
};
