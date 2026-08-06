#!/usr/bin/env node
/**
 * Busca no Google a nota e o número de avaliações de cada clínica já coletada.
 *
 * Fonte: Places API (New) — endpoint Text Search. Procura o estabelecimento
 * pelo nome + endereço, com viés para as coordenadas do CNES, e só aceita o
 * resultado quando nome e localização batem (ver `avaliarCorrespondencia`).
 * Nota errada em site de saúde é pior do que nota nenhuma.
 *
 * Precisa de uma chave com a Places API (New) habilitada:
 *   GOOGLE_MAPS_API_KEY=... node scripts/coletar-avaliacoes.js
 *
 * Opções:
 *   --limite=N   consulta só as N primeiras clínicas (para testar a chave)
 *   --forcar     reconsulta todas, inclusive as que já têm nota no arquivo
 *   --demo       não chama o Google: inventa notas para desenvolver a interface
 *                sem chave. O arquivo sai marcado com `simulado: true` e o site
 *                exibe um aviso — não publique nesse estado.
 *
 * Saída: js/dados-avaliacoes.js (arquivo separado de js/dados-clinicas.js,
 * para que recoletar um não apague o outro).
 *
 * Termos do Google: a nota precisa ser exibida com atribuição e link para o
 * Google Maps, e os dados não podem ficar em cache por mais de 30 dias — logo
 * este script precisa ser reexecutado a cada coleta nova do catálogo.
 */

"use strict";

const fs = require("fs");
const path = require("path");
const vm = require("vm");

const CHAVE = process.env.GOOGLE_MAPS_API_KEY || "";
const URL_BUSCA = "https://places.googleapis.com/v1/places:searchText";

const CAMPOS = [
  "places.id",
  "places.displayName",
  "places.formattedAddress",
  "places.location",
  "places.rating",
  "places.userRatingCount",
  "places.googleMapsUri",
].join(",");

const RAIZ = path.join(__dirname, "..");
const ENTRADA = path.join(RAIZ, "js", "dados-clinicas.js");
const SAIDA = path.join(RAIZ, "js", "dados-avaliacoes.js");

const argumentos = process.argv.slice(2);
const FORCAR = argumentos.includes("--forcar");
const DEMO = argumentos.includes("--demo");
const LIMITE = Number((argumentos.find((a) => a.startsWith("--limite=")) || "").split("=")[1]) || 0;

const log = (...args) => console.log(...args);

/* ------------------------------------------------------------------ */
/* Leitura dos arquivos gerados                                        */
/* ------------------------------------------------------------------ */

/**
 * Os dados são scripts de navegador (`const CLINICAS = [...]`), sem export.
 * Avaliar num contexto isolado evita ter que duplicar o formato só para lê-lo.
 * O `const` de nível superior fica no escopo léxico do script e não vira
 * propriedade do global, então o próprio código avaliado exporta os valores.
 */
function lerDados(arquivo, nomes) {
  if (!fs.existsSync(arquivo)) return {};
  const exportacao = nomes
    .map((n) => `${n}: typeof ${n} === "undefined" ? undefined : ${n}`)
    .join(", ");
  const codigo = `${fs.readFileSync(arquivo, "utf8")}\n;globalThis.__dados = { ${exportacao} };`;
  const contexto = {};
  vm.runInNewContext(codigo, contexto);
  return contexto.__dados || {};
}

/* ------------------------------------------------------------------ */
/* Correspondência entre a clínica do CNES e o lugar do Google          */
/* ------------------------------------------------------------------ */

