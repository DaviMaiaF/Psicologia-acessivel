#!/usr/bin/env node
/**
 * Coleta clínicas de psicologia e os planos de saúde que as atendem.
 *
 * Fontes oficiais:
 *   ANS  — "Operadoras e prestadores não hospitalares": diz quais operadoras
 *          têm contrato ativo com cada estabelecimento (chave: código CNES).
 *   CNES — API de Dados Abertos do Ministério da Saúde: endereço, telefone,
 *          coordenadas e turno de atendimento de cada estabelecimento.
 *
 * O arquivo da ANS tem ~1 GB, mas é um zip com um CSV por UF e o servidor
 * aceita requisições parciais. Lemos o índice do zip e baixamos só a fatia
 * da UF pedida (DF = ~5,7 MB).
 *
 * Uso:  node scripts/coletar-clinicas.js [UF]
 * Saída: js/dados-clinicas.js
 */

"use strict";

const fs = require("fs");
const path = require("path");
const zlib = require("zlib");

const UF = (process.argv[2] || "DF").toUpperCase();

const URL_ANS =
  "https://dadosabertos.ans.gov.br/FTP/PDA/operadoras_e_prestadores_nao_hospitalares/operadoras_e_prestadores_nao_hospitalares.zip";
const URL_CNES = "https://apidadosabertos.saude.gov.br/cnes/estabelecimentos";

const SAIDA = path.join(__dirname, "..", "js", "dados-clinicas.js");

// Estabelecimentos cujo nome indica atendimento psicológico. Nem a ANS nem o
// CNES têm campo de especialidade, então o nome é a única pista disponível.
const RE_PSICOLOGIA = /PSICO|SAUDE MENTAL|PSIQUIATR|SAUDE EMOCIONAL/;

const log = (...args) => console.log(...args);

/* ------------------------------------------------------------------ */
/* Download da fatia da UF dentro do zip da ANS                        */
/* ------------------------------------------------------------------ */

async function baixarFatia(url, inicio, fim) {
  const resp = await fetch(url, { headers: { Range: `bytes=${inicio}-${fim}` } });
  if (!resp.ok && resp.status !== 206) {
    throw new Error(`Falha ao baixar fatia (HTTP ${resp.status})`);
  }
  return Buffer.from(await resp.arrayBuffer());
}

async function tamanhoRemoto(url) {
  const resp = await fetch(url, { method: "HEAD" });
  const tam = Number(resp.headers.get("content-length"));
  if (!tam) throw new Error("Servidor não informou o tamanho do arquivo");
  return tam;
}

/**
 * Lê o "central directory" no fim do zip e devolve a entrada da UF pedida.
 * Cada entrada começa com a assinatura PK\x01\x02 e guarda o tamanho
 * comprimido e o deslocamento do arquivo dentro do zip.
 */
function acharEntradaUF(buf, uf) {
  const alvo = `_${uf}.csv`;
  let i = 0;
  while ((i = buf.indexOf("PK\x01\x02", i, "latin1")) !== -1) {
    const tamNome = buf.readUInt16LE(i + 28);
    const nome = buf.toString("latin1", i + 46, i + 46 + tamNome);
    if (nome.endsWith(alvo)) {
      return {
        nome,
        comprimido: buf.readUInt32LE(i + 20),
        descomprimido: buf.readUInt32LE(i + 24),
        deslocamento: buf.readUInt32LE(i + 42),
      };
    }
    i += 4;
  }
  throw new Error(`Não encontrei o arquivo da UF ${uf} dentro do zip`);
}

/** Descomprime uma entrada de zip a partir do seu cabeçalho local. */
function descomprimirEntrada(buf) {
  if (buf.toString("latin1", 0, 4) !== "PK\x03\x04") {
    throw new Error("Cabeçalho de arquivo zip inválido");
  }
  const metodo = buf.readUInt16LE(8);
  const tamNome = buf.readUInt16LE(26);
  const tamExtra = buf.readUInt16LE(28);
  const dados = buf.subarray(30 + tamNome + tamExtra);
  return metodo === 0 ? dados : zlib.inflateRawSync(dados);
}

