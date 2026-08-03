(function () {
  "use strict";

  const el = {
    busca: document.getElementById("busca"),
    plano: document.getElementById("filtro-plano"),
    cidade: document.getElementById("filtro-cidade"),
    abordagem: document.getElementById("filtro-abordagem"),
    modalidade: document.getElementById("filtro-modalidade"),
    ordenacao: document.getElementById("ordenacao"),
    limpar: document.getElementById("limpar"),
    grade: document.getElementById("grade"),
    contador: document.getElementById("contador"),
    vazio: document.getElementById("vazio"),
    heroStats: document.getElementById("hero-stats"),
    modal: document.getElementById("modal"),
    modalConteudo: document.getElementById("modal-conteudo"),
  };

  const moeda = new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
    maximumFractionDigits: 0,
  });

  function preencherSelect(select, valores, rotuloTodos) {
    select.innerHTML =
      `<option value="">${rotuloTodos}</option>` +
      valores.map((v) => `<option value="${v}">${v}</option>`).join("");
  }

  function normalizar(texto) {
    return texto
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
  }

  function iniciarFiltros() {
    const cidades = [...new Set(CLINICAS.map((c) => `${c.cidade} — ${c.estado}`))].sort();
    preencherSelect(el.plano, PLANOS, "Todos os planos");
    preencherSelect(el.cidade, cidades, "Todas as cidades");
    preencherSelect(el.abordagem, ABORDAGENS, "Todas as abordagens");
  }

  function iniciarStats() {
    const totalPlanos = new Set(CLINICAS.flatMap((c) => c.planos)).size;
    const totalCidades = new Set(CLINICAS.map((c) => c.cidade)).size;
    const stats = [
      { valor: CLINICAS.length, rotulo: "clínicas cadastradas" },
      { valor: totalPlanos, rotulo: "convênios mapeados" },
      { valor: totalCidades, rotulo: "cidades atendidas" },
    ];
    el.heroStats.innerHTML = stats
      .map(
        (s) =>
          `<div class="hero-stat"><span>${s.valor}</span><small>${s.rotulo}</small></div>`
      )
      .join("");
  }

  function filtrar() {
    const termo = normalizar(el.busca.value.trim());
    const plano = el.plano.value;
    const cidade = el.cidade.value;
    const abordagem = el.abordagem.value;
    const modalidade = el.modalidade.value;

    let lista = CLINICAS.filter((c) => {
      if (plano && !c.planos.includes(plano)) return false;
      if (cidade && `${c.cidade} — ${c.estado}` !== cidade) return false;
      if (abordagem && !c.abordagens.includes(abordagem)) return false;
      if (modalidade && !c.modalidades.includes(modalidade)) return false;
      if (termo) {
        const alvo = normalizar(
          [c.nome, c.bairro, c.cidade, c.estado, c.descricao, c.planos.join(" ")].join(" ")
        );
        if (!alvo.includes(termo)) return false;
      }
      return true;
    });

    const ordem = el.ordenacao.value;
    lista.sort((a, b) => {
      if (ordem === "preco-asc") return a.precoParticular - b.precoParticular;
      if (ordem === "preco-desc") return b.precoParticular - a.precoParticular;
      if (ordem === "nome") return a.nome.localeCompare(b.nome, "pt-BR");
      return b.nota - a.nota;
    });

    return lista;
  }

  function cardHTML(c, planoSelecionado) {
    const planos = c.planos
      .map((p) => {
        const destaque = p === planoSelecionado ? " destaque" : "";
        return `<span class="tag tag-plano${destaque}">${p}</span>`;
      })
      .join("");

    const modalidades = c.modalidades
      .map((m) => `<span class="tag tag-modalidade">${m}</span>`)
      .join("");

    return `
      <article class="card">
        <div class="card-topo">
          <div>
            <h3>${c.nome}</h3>
            <p class="card-local">${c.bairro} · ${c.cidade}/${c.estado}</p>
          </div>
          <span class="nota">★ ${c.nota.toFixed(1)}</span>
        </div>
        <p class="card-desc">${c.descricao}</p>

        <div class="bloco">
          <p class="bloco-titulo">Planos aceitos</p>
          <div class="tags">${planos}</div>
        </div>

        <div class="bloco">
          <p class="bloco-titulo">Modalidade</p>
          <div class="tags">${modalidades}</div>
        </div>

        <div class="card-rodape">
          <div class="preco">
            <strong>${moeda.format(c.precoParticular)}</strong>
            <small>sessão particular</small>
          </div>
          <button class="btn-detalhes" type="button" data-id="${c.id}">Ver detalhes</button>
        </div>
      </article>
    `;
  }

  function renderizar() {
    const lista = filtrar();
    const planoSelecionado = el.plano.value;

    el.grade.innerHTML = lista.map((c) => cardHTML(c, planoSelecionado)).join("");
    el.vazio.hidden = lista.length > 0;

    const total = CLINICAS.length;
    el.contador.textContent =
      lista.length === total
        ? `Exibindo todas as ${total} clínicas`
        : `${lista.length} de ${total} clínicas encontradas`;
  }

  function abrirDetalhes(id) {
    const c = CLINICAS.find((x) => x.id === Number(id));
    if (!c) return;

    const linha = (rotulo, valor) =>
      `<div class="detalhe-linha"><strong>${rotulo}</strong><span>${valor}</span></div>`;

    el.modalConteudo.innerHTML = `
      <h2 id="modal-titulo">${c.nome}</h2>
      <p class="card-local">${c.endereco} · ${c.cidade}/${c.estado}</p>
      <p class="card-desc">${c.descricao}</p>
      ${linha("Avaliação", `★ ${c.nota.toFixed(1)} (${c.avaliacoes} avaliações)`)}
      ${linha("Telefone", c.telefone)}
      ${linha("E-mail", c.email)}
      ${linha("Modalidades", c.modalidades.join(", "))}
      ${linha("Público", c.publico.join(", "))}
      ${linha("Abordagens", c.abordagens.join(", "))}
      ${linha("Particular", `${moeda.format(c.precoParticular)} por sessão`)}
      <div class="bloco">
        <p class="bloco-titulo">Planos aceitos</p>
        <div class="tags">
          ${c.planos.map((p) => `<span class="tag tag-plano">${p}</span>`).join("")}
        </div>
      </div>
    `;
    el.modal.hidden = false;
  }

  function fecharModal() {
    el.modal.hidden = true;
  }

  // Eventos
  [el.busca, el.plano, el.cidade, el.abordagem, el.modalidade, el.ordenacao].forEach(
    (campo) => campo.addEventListener("input", renderizar)
  );

  el.limpar.addEventListener("click", () => {
    el.busca.value = "";
    el.plano.value = "";
    el.cidade.value = "";
    el.abordagem.value = "";
    el.modalidade.value = "";
    el.ordenacao.value = "nota";
    renderizar();
  });

  el.grade.addEventListener("click", (e) => {
    const botao = e.target.closest(".btn-detalhes");
    if (botao) abrirDetalhes(botao.dataset.id);
  });

  el.modal.addEventListener("click", (e) => {
    if (e.target.hasAttribute("data-fechar")) fecharModal();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") fecharModal();
  });

  iniciarFiltros();
  iniciarStats();
  renderizar();
})();
