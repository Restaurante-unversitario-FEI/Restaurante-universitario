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
let registroTemporario = null;

function alternarModalUsuario() {
    const modal = document.getElementById('modal-usuario');
    modal.classList.toggle('ativo');
}

function alternarModalNomeCompleto() {
    const modal = document.getElementById('modal-nome-completo');
    modal.classList.toggle('ativo');
}

async function verificarRegistro(event) {
    event.preventDefault();
    
    const numeroRegistro = document.getElementById('numero-registro').value;
    
    try {
        // Simular consulta ao PostgreSQL
        // Em produção, esta seria uma chamada para o backend
        const resposta = await consultarAlunoPorRegistro(numeroRegistro);
        
        if (resposta.existe) {
            // Aluno já cadastrado - fazer login
            usuarioLogado = {
                nome: resposta.nome,
                registro: numeroRegistro
            };
            salvarUsuario();
            atualizarInterfaceUsuario();
            alternarModalUsuario();
            
            document.getElementById('form-registro').reset();
            mostrarFeedback('✅ Login realizado com sucesso!', 'success');
        } else {
            // Aluno não cadastrado - abrir modal para nome completo
            registroTemporario = numeroRegistro;
            alternarModalUsuario();
            alternarModalNomeCompleto();
        }
    } catch (error) {
        console.error('Erro ao verificar registro:', error);
        mostrarFeedback('❌ Erro ao conectar com o servidor. Tente novamente.', 'error');
    }
}

async function completarCadastro(event) {
    event.preventDefault();
    
    const nomeCompleto = document.getElementById('nome-completo').value;
    
    if (!registroTemporario) {
        mostrarFeedback('❌ Erro interno. Tente novamente.', 'error');
        return;
    }
    
    try {
        // Simular criação do aluno no PostgreSQL
        // Em produção, esta seria uma chamada para o backend
        const resultado = await criarAluno(registroTemporario, nomeCompleto);
        
        if (resultado.sucesso) {
            usuarioLogado = {
                nome: nomeCompleto,
                registro: registroTemporario
            };
            salvarUsuario();
            atualizarInterfaceUsuario();
            alternarModalNomeCompleto();
            
            document.getElementById('form-nome-completo').reset();
            registroTemporario = null;
            mostrarFeedback('✅ Cadastro realizado com sucesso!', 'success');
        } else {
            mostrarFeedback('❌ Erro ao criar cadastro. Tente novamente.', 'error');
        }
    } catch (error) {
        console.error('Erro ao criar cadastro:', error);
        mostrarFeedback('❌ Erro ao conectar com o servidor. Tente novamente.', 'error');
    }
}

function cancelarCadastro() {
    registroTemporario = null;
    document.getElementById('form-nome-completo').reset();
    alternarModalNomeCompleto();
    alternarModalUsuario();
}

// Simulação de consultas ao PostgreSQL
// Em produção, estas funções fariam chamadas reais para o backend
async function consultarAlunoPorRegistro(registro) {
    // Simular delay de rede
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // Simular consulta ao banco de dados
    // SELECT nome FROM restaurante_universitario.alunos WHERE registro = $1
    const alunosSimulados = JSON.parse(localStorage.getItem('alunos_bd') || '[]');
    const aluno = alunosSimulados.find(a => a.registro === registro);
    
    if (aluno) {
        return {
            existe: true,
            nome: aluno.nome
        };
    } else {
        return {
            existe: false
        };
    }
}

