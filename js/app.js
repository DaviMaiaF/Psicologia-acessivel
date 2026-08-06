(function () {
  "use strict";

  const el = {
    busca: document.getElementById("busca"),
    plano: document.getElementById("filtro-plano"),
    bairro: document.getElementById("filtro-bairro"),
    equipe: document.getElementById("filtro-equipe"),
    turno: document.getElementById("filtro-turno"),
    ordenacao: document.getElementById("ordenacao"),
    limpar: document.getElementById("limpar"),
    grade: document.getElementById("grade"),
    contador: document.getElementById("contador"),
    vazio: document.getElementById("vazio"),
    heroStats: document.getElementById("hero-stats"),
    avisoSimulado: document.getElementById("aviso-simulado"),
    sobreFontes: document.getElementById("sobre-fontes"),
    sobreEquipes: document.getElementById("sobre-equipes"),
    modal: document.getElementById("modal"),
    modalConteudo: document.getElementById("modal-conteudo"),
    painelMapa: document.querySelector(".painel-mapa"),
    mapa: document.getElementById("mapa"),
    mapaLegenda: document.getElementById("mapa-legenda"),
    alternarMapa: document.getElementById("alternar-mapa"),
  };

  const MESES = [
    "janeiro", "fevereiro", "março", "abril", "maio", "junho",
    "julho", "agosto", "setembro", "outubro", "novembro", "dezembro",
  ];

  /** "202606" -> "junho de 2026" */
  function competenciaPorExtenso(codigo) {
    const m = /^(\d{4})(\d{2})$/.exec(codigo || "");
    return m ? `${MESES[Number(m[2]) - 1]} de ${m[1]}` : codigo;
  }

  /* ---------------------------------------------------------------- */
  /* Avaliações do Google                                              */
  /* ---------------------------------------------------------------- */

  // O arquivo de avaliações é opcional: sem ele (ou antes da primeira coleta)
  // o catálogo funciona igual, só não mostra nota.
  const NOTAS = typeof AVALIACOES === "undefined" ? {} : AVALIACOES;
  const META_NOTAS = typeof META_AVALIACOES === "undefined" ? null : META_AVALIACOES;

  function avaliacaoDe(clinica) {
    const a = NOTAS[clinica.cnes];
    return a && typeof a.nota === "number" ? a : null;
  }

  function notaPorExtenso(nota) {
    return nota.toLocaleString("pt-BR", {
      minimumFractionDigits: 1,
      maximumFractionDigits: 1,
    });
  }

  /** Cinco estrelas com o preenchimento proporcional à nota (0 a 5). */
  function estrelasHTML(nota) {
    const porcento = Math.max(0, Math.min(100, (nota / 5) * 100)).toFixed(1);
    return `<span class="estrelas" style="--preenchimento: ${porcento}%" aria-hidden="true">★★★★★</span>`;
  }

  const HOUVE_COLETA = Boolean(META_NOTAS && META_NOTAS.geradoEm);
  const NOTAS_SIMULADAS = Boolean(META_NOTAS && META_NOTAS.simulado);

  // No modo --demo nada vem do Google; os rótulos não podem dizer que vem.
  const ROTULO_ORIGEM = NOTAS_SIMULADAS ? "nota simulada" : "no Google";

  function notaHTML(clinica) {
    const a = avaliacaoDe(clinica);
    // Antes da primeira coleta nenhuma clínica tem nota; avisar isso em todos
    // os cards seria só ruído.
    if (!a) {
      return HOUVE_COLETA
        ? `<p class="sem-nota">Sem avaliações ${
            NOTAS_SIMULADAS ? "(demonstração)" : "no Google"
          }</p>`
        : "";
    }

    const total = a.total
      ? `<small>${a.total.toLocaleString("pt-BR")} ${
          a.total === 1 ? "avaliação" : "avaliações"
        }</small>`
      : "";

    return `
      <p class="nota" title="${
        NOTAS_SIMULADAS ? "Nota simulada — dados de demonstração" : "Nota média no Google"
      }">
        ${estrelasHTML(a.nota)}
        <strong>${notaPorExtenso(a.nota)}</strong>
        ${total}
      </p>`;
  }

  /* ---------------------------------------------------------------- */
  /* Equipe declarada ao CNES                                          */
  /* ---------------------------------------------------------------- */

  // Como o arquivo de avaliações, o de equipes é opcional: sem ele o catálogo
  // funciona igual, só não mostra quem atende em cada clínica.
  const QUADROS = typeof EQUIPES === "undefined" ? {} : EQUIPES;
  const META_QUADROS = typeof META_EQUIPES === "undefined" ? null : META_EQUIPES;
  const LISTA_PROFISSOES = typeof PROFISSOES === "undefined" ? [] : PROFISSOES;
  const HOUVE_COLETA_EQUIPE = Boolean(META_QUADROS && META_QUADROS.geradoEm);

  const PREFIXO_PROFISSAO = "prof:";
  const VALOR_MULTI = "multi";

  const AVISO_MULTI =
    "Psicólogo no quadro mais ao menos um entre fonoaudiólogo, terapeuta " +
    "ocupacional, psicopedagogo, neuropsicopedagogo, neurologista ou " +
    "psiquiatra — a composição típica de uma avaliação neuropsicológica. " +
    "Não é confirmação de que a clínica ofereça o serviço.";

  function equipeDe(clinica) {
    const e = QUADROS[clinica.cnes];
    return e && e.profissionais && e.profissionais.length ? e : null;
  }

  /** Quantas profissões cabem no card antes do "+N". */
  const PROFISSOES_NO_CARD = 5;

  function equipeHTML(clinica, profissaoSelecionada) {
    const e = equipeDe(clinica);
    if (!e) {
      return HOUVE_COLETA_EQUIPE
        ? `<div class="bloco">
             <p class="bloco-titulo">Equipe</p>
             <p class="sem-dado-bloco">Sem quadro de profissionais no CNES</p>
           </div>`
        : "";
    }

    // Com o filtro por profissão ligado, a profissão procurada tem que estar
    // visível no card — senão o resultado parece não ter relação com a busca.
    const nomes = e.profissionais.map((p) => p.profissao);
    const ordenados = profissaoSelecionada
      ? [profissaoSelecionada, ...nomes.filter((n) => n !== profissaoSelecionada)]
      : nomes;

    const visiveis = ordenados.slice(0, PROFISSOES_NO_CARD);
    const restantes = ordenados.length - visiveis.length;

    const tags = visiveis
      .map(
        (n) =>
          `<span class="tag tag-equipe${
            n === profissaoSelecionada ? " destaque" : ""
          }">${escapar(n)}</span>`
      )
      .join("");

    const selo = e.multi
      ? `<span class="tag tag-multi" title="${escapar(AVISO_MULTI)}">Equipe multiprofissional</span>`
      : "";

    return `
      <div class="bloco">
        <p class="bloco-titulo">Equipe cadastrada no CNES</p>
        <div class="tags">
          ${selo}${tags}
          ${restantes ? `<span class="tag tag-mais">+${restantes}</span>` : ""}
        </div>
      </div>`;
  }

  function normalizar(texto) {
    return texto
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
  }

  function escapar(texto) {
    return String(texto).replace(
      /[&<>"']/g,
      (ch) =>
        ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch])
    );
  }

  function preencherSelect(select, valores, rotuloTodos) {
    select.innerHTML =
      `<option value="">${rotuloTodos}</option>` +
      valores
        .map((v) => `<option value="${escapar(v)}">${escapar(v)}</option>`)
        .join("");
  }

  /**
   * O filtro de equipe mistura duas coisas — um perfil de equipe e uma
   * profissão específica —, então elas vão em grupos separados. Sem coleta de
   * equipes o campo inteiro sai da tela.
   */
  function preencherSelectEquipe() {
    if (!el.equipe) return;
    if (!HOUVE_COLETA_EQUIPE || !LISTA_PROFISSOES.length) {
      const campo = el.equipe.closest(".campo");
      if (campo) campo.hidden = true;
      return;
    }

    el.equipe.innerHTML =
      `<option value="">Qualquer equipe</option>` +
      `<optgroup label="Perfil">` +
      `<option value="${VALOR_MULTI}">Equipe multiprofissional</option>` +
      `</optgroup>` +
      `<optgroup label="Profissional no quadro">` +
      LISTA_PROFISSOES.map(
        (p) =>
          `<option value="${escapar(PREFIXO_PROFISSAO + p)}">${escapar(p)}</option>`
      ).join("") +
      `</optgroup>`;
  }

  function iniciar() {
    // PLANOS já vem ordenado por quantidade de clínicas que aceitam, então os
    // convênios mais comuns no DF aparecem no topo da lista.
    preencherSelect(el.plano, PLANOS, "Todos os planos");
    preencherSelect(el.bairro, BAIRROS, "Todas as regiões");
    preencherSelectEquipe();

    const stats = [
      { valor: CLINICAS.length, rotulo: "clínicas no DF" },
      { valor: PLANOS.length, rotulo: "planos mapeados" },
      { valor: BAIRROS.length, rotulo: "regiões atendidas" },
    ];
    el.heroStats.innerHTML = stats
      .map(
        (s) =>
          `<div class="hero-stat"><span>${s.valor}</span><small>${s.rotulo}</small></div>`
      )
      .join("");

    el.sobreFontes.innerHTML =
      `Os planos aceitos vêm do conjunto <strong>${escapar(META.fontes.planos)}</strong>, ` +
      `competência de <strong>${competenciaPorExtenso(META.competencia)}</strong>. ` +
      `Endereço, telefone e horário vêm do <strong>${escapar(META.fontes.estabelecimentos)}</strong>. ` +
      `Coleta feita em ${escapar(META.geradoEm.split("-").reverse().join("/"))}.` +
      (NOTAS_SIMULADAS
        ? ` <strong>As notas exibidas são simuladas</strong> e não vêm do Google.`
        : HOUVE_COLETA
        ? ` As notas e o número de avaliações vêm do <strong>Google</strong>, ` +
          `consultados em ${escapar(META_NOTAS.geradoEm.split("-").reverse().join("/"))}.`
        : "");

    if (el.sobreEquipes) {
      el.sobreEquipes.innerHTML = HOUVE_COLETA_EQUIPE
        ? `A equipe de cada clínica vem do <strong>quadro de profissionais do CNES</strong>, ` +
          `consultado em ${escapar(META_QUADROS.geradoEm.split("-").reverse().join("/"))}: ` +
          `${META_QUADROS.comEquipe} das ${META_QUADROS.consultadas} clínicas declararam ` +
          `algum profissional de saúde. O rótulo <strong>equipe multiprofissional</strong> ` +
          `marca as ${META_QUADROS.comMulti} que têm ${escapar(META_QUADROS.criterioMulti)} — ` +
          `a composição de uma avaliação neuropsicológica. É a composição do quadro, ` +
          `<strong>não</strong> uma lista de serviços: o CNES não registra o que a clínica ` +
          `oferece nem o que está incluído em cada pacote.`
        : "";
    }

    // Enquanto o arquivo de avaliações vier do --demo, o aviso fica no alto da
    // página: nota inventada em catálogo de saúde não pode passar por real.
    if (NOTAS_SIMULADAS && el.avisoSimulado) {
      el.avisoSimulado.hidden = false;
    }
  }

  function filtrar() {
    const termo = normalizar(el.busca.value.trim());
    const plano = el.plano.value;
    const bairro = el.bairro.value;
    const turno = normalizar(el.turno.value);
    const equipe = el.equipe ? el.equipe.value : "";

    const lista = CLINICAS.filter((c) => {
      if (plano && !c.planos.includes(plano)) return false;
      if (bairro && c.bairro !== bairro) return false;
      if (turno && !normalizar(c.turno || "").includes(turno)) return false;

      const quadro = equipe || termo ? equipeDe(c) : null; // só custa se for usado
      if (equipe) {
        // Quem não declarou ninguém ao CNES não entra no filtro de equipe:
        // ausência de cadastro não é o mesmo que ausência do profissional,
        // mas afirmar que tem seria pior.
        if (!quadro) return false;
        if (equipe === VALOR_MULTI && !quadro.multi) return false;
        if (equipe.startsWith(PREFIXO_PROFISSAO)) {
          const procurada = equipe.slice(PREFIXO_PROFISSAO.length);
          if (!quadro.profissionais.some((p) => p.profissao === procurada)) return false;
        }
      }

      if (termo) {
        const profissoes = quadro
          ? quadro.profissionais.map((p) => p.profissao).join(" ")
          : "";
        const alvo = normalizar(
          [c.nome, c.razaoSocial, c.bairro, c.endereco, c.planos.join(" "), profissoes].join(" ")
        );
        if (!alvo.includes(termo)) return false;
      }
      return true;
    });

    const ordem = el.ordenacao.value;
    lista.sort((a, b) => {
      if (ordem === "nome") return a.nome.localeCompare(b.nome, "pt-BR");
      if (ordem === "nota") {
        const na = avaliacaoDe(a);
        const nb = avaliacaoDe(b);
        // Quem não tem nota vai para o fim: ausência de avaliação não é nota
        // baixa, mas também não pode disputar o topo da lista.
        if (!na && !nb) return a.nome.localeCompare(b.nome, "pt-BR");
        if (!na) return 1;
        if (!nb) return -1;
        return nb.nota - na.nota || nb.total - na.total ||
          a.nome.localeCompare(b.nome, "pt-BR");
      }
      if (ordem === "bairro") {
        return (
          (a.bairro || "").localeCompare(b.bairro || "", "pt-BR") ||
          a.nome.localeCompare(b.nome, "pt-BR")
        );
      }
      return b.planos.length - a.planos.length || a.nome.localeCompare(b.nome, "pt-BR");
    });

    return lista;
  }

  function cardHTML(c, planoSelecionado, profissaoSelecionada) {
    const planos = c.planos
      .map((p) => {
        const destaque = p === planoSelecionado ? " destaque" : "";
        return `<span class="tag tag-plano${destaque}">${escapar(p)}</span>`;
      })
      .join("");

    const local = [c.bairro, c.municipio].filter(Boolean).join(" · ");
    const linkMapa =
      c.latitude != null
        ? ` · <button type="button" class="link-mapa" data-cnes="${c.cnes}">ver no mapa</button>`
        : "";
    const turno = c.turno
      ? `<span class="tag tag-modalidade">${escapar(c.turno)}</span>`
      : "";

    return `
      <article class="card">
        <div class="card-topo">
          <div>
            <h3>${escapar(c.nome)}</h3>
            <p class="card-local">${escapar(local)}${linkMapa}</p>
            ${notaHTML(c)}
          </div>
          <span class="contagem" title="Planos com contrato direto">
            ${c.planos.length} ${c.planos.length === 1 ? "plano" : "planos"}
          </span>
        </div>

        ${c.endereco ? `<p class="card-desc">${escapar(c.endereco)}</p>` : ""}

        <div class="bloco">
          <p class="bloco-titulo">Planos aceitos</p>
          <div class="tags">${planos}</div>
        </div>

        ${equipeHTML(c, profissaoSelecionada)}

        ${turno ? `<div class="bloco"><p class="bloco-titulo">Atendimento</p><div class="tags">${turno}</div></div>` : ""}

        <div class="card-rodape">
          <div class="contato">
            ${
              c.telefone
                ? `<a href="tel:${escapar(c.telefone.replace(/\D/g, ""))}">${escapar(c.telefone)}</a>`
                : `<span class="sem-dado">Telefone não informado</span>`
            }
            <small>CNES ${c.cnes}</small>
          </div>
          <button class="btn-detalhes" type="button" data-cnes="${c.cnes}">Ver detalhes</button>
        </div>
      </article>
    `;
  }

  /* ---------------------------------------------------------------- */
  /* Mapa                                                              */
  /* ---------------------------------------------------------------- */

  // Enquadramento inicial: o Distrito Federal inteiro.
  const LIMITES_DF = [
    [-16.06, -48.3],
    [-15.5, -47.3],
  ];

  const TILES = "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
  const ATRIBUICAO =
    '© colaboradores do <a href="https://www.openstreetmap.org/copyright" ' +
    'target="_blank" rel="noopener noreferrer">OpenStreetMap</a>';

  function camadaDeTiles() {
    return L.tileLayer(TILES, { maxZoom: 19, attribution: ATRIBUICAO });
  }

  const mapa = {
    instancia: null,
    camada: null,
    marcadores: new Map(),
    ultimoConjunto: "",

    iniciar() {
      // Sem a biblioteca (arquivo ausente, sem rede no primeiro acesso) o
      // catálogo continua funcionando: escondemos só o mapa.
      if (typeof L === "undefined" || !el.mapa) {
        if (el.painelMapa) el.painelMapa.hidden = true;
        return;
      }

      // O Leaflet deduz o caminho dos ícones a partir da URL do próprio script;
      // como servimos a biblioteca de vendor/, apontamos explicitamente.
      L.Icon.Default.imagePath = "vendor/leaflet/images/";

      this.instancia = L.map(el.mapa, { scrollWheelZoom: false }).fitBounds(LIMITES_DF);
      camadaDeTiles().addTo(this.instancia);
      this.camada = L.layerGroup().addTo(this.instancia);

      // O Leaflet guarda o tamanho do container no momento em que o mapa é
      // criado. Se o layout ainda não terminou, ele fica com uma área menor
      // que a real e carrega tiles de menos.
      if (typeof ResizeObserver !== "undefined") {
        new ResizeObserver(() => this.reajustar()).observe(el.mapa);
      }
      requestAnimationFrame(() => this.reajustar());
    },

    atualizar(lista) {
      if (!this.instancia) return;

      const comCoordenadas = lista.filter((c) => c.latitude != null);
      const semCoordenadas = lista.length - comCoordenadas.length;

      el.mapaLegenda.textContent = semCoordenadas
        ? `${comCoordenadas.length} no mapa · ${semCoordenadas} sem localização no cadastro`
        : `${comCoordenadas.length} ${comCoordenadas.length === 1 ? "clínica" : "clínicas"} no mapa`;

      this.camada.clearLayers();
      this.marcadores.clear();

      for (const c of comCoordenadas) {
        const marcador = L.marker([c.latitude, c.longitude]).bindPopup(
          `<strong>${escapar(c.nome)}</strong>
           <span class="popup-local">${escapar(c.bairro || "")}</span>
           <span class="popup-planos">${c.planos.length} ${
            c.planos.length === 1 ? "plano aceito" : "planos aceitos"
          }</span>
           <button type="button" class="popup-detalhes" data-cnes="${c.cnes}">Ver detalhes</button>`
        );
        this.camada.addLayer(marcador);
        this.marcadores.set(c.cnes, marcador);
      }

      // Só reenquadra quando o conjunto de resultados muda de fato, para não
      // puxar o mapa de volta enquanto a pessoa arrasta ou dá zoom.
      const conjunto = comCoordenadas.map((c) => c.cnes).join(",");
      if (conjunto !== this.ultimoConjunto) {
        this.ultimoConjunto = conjunto;
        if (comCoordenadas.length) {
          this.instancia.fitBounds(
            comCoordenadas.map((c) => [c.latitude, c.longitude]),
            { padding: [40, 40], maxZoom: 15 }
          );
        } else {
          this.instancia.fitBounds(LIMITES_DF);
        }
      }
    },

    focar(cnes) {
      const marcador = this.marcadores.get(Number(cnes));
      if (!marcador || !this.instancia) return;
      if (el.painelMapa.classList.contains("recolhido")) alternarMapa();
      el.painelMapa.scrollIntoView({ behavior: "smooth", block: "center" });
      this.instancia.setView(marcador.getLatLng(), 16);
      marcador.openPopup();
    },

    reajustar() {
      if (this.instancia) this.instancia.invalidateSize();
    },
  };

  /**
   * Mapa pequeno dentro do modal. É criado ao abrir e destruído ao fechar: o
   * Leaflet recusa inicializar duas vezes no mesmo elemento, e o conteúdo do
   * modal é regerado a cada clínica.
   */
  const miniMapa = {
    instancia: null,

    mostrar(c) {
      this.destruir();
      const alvo = document.getElementById("mini-mapa");
      if (!alvo || typeof L === "undefined" || c.latitude == null) return;

      this.instancia = L.map(alvo, {
        center: [c.latitude, c.longitude],
        zoom: 16,
        scrollWheelZoom: false,
        zoomControl: true,
      });
      camadaDeTiles().addTo(this.instancia);
      L.marker([c.latitude, c.longitude]).addTo(this.instancia);

      // O modal acabou de sair de hidden; o container só tem tamanho agora.
      requestAnimationFrame(() => this.instancia && this.instancia.invalidateSize());
    },

    destruir() {
      if (this.instancia) {
        this.instancia.remove();
        this.instancia = null;
      }
    },
  };

  function alternarMapa() {
    const recolhido = el.painelMapa.classList.toggle("recolhido");
    el.alternarMapa.textContent = recolhido ? "Mostrar mapa" : "Ocultar mapa";
    el.alternarMapa.setAttribute("aria-expanded", String(!recolhido));
    // O Leaflet calcula o tamanho do mapa quando ele está oculto e erra;
    // avisamos depois que o painel volta a ser visível.
    if (!recolhido) mapa.reajustar();
  }

  function renderizar() {
    const lista = filtrar();
    const planoSelecionado = el.plano.value;
    const equipeSelecionada = el.equipe ? el.equipe.value : "";
    const profissaoSelecionada = equipeSelecionada.startsWith(PREFIXO_PROFISSAO)
      ? equipeSelecionada.slice(PREFIXO_PROFISSAO.length)
      : "";

    el.grade.innerHTML = lista
      .map((c) => cardHTML(c, planoSelecionado, profissaoSelecionada))
      .join("");
    el.vazio.hidden = lista.length > 0;

    const total = CLINICAS.length;
    el.contador.textContent =
      lista.length === total
        ? `Exibindo todas as ${total} clínicas`
        : `${lista.length} de ${total} clínicas encontradas`;

    mapa.atualizar(lista);
  }

  function abrirDetalhes(cnes) {
    const c = CLINICAS.find((x) => x.cnes === Number(cnes));
    if (!c) return;

    const linha = (rotulo, valor) =>
      valor
        ? `<div class="detalhe-linha"><strong>${rotulo}</strong><span>${valor}</span></div>`
        : "";

    const cep = c.cep ? ` — CEP ${escapar(c.cep.replace(/(\d{5})(\d{3})/, "$1-$2"))}` : "";

    const blocoMapa =
      c.latitude != null
        ? `<div class="mini-mapa-caixa">
             <div id="mini-mapa"></div>
             <a class="link-externo"
                href="https://www.google.com/maps/dir/?api=1&destination=${c.latitude},${c.longitude}"
                target="_blank" rel="noopener noreferrer">Traçar rota no Google Maps</a>
           </div>`
        : `<p class="nota-indireta">
             O CNES não registra as coordenadas desta clínica, então não há mapa.
             Use o endereço acima para localizá-la.
           </p>`;

    const indiretos = c.planosIndiretos
      ? `<p class="nota-indireta">
           Esta clínica também aparece com ${c.planosIndiretos}
           ${c.planosIndiretos === 1 ? "contrato indireto" : "contratos indiretos"}
           (firmados através de outra operadora), que não listamos por não valerem,
           na maioria das vezes, no atendimento ao beneficiário.
         </p>`
      : "";

    const a = avaliacaoDe(c);
    const blocoNota = a
      ? `<div class="nota-caixa">
           ${estrelasHTML(a.nota)}
           <strong>${notaPorExtenso(a.nota)}</strong>
           <span>${ROTULO_ORIGEM}${
             a.total
               ? ` · ${a.total.toLocaleString("pt-BR")} ${
                   a.total === 1 ? "avaliação" : "avaliações"
                 }`
               : ""
           }</span>
           ${
             a.url
               ? `<a class="link-externo" href="${escapar(a.url)}"
                     target="_blank" rel="noopener noreferrer">Ver no Google Maps</a>`
               : ""
           }
         </div>`
      : HOUVE_COLETA
      ? `<p class="sem-nota sem-nota-modal">Sem avaliações ${
          NOTAS_SIMULADAS ? "nesta demonstração" : "do Google"
        } para esta clínica.</p>`
      : "";

    const quadro = equipeDe(c);
    const blocoEquipe = quadro
      ? `<div class="bloco">
           <p class="bloco-titulo">Equipe cadastrada no CNES</p>
           ${
             quadro.multi
               ? `<p class="selo-multi">Equipe multiprofissional</p>`
               : ""
           }
           <ul class="lista-equipe">
             ${quadro.profissionais
               .map(
                 (p) =>
                   `<li><span>${escapar(p.profissao)}</span><small>${p.quantidade}</small></li>`
               )
               .join("")}
           </ul>
           <p class="nota-indireta">
             São os profissionais que a clínica declarou ao CNES, com o número de
             pessoas em cada profissão. O cadastro não diz quais serviços são
             oferecidos nem o que entra em cada pacote de avaliação: pergunte à
             clínica o que a avaliação inclui e quem participa.
           </p>
         </div>`
      : HOUVE_COLETA_EQUIPE
      ? `<p class="nota-indireta">
           Esta clínica não tem quadro de profissionais no cadastro do CNES — o que
           não significa que não tenha equipe. Pergunte diretamente a ela.
         </p>`
      : "";

    el.modalConteudo.innerHTML = `
      <h2 id="modal-titulo">${escapar(c.nome)}</h2>
      <p class="card-local">${escapar([c.endereco, c.bairro].filter(Boolean).join(" — "))}${cep}</p>

      ${blocoNota}

      ${blocoMapa}

      ${linha("Razão social", escapar(c.razaoSocial))}
      ${linha("CNPJ", c.cnpj ? escapar(c.cnpj.replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/, "$1.$2.$3/$4-$5")) : "")}
      ${linha("CNES", c.cnes)}
      ${linha("Telefone", c.telefone ? escapar(c.telefone) : "")}
      ${linha("E-mail", c.email ? `<a href="mailto:${escapar(c.email)}">${escapar(c.email)}</a>` : "")}
      ${linha("Atendimento", c.turno ? escapar(c.turno) : "")}

      <div class="bloco">
        <p class="bloco-titulo">Planos com contrato direto</p>
        <div class="tags">
          ${c.planos.map((p) => `<span class="tag tag-plano">${escapar(p)}</span>`).join("")}
        </div>
      </div>

      ${blocoEquipe}

      ${indiretos}

      <p class="nota-indireta">
        Informação declarada à ANS na competência de
        ${competenciaPorExtenso(META.competencia)}. Confirme com a operadora antes de agendar.
      </p>
    `;
    el.modal.hidden = false;
    miniMapa.mostrar(c);
  }

  function fecharModal() {
    el.modal.hidden = true;
    miniMapa.destruir();
  }

  [el.busca, el.plano, el.bairro, el.equipe, el.turno, el.ordenacao]
    .filter(Boolean)
    .forEach((campo) => campo.addEventListener("input", renderizar));

  el.limpar.addEventListener("click", () => {
    el.busca.value = "";
    el.plano.value = "";
    el.bairro.value = "";
    if (el.equipe) el.equipe.value = "";
    el.turno.value = "";
    el.ordenacao.value = "planos";
    renderizar();
  });

  el.grade.addEventListener("click", (e) => {
    const detalhes = e.target.closest(".btn-detalhes");
    if (detalhes) return abrirDetalhes(detalhes.dataset.cnes);

    const noMapa = e.target.closest(".link-mapa");
    if (noMapa) mapa.focar(noMapa.dataset.cnes);
  });

  // Os balões do Leaflet ficam fora da grade, então escutam no documento.
  document.addEventListener("click", (e) => {
    const botao = e.target.closest(".popup-detalhes");
    if (botao) abrirDetalhes(botao.dataset.cnes);
  });

  if (el.alternarMapa) el.alternarMapa.addEventListener("click", alternarMapa);

  el.modal.addEventListener("click", (e) => {
    if (e.target.hasAttribute("data-fechar")) fecharModal();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") fecharModal();
  });

  iniciar();
  mapa.iniciar();
  renderizar();
})();
