# Product Features — KedGo!

> Visão do usuário final. Fonte da verdade do produto. Revisado com: ⚠ pendente (nenhum revisor do público-alvo ainda), em ⚠ pendente.
>
> Fontes desta versão: navegação real no app (tela de login, painel da viagem, abas, menu da conta, planos, indicação, notificações) com um usuário de teste e um roteiro de demonstração, mais leitura do código para o que não pôde ser aberto. Tudo que não foi visto funcionando está marcado com ⚠.

KedGo! ajuda grupos de viajantes (ou uma pessoa só) a planejar, organizar e acompanhar uma viagem em um só lugar: roteiro dia a dia, voos, hospedagens, gastos, documentos, agenda e conversa do grupo. Uma assistente de IA, a **KedIA**, pode montar o roteiro a partir de uma ideia.

## Personas

| Persona | Quem é | O que precisa |
| --- | --- | --- |
| **Organizador** | Quem cria a viagem e convida o grupo. Normalmente é quem paga a assinatura. | Montar o roteiro (sozinho ou com a KedIA), controlar gastos e voos do grupo, saber quem tem acesso e manter tudo atualizado. |
| **Viajante vinculado** | Pessoa convidada pelo organizador para uma viagem específica. Entra só com o e-mail cadastrado. | Ver o roteiro, os voos, a agenda e os gastos, conversar com o grupo e marcar o que já foi visitado. ⚠ Confirmar o que o viajante pode editar. |
| **Administrador do KedGo!** | Equipe do produto. | Acompanhar usuários, ler os feedbacks e criar cupons promocionais. |

## Mapa de navegação

- **Tela de entrada:** escolher o perfil (Organizador ou Viajante Vinculado) → entrar com Google ou e-mail e senha, ou criar conta de organizador.
- **Cabeçalho (sempre visível depois do login):**
  - nome da viagem ativa (troca de viagem);
  - Notificações e Alertas;
  - menu da conta (letra inicial do usuário).
- **Faixa do teste gratuito:** dias restantes e botão **Desbloquear KedGo Pro**.
- **Botão KedIA – Arquiteta de Roteiros** (na tela principal da viagem).
- **Abas da viagem:** Informações · Diário de Roteiros · Planilha de Custos · Cofre de Documentos · Agenda Unificada · Chat do Grupo · Configurações · Painel Admin.
- **Menu da conta:** Assinatura KedGo! Pro · Indique & Ganhe · Feedback dos Viajantes · Membros & Viajantes · Compartilhar Roteiro · Modo Escuro · Modo Offline · Chave Gemini AI · Sair da Conta.

## Features

### Entrar e criar conta

- **Persona:** Organizador e Viajante vinculado.
- **Objetivo:** acessar suas viagens com segurança.
- **Como chega:** primeira tela do app.
- **O que vê e faz:** dois perfis. O **Organizador** entra com Google ou com e-mail e senha, ou cria uma conta. O **Viajante Vinculado** digita só o e-mail e vê as viagens em que foi incluído. A tela avisa que o organizador precisa ter cadastrado esse e-mail. Há também um aviso para instalar o app no celular.
- **Resultado:** a pessoa cai direto na sua viagem. Quem ainda não tem viagem vê a tela de primeiro acesso (veja a próxima feature).
- **Experiência:** a sessão continua aberta ao recarregar a página. ⚠ Confirmar o fluxo de ativação da conta por e-mail e o de recuperação de senha, que não foram vistos.

### Criar a primeira viagem

- **Persona:** Organizador.
- **Objetivo:** começar uma viagem do zero.
- **Como chega:** automaticamente no primeiro acesso, sem viagens.
- **O que vê e faz:** uma saudação e duas opções: **Gerar com IA (Recomendado)** ou **Criar Manualmente**.
- **Resultado:** a viagem passa a existir e as abas ficam preenchíveis.
- **Criar Manualmente:** pede só o **nome da viagem** (ex.: "Eurotrip 2026") e o botão **Criar Roteiro Manualmente**. A viagem nasce com uma parada de exemplo ("Nova Parada"), datas provisórias e hotel "a definir"; destinos, voos e atividades são adicionados depois, no ritmo da pessoa.
- **Experiência:** logo após criar, a viagem vazia aparece como "Finalizado" e "Roteiro 100% Concluído" (0 de 0 atividades), o que confunde. ⚠ Confirmar com o público-alvo se isso deve aparecer assim.

