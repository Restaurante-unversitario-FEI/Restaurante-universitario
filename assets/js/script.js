let carrinho = [];
let totalCarrinho = 0;
let usuarioLogado = null;

// Carregar dados do usuário do localStorage
function carregarUsuario() {
    const usuarioSalvo = localStorage.getItem('usuarioLogado');
    if (usuarioSalvo) {
        usuarioLogado = JSON.parse(usuarioSalvo);
        atualizarInterfaceUsuario();
    }
}

// Salvar dados do usuário no localStorage
function salvarUsuario() {
    if (usuarioLogado) {
        localStorage.setItem('usuarioLogado', JSON.stringify(usuarioLogado));
    } else {
        localStorage.removeItem('usuarioLogado');
    }
}

function adicionarAoCarrinho(nomeItem, preco) {
    const itemExistente = carrinho.find(item => item.nome === nomeItem);
    
    if (itemExistente) {
        itemExistente.quantidade += 1;
    } else {
        carrinho.push({
            nome: nomeItem,
            preco: preco,
            quantidade: 1
        });
    }
    
    atualizarExibicaoCarrinho();
    mostrarFeedbackAdicaoCarrinho();
}

function removerDoCarrinho(nomeItem) {
    const indiceItem = carrinho.findIndex(item => item.nome === nomeItem);
    if (indiceItem > -1) {
        carrinho.splice(indiceItem, 1);
        atualizarExibicaoCarrinho();
    }
}

function atualizarQuantidade(nomeItem, mudanca) {
    const item = carrinho.find(item => item.nome === nomeItem);
    if (item) {
        item.quantidade += mudanca;
        if (item.quantidade <= 0) {
            removerDoCarrinho(nomeItem);
        } else {
            atualizarExibicaoCarrinho();
        }
    }
}

function atualizarExibicaoCarrinho() {
    const contadorCarrinho = document.getElementById('cart-count');
    const itensCarrinho = document.getElementById('cart-items');
    const elementoTotalCarrinho = document.getElementById('cart-total');
    const botaoFlutuante = document.getElementById('botao-carrinho-flutuante');
    
    const totalItens = carrinho.reduce((soma, item) => soma + item.quantidade, 0);
    contadorCarrinho.textContent = totalItens;
    
    totalCarrinho = carrinho.reduce((soma, item) => soma + (item.preco * item.quantidade), 0);
    elementoTotalCarrinho.textContent = totalCarrinho.toFixed(2).replace('.', ',');
    
    // Animar botão flutuante quando há itens
    if (totalItens > 0) {
        botaoFlutuante.classList.add('tem-itens');
    } else {
        botaoFlutuante.classList.remove('tem-itens');
    }
    
    if (carrinho.length === 0) {
        itensCarrinho.innerHTML = '<p class="empty-cart">Seu carrinho está vazio</p>';
    } else {
        itensCarrinho.innerHTML = carrinho.map(item => `
            <div class="cart-item">
                <div class="info-item-carrinho">
                    <h4>${item.nome}</h4>
                    <p>R$ ${item.preco.toFixed(2).replace('.', ',')}</p>
                </div>
                <div class="controles-item-carrinho">
                    <button onclick="atualizarQuantidade('${item.nome}', -1)">-</button>
                    <span>${item.quantidade}</span>
                    <button onclick="atualizarQuantidade('${item.nome}', 1)">+</button>
                    <button class="remove-item" onclick="removerDoCarrinho('${item.nome}')">🗑️</button>
                </div>
            </div>
        `).join('');
    }
}

function alternarCarrinho() {
    const painelCarrinho = document.getElementById('cart-panel');
    const sobreposicaoCarrinho = document.getElementById('cart-overlay');
    const botaoFlutuante = document.getElementById('botao-carrinho-flutuante');
    
    painelCarrinho.classList.toggle('ativo');
    sobreposicaoCarrinho.classList.toggle('ativo');
    
    // Esconder/mostrar botão flutuante quando carrinho abre/fecha
    if (painelCarrinho.classList.contains('ativo')) {
        botaoFlutuante.classList.add('carrinho-aberto');
    } else {
        botaoFlutuante.classList.remove('carrinho-aberto');
    }
}

function limparCarrinho() {
    if (carrinho.length > 0 && confirm('Tem certeza que deseja limpar o carrinho?')) {
        carrinho = [];
        atualizarExibicaoCarrinho();
    }
}

