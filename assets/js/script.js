let carrinho = [];
let totalCarrinho = 0;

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
    const totalItens = carrinho.reduce((soma, item) => soma + item.quantidade, 0);
    contadorCarrinho.textContent = totalItens;
    
    totalCarrinho = carrinho.reduce((soma, item) => soma + (item.preco * item.quantidade), 0);
    elementoTotalCarrinho.textContent = totalCarrinho.toFixed(2).replace('.', ',');
    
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
    
    painelCarrinho.classList.toggle('ativo');
    sobreposicaoCarrinho.classList.toggle('ativo');
}

function limparCarrinho() {
    if (carrinho.length > 0 && confirm('Tem certeza que deseja limpar o carrinho?')) {
        carrinho = [];
        atualizarExibicaoCarrinho();
    }
}

function finalizarPedido() {
    if (carrinho.length === 0) {
        alert('Seu carrinho está vazio!');
        return;
    }
    
    const resumoPedido = carrinho.map(item => 
        `${item.quantidade}x ${item.nome} - R$ ${(item.preco * item.quantidade).toFixed(2).replace('.', ',')}`
    ).join('\n');
    
    const mensagem = `Pedido confirmado!\n\nItens:\n${resumoPedido}\n\nTotal: R$ ${totalCarrinho.toFixed(2).replace('.', ',')}\n\nObrigado por escolher nosso restaurante!`;
    alert(mensagem);
    carrinho = [];
    atualizarExibicaoCarrinho();
    alternarCarrinho();
}

function mostrarFeedbackAdicaoCarrinho() {
    const feedback = document.createElement('div');
    feedback.className = 'add-to-cart-feedback';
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
        const alturaNavbar = document.querySelector('.navbar').offsetHeight;
        const topoSecao = secao.offsetTop - alturaNavbar - 20;
        
        window.scrollTo({
            top: topoSecao,
            behavior: 'smooth'
        });
        
        const menuNav = document.querySelector('.menu-navegacao');
        const botaoNav = document.querySelector('.alternador-navegacao');
        if (menuNav.classList.contains('ativo')) {
            menuNav.classList.remove('ativo');
            botaoNav.classList.remove('ativo');
        }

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
    const alturaNavbar = document.querySelector('.navbar').offsetHeight;
    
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
});