function semAcento(texto) {
  return (texto || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

// Palavras que quase toda clínica tem no nome: não ajudam a distinguir uma da
// outra, e mantê-las faria "Clínica de Psicologia A" parecer "Clínica de
// Psicologia B".
const GENERICAS = new Set([
  "clinica", "clinicas", "centro", "instituto", "consultorio", "espaco",
  "psicologia", "psicologica", "psicologico", "psiquiatria", "psiquiatrica",
  "saude", "mental", "medica", "medicina", "servicos", "servico", "integrada",
  "integrado", "multidisciplinar", "de", "da", "do", "das", "dos", "e", "em",
  "ltda", "eireli", "me", "epp", "sa", "s",
]);

function palavras(nome) {
  return semAcento(nome)
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter(Boolean);
}

/** Tokens que identificam a clínica; se sobrarem zero, usa o nome inteiro. */
function tokensSignificativos(nome) {
  const todas = palavras(nome);
  const proprias = todas.filter((p) => !GENERICAS.has(p) && p.length > 2);
  return new Set(proprias.length ? proprias : todas);
}

/** Fração dos tokens do menor conjunto que aparece no outro (0 a 1). */
function semelhanca(a, b) {
  const A = tokensSignificativos(a);
  const B = tokensSignificativos(b);
  if (!A.size || !B.size) return 0;
  let comuns = 0;
  for (const t of A) if (B.has(t)) comuns++;
  return comuns / Math.min(A.size, B.size);
}

/** Distância em metros entre dois pontos (fórmula de haversine). */
function distancia(lat1, lon1, lat2, lon2) {
  const R = 6371000;
  const rad = (g) => (g * Math.PI) / 180;
  const dLat = rad(lat2 - lat1);
  const dLon = rad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

/**
 * Decide se o lugar devolvido pelo Google é mesmo a clínica.
 *
 * O CNES dá as coordenadas do estabelecimento, então quando elas existem a
 * distância é a evidência mais forte: no mesmo prédio, um nome parecido basta.
 * Sem coordenadas, exigimos que o nome bata quase por inteiro.
 */
function avaliarCorrespondencia(clinica, lugar) {
  const nomeGoogle = (lugar.displayName && lugar.displayName.text) || "";
  const sim = semelhanca(clinica.nome, nomeGoogle);
  const simRazao = semelhanca(clinica.razaoSocial || "", nomeGoogle);
  const melhor = Math.max(sim, simRazao);

  let metros = null;
  if (clinica.latitude != null && lugar.location) {
    metros = distancia(
      clinica.latitude,
      clinica.longitude,
      lugar.location.latitude,
      lugar.location.longitude
    );
  }

  if (metros != null) {
    if (metros <= 150 && melhor >= 0.34) return { aceito: true, melhor, metros };
    if (metros <= 600 && melhor >= 0.5) return { aceito: true, melhor, metros };
    return { aceito: false, melhor, metros };
  }
  return { aceito: melhor >= 0.75, melhor, metros };
}

/* ------------------------------------------------------------------ */
/* Chamada à Places API                                                */
/* ------------------------------------------------------------------ */

function consulta(clinica) {
  const corpo = {
    textQuery: [clinica.nome, clinica.endereco, clinica.bairro, clinica.municipio, clinica.uf]
      .filter(Boolean)
      .join(", "),
    languageCode: "pt-BR",
    regionCode: "BR",
    maxResultCount: 5,
  };

  if (clinica.latitude != null) {
    corpo.locationBias = {
      circle: {
        center: { latitude: clinica.latitude, longitude: clinica.longitude },
        radius: 2000,
      },
    };
  }
  return corpo;
}

async function buscarLugar(clinica, tentativas = 3) {
  for (let t = 1; t <= tentativas; t++) {
    try {
      const resp = await fetch(URL_BUSCA, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Goog-Api-Key": CHAVE,
          "X-Goog-FieldMask": CAMPOS,
        },
        body: JSON.stringify(consulta(clinica)),
        signal: AbortSignal.timeout(30000),
      });

      // Chave inválida ou API não habilitada: insistir não adianta e as 174
      // requisições seguintes dariam o mesmo erro.
      if (resp.status === 400 || resp.status === 403) {
        const texto = await resp.text();
        throw Object.assign(new Error(`HTTP ${resp.status} — ${texto.slice(0, 300)}`), {
          fatal: true,
        });
      }
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);

      const dados = await resp.json();
      return dados.places || [];
    } catch (err) {
      if (err.fatal || t === tentativas) throw err;
      await new Promise((r) => setTimeout(r, 900 * t));
    }
  }
  return [];
}

/* ------------------------------------------------------------------ */
/* Programa principal                                                  */
/* ------------------------------------------------------------------ */

/* ------------------------------------------------------------------ */
/* Gravação                                                            */
/* ------------------------------------------------------------------ */

function gravar(avaliacoes, meta) {
  const cabecalho = meta.simulado
    ? `// DADOS SIMULADOS — gerados por --demo, sem nenhuma relação com o Google.\n` +
      `// Servem só para desenvolver a interface. Substitua rodando:\n` +
      `//   GOOGLE_MAPS_API_KEY=... node scripts/coletar-avaliacoes.js --forcar\n`
    : `// GERADO AUTOMATICAMENTE — não edite à mão.\n` +
      `// Refaça com: GOOGLE_MAPS_API_KEY=... node scripts/coletar-avaliacoes.js\n` +
      `//\n` +
      `// null = clínica procurada no Google sem correspondência confiável ou sem\n` +
      `// nenhuma avaliação. Os termos do Google não permitem guardar estes dados\n` +
      `// por mais de 30 dias: recolete antes de publicar.\n`;

  fs.writeFileSync(
    SAIDA,
    `${cabecalho}\n` +
      `const META_AVALIACOES = ${JSON.stringify(meta, null, 2)};\n\n` +
      `const AVALIACOES = ${JSON.stringify(avaliacoes, null, 2)};\n`,
    "utf8"
  );
  log(`\nGravado ${path.relative(process.cwd(), SAIDA)}.`);
}

/* ------------------------------------------------------------------ */
/* Modo demonstração (--demo)                                          */
/* ------------------------------------------------------------------ */

/**
 * Gerador determinístico: o mesmo CNES produz sempre a mesma nota, para a
 * lista não dançar a cada execução enquanto se mexe no layout.
 */
function sorteioEstavel(semente) {
  let x = semente;
  return () => {
    x = (x * 1103515245 + 12345) & 0x7fffffff;
    return x / 0x7fffffff;
  };
}