// Funções do Sistema de Usuário
function alternarModalUsuario() {
    const modal = document.getElementById('modal-usuario');
    modal.classList.toggle('ativo');
}

function alternarFormulario() {
    const login = document.getElementById('formulario-login');
    const cadastro = document.getElementById('formulario-cadastro');
    
    login.classList.toggle('formulario-ativo');
    login.classList.toggle('formulario-inativo');
    cadastro.classList.toggle('formulario-ativo');
    cadastro.classList.toggle('formulario-inativo');
}

function fazerLogin(event) {
    event.preventDefault();
    
    const email = document.getElementById('email-login').value;
    const senha = document.getElementById('senha-login').value;
    
    // Verificar se o usuário existe no localStorage
    const usuarios = JSON.parse(localStorage.getItem('usuarios') || '[]');
    const usuario = usuarios.find(u => u.email === email && u.senha === senha);
    
    if (usuario) {
        usuarioLogado = usuario;
        salvarUsuario();
        atualizarInterfaceUsuario();
        alternarModalUsuario();
        
        document.getElementById('form-login').reset();
        mostrarFeedback('✅ Login realizado com sucesso!', 'success');
    } else {
        mostrarFeedback('❌ Email ou senha incorretos!', 'error');
    }
}

function fazerCadastro(event) {
    event.preventDefault();
    
    const nome = document.getElementById('nome-cadastro').value;
    const email = document.getElementById('email-cadastro').value;
    const senha = document.getElementById('senha-cadastro').value;
    const confirmarSenha = document.getElementById('confirmar-senha').value;
    
    if (senha !== confirmarSenha) {
        mostrarFeedback('❌ As senhas não coincidem!', 'error');
        return;
    }
    
    // Verificar se o email já existe
    const usuarios = JSON.parse(localStorage.getItem('usuarios') || '[]');
    if (usuarios.find(u => u.email === email)) {
        mostrarFeedback('❌ Este email já está cadastrado!', 'error');
        return;
    }
    
    // Criar novo usuário
    const novoUsuario = { nome, email, senha };
    usuarios.push(novoUsuario);
    localStorage.setItem('usuarios', JSON.stringify(usuarios));
    
    usuarioLogado = novoUsuario;
    salvarUsuario();
    atualizarInterfaceUsuario();
    alternarModalUsuario();
    
    document.getElementById('form-cadastro').reset();
    mostrarFeedback('✅ Cadastro realizado com sucesso!', 'success');
}

function fazerLogout() {
    usuarioLogado = null;
    salvarUsuario();
    atualizarInterfaceUsuario();
    alternarModalUsuario();
    mostrarFeedback('✅ Logout realizado com sucesso!', 'success');
}

function atualizarInterfaceUsuario() {
    const botaoUsuario = document.getElementById('botao-usuario');
    const nomeUsuario = document.getElementById('nome-usuario');
    const perfilNome = document.getElementById('perfil-nome');
    const perfilEmail = document.getElementById('perfil-email');
    
    if (usuarioLogado) {
        nomeUsuario.textContent = usuarioLogado.nome.split(' ')[0]; // Primeiro nome
        perfilNome.textContent = usuarioLogado.nome;
        perfilEmail.textContent = usuarioLogado.email;
        
        // Mostrar perfil em vez dos formulários
        document.getElementById('formulario-login').className = 'formulario-inativo';
        document.getElementById('formulario-cadastro').className = 'formulario-inativo';
        document.getElementById('perfil-usuario').className = 'formulario-ativo';
    } else {
        nomeUsuario.textContent = 'Entrar';
        
        // Mostrar formulário de login
        document.getElementById('formulario-login').className = 'formulario-ativo';
        document.getElementById('formulario-cadastro').className = 'formulario-inativo';
        document.getElementById('perfil-usuario').className = 'formulario-inativo';
    }
}

function mostrarFeedback(mensagem, tipo) {
    const feedback = document.createElement('div');
    feedback.className = `feedback-adicao-carrinho ${tipo === 'error' ? 'feedback-erro' : ''}`;
    feedback.textContent = mensagem;
    document.body.appendChild(feedback);
    
    setTimeout(() => {
        feedback.remove();
    }, 3000);
}

