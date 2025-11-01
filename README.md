RU • FEI – Sistema do Restaurante Universitário
📌 Visão Geral

O RU • FEI é um sistema web desenvolvido para gerenciar o Restaurante Universitário da FEI, oferecendo uma experiência moderna e interativa inspirada em aplicativos de delivery (como iFood).

O projeto permite que alunos, funcionários e administradores acessem o restaurante de forma digital, visualizando o cardápio, fazendo pedidos online, reservando mesas, avaliando pratos e gerenciando estoque e relatórios — tudo em uma única plataforma intuitiva.

🚀 Tecnologias Utilizadas
Categoria	Tecnologias
Front-end	HTML5, CSS3, JavaScript (puro)
Armazenamento local	LocalStorage (simulação de banco de dados)
Design & UI	CSS moderno inspirado em apps de delivery (gradientes amarelo/laranja, layout responsivo)
Exportação de dados	CSV / PDF nativo via navegador
Execução	Compatível com qualquer navegador moderno (sem dependências externas)
⚙️ Funcionalidades Principais (RF1–RF13)
Código	Funcionalidade	Descrição
RF1	Cadastro e Login	Usuários podem se cadastrar e acessar o sistema com CPF e senha. Suporte a recuperação de senha via e-mail institucional.
RF2	Cardápio em tempo real	Cardápio diário e semanal (segunda a sexta), com atualização instantânea feita pelos funcionários.
RF3	Pedidos online	Alunos escolhem pratos, definem quantidades e fazem o pedido online.
RF4	Acompanhamento de pedido	Status dinâmico: Pendente → Em preparo → Pronto → Entregue. Funcionário atualiza, aluno acompanha.
RF5	Controle de estoque	Registro e atualização de insumos; baixa automática ao entregar pedidos.
RF6	Notificações	Alertas sobre status de pedidos, cardápio e mensagens do RU.
RF7	Reservas de mesas	Usuários podem reservar mesa, informar número de pessoas e visualizar mapa de ocupação em tempo real.
RF8	Relatórios gerenciais	Administrador visualiza métricas de vendas, pratos mais pedidos e relatórios exportáveis (CSV e PDF).
RF9	Permissões e acesso	Perfis distintos: Aluno, Funcionário, Administrador, cada um com suas telas e permissões.
RF10	Avaliação e feedback	Alunos avaliam pratos (1–5 estrelas). Médias são atualizadas em tempo real no cardápio.
RF11	Pagamentos simulados	Seleção de forma de pagamento (PIX, cartão, boleto) com confirmação ou cancelamento e mensagem de status.
RF12	Histórico de pedidos	Consulta de pedidos anteriores com código, data, valor e status.
RF13	Alertas automáticos	Sistema alerta funcionários sobre validade de insumos e estoque mínimo.
🧩 Perfis e Permissões
Perfil	Acessos e Funções
Aluno	Visualiza cardápio, faz pedidos, reservas e avaliações, acompanha status e histórico.
Funcionário	Atualiza cardápio, gerencia pedidos e estoque, visualiza alertas.
Administrador	Acesso total — gerencia usuários, gera relatórios e estatísticas.
