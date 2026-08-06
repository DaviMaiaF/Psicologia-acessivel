#!/usr/bin/env node
/**
 * Coleta o quadro de profissionais que cada clínica declara ao CNES.
 *
 * Serve para responder o que o catálogo não conseguia: quem atende dentro da
 * clínica. Uma avaliação neuropsicológica costuma envolver mais gente do que o
 * psicólogo — fonoaudiólogo, terapeuta ocupacional, psicopedagogo, psiquiatra —
 * e o CNES é a única fonte pública que diz quais dessas profissões estão
 * cadastradas em cada estabelecimento.
 *
 * Fonte: serviço que alimenta a consulta pública do CNES
 *   https://cnes.datasus.gov.br/services/estabelecimentos-profissionais/{id}
 * onde `id` é o código do estabelecimento (município + CNES, 13 dígitos). Não é
 * a API de Dados Abertos — lá o quadro de profissionais não é publicado —, então
 * é um endpoint sem contrato de estabilidade: pode mudar sem aviso.
 *
 * PRIVACIDADE: a resposta traz nome e CNS de cada profissional. Nada disso é
 * gravado. O script agrega por profissão (código CBO) e escreve só contagens —
 * o nome só é usado, em memória, para não contar duas vezes quem tem mais de um
 * vínculo na mesma clínica.
 *
 * Uso:  node scripts/coletar-equipes.js [--limite=N]
 * Saída: js/dados-equipes.js
 */

"use strict";

const fs = require("fs");
const path = require("path");
const vm = require("vm");

const RAIZ = path.join(__dirname, "..");
const ENTRADA = path.join(RAIZ, "js", "dados-clinicas.js");
const SAIDA = path.join(RAIZ, "js", "dados-equipes.js");

const URL_PROFISSIONAIS = "https://cnes.datasus.gov.br/services/estabelecimentos-profissionais";
const URL_CNES = "https://apidadosabertos.saude.gov.br/cnes/estabelecimentos";

// O serviço da consulta pública recusa requisições sem cara de navegador.
const CABECALHOS = {
  "User-Agent":
    "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36",
  Referer: "https://cnes.datasus.gov.br/pages/estabelecimentos/consulta.jsp",
  Accept: "application/json, text/plain, */*",
};

const LIMITE =
  Number((process.argv.slice(2).find((a) => a.startsWith("--limite=")) || "").split("=")[1]) || 0;

const log = (...args) => console.log(...args);

/* ------------------------------------------------------------------ */
/* Profissões                                                          */
/* ------------------------------------------------------------------ */

/**
 * CBOs que interessam a quem procura atendimento, com o rótulo acentuado que
 * vai para a tela (o CNES devolve tudo em maiúsculas e sem acento).
 *
 * A ordem desta lista é a ordem de exibição no card: primeiro quem faz o
 * atendimento em saúde mental, depois o restante da equipe clínica. Recepção,
 * administração, limpeza e afins ficam de fora — o quadro completo tem dezenas
 * de vínculos que não dizem nada sobre o atendimento.
 */
const PROFISSOES_CBO = [
  ["251545", "Neuropsicólogo"],
  ["251510", "Psicólogo clínico"],
  ["251520", "Psicólogo hospitalar"],
  ["251530", "Psicólogo social"],
  ["251550", "Psicanalista"],
  ["225133", "Médico psiquiatra"],
  ["225112", "Médico neurologista"],
  ["223810", "Fonoaudiólogo"],
  ["223845", "Fonoaudiólogo (voz)"],
  ["223905", "Terapeuta ocupacional"],
  ["239440", "Neuropsicopedagogo"],
  ["239425", "Psicopedagogo"],
  ["239415", "Pedagogo"],
  ["251605", "Assistente social"],
  ["226310", "Arteterapeuta"],
  ["226305", "Musicoterapeuta"],
  ["223710", "Nutricionista"],
  ["223605", "Fisioterapeuta"],
  ["223505", "Enfermeiro"],
  ["223405", "Farmacêutico"],
  ["224140", "Profissional de educação física"],
  ["224120", "Preparador físico"],
  ["224105", "Avaliador físico"],
  ["239405", "Coordenador pedagógico"],
  ["225125", "Médico clínico"],
  ["225130", "Médico de família e comunidade"],
  ["225170", "Médico generalista"],
  ["225124", "Médico pediatra"],
  ["225118", "Médico nutrólogo"],
  ["225120", "Médico cardiologista"],
  ["225135", "Médico dermatologista"],
  ["225155", "Médico endocrinologista"],
  ["225195", "Médico homeopata"],
  ["225225", "Médico cirurgião geral"],
  ["225250", "Médico ginecologista e obstetra"],
  ["225255", "Médico mastologista"],
  ["225265", "Médico oftalmologista"],
  ["225275", "Médico otorrinolaringologista"],
  ["225325", "Médico patologista"],
  ["2231F8", "Médico em medicina preventiva e social"],
  ["223208", "Cirurgião-dentista"],
  ["223212", "Cirurgião-dentista (endodontia)"],
];

