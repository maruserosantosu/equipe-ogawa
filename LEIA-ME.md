# Ogawa Jiu-Jitsu: app de presença (versão 1.15)

App web para celular, com tema preto. A câmera fica ao vivo e lê o QR do cartão do aluno. Tem cronômetro de aula e de rola com sino. Funciona sem internet depois de instalado.

## Arquivos (11 arquivos)

index.html · style.css · app.js · qrcode.js · jsQR.js · sw.js · manifest.webmanifest · icon-180.png · icon-192.png · icon-512.png · LEIA-ME.md

## Publicar no GitHub (igual ao Yomitori)

1. Crie o repositório **equipe-ogawa** (ou use o que já criou).
2. **Add file → Upload files**, coloque todos os arquivos e clique em **Commit changes**.
3. **Settings → Pages**: Branch **main**, pasta **/ (root)**, **Save**.
4. Em 1–2 minutos: `https://maruserosantosu.github.io/equipe-ogawa/`

## Instalar no celular

- **iPhone:** abra no **Safari** → Compartilhar → **Adicionar à Tela de Início**.
- **Android:** abra no **Chrome** → menu ⋮ → **Instalar app**.
- Na primeira leitura, permita a câmera.

## Lista de ideias (para não esquecer)

Feito:
- [x] Sinais diferentes de começo e fim do round, para quem não enxerga (v1.3)
- [x] Foto do aluno, reduzida para cerca de 25 KB (v1.4)
- [x] Data de nascimento, com a idade calculada sozinha (v1.4)
- [x] Sinais no padrão dos cronômetros de luta: contagem 3-2-1, sino no começo e buzina de judô no fim (v1.5)
- [x] Escolha dos sons na aba Tempo: rola (começo e fim) e aula, mais calma (v1.6)
- [x] Lista de alunos por Nome, por Faixa (mais novos primeiro) e por Dojo (v1.7)
- [x] Cadastro mais simples: primeiros passos, dojos em etiquetas, categoria automática pela idade (v1.7)
- [x] Aviso de aniversário e contato de emergência (v1.8)
- [x] Cuidados no treino (opcional, só com autorização dos pais) (v1.9)
- [x] Dados pessoais só para quem tem contato com o aluno (v1.10)
- [ ] Na versão 2: a mesma regra garantida pelo Firebase (hoje é só na tela); incluir o campo de autorização na ficha de matrícula
- [ ] Completar a lista de dojos da equipe (hoje: Handa, Toyohashi, Shizuoka)
- [ ] Testar as 3 opções de música (abaixar, tocar junto, parar) com Spotify ou YouTube e a caixinha Bluetooth
- [ ] Testar os sons no tatame com a caixinha e escolher os definitivos

A fazer na versão 2 (dados na nuvem, Firebase):
- [x] Projeto de teste ogawa-teste criado e ligado ao app (página /v2 com login e teste de conexão)
- [x] Teste de conexão funcionou no iPhone (gravou e leu em Tóquio) em 10/12/2026
- [x] Teste de acesso com duas contas: professor bloqueado, suporte com tudo (11/12/2026)
- [x] Versão 2 completa em /v2: todas as telas da versão 1 com login; alunos, presenças, particulares, campeonatos e mural na nuvem (11/12/2026)
- [x] Testar a v2 em dois aparelhos: cadastrado no iPhone, presença no Mac, apareceu nos dois (11/12/2026)
- [x] Cada pessoa pode mudar o próprio nome em Ajustes → Sua conta (v2)
- [x] Ficha em duas partes na v2: básico (todos os aprovados) e dados pessoais (direção, professores do dojo do aluno e quem registrou presença dele), protegidos pelas regras do banco (11/12/2026)
- [ ] Publicar as regras novas e testar a proteção com as duas contas
- [ ] Login de cada professor e dados compartilhados entre os dojos
- [ ] Separar cada academia (para poder oferecer a outras equipes no futuro)
- [ ] Permissões: direção, professor e celular só de leitura
- [x] Página /v2 com entrar, pedir acesso, esqueci a senha, aprovação e papéis (10/12/2026, teste)
- [ ] Acesso por login (proposta de 10/12/2026):
  - Cada pessoa cria a própria conta (e-mail e senha que só ela sabe). Ninguém passa senha para ninguém.
  - O professor pede acesso e fica "aguardando aprovação".
  - A direção (Gustavo ou Cris) aprova no app e escolhe o papel e os dojos.
  - Papéis: Direção (Gustavo), Administrativo (Cris), Suporte técnico (Maru), Professor e Celular da recepção.
  - "Esqueci a senha" por e-mail, sem depender do Gustavo.
  - Remover professor ou bloquear um celular perdido com um toque.
