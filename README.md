# PsiCatálogo

Protótipo de catálogo de clínicas de psicologia e os planos de saúde aceitos por elas.
Site estático (HTML + CSS + JavaScript puro), sem dependências e sem etapa de build.

> **Atenção:** todos os dados são fictícios, criados apenas para validar a interface.

## Como rodar

Abrir `index.html` direto no navegador já funciona. Para servir via HTTP:

```bash
python3 -m http.server 5178
```

Depois acesse `http://localhost:5178`.

## Estrutura

```
index.html        estrutura da página
css/styles.css    estilos
js/data.js        dados simulados (clínicas, planos, abordagens)
js/app.js         filtros, ordenação, renderização dos cards e modal
```

## O que já funciona

- Busca por texto (nome, bairro, cidade, descrição, plano) — ignora acentos
- Filtros por plano de saúde, cidade, abordagem e modalidade (presencial/online)
- Ordenação por avaliação, preço e nome
- Destaque visual do plano selecionado nos cards
- Modal com dados completos da clínica

## Como adicionar uma clínica

Inclua um novo objeto no array `CLINICAS` em `js/data.js`, seguindo o mesmo formato dos
existentes. Os valores usados em `planos` e `abordagens` devem existir nos arrays
`PLANOS` e `ABORDAGENS` para aparecerem nos filtros.

## Próximos passos possíveis

- Trocar `js/data.js` por uma API/banco de dados
- Página individual por clínica (rota própria em vez de modal)
- Filtro por faixa de preço e por público atendido
- Formulário de agendamento
