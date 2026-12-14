// ============================================================
// Trvalé adresy obsahu z CMS (články, akce, tým)
// ============================================================
// 1) Staré adresy z WordPressu: příspěvky žily přímo v kořeni webu
//    (/primestsky-camp-2/), nový web je má pod /blog/<slug>/. Hosting pošle
//    každou neexistující adresu o jedné úrovni do funkce serveLegacyRoot a ta
//    podle Firestore přesměruje 301 na článek / akci / člena týmu. Funguje to
//    i pro všechny budoucí položky, žádný seznam redirectů se neudržuje ručně.
// 2) Přejmenování slugu v adminu: trigger uloží starý slug do pole
//    `stare_slugy` (resp. `stare_slugy_en`) a detailové funkce i serveLegacyRoot
//    starou adresu přesměrují na novou místo 404.

const SITE_URL = 'https://bikeskills.cz';
const FIELD_HISTORY = { slug: 'stare_slugy', slug_en: 'stare_slugy_en' };

// Kam vede detail dané kolekce (cs)
const TARGET = {
  clanky: (s) => `/blog/${encodeURIComponent(s)}/`,
  akce: (s) => `/akce/${encodeURIComponent(s)}`,
  team: (s) => `/team/${encodeURIComponent(s)}`
};

function isVisible(col, d) {
  if (!d) return false;
  if (col === 'clanky' && d.publikovano === false) return false;
  if (col === 'akce' && d.aktivni === false) return false;
  return true;
}

// Najde viditelnou položku podle aktuálního slugu, nebo podle dřívějšího.
// Vrací { slug, data, renamed } nebo null.
async function findBySlug(db, col, slug, field = 'slug') {
  const hist = FIELD_HISTORY[field];
  const cur = await db.collection(col).where(field, '==', slug).limit(1).get();
  if (!cur.empty) {
    const d = cur.docs[0].data();
    if (isVisible(col, d)) return { slug: d[field], data: d, renamed: false };
  }
  const old = await db.collection(col).where(hist, 'array-contains', slug).limit(1).get();
  if (!old.empty) {
    const d = old.docs[0].data();
    if (isVisible(col, d) && d[field] && d[field] !== slug) return { slug: d[field], data: d, renamed: true };
  }
  return null;
}

// Firestore trigger: při změně slugu zapamatuje ten předchozí.
async function recordSlugChange(change) {
  if (!change.before.exists || !change.after.exists) return null;
  const before = change.before.data();
  const after = change.after.data();
  const upd = {};
  for (const [field, hist] of Object.entries(FIELD_HISTORY)) {
    const was = before[field], now = after[field];
    const list = Array.isArray(after[hist]) ? after[hist] : [];
    if (was && now && was !== now) {
      const next = list.filter((s) => s !== now);
      if (!next.includes(was)) next.push(was);
      upd[hist] = next;
    } else if (now && list.includes(now)) {
      // slug vrácen na dřívější hodnotu → z historie pryč, jinak by se točil v kruhu
      upd[hist] = list.filter((s) => s !== now);
    }
  }
  if (!Object.keys(upd).length) return null;
  await change.after.ref.update(upd);
  console.log(`[slug-history] ${change.after.ref.path}`, upd);
  return null;
}

function sendRedirect(res, location) {
  res.set('Cache-Control', 'public, max-age=3600, s-maxage=3600');
  res.redirect(301, location.startsWith('/') ? SITE_URL + location : location);
}

module.exports = { TARGET, findBySlug, recordSlugChange, sendRedirect };