### KedIA – Arquiteta de Roteiros

- **Persona:** Organizador.
- **Objetivo:** ter um roteiro pronto sem montar tudo à mão.
- **Como chega:** botão **KedIA – Arquiteta de Roteiros** na tela principal da viagem.
- **O que vê e faz:** descreve a viagem em texto livre (exemplo na tela: destino, número de dias, estilo, ritmo). Há quatro ideias prontas para clicar (Costa Croata, Paris e Roma, Tóquio e Quioto, Califórnia). Antes de montar, a KedIA faz perguntas rápidas sobre logística, orçamento e ritmo (**Iniciar Diagnóstico**).
- **Resultado:** um roteiro com cidades, dias e atividades, gastronomia e dicas. ⚠ Não foi gerado nenhum roteiro nesta revisão; o resultado final e a qualidade precisam ser avaliados.
- **Experiência:** o uso da IA tem cota. Existe o **Modo Econômico de IA** (em Configurações) e a opção de usar uma **chave Gemini própria** (menu da conta). ⚠ Confirmar os limites por plano.

### Painel da viagem (aba Informações)

- **Persona:** todos os viajantes.
- **Objetivo:** enxergar o resumo da viagem de uma vez.
- **Como chega:** aba **Informações**.
- **O que vê e faz:**
  - nome da viagem, cidades, datas e número de viajantes;
  - **Ver Diários de Bordo** e **Painel Financeiro** como atalhos;
  - **Resumo / Próxima Escala**;
  - **Compartilhar**;
  - progresso do roteiro ("0 / 80 atividades realizadas"), com a avaliação das cidades de 1 a 5 estrelas, uma nota por cidade;
  - custos unificados (investimento total e valor por viajante) com botão para ocultar valores;
  - status da viagem, voos confirmados e média das cidades;
  - **Informações de Voos**, **Cidades & Hospedagens** e **Rotas ao Vivo GPS**.
- **Resultado:** o grupo sabe o que já foi feito, quanto está custando e para onde vai.
- **Experiência:** os valores podem ser ocultados, útil para tirar print e postar. A tela traz a sugestão "Tire um print para postar e guardar de recordação! #MinhasViagens".

### Voos

- **Persona:** Organizador e viajantes.
- **Objetivo:** ter todos os voos do grupo em um só lugar.
- **Como chega:** aba **Informações**, seção **Informações de Voos**.
- **O que vê e faz:** cada trecho mostra companhia, número do voo, origem e destino, datas e horários, duração, portão e localizador. O status pode ser trocado: Confirmado, Check-in aberto, Em voo, Atrasado, Finalizado, Cancelado. Dá para **Adicionar Trecho**, **Editar Voo**, **Remover Trecho** e **Anexar Cartão** de embarque. O **Monitoramento Inteligente** (**Monitorar Voo**) usa IA para checar mudanças importantes de status.
- **Resultado:** o grupo acompanha cada trecho e os documentos de embarque.
- **Experiência:** ⚠ Não testei o monitoramento (depende de IA) nem o envio do cartão de embarque.

### Cidades, hospedagens e rotas

- **Persona:** Organizador e viajantes.
- **Objetivo:** saber onde o grupo fica em cada etapa e como chegar.
- **Como chega:** aba **Informações**, seção **Cidades & Hospedagens**.
- **O que vê e faz:** lista numerada de paradas, com datas e hospedagem. Em cada parada: **Roteiro**, **Editar**, **Google Maps** e **Como Chegar**. **Como Chegar** calcula a rota e mostra as direções em **Rotas ao Vivo GPS**.
- **Resultado:** o roteiro de cada cidade e a rota ficam a um clique.
- **Experiência:** ⚠ Confirmar se a rota ao vivo funciona sem permissão de localização.

### Diário de Roteiros (dia a dia)

