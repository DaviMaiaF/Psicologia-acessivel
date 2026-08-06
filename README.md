# PsiCatálogo

Catálogo de clínicas de psicologia do Distrito Federal e os planos de saúde que
atendem em cada uma. Site estático (HTML + CSS + JavaScript puro), sem dependências
e sem etapa de build.

Os dados são **oficiais e públicos**, montados a partir do cruzamento de duas fontes:

| Fonte | O que fornece |
|---|---|
| ANS — *Operadoras e prestadores não hospitalares* | Quais operadoras têm contrato ativo com cada estabelecimento |
| CNES — API de Dados Abertos do Ministério da Saúde | Endereço, bairro, telefone, e-mail, coordenadas e turno |
| CNES — consulta pública de estabelecimentos | Quadro de profissionais: quais profissões atendem em cada clínica |
| Google — Places API (New) | Nota média e número de avaliações do estabelecimento |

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

## Equipe de cada clínica

O card mostra quais profissões estão cadastradas na clínica — psicólogo,
fonoaudiólogo, terapeuta ocupacional, psicopedagogo, psiquiatra e assim por diante.
É o que mais perto se chega, em fonte pública, da pergunta "quem participa de uma
avaliação neuropsicológica aqui".

```bash
node scripts/coletar-equipes.js
```

Sem chave e sem custo. O `--limite=N` consulta só as N primeiras clínicas.

A fonte é o serviço que alimenta a
[consulta pública do CNES](https://cnes.datasus.gov.br/pages/estabelecimentos/consulta.jsp)
(`/services/estabelecimentos-profissionais/{código}`). O quadro de profissionais
**não** está na API de Dados Abertos, então esse endpoint não tem contrato de
estabilidade e pode mudar sem aviso — se a coleta começar a falhar, é o primeiro
lugar para olhar. O código usado na consulta é município + CNES (13 dígitos);
`coletar-clinicas.js` passou a gravá-lo em cada clínica, e para catálogos gerados
antes disso o script descobre o código na API de Dados Abertos.

**Dados pessoais não são gravados.** A resposta do CNES traz nome e CNS de cada
profissional; o script agrega por profissão e escreve apenas contagens. O
identificador só é usado em memória, para não contar duas vezes quem tem mais de
um vínculo na mesma clínica.

Só entram profissões da assistência à saúde (famílias de CBO `22`, `251` e `2394`).
Recepção, administração, limpeza e manutenção ficam de fora: são dezenas de
vínculos que não dizem nada sobre o atendimento. A tabela `PROFISSOES_CBO`, no
alto do script, traduz o código CBO para o nome que aparece na tela — um CBO de
saúde fora dela entra com a descrição crua do CNES e é listado no fim da execução,
para ser incluído depois.

### "Equipe multiprofissional"

O selo amarelo marca a clínica que tem **psicólogo no quadro mais ao menos um**
entre fonoaudiólogo, terapeuta ocupacional, psicopedagogo, neuropsicopedagogo,
neurologista ou psiquiatra — a composição típica de uma avaliação neuropsicológica
(hoje, 38 das 175 clínicas).

É uma inferência sobre a **composição do quadro**, não uma lista de serviços:
nenhuma base pública registra o que a clínica vende nem o que está incluído em cada
pacote de avaliação. Por isso o rótulo fala de equipe, nunca de serviço oferecido,
e o modal repete que o preço e o conteúdo do pacote precisam ser perguntados à
clínica. Se algum dia a interface passar a dizer "faz avaliação neuropsicológica",
estará afirmando mais do que a fonte permite.

## Avaliações do Google

A nota que aparece no card vem do Google — o mesmo número exibido no Google Maps.
Ela fica num arquivo separado, gerado por um segundo script:

```bash
GOOGLE_MAPS_API_KEY=sua_chave node scripts/coletar-avaliacoes.js
```

A chave precisa ter a **Places API (New)** habilitada, numa conta com faturamento
ativo (o Text Search é cobrado por requisição; 175 clínicas = 175 requisições).
Opções: `--limite=N` consulta só as N primeiras, para testar a chave sem rodar o
catálogo inteiro; `--forcar` reconsulta também as que já têm nota.

Sem a coleta, o site funciona igual — os cards apenas não mostram nota.

### Modo demonstração

Para trabalhar na interface antes de ter a chave:

```bash
node scripts/coletar-avaliacoes.js --demo
```

Inventa notas para todas as clínicas, sem chamar o Google. O arquivo sai marcado
com `simulado: true`, e nesse estado o site mostra uma faixa vermelha avisando que
as notas não são reais, troca os rótulos ("nota simulada" no lugar de "no Google")
e registra o aviso em "Sobre os dados". **Não commite nem publique assim** — para
substituir pelos dados reais, rode com a chave e `--forcar`.

**Como o script evita atribuir a nota errada:** ele busca por nome + endereço,
com viés para as coordenadas do CNES, e só aceita o resultado quando a distância
e a semelhança de nome batem (mesmo prédio com nome parecido, ou nome quase
idêntico quando não há coordenada). Sem correspondência confiável, grava `null` —
nota errada num site de saúde é pior do que nota nenhuma. O campo `nomeGoogle`
fica no arquivo justamente para permitir auditar as correspondências.

Os termos do Google exigem exibir a nota com atribuição e link para o Google Maps
(o modal traz os dois) e não permitem guardar os dados por mais de 30 dias — na
prática, o script precisa ser reexecutado antes de cada publicação.

## Estrutura

```
index.html                    estrutura da página
css/styles.css                estilos
js/dados-clinicas.js          GERADO — dados das clínicas
js/dados-avaliacoes.js        GERADO — notas do Google por código CNES
js/dados-equipes.js           GERADO — profissões por código CNES
js/app.js                     filtros, ordenação, cards, modal e mapa
scripts/coletar-clinicas.js   coleta e cruzamento das fontes oficiais
scripts/coletar-avaliacoes.js busca as notas do Google
scripts/coletar-equipes.js    busca o quadro de profissionais no CNES
vendor/leaflet/               Leaflet 1.9.4 (biblioteca do mapa)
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
- **O quadro de profissionais do CNES é incompleto**: 69 das 175 clínicas não
  declararam ninguém. Card e modal dizem "sem quadro no CNES", e o filtro de equipe
  as deixa de fora — não ter cadastro não é o mesmo que não ter o profissional, mas
  afirmar que tem seria pior. O cadastro também não distingue quem atende de quem
  só consta no vínculo.
- **Nenhuma fonte pública diz o que a clínica oferece**: não há registro de
  serviços, pacotes de avaliação, preços ou tempo de espera. O selo de equipe
  multiprofissional é o que dá para inferir, e só isso.
- **Nem toda clínica tem ficha no Google**, e algumas têm nota com pouquíssimas
  avaliações. A ordenação "melhor avaliadas" usa a nota crua, então 5,0 com uma
  avaliação fica à frente de 4,9 com duzentas.
- Contratos **indiretos** são contabilizados mas não listados como planos aceitos,
  porque em geral não valem no atendimento ao beneficiário.

## Próximos passos possíveis

- Página individual por clínica, em vez de modal
- Formulário para as próprias clínicas corrigirem ou complementarem os dados
- Estender para outras UFs