- [ ] Funcionar sem internet e enviar depois
- [ ] Importar a cópia (backup) da versão 1
- [ ] Presença sem cartão (buscar pelo nome ou pela foto)
- [ ] Histórico de graduações (data de cada grau e quem deu)
- [ ] Registro de quem mudou o quê
- [ ] Campo "Nº do cartão", para usar cartões já impressos

Depois da versão 2 (fase 3, ideia):
- [ ] Página para o aluno e os pais acompanharem: presença, progresso do grau, comentário do professor
- [ ] Recados entre a família e o professor (decidir antes quem responde e em quanto tempo)
- [ ] Cartão das crianças de baixo custo: papel plastificado em porta-crachá ou chaveiro de resina

Projeto oficial (antes do primeiro aluno de verdade):
- [ ] Confirmar com o Gustavo quem cuida da parte administrativa (provavelmente a Cris, mãe dele)
- [ ] Criar o Gmail da academia: senha com a Cris, recuperação no celular dela
- [ ] Criar o projeto Firebase oficial: Cris (conta da academia) e Maru como Proprietários; Maru faz o suporte técnico
- [ ] O código continua no GitHub do Maru; os dados ficam no projeto da equipe
- [ ] Ficha de matrícula com autorização dos pais para dados e foto
- [ ] Travar a chave do Firebase para funcionar só no site do app
- [ ] Fazer um PDF explicativo para a Cris com todos esses pontos

Para testar ou decidir:
- [ ] Testar no iPhone de verdade e com o cartão impresso
- [ ] Testar os sinais na caixinha Bluetooth com música tocando
- [ ] Conversar com o Gustavo sobre quem é dono do app
- [ ] Ver a regra de trabalho extra (副業) da Meidou

## Novidades da versão 1.15

- Cronômetro em tela cheia com o celular deitado: números bem grandes e botões embaixo.
- O app deixou de ficar preso na posição em pé.
- No iPhone, o bloqueio de rotação precisa estar desligado.

## Novidades da versão 1.14

- Tempo → "Se tiver música tocando (Spotify, YouTube…)", com três opções:
  - Abaixar a música no sinal (em teste): a música baixa só durante o sinal e depois volta.
  - Tocar junto: a música continua igual, e o sinal toca por cima.
  - Parar a música no sinal: o som do app manda e toca até no modo silencioso.
- Nas duas primeiras opções, o modo silencioso do iPhone precisa estar desligado.
- No iPhone, o resultado depende da versão do sistema. Testar as três com a caixinha.

## Novidades da versão 1.13

- Som do cronômetro mais confiável no iPhone e no Bluetooth.
  - O app ativa o som como "mídia", para tocar mesmo com o modo silencioso.
  - Se o celular pausar o som (outro app, ligação, troca do Bluetooth), o app tenta religar antes de cada sinal.
  - Se o som estiver bloqueado, o botão "Testar" avisa na tela.

## Versão 2 (teste, em /v2)

- Mesmas telas da versão 1, com login.
- Os dados ficam na nuvem (Firebase, Tóquio) e aparecem em todos os celulares aprovados.
- Presenças agrupadas por mês, para gastar menos do plano grátis.
- Ficha do aluno em duas partes: `alunos` (nome, foto, faixa, dojo) e `privados` (telefones, nascimento, emergência, cuidados, pagamento). Quem registra a presença de um aluno de outro dojo entra na lista de acesso dele, e isso fica gravado.
- Ajustes: "Sua conta", "Pedidos de acesso" e "Equipe com acesso".
- "Importar cópia" leva para a nuvem os dados de uma cópia da versão 1.
- O arquivo v2/index.html é montado a partir do index.html da versão 1: `python3 tools/montar_v2.py`.

## Novidades da versão 1.11

- Computador e tablet deitado: o app aproveita a tela larga.
  - Painel em 2 colunas (3 em telas muito grandes).
  - Lista de alunos em 2 colunas.
- Telas de formulário (Ler, Tempo, Ajustes) ficam centralizadas, na largura confortável.

## Novidades da versão 1.10

