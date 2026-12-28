/* Wo Einträge und Fotos liegen. Gezeigt wird sofort, gesichert im Hintergrund: Was noch hinausmuss, wartet in einer Schlange
   und übersteht Funkloch und Schließen. Dahinter steckt eine von vier Ablagen:
     google    – der Google-Teil (google-teil.js), gemeinsam für alle, geschützt mit dem Gruppen-Code
     claude    – die Datenbank der Vorschau auf claude.ai
     geraet    – nur dieser Browser, solange in config.js noch kein Link steht
     fluechtig – nur bis zum Schließen, falls der Browser nichts speichern lässt */
const Speicher = (() => {
  /* Jede Kleinigkeit ist ein eigener Eintrag, und geschrieben werden nur die geänderten Felder. Darum kommen sich drei Handys nicht in die Quere. */
  const SAMMLUNGEN = ['leute', 'abende', 'gerichte', 'fotos', 'verlauf', 'saetze', 'wuensche', 'app'];
  const leer = () => Object.fromEntries(SAMMLUNGEN.map(s => [s, {}]));
  const klon = x => JSON.parse(JSON.stringify(x));
  const neueId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const fehler = (code, text) => Object.assign(new Error(text), { code, eigen: true });
  const link = () => { const l = String(window.ESSENSTAGEBUCH || '').trim(); return /^https?:\/\//.test(l) ? l : ''; };
  /* Was sich dieser Browser merkt, je Ablage getrennt. Wer vor dem Verbinden schon allein probiert hat, wird danach neu gefragt, wer er ist. */
  const VORN = 'essenstagebuch:' + (window.claude ? 'claude:' : link() ? '' : 'geraet:');
  const lesen = k => { try { return JSON.parse(localStorage.getItem(VORN + k)); } catch (e) { return null; } };
  const halten = (k, w) => { try { if (w == null) localStorage.removeItem(VORN + k); else localStorage.setItem(VORN + k, JSON.stringify(w)); } catch (e) { /* voll oder gesperrt */ } };

  let fest = leer(), schlange = [], stand = fest, nr = 0; // fest = sicher gespeichert, schlange = noch unterwegs, stand = beides zusammen, so wie es gezeigt wird
  let ablage = null, art = 'verbindet', lage = 'verbindet', grund = '', code = '', seit = 0, ohneNetz = false, traege = false;
  let melden = () => {}, klagen = () => {}, laeuft = false, anlauf = 0, uhr = 0, traegeUhr = 0, takt = 0;

  function rechne() {
    const n = Object.fromEntries(SAMMLUNGEN.map(s => [s, { ...fest[s] }]));
    for (const o of schlange) if (o.s) { if (o.f) n[o.s][o.id] = { ...n[o.s][o.id], ...o.f }; else delete n[o.s][o.id]; }
    stand = n; nr++;
  }
  const merken = () => { if (art !== 'verbindet') halten('stand', { art, seit, fest }); };
  const zeigen = () => { rechne(); melden(); };

  /* ── Die Schlange ── Immer der Reihe nach: ein Foto für sich, Einträge zusammen, was zum selben Eintrag gehört in einem. */
  function paket() {
    if (!schlange[0].s) return [schlange[0]];
    const ende = schlange.findIndex((o, i) => !o.s || i > 60); return schlange.slice(0, ende < 0 ? undefined : ende);
  }
  function verdichten(l) { const m = new Map(); for (const o of l) { const k = o.s + '/' + o.id, da = m.get(k); m.set(k, { ...o, f: o.f && { ...(da && da.f), ...o.f } }); } return [...m.values()]; }
  async function sende(l) {
    const [o] = l;
    if (o.bild) { const g = await lager.gib(o.bild); if (!g) throw fehler('nein', 'Es ist nicht mehr auf diesem Handy.'); await ablage.bildHoch(o.bild, g, await lager.gib(o.bild + ':k') || g); return; }
    if (o.bildweg) { await ablage.bildWeg(o.bildweg); return; }
    const v = verdichten(l); await ablage.schreib(v);
    for (const x of v) if (x.f) fest[x.s][x.id] = { ...fest[x.s][x.id], ...x.f }; else delete fest[x.s][x.id];
  }
  async function arbeite() {
    clearTimeout(uhr); if (laeuft || !ablage || lage !== 'da' || !schlange.length) return;
    laeuft = true; if (!traegeUhr) traegeUhr = setTimeout(() => { traege = true; melden(); }, 1200);
    while (schlange.length && lage === 'da') {
      const l = paket(); let warten = false;
      try { await sende(l); ohneNetz = false; anlauf = 0; } catch (e) {
        if (e.code === 'code' || e.code === 'erststart') { lage = e.code; break; }
        l[0].v = (l[0].v || 0) + (e.code === 'netz' ? 0 : 1); warten = e.code === 'netz' || e.code === 'fehler' && l[0].v < 4;
        if (e.code === 'netz') ohneNetz = true;
        if (warten) { uhr = setTimeout(arbeite, Math.min(60000, 2000 * 2 ** anlauf++)); break; }
        /* Endgültig abgelehnt: Der gespeicherte Stand kommt zurück. Einträge, die auf ein verlorenes Foto zeigen, gehen mit ihm. */
        const b = l[0].bild; if (b) schlange = schlange.filter(o => !(o.s === 'fotos' && o.f && o.f.bild === b)).map(o => o.f && o.f.foto && o.f.foto.id === b ? { ...o, f: { ...o.f, foto: null } } : o);
        klagen(b ? 'Ein Foto ließ sich nicht hochladen.' : 'Das ließ sich nicht speichern.', e);
      }
      schlange = schlange.filter(o => !l.includes(o)); halten('schlange', schlange.length ? schlange : null); merken(); zeigen();
    }
    laeuft = false; if (!schlange.length) { clearTimeout(traegeUhr); traegeUhr = 0; traege = false; } melden();
  }
  function schreibe(l) { schlange.push(...l.map(([s, id, f]) => ({ s, id, f: f && klon(f) }))); halten('schlange', schlange); zeigen(); arbeite(); }

  /* ── Fotos ── Jedes gibt es groß und klein (":k"). Was einmal da war, bleibt im Browser und wird nicht noch einmal geholt. */
  const idbDa = new Promise(ok => {
    let q; try { q = indexedDB.open('essenstagebuch', 1); } catch (e) { ok(null); return; }
    q.onupgradeneeded = () => { q.result.createObjectStore('eintraege'); q.result.createObjectStore('bilder'); };
    q.onsuccess = () => ok(q.result); q.onerror = q.onblocked = () => ok(null); setTimeout(ok, 6000, null);
  }).then(d => { idb = d; });
  let idb = null; const urls = new Map(), roh = new Map(), sucht = new Set(), fehlt = new Map(), wartet = { klein: [], gross: [] }, holt = { klein: 0, gross: 0 }; let sammeln = 0, bald = 0;
  const tu = (name, modus, f) => new Promise((ok, nein) => { const t = idb.transaction(name, modus), r = f(t.objectStore(name)); t.oncomplete = () => ok(r && r.result); t.onerror = t.onabort = () => nein(t.error); });
  const lager = {
    async gib(k) { if (roh.has(k)) return roh.get(k); await idbDa; if (!idb) return null; try { const b = await tu('bilder', 'readonly', o => o.get(k)); return b ? new Blob([b], { type: 'image/jpeg' }) : null; } catch (e) { return null; } },
    async leg(k, blob) { urls.set(k, URL.createObjectURL(blob)); try { const b = await blob.arrayBuffer(); await tu('bilder', 'readwrite', o => o.put(b, k)); } catch (e) { roh.set(k, blob); } },
    async weg(id) { for (const k of [id, id + ':k']) { if (urls.has(k)) URL.revokeObjectURL(urls.get(k)); urls.delete(k); roh.delete(k); if (idb) await tu('bilder', 'readwrite', o => o.delete(k)).catch(() => {}); } },
  };
  const zeigeBald = () => { if (!bald) bald = setTimeout(() => { bald = 0; melden(); }, 30); };
  /* Ein Bild auf der Seite ist in Sicht und noch nicht (oder nur klein) da. */
  async function braucht(id, gross) {
    const k = gross ? id : id + ':k'; if (!id || urls.has(k) || sucht.has(k) || Date.now() < (fehlt.get(k) || 0)) return; sucht.add(k);
    const da = await lager.gib(k); if (da) { urls.set(k, URL.createObjectURL(da)); sucht.delete(k); zeigeBald(); return; }
    if (!ablage || !ablage.bilder) { sucht.delete(k); fehlt.set(k, Date.now() + 3000); return; }
    wartet[gross ? 'gross' : 'klein'].push(id); clearTimeout(sammeln); sammeln = setTimeout(holeBilder, 40);
  }
  function holeBilder() {
    for (const [was, je, zugleich] of [['klein', 8, 3], ['gross', 1, 4]]) while (wartet[was].length && holt[was] < zugleich) {
      const ids = wartet[was].splice(0, je), k = id => was === 'gross' ? id : id + ':k'; holt[was]++;
      ablage.bilder(ids, was === 'gross').then(b => Promise.all(ids.map(id => b[id] ? lager.leg(k(id), ausText(b[id])) : id in b && fehlt.set(k(id), Date.now() + 30000))), () => ids.forEach(id => fehlt.set(k(id), Date.now() + 8000)))
        .then(() => { ids.forEach(id => sucht.delete(k(id))); holt[was]--; zeigeBald(); holeBilder(); });
    }
  }
  const alsText = blob => new Promise((ok, nein) => { const r = new FileReader(); r.onload = () => ok(r.result.slice(r.result.indexOf(',') + 1)); r.onerror = () => nein(fehler('nein', 'Das Foto ließ sich nicht lesen.')); r.readAsDataURL(blob); });
  const ausText = t => new Blob([Uint8Array.from(atob(t), c => c.charCodeAt(0))], { type: 'image/jpeg' });

  /* ── Die vier Ablagen ── */
  function googleAblage(link) {
    async function ruf(m, a, geduld = 40000) {
      const ab = new AbortController(), wecker = setTimeout(() => ab.abort(), geduld); let t, r;
      /* text/plain, sonst fragt der Browser vorher nach, und darauf antwortet Google nicht. */
      try { t = await (await fetch(link, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ m, a: { ...a, code } }), signal: ab.signal })).text(); } catch (e) { throw fehler('netz', 'Keine Verbindung zu Google.'); } finally { clearTimeout(wecker); }
      try { r = JSON.parse(t); } catch (e) { throw fehler('netz', 'Google schickt nicht das Erwartete.'); }
      if (!r.ok) throw fehler(r.code || 'fehler', r.error || 'Unbekannter Fehler.'); return r;
    }
    /* Bei falschem Link oder falschem Zugriff schickt Google eine Seite, die der Browser nicht lesen darf. Für ruf() sieht das aus wie kein Netz, hier nicht. */
    const erklaert = async () => { try { await fetch(link, { mode: 'no-cors' }); return 'Google antwortet, aber nicht wie erwartet. Stimmt der Link in config.js, endet er mit /exec, und steht der Zugriff der Web-App auf „Jeder“?'; } catch (e) { return ''; } };
    function lies(r) {
      if (r.nr < seit && !r.voll) return false; if (r.voll) fest = leer(); // eine überholte Antwort zählt nicht
      for (const [s, id, d] of r.neu) if (fest[s]) { if (d) fest[s][id] = d; else delete fest[s][id]; }
      seit = r.nr; return r.voll || r.neu.length > 0;
    }
    return {
      erklaert, start: async () => { lies(await ruf('stand', { seit })); }, hole: async () => lies(await ruf('stand', { seit })), schreib: async l => { lies(await ruf('schreib', { seit, l: l.map(o => [o.s, o.id, o.f || null]) })); },
      bildHoch: async (id, g, k) => { await ruf('bild', { id, g: await alsText(g), k: await alsText(k) }, 120000); }, bildWeg: id => ruf('bildweg', { id }), bilder: async (ids, gross) => (await ruf('bilder', { ids, gross }, 60000)).b, einrichten: neu => ruf('einrichten', { neu }),
    };
  }
  function claudeAblage(db, assets) {
    let abbild = {}; const nur = e => { throw e && e.eigen ? e : fehler('nein', 'Entweder fehlt das Netz, oder du darfst hier nur schauen.'); };
    return {
      /* Fertig, sobald alle Sammlungen vom Server geantwortet haben. */
      start: () => new Promise((fertig, nein) => {
        const alle = [...SAMMLUNGEN, 'bilder'], da = new Set(), zeit = setTimeout(() => nein(fehler('netz', 'Der Speicher ist gerade nicht erreichbar.')), 10000);
        for (const s of alle) db.collection(s).onSnapshot(snap => {
          const { fromCache, hasPendingWrites } = snap.metadata; if (fromCache && !hasPendingWrites && snap.empty) return;
          const neu = {}; for (const d of snap.docs) neu[d.id] = klon(d.data()); if (s === 'bilder') abbild = neu; else fest[s] = neu; ohneNetz = false; merken(); zeigen();
          if (!fromCache && da.add(s).size === alle.length) { clearTimeout(zeit); fertig(); }
        }, () => { clearTimeout(zeit); nein(fehler('netz', 'Der Speicher ist gerade nicht erreichbar.')); });
      }),
      async schreib(l) { for (const o of l) { const d = db.doc(o.s + '/' + o.id); await (!o.f ? d.delete() : fest[o.s][o.id] ? d.update(o.f) : d.set(o.f)).catch(nur); } },
      async bildHoch(id, g) {
        if (!assets) throw fehler('nein', 'Fotos hochladen kann hier nur, wem die Vorschau gehört.');
        const hoch = () => assets.upload(g), a = await hoch().catch(e => e && e.code === 'store_unavailable' ? new Promise(r => setTimeout(r, 900)).then(hoch) : Promise.reject(e)).catch(nur); await db.doc('bilder/' + id).set({ bild: a.id }).catch(nur);
      },
      async bildWeg(id) { const b = abbild[id]; if (!b) return; try { await db.doc('bilder/' + id).delete(); await assets.delete(b.bild); } catch (e) { /* ein verwaistes Bild stört niemanden */ } },
      bildUrl: id => abbild[id] ? '/_blob/' + abbild[id].bild : '',
    };
  }
  const eigene = async () => { const [k, w] = await Promise.all([tu('eintraege', 'readonly', o => o.getAllKeys()), tu('eintraege', 'readonly', o => o.getAll())]); return k.map((p, i) => { const [s, id] = p.split('/'); return { s, id, f: w[i] }; }).filter(x => SAMMLUNGEN.includes(x.s)); };
  const geraetAblage = () => ({
    async start() { fest = leer(); for (const { s, id, f } of await eigene()) fest[s][id] = f; },
    schreib: l => tu('eintraege', 'readwrite', o => { for (const x of l) { if (x.f) o.put({ ...fest[x.s][x.id], ...x.f }, x.s + '/' + x.id); else o.delete(x.s + '/' + x.id); } }), async bildHoch() {}, bildWeg: id => lager.weg(id),
  });
  const fluechtigeAblage = () => ({ async start() {}, async schreib() {}, async bildHoch() {}, async bildWeg() {} });

  /* ── Verbinden ── */
  const schlicht = c => String(c || '').trim().toLowerCase();
  const codeAusAdresse = () => { try { return schlicht(new URL(location.href).searchParams.get('code')); } catch (e) { return ''; } };
  /* Der Gruppen-Code steckt im Link und bleibt in der Adresse stehen. So haben ihn auch Lesezeichen und das Symbol am Startbildschirm dabei. */
  function codeHalten() { halten('code', code); if (codeAusAdresse() === code) return; try { const u = new URL(location.href); u.searchParams.set('code', code); history.replaceState(null, '', u.pathname + u.search + u.hash); } catch (e) { /* egal */ } }
  /* Was vor dem Verbinden nur hier im Browser lag, kommt mit, wenn bei Google noch niemand etwas eingetragen hat: zuerst die Fotos, dann die Einträge.
     Die Kopie hier bleibt liegen, mitgenommen wird sie nur einmal. */
  async function mitnehmen() {
    if (art !== 'google' || !idb || Object.keys(fest.leute).length || lesen('mitgenommen')) return; const l = await eigene(); if (!l.length) return;
    const fotos = new Set(l.flatMap(({ f }) => [f.bild, f.foto && f.foto.id]).filter(Boolean)); schlange.push(...[...fotos].map(bild => ({ bild })), ...l); halten('schlange', schlange); halten('mitgenommen', true);
  }
  async function verbinde() {
    grund = ''; const gemerkt = nr > 0;
    try { await ablage.start(); await mitnehmen().catch(() => {}); lage = 'da'; ohneNetz = false; if (art === 'google') codeHalten(); merken(); zeigen(); arbeite(); } catch (e) {
      if (art === 'geraet') { ablage = fluechtigeAblage(); art = 'fluechtig'; lage = 'da'; zeigen(); return; }
      if (e.code === 'code' || e.code === 'erststart') lage = e.code; else { grund = e.code !== 'netz' ? e.message : !gemerkt && ablage.erklaert ? await ablage.erklaert() : ''; lage = gemerkt ? 'da' : 'fehler'; ohneNetz = true; }
      melden();
    }
  }
  /* Nachschauen, ob es woanders etwas Neues gibt, und Liegengebliebenes noch einmal versuchen. */
  let schaut = null;
  const hole = () => schaut = schaut || (async () => {
    if (!ablage) return; if (lage === 'fehler') { await verbinde(); return; } if (lage !== 'da') return; if (schlange.length) arbeite(); if (!ablage.hole || laeuft) return;
    try { const neu = await ablage.hole(), war = ohneNetz; ohneNetz = false; grund = ''; if (neu) { merken(); zeigen(); } else if (war) melden(); } catch (e) { if (e.code === 'code' || e.code === 'erststart') { lage = e.code; melden(); } else if (!ohneNetz && e.code === 'netz') { ohneNetz = true; melden(); } }
  })().finally(() => { schaut = null; });

  return {
    get stand() { return stand; }, get nr() { return nr; }, get art() { return art; }, get lage() { return lage; }, get grund() { return grund; }, get ohneNetz() { return ohneNetz; }, get code() { return code; },
    /* Wie viel noch unterwegs ist, und ob es schon länger dauert. */
    get offen() { return schlange.length; }, get traege() { return traege; },
    neueId, lesen, halten, hole, schreibe, braucht,
    setze: (s, id, f) => schreibe([[s, id, f]]), loesche: (s, id) => schreibe([[s, id, null]]),
    async start(zeichne, klage) {
      melden = zeichne; klagen = klage; const c = window.claude, geplant = c && typeof c.use === 'function' ? 'claude' : link() ? 'google' : 'geraet', m = lesen('stand');
      if (m && m.art === geplant) { fest = { ...leer(), ...m.fest }; seit = m.seit || 0; schlange = lesen('schlange') || []; lage = 'da'; rechne(); }
      code = codeAusAdresse() || schlicht(lesen('code')); melden(); await idbDa;
      if (geplant === 'claude') { const [db, assets] = await Promise.all([c.use('db').catch(() => null), c.use('assets').catch(() => null)]); if (db) { ablage = claudeAblage(db, assets); art = 'claude'; } }
      if (geplant === 'google') { ablage = googleAblage(link()); art = 'google'; }
      if (!ablage) { ablage = idb ? geraetAblage() : fluechtigeAblage(); art = idb ? 'geraet' : 'fluechtig'; }
      await verbinde();
      /* Passt der Code aus einem alten Link nicht, gilt der, den sich dieses Handy gemerkt hat. */
      if (lage === 'code' && schlicht(lesen('code')) && schlicht(lesen('code')) !== code) { code = schlicht(lesen('code')); await verbinde(); }
      takt = setInterval(() => { if (!document.hidden) hole(); }, 45000); document.addEventListener('visibilitychange', () => { if (!document.hidden) hole(); }); addEventListener('online', hole);
    },
    async mitCode(c) { code = schlicht(c); lage = 'verbindet'; melden(); await verbinde(); return lage !== 'code'; },
    async einrichten(c) { await ablage.einrichten(schlicht(c)); code = schlicht(c); seit = 0; await verbinde(); },
    nochmal: () => { lage = 'verbindet'; melden(); return verbinde(); },
    /* Ein neues Foto liegt zuerst nur hier. Erst bildHoch gibt es den anderen, bildWeg nimmt es ihnen wieder. */
    async bildNeu(gross, klein) { const id = 'b' + neueId(); await lager.leg(id, gross); await lager.leg(id + ':k', klein); return id; },
    bildHoch(id) { schlange.push({ bild: id }); halten('schlange', schlange); arbeite(); },
    bildWeg(id) { lager.weg(id); schlange.push({ bildweg: id }); halten('schlange', schlange); arbeite(); },
    bildVergessen: id => lager.weg(id),
    /* Das Beste, was gerade da ist. Leer heißt: noch unterwegs. */
    bildUrl(id) { return !id ? '' : urls.get(id) || urls.get(id + ':k') || (ablage && ablage.bildUrl ? ablage.bildUrl(id) : ''); },
    istGross: id => urls.has(id), hatBild: async id => !!await lager.gib(id),
  };
})();
