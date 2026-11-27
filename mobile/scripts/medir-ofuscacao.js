/**
 * Mede a percentagem de ofuscacao do codigo DEX dentro de um AAB.
 *
 * Reproduz a metrica da Play Console em
 * "Pre-launch report > Mau comportamento > Otimizacao de codigo DEX".
 *
 * Criterio: uma classe e considerada ofuscada quando o seu nome curto
 * (ultimo segmento do pacote) tem 1 ou 2 caracteres - ou seja, o R8
 * renomeou a classe. Abaixo de 25% a Play penaliza a visibilidade da app.
 *
 * USO
 *   node scripts/medir-ofuscacao.js caminho/app.aab
 */
const { execFileSync, execSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const AAB = process.argv[2];
if (!AAB) {
  console.error('Uso: node scripts/medir-ofuscacao.js <ficheiro.aab>');
  process.exit(1);
}

const DEXDUMP =
  process.env.DEXDUMP ||
  path.join(os.homedir(), 'AppData/Local/Android/Sdk/build-tools/36.0.0/dexdump.exe');

const TMP = path.join(os.tmpdir(), 'dex-analyse-' + Date.now());
fs.mkdirSync(TMP, { recursive: true });

// Funciona tanto com .aab (DEX em base/dex/) como com .apk (DEX na raiz)
const eApk = AAB.toLowerCase().endsWith('.apk');
execSync(`tar -xf "${AAB}" -C "${TMP}"`, { stdio: 'ignore' });

const dir = eApk ? TMP : path.join(TMP, 'base', 'dex');
const ficheiros = fs.readdirSync(dir).filter((f) => f.endsWith('.dex'));

let total = 0;
let ofuscadas = 0;
for (const f of ficheiros) {
  const out = execFileSync(DEXDUMP, [path.join(dir, f)], {
    maxBuffer: 1024 * 1024 * 512,
    encoding: 'utf8',
  });
  for (const l of out.split('\n')) {
    const m = l.match(/Class descriptor\s*:\s*'L([^;]+);'/);
    if (!m) continue;
    total++;
    const partes = m[1].split('/');
    if (partes[partes.length - 1].length <= 2) ofuscadas++;
  }
}

const pct = total ? (ofuscadas / total) * 100 : 0;
console.log(`Ficheiros DEX      : ${ficheiros.length}`);
console.log(`Classes totais    : ${total}`);
console.log(`Classes ofuscadas : ${ofuscadas}`);
console.log(`Percentagem       : ${pct.toFixed(2)}%`);
console.log(
  pct > 25
    ? '>> ACIMA do minimo de 25% exigido pela Play'
    : '>> ABAIXO do minimo de 25% exigido pela Play (activa o R8)',
);

fs.rmSync(TMP, { recursive: true, force: true });
