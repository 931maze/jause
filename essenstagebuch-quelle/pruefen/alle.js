// Alle Prüfungen auf einmal, höchstens drei zugleich: node alle.js            (mit APP=../fertig/website node alle.js auch für die fertigen Dateien)
const { spawn } = require('child_process'), path = require('path');
const liste = process.argv.slice(2).length ? process.argv.slice(2) : ['wechsel', 'netz', 'drei', 'haerte', 'eintragen', 'knoepfe', 'kontrast', 'persoenlich', 'treffs', 'geraet', 'google', 'gerichte', 'anleitung', 'umzug'], beginn = Date.now(); let schlecht = 0;
const eine = name => new Promise(fertig => {
  const t0 = Date.now(), k = spawn(process.execPath, [name + '.js'], { cwd: __dirname, env: { ...process.env, ...(process.env.APP ? { APP: path.resolve(process.env.APP) } : {}) } }); let aus = ''; for (const s of [k.stdout, k.stderr]) s.on('data', d => { aus += d; });
  k.on('close', code => { const fehler = code !== 0 || /FEHLER|✗|[1-9]\d* Fehler/.test(aus); if (fehler) schlecht++; console.log(`${fehler ? '✗' : '✓'} ${name} (${Math.round((Date.now() - t0) / 1000)} s)\n${aus.trim().split('\n').map(z => '    ' + z.slice(0, 400)).slice(0, fehler ? 40 : 2).join('\n')}`); fertig(); });
});
(async () => { await Promise.all([0, 1, 2].map(async () => { while (liste.length) await eine(liste.shift()); })); console.log(`\n${schlecht ? schlecht + ' mit Fehlern' : 'Alles in Ordnung'}, ${Math.round((Date.now() - beginn) / 1000)} s`); process.exitCode = schlecht ? 1 : 0; })();
