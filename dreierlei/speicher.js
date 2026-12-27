/* Wo Einträge und Fotos liegen. Immer dieselben Handgriffe, dahinter eine von drei Ablagen:
     claude  – Datenbank dieser Probe, hält auch nach dem Schließen und auf anderen Geräten
     geraet  – IndexedDB, nur in diesem Browser
     fluechtig – nur bis zum Schließen, falls der Browser alles andere verweigert
   Für die Online-Version kommt hier eine vierte dazu (Google-Teil wie beim Jause-O-Mat);
   der Rest der App merkt davon nichts. */
const Speicher = (() => {
  /* saetze: was jeder zu einem Abend schreibt. Ein Eintrag je Abend und Person, so überschreibt keiner den anderen, wenn alle zugleich tippen. */
  const SAMMLUNGEN = ['abende', 'wuensche', 'app', 'saetze'];
  const leer = () => Object.fromEntries(SAMMLUNGEN.map(s => [s, {}]));
  let stand = leer(), melden = () => {}, ablage = null, art = 'verbindet', getrennt = false, namenlos = false;
  const fest = leer(), offen = new Map(), kette = {}; // fest = was sicher gespeichert ist, offen = was noch unterwegs ist
  let bereitOk; const bereit = new Promise(r => { bereitOk = r; });
  const klon = x => JSON.parse(JSON.stringify(x));
  const neueId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

  /* Letzter bekannter Stand, damit beim Öffnen nichts springt. Nur Bequemlichkeit, nie die Quelle. */
  const MERK = 'dreierlei:stand';
  const merken = () => { try { localStorage.setItem(MERK, JSON.stringify(stand)); } catch (e) { /* kein Platz oder gesperrt */ } };
  const erinnern = () => { try { const s = JSON.parse(localStorage.getItem(MERK)); if (s && s.abende) { stand = { ...leer(), ...s }; return true; } } catch (e) { /* nichts gemerkt */ } return false; };

  /* Neuer Stand aus der Ablage. Was hier gerade erst getippt wurde und noch unterwegs ist, bleibt sichtbar. */
  function uebernehmen(s, neu) {
    fest[s] = { ...neu }; for (const [k, d] of offen) { const [sk, id] = k.split('/'); if (sk === s) { if (d) neu[id] = d; else delete neu[id]; } }
    stand[s] = neu; merken(); melden();
  }
  /* Erst zeigen, dann sichern, je Eintrag schön der Reihe nach. Wird schneller getippt als gespeichert, zählt nur das Letzte.
     Klappt das Sichern nicht, kommt der gespeicherte Stand zurück und der Aufrufer erfährt es. d = null heißt löschen. */
  async function schreibe(s, id, d) {
    const k = s + '/' + id, zeigen = x => { const n = { ...stand[s] }; if (x) n[id] = x; else delete n[id]; stand[s] = n; merken(); melden(); };
    offen.set(k, d); zeigen(d);
    const meine = kette[k] = (kette[k] || bereit).catch(() => {}).then(() => {
      if (offen.get(k) !== d) return null; if (getrennt) throw new Error('Der Speicher ist gerade nicht erreichbar.');
      return d ? ablage.setze(s, id, d) : ablage.loesche(s, id);
    });
    try { await meine; } catch (e) { if (offen.get(k) === d) { offen.delete(k); zeigen(fest[s][id]); } throw e; }
    if (offen.get(k) === d) { offen.delete(k); if (d) fest[s][id] = d; else delete fest[s][id]; }
  }

  function claudeAblage(db, assets) {
    return {
      /* Fertig, sobald alle Sammlungen vom Server geantwortet haben. Kommt 10 Sekunden nichts, gilt der Speicher als getrennt. */
      start: () => new Promise(fertig => {
        const da = new Set(), uhr = setTimeout(() => { getrennt = true; fertig(); }, 10000);
        for (const s of SAMMLUNGEN) db.collection(s).onSnapshot(snap => {
          const { fromCache, hasPendingWrites } = snap.metadata; if (fromCache && !hasPendingWrites && snap.empty) return;
          const neu = {}; for (const d of snap.docs) neu[d.id] = klon(d.data()); uebernehmen(s, neu);
          if (!fromCache && da.add(s).size === SAMMLUNGEN.length) { clearTimeout(uhr); if (getrennt) { getrennt = false; melden(); } fertig(); }
        }, () => { clearTimeout(uhr); getrennt = true; melden(); fertig(); });
      }),
      setze: (s, id, d) => db.doc(s + '/' + id).set(d),
      loesche: (s, id) => db.doc(s + '/' + id).delete(),
      async bildHoch(blob) {
        if (!assets) throw new Error('Fotos hochladen geht hier nur für den, dem die Probe gehört.');
        try { return (await assets.upload(blob)).id; } catch (e) {
          if (e && e.code === 'store_unavailable') { await new Promise(r => setTimeout(r, 900)); return (await assets.upload(blob)).id; }
          throw e;
        }
      },
      bildWeg: id => assets ? assets.delete(id) : null,
      bildUrl: id => '/_blob/' + id,
    };
  }

  function geraetAblage(idb) {
    const urls = {};
    const tu = (lager, modus, f) => new Promise((ok, nein) => { const t = idb.transaction(lager, modus), r = f(t.objectStore(lager)); t.oncomplete = () => ok(r && r.result); t.onerror = t.onabort = () => nein(t.error); });
    return {
      async start() {
        const [k, w, bk, bw] = await Promise.all([tu('eintraege', 'readonly', o => o.getAllKeys()), tu('eintraege', 'readonly', o => o.getAll()), tu('bilder', 'readonly', o => o.getAllKeys()), tu('bilder', 'readonly', o => o.getAll())]);
        const neu = leer(); k.forEach((p, i) => { const [s, id] = p.split('/'); if (neu[s]) neu[s][id] = w[i]; });
        bk.forEach((id, i) => { urls[id] = URL.createObjectURL(bw[i]); }); for (const s of SAMMLUNGEN) uebernehmen(s, neu[s]);
      },
      setze: (s, id, d) => tu('eintraege', 'readwrite', o => o.put(d, s + '/' + id)),
      loesche: (s, id) => tu('eintraege', 'readwrite', o => o.delete(s + '/' + id)),
      async bildHoch(blob) { const id = 'g' + neueId(); await tu('bilder', 'readwrite', o => o.put(blob, id)); urls[id] = URL.createObjectURL(blob); return id; },
      bildWeg: id => tu('bilder', 'readwrite', o => o.delete(id)),
      bildUrl: id => urls[id] || '',
    };
  }

  function fluechtigeAblage() {
    const urls = {};
    return { async start() { melden(); }, async setze() {}, async loesche() {}, async bildHoch(blob) { const id = 'f' + neueId(); urls[id] = URL.createObjectURL(blob); return id; }, bildWeg() {}, bildUrl: id => urls[id] || '' };
  }

  const oeffneIdb = () => new Promise((ok, nein) => {
    let r; try { r = indexedDB.open('dreierlei', 1); } catch (e) { nein(e); return; }
    r.onupgradeneeded = () => { r.result.createObjectStore('eintraege'); r.result.createObjectStore('bilder'); };
    r.onsuccess = () => ok(r.result); r.onerror = r.onblocked = () => nein(r.error);
  });

  async function waehlen() {
    const c = window.claude;
    if (c && typeof c.use === 'function') {
      const [db, assets] = await Promise.all([c.use('db').catch(() => null), c.use('assets').catch(() => null)]);
      if (db) return ['claude', claudeAblage(db, assets)];
    }
    try { return ['geraet', geraetAblage(await oeffneIdb())]; } catch (e) { return ['fluechtig', fluechtigeAblage()]; }
  }

  return {
    get art() { return art === 'claude' && getrennt ? 'getrennt' : art; },
    get bereit() { return bereit; },
    /* Erster Besuch, die echten Namen sind noch unterwegs: lieber kurz keine zeigen als die Platzhalter. */
    get namenlos() { return namenlos; },
    get stand() { return stand; },
    neueId,
    async start(f) {
      melden = f; namenlos = !erinnern() && !!(window.claude && window.claude.use); melden();
      if (namenlos) setTimeout(() => { if (namenlos) { namenlos = false; melden(); } }, 3000);
      const [a, ab] = await waehlen(); ablage = ab;
      try { await ablage.start(); art = a; } catch (e) { art = 'fluechtig'; ablage = fluechtigeAblage(); }
      namenlos = false; bereitOk(); melden();
    },
    setze: (s, id, d) => schreibe(s, id, klon(d)),
    loesche: (s, id) => schreibe(s, id, null),
    async bildHoch(blob) { await bereit; return ablage.bildHoch(blob); },
    async bildWeg(id) { await bereit; try { await ablage.bildWeg(id); } catch (e) { /* ein verwaistes Bild stört niemanden */ } },
    /* b:… = mitgeliefertes Beispielbild, blob:… = gerade ausgewählt und noch nicht gespeichert */
    bildUrl(id) { return !id ? '' : id.startsWith('b:') ? 'bilder/foto-' + id.slice(2) + '.webp' : id.startsWith('blob:') ? id : ablage ? ablage.bildUrl(id) : ''; },
  };
})();