- **Persona:** Organizador e viajantes.
- **Objetivo:** planejar e acompanhar cada dia da viagem.
- **Como chega:** aba **Diário de Roteiros**.
- **O que vê e faz:**
  - as cidades aparecem como abas, com o percentual de atividades concluídas;
  - é possível **Cadastrar Nova Cidade**, **Editar Cidade**, restaurar o padrão ou **Carregar Planilha** para importar o roteiro;
  - cada dia mostra título e número de atividades; dá para **Criar Dia Vazio**;
  - cada atividade tem **Marcar Visitado**, **Ver Maps**, **Site Oficial** (quando existe), **Editar** e **Remover**;
  - **Nova Atividade** e **Otimizar Rota** (reordena as atividades do dia);
  - filtros: **Todos Pontos**, **Não Visitados** e **Visitados**, para o dia selecionado ou o roteiro inteiro.
- **Resultado:** um roteiro vivo, em que o grupo marca o que já fez.
- **Experiência:** ⚠ A importação por planilha e o botão de restaurar não foram testados, e o texto "Opção B" do botão de planilha não é claro para quem usa.

### Planilha de Custos

- **Persona:** Organizador e viajantes.
- **Objetivo:** controlar quanto a viagem custa e quanto cada um deve.
- **Como chega:** aba **Planilha de Custos**.
- **O que vê e faz:** resumo financeiro do grupo, com alternância entre **BRL** e **USD** e cotação. Há gráficos de **Gastos por Categoria** e de **Custos Pessoais vs. Grupo**. A tabela de despesas permite **Adicionar Despesa**, editar, excluir, gerenciar **Categorias** e abrir o **link original** da reserva.
- **Resultado:** o grupo vê o total e a divisão por viajante.
- **Experiência:** ⚠ A regra de divisão entre viajantes e de que campo vem a cotação não ficou clara na tela.

### Cofre de Documentos

- **Persona:** Organizador e viajantes.
- **Objetivo:** guardar passaportes, e-tickets e outros documentos para usar mesmo sem internet.
- **Como chega:** aba **Cofre de Documentos**.
- **O que vê e faz:** busca por nome, filtros (**Todos**, **E-Tickets de Voo**, **Passaportes**, **Documentos Pessoais**, **Outros**), **Importar Documento**, **Acessar Offline** e **Excluir do cofre**. Há um bloco de **seguro-viagem** com **Cotar Ked Seguro Viagem** (parceiro) e **Importar Apólice para o Cofre**.
- **Resultado:** os documentos ficam disponíveis no aparelho, mesmo sem conexão.
- **Experiência:** a tela afirma que os arquivos ficam no próprio dispositivo. ⚠ Confirmar o que acontece ao trocar de aparelho e se há limite de tamanho.

### Agenda Unificada

- **Persona:** todos os viajantes.
- **Objetivo:** ver o mês inteiro da viagem em ordem cronológica.
- **Como chega:** aba **Agenda Unificada**.
- **O que vê e faz:** calendário do mês, com a cidade e a quantidade de atividades em cada dia. Dá para filtrar por cidade/parada e navegar com **Anterior**, **Próximo** e **Início da Viagem**.
- **Resultado:** uma visão rápida de onde o grupo estará em cada dia.
- **Experiência:** ⚠ Não abri o detalhe de um dia pela agenda.

### Chat do Grupo

- **Persona:** todos os viajantes.
- **Objetivo:** conversar sobre a viagem sem sair do app.
- **Como chega:** aba **Chat do Grupo**.
- **O que vê e faz:** mensagens para **Todos (Grupo)** ou privadas para um viajante. Há campo de texto, envio e botão de anexo.
- **Resultado:** o grupo conversa dentro do roteiro, com mensagens em tempo real. ⚠ Confirmar o recebimento em tempo real com dois usuários.
- **Experiência:** quando não há mensagens, a tela convida a começar. ⚠ Confirmar se mensagens privadas aparecem só para o destinatário.

### Notificações e Alertas

- **Persona:** todos os viajantes.
- **Objetivo:** ser avisado de mudanças e lembretes.
- **Como chega:** ícone de sino no cabeçalho.
- **O que vê e faz:** lista de alertas de voo e roteiro (mudança de portão, lembrete de reserva, confirmação de aluguel de carro), com **Simular** e **Limpar**.
- **Resultado:** o viajante vê avisos recentes.
- **Experiência:** ⚠ Os alertas vistos eram de exemplo. Confirmar se há alertas reais e se há aviso fora do app.

### Configurações da conta e do app

