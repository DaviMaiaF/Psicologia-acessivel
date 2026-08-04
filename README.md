# PsiCatálogo

Catálogo de clínicas de psicologia do Distrito Federal e os planos de saúde que
atendem em cada uma. Site estático (HTML + CSS + JavaScript puro), sem dependências
e sem etapa de build.

Os dados são **oficiais e públicos**, montados a partir do cruzamento de duas fontes:

| Fonte | O que fornece |
|---|---|
| ANS — *Operadoras e prestadores não hospitalares* | Quais operadoras têm contrato ativo com cada estabelecimento |
| CNES — API de Dados Abertos do Ministério da Saúde | Endereço, bairro, telefone, e-mail, coordenadas e turno |

A chave de ligação entre as duas é o **código CNES** do estabelecimento.

## Como rodar

Abrir `index.html` direto no navegador funciona. Para servir via HTTP:

```bash
python3 -m http.server 5178
```

## Como atualizar os dados

```bash
node scripts/coletar-clinicas.js DF
```

Requer Node 18 ou superior (usa `fetch` e `zlib` nativos, sem pacotes externos).
O script regrava `js/dados-clinicas.js`, que deve ser commitado junto.

Trocando a sigla no final do comando, funciona para qualquer UF — mas o
reconhecimento de bairro (`REGIOES_DF`) é específico do Distrito Federal e
precisaria de uma lista equivalente para outros estados.

### O que o script faz

1. O arquivo da ANS tem ~1 GB, mas é um zip com **um CSV por UF** e o servidor
   aceita requisições parciais. O script lê o índice do zip e baixa só a fatia da
   UF pedida — no caso do DF, 5,7 MB em vez de 1 GB.
2. Descarta vínculos encerrados e planos odontológicos (não cobrem psicoterapia).
3. Seleciona estabelecimentos cujo nome indica psicologia ou saúde mental.
4. Mantém apenas quem tem **contrato direto** com alguma operadora.
5. Agrupa as operadoras por marca — a mesma empresa aparece na base sob vários
   registros e grafias.
6. Busca endereço e telefone de cada clínica na API do CNES.
7. Grava `js/dados-clinicas.js` com `META`, `PLANOS`, `BAIRROS` e `CLINICAS`.

## Estrutura

```
index.html                  estrutura da página
css/styles.css              estilos
js/dados-clinicas.js        GERADO — dados das clínicas
js/app.js                   filtros, ordenação, cards, modal e mapa
scripts/coletar-clinicas.js coleta e cruzamento das fontes oficiais
vendor/leaflet/             Leaflet 1.9.4 (biblioteca do mapa)
```

## Mapa

O mapa usa **Leaflet** com tiles do **OpenStreetMap**. A biblioteca está commitada
em `vendor/` em vez de vir de CDN, para o site não depender de terceiros em tempo
de execução e continuar funcionando por `file://`.

Não há chave de API nem custo — foi por isso que a escolha não recaiu sobre o
Google Maps, que exige chave e conta de faturamento. O botão "Ver no mapa" dentro
do modal continua abrindo o Google Maps, mas como um link externo comum.

São dois mapas:

- **O grande, no fim da página**, mostra todas as clínicas do resultado atual. Os
  marcadores acompanham os filtros: filtrar por plano ou região reenquadra o mapa.
- **Um pequeno dentro do modal**, centrado na clínica aberta, com link para traçar
  rota no Google Maps. Ele é criado ao abrir e destruído ao fechar — o Leaflet não
  aceita inicializar duas vezes no mesmo elemento.

Clínicas sem coordenada no CNES (hoje 24 das 175) continuam na lista, aparecem
contabilizadas na legenda do mapa grande e exibem um aviso no lugar do mapa pequeno.

Se o projeto passar a receber muito tráfego, vale rever o uso dos tiles públicos do
OpenStreetMap — a [política de uso](https://operations.osmfoundation.org/policies/tiles/)
é voltada a volumes modestos.

## Limitações conhecidas

São limitações das fontes, não do código — vale deixá-las visíveis na interface:

- **Nem a ANS nem o CNES registram a especialidade** do estabelecimento. A seleção
  é feita pelo nome, então clínicas com nome neutro ficam de fora.
- **Os dados têm alguns meses de defasagem** (a competência aparece no rodapé do site).
- **Contrato não é o mesmo que atendimento**. Um vínculo ativo na ANS não garante
  que a clínica esteja aceitando aquele plano hoje — daí o aviso para confirmar
  com a operadora.
- Contratos **indiretos** são contabilizados mas não listados como planos aceitos,
  porque em geral não valem no atendimento ao beneficiário.

## Próximos passos possíveis

- Página individual por clínica, em vez de modal
- Formulário para as próprias clínicas corrigirem ou complementarem os dados
- Estender para outras UFs