- Dados pessoais protegidos: telefones, emergência, idade, aniversário e cuidados no treino.
- Quem vê: a direção, o professor responsável e quem já deu aula para o aluno nos últimos 12 meses. Conta a presença registrada por ele ou uma aula particular.
- Os outros veem só o básico: foto, nome, faixa, graus, dojo e treinos.
- Quando um professor lê o cartão de um visitante, isso já conta como contato. Os cuidados no treino aparecem na hora da leitura.
- Atenção: nesta versão os dados ficam no celular, então a proteção é só na tela. A proteção de verdade vem na versão 2, com login.

## Novidades da versão 1.9

- Cuidados no treino (opcional): o que o professor precisa fazer com o aluno, combinado com os pais. Exemplos: asma, sensibilidade a barulho, atenção extra.
- Só é salvo se marcar "Os pais (ou o aluno adulto) autorizaram". O app guarda a data da autorização.
- Aparece em destaque amarelo na leitura do cartão e na ficha, com ⚠️ na lista de alunos e em "Na aula agora".
- A ideia é escrever a orientação prática, não o diagnóstico.

## Novidades da versão 1.8

- Aniversários:
  - No Painel, os avisos mostram quem faz aniversário hoje e nos próximos 7 dias.
  - Na leitura do cartão e na ficha aparece "🎂 Hoje é aniversário! X anos".
  - Na lista de alunos aparece a etiqueta "🎂 Hoje".
  - Na ficha aparece a data do aniversário.
- Contato de emergência: nome e parentesco, e telefone. Aparece em destaque na ficha, com o botão "Ligar para emergência". Fica visível para qualquer professor, porque o aluno pode estar treinando em outro dojo.

## Novidades da versão 1.7

- Alunos: três jeitos de ver a lista.
  - Nome: em ordem alfabética.
  - Faixa: separados por faixa, crianças e adultos, com os mais novos primeiro.
  - Dojo: separados pelo dojo onde treinam.
- Cadastro mais simples:
  - Quadro "Primeiros passos" (1. dojos, 2. você, 3. primeiro aluno).
  - Ajustes começa pelos dojos, mostrados em etiquetas com o número de alunos. Tem o botão "Usar a lista da equipe Ogawa" (Handa, Toyohashi, Shizuoka).
  - Novo aluno: só o essencial na tela (foto, nome, nascimento, dojo, faixa, graus, contato). Pagamento, professor e categoria ficam em "Mais detalhes".
  - A categoria é escolhida sozinha pela idade: até 15 anos é Criança, 16 ou mais é Adulto.
- Os dados de exemplo agora usam Handa, Toyohashi e Shizuoka.

## Novidades da versão 1.6

- Aba Tempo → Sons: o professor escolhe e ouve (▶) cada som.
  - Rola, começo: Sino de ringue, Apito do juiz ou Bipe longo agudo.
  - Rola, fim: Buzina de judô, Gongo grave ou Buzina dupla.
  - Aula (exercícios e posições), mais calmos: Carrilhão, Tigela ou Marimba, com som de começo e de fim.
- Na aula, a troca de etapa toca o som de fim e, logo depois, o de começo. A etapa "Rola" usa os sons do rola.
- A escolha fica salva no celular.

## Novidades da versão 1.5

- Ao iniciar um round ou uma aula: contagem 3-2-1 com bipes agudos e o número grande na tela. Depois o sino de ringue (3 batidas) e o tempo começa.
- No fim: buzina contínua, no estilo do placar de judô.
- Os sons são gerados pelo próprio app, recriados a partir das características dos cronômetros de luta (não são cópias de gravações).
- Durante a contagem, o botão vira "Cancelar".

## Novidades da versão 1.4

- Foto do aluno (cabeça e ombros). O app corta, reduz para 300×375 pixels e guarda uns 25 KB. A localização (GPS) da foto original é apagada.
- A foto aparece grande quando o cartão é lido, na ficha do aluno e pequena na lista.
- Data de nascimento: a idade aparece sozinha.
- Quando o aluno é de outro dojo, aparece "Visitante de …".
- Aviso: nesta versão as fotos ficam só no celular (cabem umas 100 a 150).

## Novidades da versão 1.3

- Cronômetro com sinais diferentes no começo e no fim, pensados para quem não enxerga:
  - Começo: 3 bipes agudos e curtos, subindo.
  - Fim: buzina longa e grave, depois o sino.
  - Aviso dos 30 segundos finais mais forte.