async function baixarCsvDaUF(uf) {
  log(`Lendo índice do zip da ANS...`);
  const total = await tamanhoRemoto(URL_ANS);
  const rodape = await baixarFatia(URL_ANS, Math.max(0, total - 131072), total - 1);
  const entrada = acharEntradaUF(rodape, uf);

  const mb = (n) => (n / 1e6).toFixed(1);
  log(
    `  ${entrada.nome} — baixando ${mb(entrada.comprimido)} MB ` +
      `(de ${mb(total)} MB do arquivo completo)`
  );

  const fatia = await baixarFatia(
    URL_ANS,
    entrada.deslocamento,
    entrada.deslocamento + entrada.comprimido + 1024
  );
  return descomprimirEntrada(fatia).toString("utf8");
}

/* ------------------------------------------------------------------ */
/* Leitura do CSV da ANS                                               */
/* ------------------------------------------------------------------ */

function separarCampos(linha) {
  const campos = [];
  let atual = "";
  let entreAspas = false;
  for (const ch of linha) {
    if (ch === '"') entreAspas = !entreAspas;
    else if (ch === ";" && !entreAspas) {
      campos.push(atual);
      atual = "";
    } else atual += ch;
  }
  campos.push(atual);
  return campos;
}

function semAcento(texto) {
  return texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

const MINUSCULAS = new Set(["de", "da", "do", "das", "dos", "e"]);

/** "CLINICA DE PSICOLOGIA" -> "Clinica de Psicologia" */
function nomeApresentavel(bruto) {
  return bruto
    .trim()
    .replace(/\s+/g, " ")
    .toLowerCase()
    .split(" ")
    .map((p, i) => {
      if (i > 0 && MINUSCULAS.has(p)) return p;
      if (/^[a-z]\.([a-z]\.)+$/.test(p) || p.length <= 2) return p.toUpperCase();
      return p.charAt(0).toUpperCase() + p.slice(1);
    })
    .join(" ");
}

const SUFIXOS_JURIDICOS = new Set([
  "SA", "S.A", "S.A.", "S/A", "S/A.", "S/S", "LTDA", "LTDA.", "EIRELI", "EPP",
  "ME", "MEI", "-", "—",
]);

const FRASES_JURIDICAS =
  /\s*[-—]\s*(OPERADORA DE PLANOS|COMPANHIA DE SEGURO SAUDE|SOCIEDADE ANONIMA).*$/i;

/**
 * Remove a forma jurídica do fim do nome ("Fulano Saúde Ltda" -> "Fulano Saúde").
 * Trabalha por token: uma regex sobre a string inteira acaba mordendo o "SA"
 * de "SAÚDE", porque \b considera o "Ú" como fronteira de palavra.
 */
function semFormaJuridica(bruto) {
  const partes = bruto.replace(FRASES_JURIDICAS, "").trim().split(/\s+/);
  while (partes.length > 1 && SUFIXOS_JURIDICOS.has(semAcento(partes.at(-1).toUpperCase()))) {
    partes.pop();
  }
  return partes.join(" ");
}

/**
 * A mesma operadora aparece no arquivo da ANS sob vários registros e grafias
 * ("BRADESCO SAUDE S.A." e "BRADESCO SAÚDE - OPERADORA DE PLANOS S/A"). Para
 * quem procura o próprio plano isso é ruído, então agrupamos por marca.
 * Unimeds continuam separadas de propósito: são cooperativas independentes.
 */
const MARCAS = [
  [/^BRADESCO/, "Bradesco Saúde"],
  [/^SUL ?AMERICA/, "SulAmérica"],
  [/^AMIL/, "Amil"],
  [/HAPVIDA|NOTRE ?DAME|INTERMEDICA/, "Hapvida NotreDame"],
  [/^PORTO SEGURO/, "Porto Seguro Saúde"],
  [/^GOLDEN CROSS/, "Golden Cross"],
  [/^CARE ?PLUS/, "Care Plus"],
  [/^ALLIANZ/, "Allianz Saúde"],
  [/^SOMPO/, "Sompo Saúde"],
  [/^OMINT/, "Omint"],
  [/^CASSI/, "Cassi"],
  [/^GEAP/, "Geap"],
  [/^POSTAL/, "Postal Saúde"],
  [/^CAIXA/, "Caixa"],
  [/^ASSEFAZ|^FUNDACAO ASSEFAZ/, "Fundação Assefaz"],
  [/^LUMINAR/, "Luminar Saúde"],
  [/^MEDISERVICE/, "Mediservice"],
  [/^SAUDE ?BRB|^BRB/, "Saúde BRB"],
  [/^CASEMBRAPA/, "Casembrapa"],
  [/^INFRAERO/, "Infraero"],
  [/^LIFE EMPRESARIAL/, "Life Empresarial Saúde"],
  [/^GAMA/, "Gama Saúde"],
  [/^SEGUROS UNIMED/, "Seguros Unimed"],
  [/^UNIMED NACIONAL|^CENTRAL NACIONAL UNIMED/, "Unimed Nacional"],
];

function marcaOperadora(bruto) {
  const limpo = semAcento(bruto.toUpperCase()).replace(/\s+/g, " ").trim();
  for (const [padrao, marca] of MARCAS) {
    if (padrao.test(limpo)) return marca;
  }
  return nomeApresentavel(semFormaJuridica(bruto));
}

/** "613967-0876" / "61 34451939" -> "(61) 3967-0876" */
function telefoneApresentavel(bruto) {
  const d = (bruto || "").replace(/\D/g, "");
  if (d.length === 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  if (d.length === 11) return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
  if (d.length === 8) return `${d.slice(0, 4)}-${d.slice(4)}`;
  return (bruto || "").trim() || null;
}

/**
 * O campo de bairro do CNES é livre, sem acento e frequentemente truncado
 * ("SAMAMBAIA SUL SAMAM", "TAGUATINGA CENTRO T"). Como as regiões
 * administrativas do DF são poucas e conhecidas, procuramos a RA dentro do
 * texto em vez de tentar limpar a string.
 */
const REGIOES_DF = [
  ["AGUAS CLARAS", "Águas Claras"],
  ["ARNIQUEIRA", "Arniqueira"],
  ["ASA NORTE", "Asa Norte"],
  ["ASA SUL", "Asa Sul"],
  ["BRAZLANDIA", "Brazlândia"],
  ["CANDANGOLANDIA", "Candangolândia"],
  ["CEILANDIA", "Ceilândia"],
  ["CRUZEIRO", "Cruzeiro"],
  ["GAMA", "Gama"],
  ["GUARA", "Guará"],
  ["ITAPOA", "Itapoã"],
  ["JARDIM BOTANICO", "Jardim Botânico"],
  ["LAGO NORTE", "Lago Norte"],
  ["LAGO SUL", "Lago Sul"],
  ["NUCLEO BANDEIRANTE", "Núcleo Bandeirante"],
  ["OCTOGONAL", "Cruzeiro"],
  ["PARANOA", "Paranoá"],
  ["PARK WAY", "Park Way"],
  ["PLANALTINA", "Planaltina"],
  ["PLANO PILOTO", "Plano Piloto"],
  ["RECANTO DAS EMAS", "Recanto das Emas"],
  ["RIACHO FUNDO", "Riacho Fundo"],
  ["SAMAMBAIA", "Samambaia"],
  ["SANTA MARIA", "Santa Maria"],
  ["SAO SEBASTIAO", "São Sebastião"],
  ["SOBRADINHO", "Sobradinho"],
  ["SUDOESTE", "Sudoeste"],
  ["TAGUATINGA", "Taguatinga"],
  ["VICENTE PIRES", "Vicente Pires"],
];

function bairroApresentavel(bruto) {
  const texto = semAcento((bruto || "").toUpperCase());
  for (const [chave, rotulo] of REGIOES_DF) {
    if (texto.includes(chave)) return rotulo;
  }
  return nomeApresentavel(bruto || "") || null;
}

// Território brasileiro, com folga. Serve para descartar coordenadas
// digitadas errado no cadastro.
const LIMITES_BR = { latMin: -34, latMax: 6, lonMin: -74, lonMax: -34 };

function dentroDoBrasil(lat, lon) {
  return (
    lat >= LIMITES_BR.latMin &&
    lat <= LIMITES_BR.latMax &&
    lon >= LIMITES_BR.lonMin &&
    lon <= LIMITES_BR.lonMax
  );
}

/**
 * Alguns registros do CNES vêm com o sinal trocado, o que jogaria a clínica no
 * outro lado do mundo. Se a coordenada espelhada cair no Brasil, corrigimos;
 * se nem assim fizer sentido, é melhor não ter ponto no mapa do que ter um errado.
 */
function coordenadasValidas(lat, lon) {
  if (typeof lat !== "number" || typeof lon !== "number") return null;
  if (lat === 0 && lon === 0) return null;
  if (dentroDoBrasil(lat, lon)) return { lat, lon };
  if (dentroDoBrasil(-Math.abs(lat), -Math.abs(lon))) {
    return { lat: -Math.abs(lat), lon: -Math.abs(lon), corrigida: true };
  }
  return null;
}

/** "ATENDIMENTOS NOS TURNOS DA MANHA E A TARDE" -> "Manhã e tarde" */
function turnoApresentavel(bruto) {
  const t = semAcento((bruto || "").toUpperCase());
  if (!t) return null;
  if (t.includes("24 HORAS") || t.includes("CONTINUO")) return "24 horas";
  const partes = [];
  if (t.includes("MANHA")) partes.push("manhã");
  if (t.includes("TARDE")) partes.push("tarde");
  if (t.includes("NOITE")) partes.push("noite");
  if (!partes.length) return nomeApresentavel(bruto);
  const texto = partes.join(", ").replace(/, ([^,]*)$/, " e $1");
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

/* ------------------------------------------------------------------ */
/* Enriquecimento com a API do CNES                                    */
/* ------------------------------------------------------------------ */

async function buscarCnes(codigo, tentativas = 3) {
  for (let t = 1; t <= tentativas; t++) {
    try {
      const resp = await fetch(`${URL_CNES}/${codigo}`, {
        signal: AbortSignal.timeout(30000),
      });
      if (resp.status === 404) return null;
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      return await resp.json();
    } catch (err) {
      if (t === tentativas) return null;
      await new Promise((r) => setTimeout(r, 800 * t));
    }
  }
  return null;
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
/* Programa principal                                                  */
/* ------------------------------------------------------------------ */

async function principal() {
  const csv = await baixarCsvDaUF(UF);
  const linhas = csv.split(/\r?\n/);
  const cabecalho = separarCampos(linhas[0]);
  const col = (nome) => cabecalho.indexOf(nome);

  const iRegistro = col("REGISTRO_OPERADORA");
  const iOperadora = col("NM_OPERADORA");
  const iModalidade = col("GR_MODALIDADE");
  const iCnes = col("CD_CNES");
  const iNome = col("NM_ESTABELECIMENTO_SAUDE");
  const iCnpj = col("CD_CNPJ_ESTB_SAUDE");
  const iContrato = col("DE_TIPO_CONTRATO");
  const iMunicipio = col("NM_MUNICIPIO");
  const iFim = col("DT_VINCULO_OPERADORA_FIM");
  const iCompetencia = col("COMPETENCIA");

  const porCnes = new Map();
  let vinculos = 0;
  let ativos = 0;
  let competencia = "";

  for (let n = 1; n < linhas.length; n++) {
    if (!linhas[n].trim()) continue;
    const c = separarCampos(linhas[n]);
    vinculos++;

    // Vínculo encerrado: a operadora não atende mais nesse estabelecimento.
    if ((c[iFim] || "").trim()) continue;
    ativos++;
    competencia = competencia || (c[iCompetencia] || "").trim();

    // Planos odontológicos aparecem contratados por clínicas que também têm
    // dentista, mas não cobrem psicoterapia — listá-los enganaria o usuário.
    if (/ODONTOLOG/i.test(semAcento(c[iModalidade] || ""))) continue;

    const nomeBruto = (c[iNome] || "").trim();
    if (!RE_PSICOLOGIA.test(semAcento(nomeBruto.toUpperCase()))) continue;

    const cnes = (c[iCnes] || "").trim();
    if (!cnes) continue;

    if (!porCnes.has(cnes)) {
      porCnes.set(cnes, {
        cnes,
        nome: nomeBruto,
        cnpj: (c[iCnpj] || "").trim(),
        municipio: (c[iMunicipio] || "").trim(),
        diretos: new Map(),
        indiretos: new Map(),
      });
    }

    const clinica = porCnes.get(cnes);
    const direto = (c[iContrato] || "").trim().toLowerCase() === "direto";
    const destino = direto ? clinica.diretos : clinica.indiretos;
    const marca = marcaOperadora(c[iOperadora] || "");
    destino.set(marca, (destino.get(marca) || new Set()).add((c[iRegistro] || "").trim()));
  }

  log(`Vínculos no CSV: ${vinculos} (ativos: ${ativos})`);
  log(`Estabelecimentos de psicologia com plano ativo: ${porCnes.size}`);

  // Só interessa quem tem contrato direto — o indireto é firmado através de
  // outra operadora e costuma não valer no atendimento ao beneficiário.
  const clinicas = [...porCnes.values()].filter((c) => c.diretos.size > 0);
  log(`Com ao menos um contrato direto: ${clinicas.length}`);

  log(`Buscando endereço e telefone na API do CNES...`);
  let feitos = 0;
  const detalhes = await emLotes(clinicas, 6, async (clinica) => {
    const d = await buscarCnes(clinica.cnes);
    if (++feitos % 25 === 0) log(`  ${feitos}/${clinicas.length}`);
    return d;
  });

  let corrigidas = 0;
  const registros = clinicas.map((clinica, i) => {
    const d = detalhes[i] || {};
    const numero = (d.numero_estabelecimento || "").trim();
    const logradouro = (d.endereco_estabelecimento || "").trim();
    const razaoSocial = nomeApresentavel(
      semFormaJuridica(d.nome_razao_social || clinica.nome)
    );
    const fantasia = nomeApresentavel(d.nome_fantasia || "");
    const coords = coordenadasValidas(
      d.latitude_estabelecimento_decimo_grau,
      d.longitude_estabelecimento_decimo_grau
    );
    if (coords && coords.corrigida) corrigidas++;

    // O nome fantasia do CNES costuma ser uma sigla ("Clinup", "IPA"). Quando
    // a razão social é mais descritiva, ela identifica melhor a clínica.
    const nome =
      fantasia && fantasia.split(" ").length >= razaoSocial.split(" ").length
        ? fantasia
        : razaoSocial;

    return {
      cnes: Number(clinica.cnes),
      // Município + CNES. É por esse código que a consulta pública do CNES
      // indexa o quadro de profissionais (ver coletar-equipes.js).
      codigoEstabelecimento: d.codigo_estabelecimento_saude
        ? String(d.codigo_estabelecimento_saude)
        : null,
      nome,
      razaoSocial,
      cnpj: clinica.cnpj || null,
      endereco: [logradouro, numero && numero !== "S/N" ? numero : ""]
        .filter(Boolean)
        .join(", "),
      bairro: bairroApresentavel(d.bairro_estabelecimento),
      cep: d.codigo_cep_estabelecimento || null,
      municipio: nomeApresentavel(clinica.municipio),
      uf: UF,
      telefone: telefoneApresentavel(d.numero_telefone_estabelecimento),
      email: (d.endereco_email_estabelecimento || "").trim().toLowerCase() || null,
      latitude: coords ? coords.lat : null,
      longitude: coords ? coords.lon : null,
      turno: turnoApresentavel(d.descricao_turno_atendimento),
      planos: [...clinica.diretos.keys()].sort((a, b) => a.localeCompare(b, "pt-BR")),
      planosIndiretos: clinica.indiretos.size,
    };
  });

  const comMapa = registros.filter((r) => r.latitude != null).length;
  log(
    `Coordenadas: ${comMapa}/${registros.length} utilizáveis` +
      (corrigidas ? ` (${corrigidas} com sinal corrigido)` : "")
  );

  registros.sort((a, b) => b.planos.length - a.planos.length);

  // Ordenados por quantidade de clínicas que aceitam: os planos mais comuns
  // aparecem primeiro no filtro.
  const frequencia = new Map();
  for (const r of registros) {
    for (const p of r.planos) frequencia.set(p, (frequencia.get(p) || 0) + 1);
  }
  const planos = [...frequencia.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "pt-BR"))
    .map(([nome]) => nome);

  const bairros = [...new Set(registros.map((r) => r.bairro).filter(Boolean))].sort(
    (a, b) => a.localeCompare(b, "pt-BR")
  );

  const meta = {
    uf: UF,
    competencia,
    geradoEm: new Date().toISOString().slice(0, 10),
    totalClinicas: registros.length,
    fontes: {
      planos: "ANS — Operadoras e prestadores não hospitalares",
      estabelecimentos: "CNES — API de Dados Abertos do Ministério da Saúde",
    },
  };

  const conteudo =
    `// GERADO AUTOMATICAMENTE — não edite à mão.\n` +
    `// Refaça com: node scripts/coletar-clinicas.js ${UF}\n\n` +
    `const META = ${JSON.stringify(meta, null, 2)};\n\n` +
    `const PLANOS = ${JSON.stringify(planos, null, 2)};\n\n` +
    `const BAIRROS = ${JSON.stringify(bairros, null, 2)};\n\n` +
    `const CLINICAS = ${JSON.stringify(registros, null, 2)};\n`;

  fs.writeFileSync(SAIDA, conteudo, "utf8");
  log(
    `\nGravado ${path.relative(process.cwd(), SAIDA)} — ` +
      `${registros.length} clínicas, ${planos.length} planos, competência ${competencia}`
  );
}

principal().catch((err) => {
  console.error("Erro:", err.message);
  process.exit(1);
});