async function criarAluno(registro, nome) {
    // Simular delay de rede
    await new Promise(resolve => setTimeout(resolve, 500));
    
    try {
        // Simular inserção no banco de dados
        // INSERT INTO restaurante_universitario.alunos (registro, nome) VALUES ($1, $2)
        const alunosSimulados = JSON.parse(localStorage.getItem('alunos_bd') || '[]');
        
        // Verificar se já existe (segurança adicional)
        if (alunosSimulados.find(a => a.registro === registro)) {
            return { sucesso: false, erro: 'Registro já existe' };
        }
        
        alunosSimulados.push({
            registro: registro,
            nome: nome,
            data_cadastro: new Date().toISOString()
        });
        
        localStorage.setItem('alunos_bd', JSON.stringify(alunosSimulados));
        
        return { sucesso: true };
    } catch (error) {
        return { sucesso: false, erro: error.message };
    }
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
    const perfilRegistro = document.getElementById('perfil-registro');
    
    if (usuarioLogado) {
        nomeUsuario.textContent = usuarioLogado.nome.split(' ')[0]; // Primeiro nome
        perfilNome.textContent = usuarioLogado.nome;
        perfilRegistro.textContent = usuarioLogado.registro;
        
        document.getElementById('formulario-registro').className = 'formulario-inativo';
        document.getElementById('perfil-usuario').className = 'formulario-ativo';
    } else {
        nomeUsuario.textContent = 'Entrar';
        
        document.getElementById('formulario-registro').className = 'formulario-ativo';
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
    console.log('Iniciando finalização do pedido...');
    
    if (carrinho.length === 0) {
        console.log('Carrinho vazio');
        mostrarFeedback('❌ Seu carrinho está vazio!', 'error');
        return;
    }
    
    if (!usuarioLogado) {
        console.log('Usuário não logado');
        mostrarFeedback('❌ Você precisa estar logado para finalizar o pedido!', 'error');
        alternarModalUsuario();
        return;
    }
    
    console.log('Gerando pedido...');
    
    try {
        const pedido = gerarPedido();
        console.log('Pedido gerado:', pedido);
        
        salvarPedido(pedido);
        console.log('Pedido salvo');

        exibirPedidoFinalizado(pedido);
        console.log('Modal exibido');
        
        carrinho = [];
        atualizarExibicaoCarrinho();
        alternarCarrinho();
        
        console.log('Finalização concluída com sucesso!');
    } catch (error) {
        console.error('Erro ao finalizar pedido:', error);
        mostrarFeedback('❌ Erro ao finalizar pedido. Tente novamente.', 'error');
    }
}

function gerarPedido() {
    const agora = new Date();
    const numeroPedido = gerarNumeroPedido();
    const tempoEstimado = calcularTempoEstimado(carrinho);
    
    const pedido = {
        id: numeroPedido,
        numero: numeroPedido,
        cliente: {
            nome: usuarioLogado.nome,
            registro: usuarioLogado.registro
        },
        itens: carrinho.map(item => ({
            nome: item.nome,
            preco: item.preco,
            quantidade: item.quantidade,
            subtotal: item.preco * item.quantidade
        })),
        total: totalCarrinho,
        status: 'preparando',
        dataHora: agora.toISOString(),
        dataHoraFormatada: formatarDataHora(agora),
        tempoEstimado: tempoEstimado,
        horaEstimadaPronto: new Date(agora.getTime() + tempoEstimado * 60000).toLocaleTimeString('pt-BR', {
            hour: '2-digit',
            minute: '2-digit'
        })
    };
    
    return pedido;
}

function gerarNumeroPedido() {
    const timestamp = Date.now().toString().slice(-6);
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    return timestamp + random;
}

function calcularTempoEstimado(itens) {
    let tempoTotal = 10;
    
    itens.forEach(item => {
        if (item.nome.includes('Frango') || item.nome.includes('Carne') || item.nome.includes('Peixe') || item.nome.includes('Lasanha')) {
            tempoTotal += item.quantidade * 3;
        }
        else if (item.nome.includes('Arroz') || item.nome.includes('Feijão') || item.nome.includes('Purê') || item.nome.includes('Legumes')) {
            tempoTotal += item.quantidade * 1;
        }
        else {
            tempoTotal += item.quantidade * 0.5;
        }
    });

    return Math.min(Math.max(tempoTotal, 10), 30);
}

function formatarDataHora(data) {
    return data.toLocaleString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

async function salvarPedido(pedido) {
    try {
        const pedidosExistentes = JSON.parse(localStorage.getItem('pedidos_bd') || '[]');
        pedidosExistentes.push(pedido);
        localStorage.setItem('pedidos_bd', JSON.stringify(pedidosExistentes));
        
        console.log('Pedido salvo:', pedido);
        return { sucesso: true };
    } catch (error) {
        console.error('Erro ao salvar pedido:', error);
        return { sucesso: false, erro: error.message };
    }
}

function exibirPedidoFinalizado(pedido) {
    console.log('Exibindo pedido finalizado:', pedido);
    
    try {
        document.getElementById('numero-pedido-display').textContent = pedido.numero;
        document.getElementById('cliente-nome').textContent = pedido.cliente.nome;
        document.getElementById('cliente-registro').textContent = pedido.cliente.registro;
        document.getElementById('total-pedido-display').textContent = pedido.total.toFixed(2).replace('.', ',');
        
        console.log('Dados básicos preenchidos');
        
        atualizarStatusPedido(pedido.status);
        console.log('Status atualizado');
        
        const listaItens = document.getElementById('lista-itens-pedido');
        listaItens.innerHTML = pedido.itens.map(item => `
            <div class="item-pedido-finalizado">
                <span class="quantidade">${item.quantidade}x</span>
                <span class="nome-item">${item.nome}</span>
                <span class="preco-item">R$ ${item.subtotal.toFixed(2).replace('.', ',')}</span>
            </div>
        `).join('');
        console.log('Lista de itens preenchida');
        
        const tempoElement = document.querySelector('.tempo-preparo');
        if (tempoElement) {
            tempoElement.textContent = `${pedido.tempoEstimado} minutos (pronto às ${pedido.horaEstimadaPronto})`;
            console.log('Tempo estimado atualizado');
        } else {
            console.warn('Elemento tempo-preparo não encontrado');
        }
        
        console.log('Gerando QR Code...');
        gerarQRCode(pedido);
        
        iniciarSimulacaoStatus(pedido);
        
        console.log('Mostrando modal...');
        const modal = document.getElementById('modal-pedido-finalizado');
        if (modal) {
            modal.classList.add('ativo');
            console.log('Modal mostrado com sucesso');
        } else {
            console.error('Modal modal-pedido-finalizado não encontrado');
        }
        
    } catch (error) {
        console.error('Erro ao exibir pedido finalizado:', error);
        mostrarFeedback('❌ Erro ao exibir pedido. Dados salvos com sucesso.', 'error');
    }
}

function gerarQRCode(pedido) {
    const canvas = document.getElementById('qrcode-canvas');
    
    if (!canvas) {
        console.error('Canvas do QR Code não encontrado');
        return;
    }
    
    console.log('Gerando QR Code para pedido:', pedido.numero);
    
    const dadosQR = {
        pedido: pedido.numero,
        cliente: pedido.cliente.nome,
        registro: pedido.cliente.registro,
        total: pedido.total
    };
    
    const qrText = JSON.stringify(dadosQR);
    console.log('Dados do QR:', qrText);
    
    try {
        if (typeof qrcode !== 'undefined') {
            console.log('Usando biblioteca qrcode-generator');
            
            const qr = qrcode(0, 'M');
            qr.addData(qrText);
            qr.make();
            
            const cellSize = 4;
            const margin = 2;
            const size = qr.getModuleCount() * cellSize + margin * 2;
            
            canvas.width = size;
            canvas.height = size;
            
            const ctx = canvas.getContext('2d');
            
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, size, size);
            
            ctx.fillStyle = '#014fc4';
            for (let row = 0; row < qr.getModuleCount(); row++) {
                for (let col = 0; col < qr.getModuleCount(); col++) {
                    if (qr.isDark(row, col)) {
                        ctx.fillRect(
                            col * cellSize + margin,
                            row * cellSize + margin,
                            cellSize,
                            cellSize
                        );
                    }
                }
            }
            
            console.log('QR Code gerado com sucesso usando qrcode-generator');
            return;
        }
        
        if (typeof QRCode !== 'undefined') {
            console.log('Usando biblioteca QRCode');
            
            canvas.width = 200;
            canvas.height = 200;
            
            QRCode.toCanvas(canvas, qrText, {
                width: 200,
                height: 200,
                margin: 2,
                color: {
                    dark: '#014fc4',
                    light: '#ffffff'
                }
            }, function (error) {
                if (error) {
                    console.error('Erro ao gerar QR Code:', error);
                    mostrarFallbackQR(canvas, pedido);
                } else {
                    console.log('QR Code gerado com sucesso usando QRCode');
                }
            });
            return;
        }
        
        throw new Error('Nenhuma biblioteca de QR Code disponível');
        
    } catch (error) {
        console.error('Erro ao gerar QR Code:', error);
        mostrarFallbackQR(canvas, pedido);
    }
}

function mostrarFallbackQR(canvas, pedido) {
    console.log('Mostrando fallback do QR Code');
    const ctx = canvas.getContext('2d');

    canvas.width = 200;
    canvas.height = 200;

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, 200, 200);

    ctx.strokeStyle = '#014fc4';
    ctx.lineWidth = 2;
    ctx.strokeRect(5, 5, 190, 190);

    ctx.fillStyle = '#014fc4';
    ctx.font = 'bold 16px Arial';
    ctx.textAlign = 'center';
    
    ctx.fillText('PEDIDO', 100, 40);
    ctx.font = 'bold 20px Arial';
    ctx.fillText(`#${pedido.numero}`, 100, 70);
    
    ctx.font = '12px Arial';
    ctx.fillText(pedido.cliente.nome, 100, 95);
    ctx.fillText(`Reg: ${pedido.cliente.registro}`, 100, 115);
    ctx.fillText(`Total: R$ ${pedido.total.toFixed(2)}`, 100, 135);
    
    ctx.font = 'bold 14px Arial';
    ctx.fillText('Apresente no Caixa', 100, 165);
    ctx.fillText('para Pagamento', 100, 185);
}