- Pausar e continuar não toca sinal de começo.
- A tela pisca verde ("COMEÇA!") e vermelho ("ACABOU!").
- Botão "Testar os sinais".

## Novidades da versão 1.2

- **Painel → Avisos:** pronto para o grau, hora de trocar de faixa (4 graus) e aluno sem treinar, com botão de contato.
- **Painel → Presenças por semana:** gráfico das últimas 12 semanas, de todos os dojos ou de um só.
- **Painel → Comparação dos anos:** treinos, alunos ativos, alunos novos e medalhas, de 1º de janeiro até hoje em cada ano, e a variação de cada dojo.
- **Painel → Alerta de crise (só administrador):** dojo com queda forte nos treinos ou muitas famílias com pagamento pendente ou sumidas. Mostra as famílias para o professor conversar.
- **Bolsas:** no cadastro, "Bolsista" pede desde quando, até quando e o motivo (só a direção vê). O painel mostra se o bolsista continua treinando.
- **Campeonatos:** Alunos → "+ Resultado de campeonato". A ficha mostra as medalhas, e o painel mostra as medalhas por dojo.
- **Mural (aba nova):** avisos, seminários e treinos de professores, com "Li" e "Vou participar". Nesta versão fica no celular e passa para os outros pela cópia.
- **Ajustes → Demonstração:** carrega uns 56 alunos de exemplo (nº 9001 em diante) com 3 anos de dados, para mostrar os gráficos cheios. "Apagar dados de exemplo" tira só eles.
- Aluno sem treinar há mais de 180 dias passa a contar como **inativo** e sai da lista de sumidos.

## Preparar a demonstração

1. **Ajustes → Este celular:** seu nome, o dojo e "Administrador". Toque em **Salvar**.
2. **Ajustes → Equipe:** nome da equipe, **logo** (imagem do logo da Ogawa), dojos e professores credenciados (ex.: Marcelo, Gustavo). Toque em **Salvar equipe**.
3. **Alunos → + Novo aluno:** cadastre as 5 pessoas.
4. **Alunos → Imprimir cartões → Montar folha A4 → Imprimir**. Recorte e, se possível, plastifique.
5. Teste a leitura de cada cartão uma vez antes do dia. Depois, apague esses treinos de teste na ficha de cada aluno (botão "Apagar" no histórico).
6. Em **Tempo**, ajuste os minutos da aula e teste o sino com o volume no máximo.

## Dicas importantes

- **iPhone:** trave a rotação da tela pela Central de Controle. O app continua lendo mesmo se a tela girar, mas travada fica mais confortável.
- Os dados ficam **só neste celular**. Faça uma cópia toda semana: Ajustes → Exportar cópia.
- Cadastre os alunos em **um celular só** e passe a cópia para os outros (Importar cópia).
- A **aula particular** só pode ser registrada por professor credenciado. Se a aprovação estiver ligada, ela só conta como treino depois que **outro** administrador aprovar no Painel.

## Atualizar o app

Suba os arquivos novos no mesmo repositório. Se o celular mostrar a versão antiga, feche o app e abra de novo.

### 1.17 — Idade em destaque e categoria de competição
- Ficha do aluno: **idade grande** logo abaixo do nome.
- Categoria por idade (Pré-Mirim, Mirim, Infantil, Infanto-Juvenil, Juvenil, Adulto, Master 1–7), pela idade que o aluno faz no ano.
- Novos campos **Sexo** e **Peso (kg)**, com data da pesagem. Ficam na parte privada (só gestor e professores com contato).
- Categoria de peso (com kimono) para juvenil, adulto e master. Crianças: ver a tabela de cada campeonato.
- É estimativa: sempre conferir a tabela do evento.

### 1.16 — Carteirinhas mais fáceis e baratas
- Imprimir cartões: **10 por folha A4** (antes eram 8).
- Lista para **escolher quais alunos** (marcar 1, alguns ou todos), com contagem de cartões e folhas.
- Cada aluno mostra **"novo" ou "2ª via, 3ª via…"**; botão "Já imprimi" soma a via.
- Opção "Mostrar só quem ainda não tem cartão".
- Estilo **Econômico** (fundo branco, pouca tinta) ou Escuro; opção de mostrar o primeiro nome.
- Botão "Imprimir ou salvar em PDF" (para imprimir em loja de conveniência / ネットプリント).
