// Workers do not inherit the page's import map.
const proofUrl = new URL('./loss-proof.js', import.meta.url);
proofUrl.search = new URL(import.meta.url).search;
const { proveSolitaire } = await import(proofUrl);

self.onmessage = ({ data: { revision, state, afterMove } }) => {
  let result = 'unknown';
  try { result = proveSolitaire(state); }
  catch { /* An incomplete search cannot prove a loss. */ }
  self.postMessage({ revision, result, afterMove });
};