function gerarHashSeguranca(pedido) {
    const dados = `${pedido.numero}-${pedido.cliente.registro}-${pedido.total}-${pedido.dataHora}`;
    let hash = 0;
    for (let i = 0; i < dados.length; i++) {
        const char = dados.charCodeAt(i);
        hash = ((hash << 5) - hash) + char;
        hash = hash & hash; 
    }
    return Math.abs(hash).toString(16);
}

function iniciarSimulacaoStatus(pedido) {
    const tempoParaPronto = pedido.tempoEstimado * 60000; 
    
    setTimeout(() => {
        pedido.status = 'pronto';
        atualizarStatusPedido('pronto');
        atualizarPedidoNoBanco(pedido);

        mostrarFeedback('🔔 Seu pedido está pronto para retirada!', 'success');

        if (navigator.vibrate) {
            navigator.vibrate([200, 100, 200]);
        }
    }, Math.min(tempoParaPronto, 120000)); 
}

function atualizarStatusPedido(status) {
    const statusElement = document.getElementById('status-atual');
    if (!statusElement) return;
    
    const statusMap = {
        'preparando': { text: '🍳 Preparando', class: 'preparando' },
        'pronto': { text: '✅ Pronto para Retirada', class: 'pronto' },
        'entregue': { text: '📦 Entregue', class: 'entregue' },
        'cancelado': { text: '❌ Cancelado', class: 'cancelado' }
    };
    
    const statusInfo = statusMap[status] || statusMap['preparando'];
    statusElement.textContent = statusInfo.text;
    statusElement.className = `status ${statusInfo.class}`;
}