- **Persona:** Organizador e viajantes.
- **Objetivo:** cuidar da conta e levar o roteiro para fora do app.
- **Como chega:** aba **Configurações**.
- **O que vê e faz:**
  - dados da conta (e-mail, nome, cargo) e **Redefinir Senha**;
  - **Gerar PDF Consolidado** com roteiro, atividades, diários e finanças, para imprimir ou levar offline;
  - **Central de Feedback** (sugestões, erros, dúvidas, elogios) com **Enviar Feedback ou Sugestão**;
  - **Modo Econômico de IA**;
  - **Histórico de Acesso do Sistema** (quem acessou e se foi autorizado), indicado para administradores.
- **Resultado:** a pessoa mantém a conta e leva o roteiro em PDF.
- **Experiência:** o histórico de acesso aparece para um usuário comum nesta tela, mesmo dizendo ser exclusivo de administradores. ⚠ Confirmar se isso é esperado.

### Painel Admin da viagem

- **Persona:** Organizador (e administradores da viagem).
- **Objetivo:** gerenciar quem participa e auditar o que foi cadastrado.
- **Como chega:** aba **Painel Admin**.
- **O que vê e faz:** contagem de membros, despesas, destinos, voos e documentos, mais logs de auditoria e acessos. Há busca de membros, **Adicionar Usuário / Viajante**, **Editar dados e cargo** e **Excluir membro**. Ao adicionar alguém, a pessoa informa **nome completo**, **e-mail de acesso (opcional)** e o **cargo**: Administrador (acesso total), Organizador (coordenação), Viajante (participante, o padrão), Co-piloto (edição de roteiro), Finanças (gestão financeira) ou Colaborador (dicas e notas). Cada membro mostra quem o convidou.
- **Resultado:** quem é incluído passa a ter acesso à viagem.
- **Experiência:** ⚠ Confirmar o que cada cargo pode fazer, e se **Excluir** pode ser desfeito (a tela fala em restaurar).

### Convidar viajantes e compartilhar o roteiro

- **Persona:** Organizador.
- **Objetivo:** dar acesso ao grupo.
- **Como chega:** menu da conta → **Membros & Viajantes** e **Compartilhar Roteiro**; botão **Compartilhar** no painel.
- **O que vê e faz:** o botão **Compartilhar** do painel copia o link do roteiro e mostra a confirmação "Copiado!". A lista de membros e o cadastro de novos viajantes ficam na aba **Painel Admin**. ⚠ As entradas "Membros & Viajantes" e "Compartilhar Roteiro" do menu da conta não foram abertas; confirmar se levam ao mesmo lugar, e o que a pessoa que recebe o link enxerga.
- **Resultado:** a pessoa convidada entra pelo perfil Viajante Vinculado com o e-mail cadastrado.

### Planos, teste gratuito e pagamento

- **Persona:** Organizador.
- **Objetivo:** liberar os recursos completos do app.
- **Como chega:** faixa **Modo Teste Gratuito** → **Desbloquear KedGo Pro**, ou menu da conta → **Assinatura KedGo! Pro**.
- **O que vê e faz:** o teste gratuito dá 15 dias de acesso ilimitado. A tela **Planos & Acesso KedGo!** oferece:
  - **Passe Viagem:** R$ 29,90 por viagem, com +30 dias;
  - **KedGo Pro Anual:** R$ 79,90 por ano (cerca de R$ 6,65 por mês), marcado como mais popular, com viagens e leitura de recibos ilimitadas;
  - **Founders Pass:** R$ 149,90 uma vez, acesso vitalício, em lote limitado de 200 vagas, com contador de vagas restantes.
  - O campo **Código de indicação ou cupom** aplica desconto. Alguns cupons valem só para certos planos. O botão **Concluir Pagamento** leva à página de pagamento seguro da Stripe.
- **Resultado:** o plano escolhido libera os recursos pagos.
- **Experiência:** o botão mostra o valor do plano escolhido. ⚠ Falta confirmar o texto exato exibido quando o cupom não vale para o plano escolhido, e o que acontece após pagar. O pagamento real não foi exercitado (ambiente de teste).

### Indique & Ganhe