const ROTULO_CBO = new Map(PROFISSOES_CBO);
const ORDEM_CBO = new Map(PROFISSOES_CBO.map(([cbo], i) => [cbo, i]));

// Famílias de CBO da assistência à saúde: 22xx (nível superior da saúde,
// inclusive médicos), 251x (psicólogos e assistentes sociais) e 2394
// (psicopedagogos). Um CBO novo dessas famílias aparece na tela com a descrição
// crua do CNES e é listado no fim da execução, para entrar na tabela acima.
const RE_FAMILIA_SAUDE = /^(22|251|2394)/;

/** "FONOAUDIOLOGO GERAL" -> "Fonoaudiologo geral" (só para CBO desconhecido). */
function descricaoApresentavel(bruto) {
  const limpo = (bruto || "").trim().replace(/\s+/g, " ").toLowerCase();
  return limpo.charAt(0).toUpperCase() + limpo.slice(1);
}

/* ------------------------------------------------------------------ */
/* Leitura dos dados já coletados                                      */
/* ------------------------------------------------------------------ */

/** Mesmo truque do coletar-avaliacoes.js: os dados são scripts de navegador. */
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
/* Consultas                                                           */
/* ------------------------------------------------------------------ */

async function pedirJson(url, cabecalhos, tentativas = 3) {
  for (let t = 1; t <= tentativas; t++) {
    try {
      const resp = await fetch(url, { headers: cabecalhos, signal: AbortSignal.timeout(30000) });
      if (resp.status === 404) return null;
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      return await resp.json();
    } catch (err) {
      if (t === tentativas) return undefined; // undefined = falhou, null = não existe
      await new Promise((r) => setTimeout(r, 800 * t));
    }
  }
}

/**
 * O serviço da consulta pública é indexado pelo código do estabelecimento
 * (município + CNES), não pelo CNES sozinho. Coletas novas já trazem o código
 * no catálogo; nas antigas, buscamos na API de Dados Abertos.
 */
async function idEstabelecimento(clinica) {
  if (clinica.codigoEstabelecimento) return String(clinica.codigoEstabelecimento);
  const d = await pedirJson(`${URL_CNES}/${clinica.cnes}`);
  return d && d.codigo_estabelecimento_saude ? String(d.codigo_estabelecimento_saude) : null;
}

/** Executa `tarefa` sobre cada item, com no máximo `limite` em paralelo. */
async function emLotes(itens, limite, tarefa) {
  const resultados = new Array(itens.length);
  let proximo = 0;
  const trabalhador = async () => {
    while (proximo < itens.length) {
      const i = proximo++;
      resultados[i] = await tarefa(itens[i], i);
    }
  };
  await Promise.all(Array.from({ length: limite }, trabalhador));
  return resultados;
}

/* ------------------------------------------------------------------ */
/* Agregação                                                           */
/* ------------------------------------------------------------------ */

// Quem pode conduzir uma avaliação neuropsicológica e quem costuma completar o
// laudo. A combinação das duas listas é o que chamamos de equipe multi na tela.
const RE_PSICOLOGO = /^2515/;
const RE_COMPLEMENTAR = /^(2238|223905|239425|239440|225112|225133)/;

/**
 * Transforma a lista de vínculos em contagem por profissão.
 *
 * O serviço devolve uma linha por vínculo: quem atende de manhã pelo SUS e à
 * tarde por convênio aparece duas vezes. Contar linhas inflaria a equipe, então
 * agrupamos por pessoa (o CNS só existe dentro desta função).
 */
function agregar(vinculos, desconhecidos) {
  const pessoas = new Map(); // cbo -> conjunto de pessoas
  for (const v of vinculos) {
    const cbo = (v.cbo || "").trim();
    if (!RE_FAMILIA_SAUDE.test(cbo)) continue;
    if (!ROTULO_CBO.has(cbo)) {
      desconhecidos.set(cbo, v.dsCbo || "");
    }
    const chave = v.cns || v.nome || Math.random();
    if (!pessoas.has(cbo)) pessoas.set(cbo, new Set());
    pessoas.get(cbo).add(chave);
  }

  const profissionais = [...pessoas.entries()]
    .map(([cbo, conjunto]) => ({
      cbo,
      profissao: ROTULO_CBO.get(cbo) || descricaoApresentavel(vinculos.find((v) => v.cbo === cbo).dsCbo),
      quantidade: conjunto.size,
    }))
    .sort(
      (a, b) =>
        (ORDEM_CBO.has(a.cbo) ? ORDEM_CBO.get(a.cbo) : 999) -
          (ORDEM_CBO.has(b.cbo) ? ORDEM_CBO.get(b.cbo) : 999) ||
        b.quantidade - a.quantidade
    );

  if (!profissionais.length) return null;

  const codigos = profissionais.map((p) => p.cbo);
  return {
    profissionais: profissionais.map(({ profissao, quantidade }) => ({ profissao, quantidade })),
    total: profissionais.reduce((soma, p) => soma + p.quantidade, 0),
    neuropsicologo: codigos.includes("251545"),
    // "Multi" aqui é só a composição do quadro: psicólogo mais alguma das
    // profissões que costumam entrar numa avaliação neuropsicológica. Não é
    // declaração de que a clínica ofereça o serviço — o CNES não registra isso.
    multi:
      codigos.some((c) => RE_PSICOLOGO.test(c)) && codigos.some((c) => RE_COMPLEMENTAR.test(c)),
  };
}