function atualizarPedidoNoBanco(pedido) {
    const pedidos = JSON.parse(localStorage.getItem('pedidos_bd') || '[]');
    const index = pedidos.findIndex(p => p.numero === pedido.numero);
    if (index !== -1) {
        pedidos[index] = pedido;
        localStorage.setItem('pedidos_bd', JSON.stringify(pedidos));
    }
}

function acompanharPedido() {
    if (!usuarioLogado) {
        mostrarFeedback('❌ Você precisa estar logado!', 'error');
        return;
    }
    
    carregarPedidosEmAberto();
    document.getElementById('modal-acompanhar-pedido').classList.add('ativo');
}

function fecharAcompanharPedido() {
    document.getElementById('modal-acompanhar-pedido').classList.remove('ativo');
}

function carregarPedidosEmAberto() {
    if (!usuarioLogado) return;
    
    const todosPedidos = JSON.parse(localStorage.getItem('pedidos_bd') || '[]');
    const pedidosAbertos = todosPedidos.filter(pedido => 
        pedido.cliente.registro === usuarioLogado.registro &&
        (pedido.status === 'preparando' || pedido.status === 'pronto')
    ).sort((a, b) => new Date(b.dataHora) - new Date(a.dataHora));
    
    const container = document.getElementById('pedidos-em-aberto');
    
    if (pedidosAbertos.length === 0) {
        container.innerHTML = '<p class="sem-pedidos-abertos">Nenhum pedido em aberto no momento.</p>';
        return;
    }
    
    container.innerHTML = pedidosAbertos.map(pedido => `
        <div class="pedido-em-aberto">
            <div class="cabecalho-pedido-aberto">
                <span class="numero-pedido-aberto">Pedido #${pedido.numero}</span>
                <span class="status-pedido-aberto ${pedido.status}">${getStatusPedido(pedido.status)}</span>
            </div>
            
            <div class="info-pedido-aberto">
                <p class="total-pedido-aberto">Total: R$ ${pedido.total.toFixed(2).replace('.', ',')}</p>
                <p class="tempo-pedido">Tempo estimado: ${pedido.tempoEstimado} min</p>
            </div>
            
            <div class="qr-code-pequeno" onclick="mostrarQRGrande('${pedido.numero}')">
                <canvas id="qr-pequeno-${pedido.numero}" width="80" height="80"></canvas>
                <p>Toque para ampliar QR Code</p>
            </div>
            
            <div class="itens-resumo">
                ${pedido.itens.map(item => `<span class="item-tag">${item.quantidade}x ${item.nome}</span>`).join('')}
            </div>
            
            ${pedido.status === 'pronto' ? `
                <div class="alerta-pronto">
                    <strong>🔔 Seu pedido está pronto!</strong><br>
                    Apresente o QR Code no caixa para retirada.
                </div>
            ` : ''}
        </div>
    `).join('');
    pedidosAbertos.forEach(pedido => {
        setTimeout(() => gerarQRCodePequeno(pedido), 100);
    });
}