- **Persona:** Organizador.
- **Objetivo:** ganhar Pro de graça indicando amigos.
- **Como chega:** menu da conta → **Indique & Ganhe (Pro Grátis)**.
- **O que vê e faz:** seu código de convite pessoal, **Copiar**, **Enviar pelo WhatsApp** e envio por e-mail do amigo. A tela lista os convidados. Quando 10 amigos se cadastrarem e comprarem um plano, o organizador ganha Pro; os amigos ganham R$ 10,00 de desconto em qualquer plano.
- **Resultado:** indicações viram desconto para o amigo e benefício para quem indicou.
- **Experiência:** ⚠ Confirmar a recompensa exata e o prazo dela.

### Modo Escuro, Modo Offline e chave pessoal de IA

- **Persona:** todos.
- **Objetivo:** usar o app como preferir, mesmo sem internet.
- **Como chega:** menu da conta.
- **O que vê e faz:** **Modo Escuro**, **Modo Offline** e **Chave Gemini AI (Grátis)**, para usar a própria chave de IA.
- **Modo Offline:** ao ativar, aparece uma faixa avisando que o app opera offline e que passagens, bilhetes e cofre de documentos ficam disponíveis no aparelho, com o botão **Reconectar & Sincronizar** para voltar.
- **Chave Gemini AI:** a tela **Sua Chave Gemini AI** explica que o Google AI Studio tem cota mensal gratuita e que, com a chave própria, a pessoa usa a IA sem filas nem limite de cota. Há um campo para colar a chave, o link **Obter no Google** e o botão **Salvar no Navegador**. A chave fica só no navegador, nunca é gravada no banco, e só é enviada por conexão segura para gerar roteiros e ler recibos.
- **Resultado:** as preferências são aplicadas. ⚠ Confirmar o que acontece com a chave ao trocar de aparelho (precisa colar de novo) e o que o Modo Offline garante de fato sem internet.

### Feedback dos viajantes

- **Persona:** todos.
- **Objetivo:** dizer o que está bom ou ruim no produto.
- **Como chega:** menu da conta ou **Configurações** → **Enviar Feedback ou Sugestão**.
- **O que vê e faz:** a tela **Enviar Feedback** pede o tipo (**Sugestão**, **Erro / Bug**, **Dúvida**, **Elogio** ou **Outro**), uma nota de 1 a 5 estrelas para a experiência geral, um assunto e a **mensagem detalhada** (obrigatória; o botão só habilita depois de escrevê-la).
- **Resultado:** o time do KedGo! recebe e responde (Pendente, Em Análise, Resolvido). O envio não foi feito nesta revisão, para não gravar dados de teste.

### Painel Super Admin (equipe do KedGo!)

- **Persona:** Administrador do KedGo!.
- **Objetivo:** acompanhar o produto e promover o negócio.
- **Como chega:** botão no cabeçalho, visível só para a conta de administração do produto.
- **O que vê e faz:** quantidade de usuários e de contas Pro/vitalício, lista de usuários com busca por nome, e-mail ou código de convite, e feedbacks com busca, tipo e status. Os **Cupons Promocionais** podem ser criados (código, descrição, valor do desconto), pausados e reativados, e restritos a planos específicos (coluna **Válido para**).
- **Resultado:** campanhas com desconto, com controle de quais planos ele vale.
- **Experiência:** nesta revisão o botão não apareceu para um usuário com perfil de superadmin que não fosse a conta principal. ⚠ Confirmar se o acesso deve depender só do cargo ou de uma conta fixa.

## Pendências com o público-alvo

- ⚠ Confirmar com organizadores reais: o fluxo de criar a primeira viagem (IA e manual) e a qualidade do roteiro gerado pela KedIA.
- ⚠ Confirmar o que o **Viajante vinculado** pode editar (atividades, custos, voos) e o que só o organizador pode.
- ⚠ Confirmar os planos e valores (Passe, Anual, Founders), a regra de 15 dias de teste e a recompensa de Indique & Ganhe (10 compras).
- ⚠ Confirmar o que muda quando o plano expira e o que o Modo Offline realmente garante.
- ⚠ O texto "Carregar Planilha (Opção B)" e o histórico de acesso para usuários comuns pedem revisão de clareza.
- ⚠ Ainda não vistas: as entradas "Membros & Viajantes" e "Compartilhar Roteiro" do menu da conta, o envio real de feedback, a ativação de conta por e-mail e a recuperação de senha (dependem de e-mail, ausente no ambiente de teste).