function finalizarPedido() {
    if (carrinho.length === 0) {
        mostrarFeedback('❌ Seu carrinho está vazio!', 'error');
        return;
    }
    
    if (!usuarioLogado) {
        mostrarFeedback('❌ Você precisa estar logado para finalizar o pedido!', 'error');
        alternarModalUsuario();
        return;
    }
    
    const resumoPedido = carrinho.map(item => 
        `${item.quantidade}x ${item.nome} - R$ ${(item.preco * item.quantidade).toFixed(2).replace('.', ',')}`
    ).join('\n');
    
    const mensagem = `🎉 Pedido confirmado para ${usuarioLogado.nome}!\n\nItens:\n${resumoPedido}\n\nTotal: R$ ${totalCarrinho.toFixed(2).replace('.', ',')}\n\n📧 Confirmação enviada para: ${usuarioLogado.email}\n\nObrigado por escolher nosso restaurante!`;
    alert(mensagem);
    carrinho = [];
    atualizarExibicaoCarrinho();
    alternarCarrinho();
}

function mostrarFeedbackAdicaoCarrinho() {
    const feedback = document.createElement('div');
    feedback.className = 'feedback-adicao-carrinho';
    feedback.textContent = '✅ Item adicionado ao carrinho!';
    document.body.appendChild(feedback);
    
    setTimeout(() => {
        feedback.remove();
    }, 2000);
}

document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
        const painelCarrinho = document.getElementById('cart-panel');
        if (painelCarrinho.classList.contains('ativo')) {
            alternarCarrinho();
        }
    }
});

function rolarParaSecao(idSecao) {
    const secao = document.getElementById(idSecao);
    if (secao) {
        const alturaNavbar = document.querySelector('.barra-navegacao').offsetHeight;
        const topoSecao = secao.offsetTop - alturaNavbar - 20;
        
        // Fechar menu mobile se estiver aberto
        const menuNav = document.querySelector('.menu-navegacao');
        const botaoNav = document.querySelector('.alternador-navegacao');
        if (menuNav && menuNav.classList.contains('ativo')) {
            menuNav.classList.remove('ativo');
            botaoNav.classList.remove('ativo');
        }
        
        window.scrollTo({
            top: topoSecao,
            behavior: 'smooth'
        });

        atualizarLinkNavAtivo(idSecao);
    }
}

function alternarMenuMobile() {
    const menuNav = document.querySelector('.menu-navegacao');
    const botaoNav = document.querySelector('.alternador-navegacao');
    
    menuNav.classList.toggle('ativo');
    botaoNav.classList.toggle('ativo');
}
function atualizarLinkNavAtivo(idSecaoAtiva) {
    const linksNav = document.querySelectorAll('.link-navegacao');
    linksNav.forEach(link => {
        link.classList.remove('ativo');
        if (link.getAttribute('href') === `#${idSecaoAtiva}`) {
            link.classList.add('ativo');
        }
    });
}

function manipularRolagem() {
    const secoes = ['entradas', 'pratos-principais', 'acompanhamentos', 'sobremesas', 'bebidas', 'combos'];
    const alturaNavbar = document.querySelector('.barra-navegacao').offsetHeight;
    
    let secaoAtual = '';
    
    secoes.forEach(idSecao => {
        const secao = document.getElementById(idSecao);
        if (secao) {
            const topoSecao = secao.offsetTop - alturaNavbar - 100;
            const baseSecao = topoSecao + secao.offsetHeight;
            
            if (window.scrollY >= topoSecao && window.scrollY < baseSecao) {
                secaoAtual = idSecao;
            }
        }
    });
    
    if (secaoAtual) {
        atualizarLinkNavAtivo(secaoAtual);
    }
}

document.addEventListener('scroll', manipularRolagem);

document.addEventListener('click', function(e) {
    const menuNav = document.querySelector('.menu-navegacao');
    const botaoNav = document.querySelector('.alternador-navegacao');
    
    if (!menuNav.contains(e.target) && !botaoNav.contains(e.target)) {
        menuNav.classList.remove('ativo');
        botaoNav.classList.remove('ativo');
    }
});

document.addEventListener('DOMContentLoaded', function() {
    manipularRolagem();
    carregarUsuario(); // Carregar dados do usuário salvo
    
    // Adicionar eventos de navegação com fechamento do menu mobile
    const linksNav = document.querySelectorAll('.barra-navegacao a');
    linksNav.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const idSecao = link.getAttribute('href').substring(1);
            rolarParaSecao(idSecao);
        });
    });
});