function gerarQRCodePequeno(pedido) {
    const canvas = document.getElementById(`qr-pequeno-${pedido.numero}`);
    if (!canvas) {
        console.error('Canvas não encontrado para pedido:', pedido.numero);
        return;
    }
    
    console.log('Gerando QR Code pequeno para pedido:', pedido.numero);
    
    const dadosQR = {
        tipo: 'PEDIDO_RESTAURANTE',
        numero: pedido.numero,
        cliente: {
            nome: pedido.cliente.nome,
            registro: pedido.cliente.registro
        },
        total: pedido.total,
        status: pedido.status,
        hash: gerarHashSeguranca(pedido)
    };
    
    const qrText = JSON.stringify(dadosQR);
    
    try {
        if (typeof QRCode !== 'undefined') {
            console.log('Usando QRCode.js para QR pequeno');
            QRCode.toCanvas(canvas, qrText, {
                width: 80,
                height: 80,
                margin: 1,
                color: {
                    dark: '#014fc4',
                    light: '#ffffff'
                }
            }, function (error) {
                if (error) {
                    console.error('Erro ao gerar QR Code pequeno:', error);
                    mostrarFallbackQRPequeno(canvas, pedido);
                } else {
                    console.log('QR Code pequeno gerado com sucesso');
                }
            });
            return;
        }

        if (typeof qrcode !== 'undefined') {
            console.log('Usando qrcode-generator para QR pequeno');
            
            const qr = qrcode(0, 'L');
            qr.addData(qrText);
            qr.make();
            
            const cellSize = 2;
            const margin = 1;
            const size = qr.getModuleCount() * cellSize + margin * 2;
            
            canvas.width = size;
            canvas.height = size;
            
            const ctx = canvas.getContext('2d');

            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, size, size);

            ctx.fillStyle = '#014fc4';
            for (let row = 0; row < qr.getModuleCount(); row++) {
                for (let col = 0; col < qr.getModuleCount(); col++) {
                    if (qr.isDark(row, col)) {
                        ctx.fillRect(
                            col * cellSize + margin,
                            row * cellSize + margin,
                            cellSize,
                            cellSize
                        );
                    }
                }
            }
            
            console.log('QR Code pequeno gerado com qrcode-generator');
            return;
        }
        throw new Error('Nenhuma biblioteca QR disponível');
        
    } catch (error) {
        console.error('Erro ao gerar QR Code pequeno:', error);
        mostrarFallbackQRPequeno(canvas, pedido);
    }
}

function mostrarFallbackQRPequeno(canvas, pedido) {
    console.log('Mostrando fallback do QR Code pequeno para pedido:', pedido.numero);
    const ctx = canvas.getContext('2d');

    canvas.width = 80;
    canvas.height = 80;

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, 80, 80);

    ctx.strokeStyle = '#014fc4';
    ctx.lineWidth = 1;
    ctx.strokeRect(2, 2, 76, 76);

    ctx.fillStyle = '#014fc4';
    ctx.font = 'bold 8px Arial';
    ctx.textAlign = 'center';
    
    ctx.fillText('PEDIDO', 40, 20);
    ctx.font = 'bold 10px Arial';
    ctx.fillText(`#${pedido.numero.slice(-4)}`, 40, 35);
    
    ctx.font = '6px Arial';
    ctx.fillText(`R$ ${pedido.total.toFixed(2)}`, 40, 50);
    
    ctx.font = 'bold 7px Arial';
    ctx.fillText('QR CODE', 40, 65);
}

