const recipeId = document.querySelector('[data-recipe-id]').dataset.recipeId;
const scrollKey = 'kitchen-recipe-scroll:' + recipeId;
let ready = false;
let scrollTimer;

if (!location.hash) history.scrollRestoration = 'manual';

function markLastRecipe() {
  try { localStorage.setItem('kitchen-last-recipe', recipeId); } catch {}
}

function saveScroll() {
  clearTimeout(scrollTimer);
  scrollTimer = undefined;
  if (!ready) return;
  try { localStorage.setItem(scrollKey, String(Math.max(0, window.scrollY))); } catch {}
}

window.addEventListener('pageshow', event => {
  markLastRecipe();
  if (event.persisted || location.hash) {
    ready = true;
    return;
  }
  requestAnimationFrame(() => {
    try {
      const position = Number(localStorage.getItem(scrollKey));
      if (Number.isFinite(position) && position > 0) {
        window.scrollTo({ top: position, behavior: 'instant' });
      }
    } catch {}
    ready = true;
  });
});

window.addEventListener('scroll', () => {
  if (scrollTimer === undefined) scrollTimer = setTimeout(saveScroll, 200);
}, { passive: true });

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') saveScroll();
  else markLastRecipe();
});
window.addEventListener('pagehide', saveScroll);