/* ------------------------------------------------------------------ */
/* Programa principal                                                  */
/* ------------------------------------------------------------------ */

async function principal() {
  const { CLINICAS } = lerDados(ENTRADA, ["CLINICAS"]);
  if (!Array.isArray(CLINICAS) || !CLINICAS.length) {
    throw new Error(
      `Não encontrei clínicas em ${path.relative(RAIZ, ENTRADA)}. Rode antes o coletar-clinicas.js.`
    );
  }

  const alvo = LIMITE ? CLINICAS.slice(0, LIMITE) : CLINICAS;
  log(`${CLINICAS.length} clínicas no catálogo — consultando o quadro de ${alvo.length}.`);

  const desconhecidos = new Map();
  let feitos = 0;
  let falhas = 0;

  const equipes = {};
  await emLotes(alvo, 4, async (clinica) => {
    const id = await idEstabelecimento(clinica);
    const vinculos = id ? await pedirJson(`${URL_PROFISSIONAIS}/${id}`, CABECALHOS) : null;

    if (vinculos === undefined || (id === null && vinculos === null)) falhas++;
    // Array vazio é resposta legítima: a clínica não declarou ninguém.
    else if (Array.isArray(vinculos)) equipes[clinica.cnes] = agregar(vinculos, desconhecidos);
    else equipes[clinica.cnes] = null;

    if (++feitos % 25 === 0) log(`  ${feitos}/${alvo.length}`);
  });

  const comEquipe = Object.values(equipes).filter(Boolean).length;

  // Ordenado por número de clínicas: as profissões mais comuns aparecem
  // primeiro no filtro, como já acontece com os planos.
  const frequencia = new Map();
  for (const e of Object.values(equipes)) {
    if (!e) continue;
    for (const p of e.profissionais) frequencia.set(p.profissao, (frequencia.get(p.profissao) || 0) + 1);
  }
  const profissoes = [...frequencia.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "pt-BR"))
    .map(([nome]) => nome);

  const meta = {
    fonte: "CNES — quadro de profissionais da consulta pública de estabelecimentos",
    geradoEm: new Date().toISOString().slice(0, 10),
    consultadas: Object.keys(equipes).length,
    comEquipe,
    comMulti: Object.values(equipes).filter((e) => e && e.multi).length,
    criterioMulti:
      "psicólogo no quadro mais ao menos um entre fonoaudiólogo, terapeuta ocupacional, " +
      "psicopedagogo, neuropsicopedagogo, neurologista ou psiquiatra",
  };

  fs.writeFileSync(
    SAIDA,
    `// GERADO AUTOMATICAMENTE — não edite à mão.\n` +
      `// Refaça com: node scripts/coletar-equipes.js\n` +
      `//\n` +
      `// Contagem de profissionais por profissão, como cada clínica declarou ao\n` +
      `// CNES. Sem nomes e sem CNS: o script agrega e descarta os dados pessoais.\n` +
      `// null = clínica sem nenhum profissional de saúde no cadastro.\n\n` +
      `const META_EQUIPES = ${JSON.stringify(meta, null, 2)};\n\n` +
      `const PROFISSOES = ${JSON.stringify(profissoes, null, 2)};\n\n` +
      `const EQUIPES = ${JSON.stringify(equipes, null, 2)};\n`,
    "utf8"
  );

  log(
    `\nGravado ${path.relative(process.cwd(), SAIDA)} — ${comEquipe} de ` +
      `${Object.keys(equipes).length} clínicas com quadro declarado, ` +
      `${meta.comMulti} com equipe multiprofissional` +
      (falhas ? ` (${falhas} consultas falharam)` : "")
  );

  if (desconhecidos.size) {
    log(`\nCBOs de saúde fora da tabela de rótulos (entraram com a descrição do CNES):`);
    for (const [cbo, ds] of desconhecidos) log(`  ${cbo}  ${ds}`);
  }
}

principal().catch((err) => {
  console.error("Erro:", err.message);
  process.exit(1);
});