function mostrarQRGrande(numeroPedido) {
    const pedidos = JSON.parse(localStorage.getItem('pedidos_bd') || '[]');
    const pedido = pedidos.find(p => p.numero === numeroPedido);
    
    if (pedido) {
        const modalQR = document.createElement('div');
        modalQR.className = 'modal-usuario ativo';
        modalQR.innerHTML = `
            <div class="conteudo-modal-qr-grande">
                <div class="cabecalho-qr-grande">
                    <h2>QR Code - Pedido #${pedido.numero}</h2>
                    <span class="fechar-modal" onclick="this.parentElement.parentElement.parentElement.remove()">&times;</span>
                </div>
                
                <div class="qr-container-grande">
                    <canvas id="qr-grande-canvas" width="250" height="250"></canvas>
                </div>
                
                <div class="instrucoes-qr-grande">
                    <p><strong>📱 Apresente este QR Code no caixa</strong></p>
                    <p>Status: <span class="status ${pedido.status}">${getStatusPedido(pedido.status)}</span></p>
                    <p>Total: <strong>R$ ${pedido.total.toFixed(2).replace('.', ',')}</strong></p>
                </div>
            </div>
        `;
        
        document.body.appendChild(modalQR);

        setTimeout(() => {
            const canvas = document.getElementById('qr-grande-canvas');
            const dadosQR = {
                tipo: 'PEDIDO_RESTAURANTE',
                numero: pedido.numero,
                cliente: pedido.cliente,
                total: pedido.total,
                status: pedido.status,
                dataHora: pedido.dataHora,
                itens: pedido.itens,
                hash: gerarHashSeguranca(pedido)
            };
            
            QRCode.toCanvas(canvas, JSON.stringify(dadosQR), {
                width: 250,
                margin: 2,
                color: {
                    dark: '#014fc4',
                    light: '#ffffff'
                }
            });
        }, 100);
    }
}

function ampliarQRCode(numeroPedido) {
    console.log('Ampliando QR Code para pedido:', numeroPedido);
    
    const pedidos = JSON.parse(localStorage.getItem('pedidos_bd') || '[]');
    const pedido = pedidos.find(p => p.numero === numeroPedido);
    
    if (!pedido) {
        console.error('Pedido não encontrado:', numeroPedido);
        mostrarFeedback('❌ Pedido não encontrado!', 'error');
        return;
    }

    const qrContent = document.getElementById('qr-ampliar-content');
    if (!qrContent) {
        console.error('Modal de ampliar QR não encontrado');
        mostrarFeedback('❌ Erro ao abrir modal de QR Code', 'error');
        return;
    }
    
    qrContent.innerHTML = `
        <div class="qr-ampliar-header">
            <h3>QR Code - Pedido #${pedido.numero}</h3>
        </div>
        
        <div class="qr-ampliar-canvas-container">
            <canvas id="qr-ampliar-canvas" width="300" height="300"></canvas>
        </div>
        
        <div class="qr-ampliar-info">
            <p><strong>Cliente:</strong> ${pedido.cliente.nome}</p>
            <p><strong>Registro:</strong> ${pedido.cliente.registro}</p>
            <p><strong>Total:</strong> R$ ${pedido.total.toFixed(2).replace('.', ',')}</p>
            <p><strong>Status:</strong> <span class="status ${pedido.status}">${getStatusPedido(pedido.status)}</span></p>
            <p class="instrucoes-qr"><strong>📱 Apresente este QR Code no caixa para pagamento</strong></p>
        </div>
    `;

    const modal = document.getElementById('modal-ampliar-qr');
    if (modal) {
        modal.style.display = 'block';
        console.log('Modal de ampliar QR aberto');

        setTimeout(() => {
            gerarQRCodeAmpliar(pedido);
        }, 100);
    } else {
        console.error('Modal modal-ampliar-qr não encontrado');
    }
}

