/**
 * Diagnóstico das credenciais Android do EAS.
 *
 * PROBLEMA QUE ESTE SCRIPT RESOLVE
 * ---------------------------------
 * O EAS indexa as credenciais Android por `applicationIdentifier` (o package
 * name). Quando o package muda, o EAS cria credenciais NOVAS com uma keystore
 * NOVA. Mas a Play Console guarda a "upload key" registada para aquele app —
 * se ela não coincidir, o upload é recusado com:
 *
 *   "Seu Android App Bundle foi assinado com uma chave incorreta ...
 *    Ele deveria ser assinado com um certificado com a seguinte impressão
 *    digital: SHA1: XX:XX:..."
 *
 * SOLUÇÃO
 * -------
 * Reapontar as credenciais do package novo para a keystore que a Play Console
 * já conhece, com a mutação GraphQL `setKeystore`:
 *
 *   mutation SetKeystoreMutation($id: ID!, $keystoreId: ID!) {
 *     androidAppBuildCredentials {
 *       setKeystore(id: $id, keystoreId: $keystoreId) { id }
 *     }
 *   }
 *
 * USO
 * ---
 *   node scripts/verificar-credenciais-eas.js            # só listar
 *   node scripts/verificar-credenciais-eas.js --apontar  # reapontar
 *
 * Precisa do token de sessão do EAS em %USERPROFILE%\.expo\state.json
 * (chave `auth.sessionSecret`).
 */
const fs = require('fs');
const path = require('path');
const https = require('https');
const os = require('os');

const PROJECT = '@teopedror/meu-stock';
const ENDPOINT = 'https://api.expo.dev/graphql';
const APP_ID = process.env.EAS_APP_ID || 'com.wezalab.kandonga';
const SHA1_ESPERADO = (
  process.env.EAS_PLAY_SHA1 || 'B4:A5:9B:1D:6C:AC:E2:75:8B:84:E1:CD:77:93:74:44:E5:84:12:1B'
).toUpperCase();

function lerToken() {
  const p = path.join(os.homedir(), '.expo', 'state.json');
  const st = JSON.parse(fs.readFileSync(p, 'utf8'));
  return st.auth.sessionSecret;
}

function gql(token, query, variables) {
  return new Promise((resolve, reject) => {
    const body = JSON.stringify({ query, variables });
    const req = https.request(
      ENDPOINT,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Content-Length': Buffer.byteLength(body),
          Authorization: `Bearer ${token}`,
          'expo-session': token,
          Cookie: `__session=${token}`,
        },
      },
      (res) => {
        let d = '';
        res.on('data', (c) => (d += c));
        res.on('end', () => {
          try { resolve(JSON.parse(d)); } catch (e) { reject(new Error(d.slice(0, 600))); }
        });
      },
    );
    req.on('error', reject);
    req.write(body);
    req.end();
  });
}

const LISTA = `
query {
  app {
    byFullName(fullName: "${PROJECT}") {
      androidAppCredentials {
        id
        applicationIdentifier
        androidAppBuildCredentialsList {
          id
          name
          isDefault
          androidKeystore { id sha1CertificateFingerprint sha256CertificateFingerprint keyAlias createdAt }
        }
      }
    }
  }
}`;

const APONTAR = `
mutation SetKeystoreMutation($id: ID!, $keystoreId: ID!) {
  androidAppBuildCredentials {
    setKeystore(id: $id, keystoreId: $keystoreId) { id }
  }
}`;

const norm = (s) => (s || '').toLowerCase().replace(/[^0-9a-f]/g, '');
const alvoNorm = norm(SHA1_ESPERADO);

(async () => {
  const token = lerToken();
  const r = await gql(token, LISTA, {});
  if (r.errors) { console.error('ERRO:', JSON.stringify(r.errors).slice(0, 600)); process.exit(1); }

  const creds = r.data.app.byFullName.androidAppCredentials || [];
  console.log(`Credenciais Android do projecto ${PROJECT}\n`);

  let alvo = null;
  let destino = null;
  for (const c of creds) {
    for (const bc of c.androidAppBuildCredentialsList || []) {
      const k = bc.androidKeystore;
      if (!k) continue;
      const ok = norm(k.sha1CertificateFingerprint) === alvoNorm;
      console.log(`  ${ok ? '[PLAY OK ]' : '[        ]'} ${c.applicationIdentifier}`);
      console.log(`               buildCredentials=${bc.id}`);
      console.log(`               SHA-1   = ${k.sha1CertificateFingerprint}`);
      console.log(`               criada  = ${k.createdAt}`);
      if (ok) alvo = k;
      if (c.applicationIdentifier === APP_ID) destino = bc;
    }
  }

  if (!alvo) {
    console.error(`\nNao existe nenhuma keystore com o SHA-1 ${SHA1_ESPERADO}.`);
    process.exit(2);
  }
  if (!destino) {
    console.error(`\nNao existem credenciais para ${APP_ID}.`);
    process.exit(2);
  }
  if (norm(destino.androidKeystore.sha1CertificateFingerprint) === alvoNorm) {
    console.log('\nAs credenciais ja usam a chave correcta. Nada a fazer.');
    return;
  }

  if (!process.argv.includes('--apontar')) {
    console.log(`\nPara corrigir, corre: node scripts/verificar-credenciais-eas.js --apontar`);
    return;
  }

  console.log('\nA reapontar as credenciais...');
  const m = await gql(token, APONTAR, { id: destino.id, keystoreId: alvo.id });
  if (m.errors) { console.error('ERRO:', JSON.stringify(m.errors).slice(0, 800)); process.exit(1); }
  console.log('Feito. Volta a correr o script para verificar.');
})().catch((e) => { console.error('ERRO:', e.message); process.exit(1); });
