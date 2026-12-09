# Ogawa Jiu-Jitsu: app de presença (versão 1.3)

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