function gerarQRCodeAmpliar(pedido) {
    const canvas = document.getElementById('qr-ampliar-canvas');
    if (!canvas) {
        console.error('Canvas de ampliar QR não encontrado');
        return;
    }
    
    console.log('Gerando QR Code ampliado para pedido:', pedido.numero);
    
    const dadosQR = {
        tipo: 'PEDIDO_RESTAURANTE',
        numero: pedido.numero,
        cliente: pedido.cliente,
        total: pedido.total,
        status: pedido.status,
        dataHora: pedido.dataHora,
        itens: pedido.itens,
        hash: gerarHashSeguranca(pedido)
    };
    
    const qrText = JSON.stringify(dadosQR);
    
    try {
        if (typeof QRCode !== 'undefined') {
            console.log('Usando QRCode.js para QR ampliado');
            QRCode.toCanvas(canvas, qrText, {
                width: 300,
                height: 300,
                margin: 3,
                color: {
                    dark: '#014fc4',
                    light: '#ffffff'
                }
            }, function (error) {
                if (error) {
                    console.error('Erro ao gerar QR Code ampliado:', error);
                    mostrarFallbackQRAmpliar(canvas, pedido);
                } else {
                    console.log('QR Code ampliado gerado com sucesso');
                }
            });
            return;
        }

        if (typeof qrcode !== 'undefined') {
            console.log('Usando qrcode-generator para QR ampliado');
            
            const qr = qrcode(0, 'M');
            qr.addData(qrText);
            qr.make();
            
            const cellSize = 6;
            const margin = 3;
            const size = qr.getModuleCount() * cellSize + margin * 2;
            
            canvas.width = size;
            canvas.height = size;
            
            const ctx = canvas.getContext('2d');

            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, size, size);

            ctx.fillStyle = '#014fc4';
            for (let row = 0; row < qr.getModuleCount(); row++) {
                for (let col = 0; col < qr.getModuleCount(); col++) {
                    if (qr.isDark(row, col)) {
                        ctx.fillRect(
                            col * cellSize + margin,
                            row * cellSize + margin,
                            cellSize,
                            cellSize
                        );
                    }
                }
            }
            
            console.log('QR Code ampliado gerado com qrcode-generator');
            return;
        }

        throw new Error('Nenhuma biblioteca QR disponível');
        
    } catch (error) {
        console.error('Erro ao gerar QR Code ampliado:', error);
        mostrarFallbackQRAmpliar(canvas, pedido);
    }
}

function mostrarFallbackQRAmpliar(canvas, pedido) {
    console.log('Mostrando fallback do QR Code ampliado');
    const ctx = canvas.getContext('2d');
    
    // Configurar canvas
    canvas.width = 300;
    canvas.height = 300;
    
    // Fundo branco
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, 300, 300);
    
    // Borda
    ctx.strokeStyle = '#014fc4';
    ctx.lineWidth = 3;
    ctx.strokeRect(10, 10, 280, 280);
    
    // Texto
    ctx.fillStyle = '#014fc4';
    ctx.font = 'bold 24px Arial';
    ctx.textAlign = 'center';
    
    ctx.fillText('PEDIDO', 150, 60);
    ctx.font = 'bold 30px Arial';
    ctx.fillText(`#${pedido.numero}`, 150, 100);
    
    ctx.font = '16px Arial';
    ctx.fillText(pedido.cliente.nome, 150, 130);
    ctx.fillText(`Reg: ${pedido.cliente.registro}`, 150, 155);
    ctx.fillText(`Total: R$ ${pedido.total.toFixed(2)}`, 150, 180);
    
    ctx.font = 'bold 18px Arial';
    ctx.fillText('Apresente no Caixa', 150, 220);
    ctx.fillText('para Pagamento', 150, 250);
    
    console.log('Fallback QR ampliado gerado');
}

function fecharAmpliarQR() {
    const modal = document.getElementById('modal-ampliar-qr');
    if (modal) {
        modal.style.display = 'none';
        console.log('Modal de ampliar QR fechado');
    }
}

function fecharModalPedido() {
    document.getElementById('modal-pedido-finalizado').classList.remove('ativo');
}

function abrirHistoricoPedidos() {
    carregarHistoricoPedidos();
    document.getElementById('modal-historico-pedidos').classList.add('ativo');
}

function fecharHistoricoPedidos() {
    document.getElementById('modal-historico-pedidos').classList.remove('ativo');
}

