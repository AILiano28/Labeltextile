/**
 * Safety net for next/image. When the optimizer refuses a photo (e.g. HTTP 402 once Vercel's monthly
 * image quota is used up, incident of 13 Dec 2026), load the original file for that photo only.
 * Working images keep using the optimizer.
 *
 * Inline script in <head> rather than a React onError: it also catches photos that fail before
 * hydration, such as the main product photo on a slow phone. `error` events don't bubble, hence the
 * capture listener. Only our own backend and local files are accepted as originals.
 *
 * Originals are heavy (~300 KB), so the others wait for the page's main photo (fetchpriority="high"),
 * 8 s at most; otherwise the thumbnails would compete with it on slow 4G.
 */
export const IMAGE_FALLBACK_SCRIPT = `document.addEventListener("error",function(e){var i=e.target;if(!i||i.tagName!=="IMG")return;try{var u=new URL(i.currentSrc||i.src,location.href);if(u.origin!==location.origin||u.pathname!=="/_next/image")return;var o=new URL(u.searchParams.get("url")||"",location.href);if(o.origin!==location.origin&&o.origin!=="https://back.testwebapp.space")return;if(o.pathname==="/_next/image")return;var n=0;(function go(){var m=document.querySelector('img[fetchpriority="high"]');if(m&&m!==i&&!(m.complete&&m.naturalWidth)&&n++<40)return setTimeout(go,200);i.removeAttribute("srcset");i.src=o.href})()}catch(_){}},true)`;