function avaliacoesSimuladas(clinicas) {
  const saida = {};
  for (const c of clinicas) {
    const sorte = sorteioEstavel(c.cnes);
    // Uma em cada seis sem ficha ou sem ninguém que avaliou, como na vida real.
    if (sorte() < 0.17) {
      saida[c.cnes] = null;
      continue;
    }
    // Notas de estabelecimento se concentram na faixa alta; a média de duas
    // amostras puxa o resultado para o meio dessa faixa em vez de espalhar.
    const nota = 3.2 + ((sorte() + sorte()) / 2) * 1.8;
    const total = Math.max(1, Math.round(sorte() ** 2.4 * 480));
    saida[c.cnes] = {
      nota: Number(nota.toFixed(1)),
      total,
      url: null,
      nomeGoogle: null,
    };
  }
  return saida;
}

async function principal() {
  if (DEMO) {
    const { CLINICAS } = lerDados(ENTRADA, ["CLINICAS"]);
    if (!Array.isArray(CLINICAS) || !CLINICAS.length) {
      throw new Error(`Não encontrei clínicas em ${path.relative(RAIZ, ENTRADA)}.`);
    }
    const avaliacoes = avaliacoesSimuladas(CLINICAS);
    const comNota = Object.values(avaliacoes).filter(Boolean).length;
    gravar(avaliacoes, {
      fonte: "SIMULADO — nenhuma chamada ao Google",
      simulado: true,
      geradoEm: new Date().toISOString().slice(0, 10),
      consultadas: CLINICAS.length,
      comNota,
    });
    log(
      `Modo demonstração: ${comNota} notas inventadas para ${CLINICAS.length} clínicas.\n` +
        `NÃO publique este arquivo — rode sem --demo, com GOOGLE_MAPS_API_KEY, para valer.`
    );
    return;
  }

  if (!CHAVE) {
    throw new Error(
      "Defina GOOGLE_MAPS_API_KEY com uma chave que tenha a Places API (New) habilitada.\n" +
        "  Ex.: GOOGLE_MAPS_API_KEY=SUA_CHAVE node scripts/coletar-avaliacoes.js"
    );
  }

  const { CLINICAS } = lerDados(ENTRADA, ["CLINICAS"]);
  if (!Array.isArray(CLINICAS) || !CLINICAS.length) {
    throw new Error(`Não encontrei clínicas em ${path.relative(RAIZ, ENTRADA)}. Rode antes o coletar-clinicas.js.`);
  }

  const anteriores = FORCAR ? {} : lerDados(SAIDA, ["AVALIACOES"]).AVALIACOES || {};

  const fila = CLINICAS.filter((c) => FORCAR || !(c.cnes in anteriores));
  const alvo = LIMITE ? fila.slice(0, LIMITE) : fila;
  log(`${CLINICAS.length} clínicas no catálogo — consultando ${alvo.length} no Google.`);

  const avaliacoes = { ...anteriores };
  let comNota = 0;
  let semCorrespondencia = 0;
  let semNota = 0;

  for (let i = 0; i < alvo.length; i++) {
    const clinica = alvo[i];
    const lugares = await buscarLugar(clinica);

    // O Text Search devolve por relevância, mas o primeiro resultado nem sempre
    // é o estabelecimento certo — escolhemos o de melhor correspondência.
    let escolhido = null;
    let melhorNota = -1;
    for (const lugar of lugares) {
      const r = avaliarCorrespondencia(clinica, lugar);
      if (r.aceito && r.melhor > melhorNota) {
        melhorNota = r.melhor;
        escolhido = { lugar, ...r };
      }
    }

    if (!escolhido) {
      semCorrespondencia++;
      avaliacoes[clinica.cnes] = null;
    } else if (typeof escolhido.lugar.rating !== "number") {
      // Existe no Google, mas ninguém avaliou ainda.
      semNota++;
      avaliacoes[clinica.cnes] = null;
    } else {
      comNota++;
      avaliacoes[clinica.cnes] = {
        nota: Number(escolhido.lugar.rating.toFixed(1)),
        total: escolhido.lugar.userRatingCount || 0,
        url: escolhido.lugar.googleMapsUri || null,
        nomeGoogle: (escolhido.lugar.displayName && escolhido.lugar.displayName.text) || null,
      };
    }

    if ((i + 1) % 20 === 0 || i + 1 === alvo.length) {
      log(`  ${i + 1}/${alvo.length} — ${comNota} com nota`);
    }
  }

  // `null` marca "já procurei e não achei": evita reconsultar (e pagar) as
  // mesmas clínicas na próxima execução sem --forcar.
  const comNotaTotal = Object.values(avaliacoes).filter(Boolean).length;

  gravar(avaliacoes, {
    fonte: "Google Places API (New)",
    geradoEm: new Date().toISOString().slice(0, 10),
    consultadas: Object.keys(avaliacoes).length,
    comNota: comNotaTotal,
  });

  log(
    `${comNotaTotal} clínicas com nota de ${Object.keys(avaliacoes).length} consultadas ` +
      `(${semCorrespondencia} sem correspondência, ${semNota} sem avaliações).`
  );
}

principal().catch((err) => {
  console.error("Erro:", err.message);
  process.exit(1);
});