function carregarHistoricoPedidos() {
    if (!usuarioLogado) return;
    
    const todosPedidos = JSON.parse(localStorage.getItem('pedidos_bd') || '[]');
    const pedidosUsuario = todosPedidos.filter(pedido => 
        pedido.cliente.registro === usuarioLogado.registro
    ).sort((a, b) => new Date(b.dataHora) - new Date(a.dataHora)); 
    
    const listaHistorico = document.getElementById('lista-historico-pedidos');
    
    if (pedidosUsuario.length === 0) {
        listaHistorico.innerHTML = '<p class="sem-pedidos">Você ainda não fez nenhum pedido.</p>';
        return;
    }
    
    listaHistorico.innerHTML = pedidosUsuario.map(pedido => `
        <div class="pedido-historico">
            <div class="cabecalho-pedido-historico">
                <span class="numero-pedido-historico">Pedido #${pedido.numero}</span>
                <span class="status-pedido-historico ${pedido.status}">${getStatusPedido(pedido.status)}</span>
            </div>
            <div class="info-pedido-historico">
                <p class="data-pedido">${pedido.dataHoraFormatada}</p>
                <p class="total-pedido-historico">Total: R$ ${pedido.total.toFixed(2).replace('.', ',')}</p>
            </div>
            <div class="itens-pedido-historico">
                ${pedido.itens.map(item => `
                    <span class="item-resumo">${item.quantidade}x ${item.nome}</span>
                `).join(', ')}
            </div>
        </div>
    `).join('');
}

function getStatusPedido(status) {
    const statusMap = {
        'preparando': '🍳 Preparando',
        'pronto': '✅ Pronto',
        'entregue': '📦 Entregue',
        'cancelado': '❌ Cancelado'
    };
    return statusMap[status] || status;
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
    carregarUsuario(); 

    setTimeout(() => {
        console.log('=== VERIFICAÇÃO DE BIBLIOTECAS QR CODE ===');
        
        if (typeof qrcode !== 'undefined') {
            console.log('✅ Biblioteca qrcode-generator carregada');
        } else {
            console.log('❌ Biblioteca qrcode-generator NÃO carregada');
        }
        
        if (typeof QRCode !== 'undefined') {
            console.log('✅ Biblioteca QRCode carregada');
        } else {
            console.log('❌ Biblioteca QRCode NÃO carregada');
        }
        
        console.log('Sistema funcionará com fallback se necessário');
    }, 1000);

    const linksNav = document.querySelectorAll('.barra-navegacao a');
    linksNav.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const idSecao = link.getAttribute('href').substring(1);
            rolarParaSecao(idSecao);
        });
    });
    
    console.log('Sistema do Restaurante Universitário carregado!');
    console.log('Para debugar, use: debugFinalizarPedido() ou testarQRCode()');
});

function testarQRCode() {
    console.log('=== TESTE DE QR CODE ===');
    
    const canvas = document.createElement('canvas');
    canvas.style.border = '1px solid #000';
    canvas.style.margin = '10px';
    document.body.appendChild(canvas);
    
    const pedidoTeste = {
        numero: '123456789',
        cliente: { nome: 'João Teste', registro: '2024001234' },
        total: 15.50
    };
    
    console.log('Testando geração de QR Code...');

    canvas.id = 'qrcode-canvas-teste';

    const originalGetElementById = document.getElementById;
    document.getElementById = function(id) {
        if (id === 'qrcode-canvas') {
            return canvas;
        }
        return originalGetElementById.call(document, id);
    };
    
    gerarQRCode(pedidoTeste);
    
    document.getElementById = originalGetElementById;
    
    console.log('Canvas adicionado à página para visualização');
}

function debugFinalizarPedido() {
    console.log('=== DEBUG FINALIZAR PEDIDO ===');
    console.log('Carrinho atual:', carrinho);
    console.log('Usuário logado:', usuarioLogado);
    console.log('Total carrinho:', totalCarrinho);
    
    if (carrinho.length === 0) {
        console.log('PROBLEMA: Carrinho está vazio');
        console.log('Adicione alguns itens primeiro');
        return;
    }
    
    if (!usuarioLogado) {
        console.log('PROBLEMA: Usuário não está logado');
        console.log('Faça login primeiro');
        return;
    }
    
    console.log('Tudo ok, chamando finalizarPedido()...');
    finalizarPedido();
}


