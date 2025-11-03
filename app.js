/* ===== Util ===== */
const $ = s => document.querySelector(s);
const $$ = s => Array.from(document.querySelectorAll(s));
const BRL = v => "R$ " + (v || 0).toFixed(2).replace(".", ",");
const fmtHora = iso => new Date(iso).toLocaleString('pt-BR', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' });
const todayISO = () => new Date().toISOString();
const addDays = (d, days) => { const x = new Date(d); x.setDate(x.getDate() + days); return x; };

const K = {
    USERS: 'RU_USERS', SESSION: 'RU_SESSION', PEDIDOS: 'RU_PEDIDOS',
    MENU: 'RU_MENU_BY_DAY', AVALS: 'RU_AVALS',
    RES: 'RU_RESERVAS', INV: 'RU_INSUMOS',
    NOTIF: 'RU_NOTIFS', OUTBOX: 'RU_OUTBOX', RESET: 'RU_RESET'
};

/* ===== localStorage robusto ===== */
function loadJSON(key, fallback) {
    try {
        const raw = localStorage.getItem(key);
        if (!raw) return structuredClone(fallback);
        const v = JSON.parse(raw);
        if (Array.isArray(fallback) && !Array.isArray(v)) return structuredClone(fallback);
        return (v ?? structuredClone(fallback));
    } catch { return structuredClone(fallback); }
}
function save(k, v) { localStorage.setItem(k, JSON.stringify(v)); }

let users = loadJSON(K.USERS, []);
let pedidos = loadJSON(K.PEDIDOS, []);
let menuByDay = loadJSON(K.MENU, null);
let avals = loadJSON(K.AVALS, []);
let reservas = loadJSON(K.RES, []);
let insumos = loadJSON(K.INV, []);
let notifs = loadJSON(K.NOTIF, []);
let outbox = loadJSON(K.OUTBOX, []);
let resets = loadJSON(K.RESET, []);
let me = loadJSON(K.SESSION, null);

/* saneamento de arrays */
function ensureArray(ref, key) {
    if (!Array.isArray(ref)) { ref = []; save(key, ref); }
    return ref;
}
users = ensureArray(users, K.USERS);
pedidos = ensureArray(pedidos, K.PEDIDOS);
avals = ensureArray(avals, K.AVALS);
reservas = ensureArray(reservas, K.RES);
insumos = ensureArray(insumos, K.INV);
notifs = ensureArray(notifs, K.NOTIF);
outbox = ensureArray(outbox, K.OUTBOX);
resets = ensureArray(resets, K.RESET);

/* ===== Seeds ===== */
const DAYS = ['segunda', 'terca', 'quarta', 'quinta', 'sexta'];
const DAY_LABEL = { segunda: 'Segunda', terca: 'Terça', quarta: 'Quarta', quinta: 'Quinta', sexta: 'Sexta' };
let activeDayCardapio = DAYS[0], activeDayPedido = DAYS[0], activeDayFunc = DAYS[0];
const S = { loginRole: 'aluno', regRole: 'aluno', cart: [] };

const adminExists = users.some(u => u.cpf === "admin" && u.perfil === "admin");
if (!adminExists) {
    const adminUser = { nome: "Administrador", cpf: "admin", email: "admin@fei.edu.br", ra: "", senha: "admin", perfil: "admin" };
    const existingAdminIndex = users.findIndex(u => u.cpf === "admin");
    if (existingAdminIndex >= 0) {
        users[existingAdminIndex] = adminUser;
    } else {
        users.push(adminUser);
    }
    save(K.USERS, users);
}

if (!users.length || users.length === 1) {
    const defaultUsers = [
        { nome: "Funcionário RU", cpf: "11111111111", email: "func@fei.edu.br", ra: "", senha: "123456", perfil: "funcionario" },
        { nome: "Aluno Teste", cpf: "22222222222", email: "aluno@fei.edu.br", ra: "22.223.082-3", senha: "123456", perfil: "aluno" },
    ];
    
    defaultUsers.forEach(defaultUser => {
        if (!users.some(u => u.cpf === defaultUser.cpf)) {
            users.push(defaultUser);
        }
    });
    save(K.USERS, users);
}
if (!menuByDay) {
    menuByDay = {
        segunda: [
            { id: 'seg1', nome: 'Prato do Dia (Seg)', desc: 'Arroz, feijão, frango grelhado. | Acomp.: salada | Sobremesa: fruta', preco: 12.50, disp: true, estoque: 30, avg: 0, count: 0, recipe: [['arroz', 1], ['feijao', 1], ['frango', 1]] },
            { id: 'seg2', nome: 'Vegetariano (Seg)', desc: 'Grão-de-bico ao curry | Acomp.: legumes | Sobremesa: gelatina', preco: 13.90, disp: true, estoque: 20, avg: 0, count: 0, recipe: [['grao', 1], ['legumes', 1]] },
        ],
        terca: [
            { id: 'ter1', nome: 'Bife acebolado', desc: 'Com arroz, feijão e fritas | Sobremesa: pudim', preco: 14.00, disp: true, estoque: 25, avg: 0, count: 0, recipe: [['arroz', 1], ['feijao', 1], ['bovino', 1]] },
            { id: 'ter2', nome: 'Salada completa', desc: 'Folhas, tomate, ovo, atum | Sobremesa: fruta', preco: 10.50, disp: true, estoque: 20, avg: 0, count: 0, recipe: [['folhas', 1], ['tomate', 1], ['ovo', 1]] },
        ],
        quarta: [
            { id: 'qua1', nome: 'Lasanha bolonhesa', desc: 'Molho de carne | Sobremesa: mousse', preco: 15.90, disp: true, estoque: 18, avg: 0, count: 0, recipe: [['massa', 1], ['carne', 1]] },
            { id: 'qua2', nome: 'Sopa de legumes', desc: 'Leve e nutritiva | Sobremesa: fruta', preco: 9.50, disp: true, estoque: 25, avg: 0, count: 0, recipe: [['legumes', 1]] },
        ],
        quinta: [
            { id: 'qui1', nome: 'Strogonoff', desc: 'Frango + batata palha | Sobremesa: gelatina', preco: 14.90, disp: true, estoque: 22, avg: 0, count: 0, recipe: [['frango', 1], ['creme', 1]] },
            { id: 'qui2', nome: 'Macarrão alho e óleo', desc: 'Com legumes | Sobremesa: fruta', preco: 11.00, disp: true, estoque: 20, avg: 0, count: 0, recipe: [['massa', 1], ['alho', 1]] },
        ],
        sexta: [
            { id: 'sex1', nome: 'Filé de peixe', desc: 'Arroz e purê | Sobremesa: pudim', preco: 16.50, disp: true, estoque: 15, avg: 0, count: 0, recipe: [['peixe', 1], ['arroz', 1]] },
            { id: 'sex2', nome: 'Torta de legumes', desc: 'Com salada | Sobremesa: fruta', preco: 12.00, disp: true, estoque: 18, avg: 0, count: 0, recipe: [['legumes', 1], ['massa', 1]] },
        ],
    }; save(K.MENU, menuByDay);
}
if (!insumos.length) {
    insumos = [
        { id: 'arroz', nome: 'Arroz (kg)', qtd: 50, min: 10, validade: addDays(new Date(), 60).toISOString() },
        { id: 'feijao', nome: 'Feijão (kg)', qtd: 40, min: 10, validade: addDays(new Date(), 50).toISOString() },
        { id: 'frango', nome: 'Frango (kg)', qtd: 30, min: 8, validade: addDays(new Date(), 10).toISOString() },
        { id: 'grao', nome: 'Grão-de-bico (kg)', qtd: 20, min: 5, validade: addDays(new Date(), 35).toISOString() },
        { id: 'bovino', nome: 'Carne bovina (kg)', qtd: 25, min: 8, validade: addDays(new Date(), 7).toISOString() },
        { id: 'massa', nome: 'Massa (kg)', qtd: 35, min: 6, validade: addDays(new Date(), 90).toISOString() },
        { id: 'legumes', nome: 'Mix de legumes (kg)', qtd: 28, min: 6, validade: addDays(new Date(), 5).toISOString() },
        { id: 'carne', nome: 'Carne moída (kg)', qtd: 18, min: 5, validade: addDays(new Date(), 6).toISOString() },
        { id: 'creme', nome: 'Creme de leite (L)', qtd: 15, min: 5, validade: addDays(new Date(), 20).toISOString() },
        { id: 'alho', nome: 'Alho (kg)', qtd: 6, min: 2, validade: addDays(new Date(), 120).toISOString() },
        { id: 'peixe', nome: 'Peixe (kg)', qtd: 12, min: 5, validade: addDays(new Date(), 4).toISOString() },
        { id: 'folhas', nome: 'Folhas verdes (kg)', qtd: 12, min: 4, validade: addDays(new Date(), 3).toISOString() },
        { id: 'tomate', nome: 'Tomate (kg)', qtd: 10, min: 3, validade: addDays(new Date(), 3).toISOString() },
        { id: 'ovo', nome: 'Ovos (dz)', qtd: 10, min: 3, validade: addDays(new Date(), 15).toISOString() },
    ]; save(K.INV, insumos);
}

/* ===== ACL / Navegação ===== */
const can = view => {
    const ACL = {
        home: ['aluno', 'funcionario', 'admin'],
        cardapio: ['aluno', 'funcionario', 'admin'],
        semana: ['aluno', 'funcionario', 'admin'],
        pedido: ['aluno', 'funcionario', 'admin'],
        avaliacoes: ['aluno'],
        historico: ['aluno', 'funcionario', 'admin'],
        reservas: ['aluno', 'funcionario', 'admin'],
        func: ['funcionario', 'admin'],
        admin: ['admin'],
        notifs: ['aluno', 'funcionario', 'admin'],
        reset: ['aluno', 'funcionario', 'admin']
    };
    return !ACL[view] || (me && ACL[view].includes(me.perfil));
};

function isCurrentUserAdmin() {
    return me && me.perfil === 'admin';
}

function updateCadastroOptions() {
    const adminOnlyElements = document.querySelectorAll('#regRole .admin-only');
    
    if (isCurrentUserAdmin()) {
        adminOnlyElements.forEach(element => {
            element.style.display = 'block';
        });
    } else {
        adminOnlyElements.forEach(element => {
            element.style.display = 'none';
        });
        
        const alunoButton = document.querySelector('#regRole [data-role="aluno"]');
        const pills = document.querySelectorAll('#regRole .pill');
        pills.forEach(p => p.classList.remove('active'));
        if (alunoButton) alunoButton.classList.add('active');
        S.regRole = 'aluno';
    }
}
function show(id) {
    if (['home', 'cardapio', 'semana', 'pedido', 'avaliacoes', 'historico', 'reservas', 'func', 'admin', 'notifs'].includes(id)) {
        if (!me) id = 'login';
        else if (!can(id)) { alert('Acesso não permitido para seu perfil.'); id = 'home'; }
    }
    $$('#views>section').forEach(s => s.classList.remove('active'));
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.add('active');
    $('#userBadge').textContent = me ? `${me.nome.split(' ')[0]} • ${me.perfil}` : '';
    if (id === 'home') renderHome();
    if (id === 'cardapio') { fillDaySelects(); renderCardapio(); }
    if (id === 'semana') renderSemana();
    if (id === 'pedido') { fillDaySelects(); renderPedidoMenu(); renderCarrinho(); }
    if (id === 'avaliacoes') renderAvaliacoes();
    if (id === 'historico') renderHistorico();
    if (id === 'reservas') renderReservasUI();
    if (id === 'func') { renderFuncTabs(); renderFuncDay(); renderFuncCardapio(); renderFuncPedidos(); renderFuncEstoque(); renderAlertas(); }
    if (id === 'admin') { renderAdminTabs(); renderUsers(); renderRelatorios(); }
    if (id === 'notifs') { renderNotifs(); }
    if (id === 'cadastro') { updateCadastroOptions(); }
}

/* ===== RF1 Login/Cadastro/Reset ===== */
$('#loginRole').addEventListener('click', e => {
    const b = e.target.closest('.pill'); if (!b) return;
    $('#loginRole .active')?.classList.remove('active'); b.classList.add('active');
    S.loginRole = b.dataset.role;
});
$('#regRole').addEventListener('click', e => {
    const b = e.target.closest('.pill'); if (!b) return;
    $('#regRole .active')?.classList.remove('active'); b.classList.add('active');
    S.regRole = b.dataset.role;
});
$('#goCadastro').onclick = () => show('cadastro');
$('#btnCadastrar').onclick = () => {
    const nome = $('#cad-nome').value.trim();
    const cpf = $('#cad-cpf').value.trim();
    const email = $('#cad-email').value.trim();
    const ra = $('#cad-ra').value.trim();
    const senha = $('#cad-senha').value, conf = $('#cad-confirm').value;
    const perfil = S.regRole;
    
    if ((perfil === 'funcionario' || perfil === 'admin') && !isCurrentUserAdmin()) {
        return alert('Apenas administradores podem criar contas de funcionário ou administrador.');
    }
    
    if (!nome || !cpf || !email || !senha) return alert('Preencha nome, CPF, e-mail e senha.');
    if (perfil === 'aluno' && !ra) return alert('RA é obrigatório para Aluno.');
    if (!/@fei\.edu\.br$/i.test(email)) return alert('Use e-mail institucional @fei.edu.br.');
    if (senha !== conf) return alert('As senhas não conferem.');
    if (users.some(u => u.cpf === cpf)) return alert('CPF já cadastrado.');
    users.push({ nome, cpf, email, ra, senha, perfil }); save(K.USERS, users);
    alert('Cadastro realizado! Faça login.'); show('login');
};
$('#btnLogin').onclick = () => {
    const cpf = $('#login-cpf').value.trim(), senha = $('#login-senha').value;
    const u = users.find(x => x.cpf === cpf && x.senha === senha); if (!u) return alert('CPF ou senha inválidos.');
    if (u.perfil !== S.loginRole) return alert(`Este CPF é do perfil "${u.perfil}". Selecione o perfil correto.`);
    me = u; save(K.SESSION, me); 
    updateCadastroOptions();
    show('home');
};
$('#sair').onclick = () => { 
    localStorage.removeItem(K.SESSION); 
    me = null; 
    S.cart = []; 
    updateCadastroOptions();
    show('login'); 
};
$('#forgot').onclick = () => {
    const email = prompt('Informe seu e-mail institucional (@fei.edu.br):'); if (!email) return;
    const u = users.find(x => x.email.toLowerCase() === email.toLowerCase()); if (!u || !/@fei\.edu\.br$/i.test(email)) return alert('E-mail institucional não encontrado.');
    const token = (Math.random().toString(36).slice(2, 8) + Math.random().toString(36).slice(2, 8)).toUpperCase();
    const exp = addDays(new Date(), 1).toISOString();
    resets.push({ token, cpf: u.cpf, expISO: exp }); save(K.RESET, resets);
    outbox.push({ to: email, subject: 'Redefinição de senha RU', body: `Use este token no sistema: ${token}`, ts: todayISO() }); save(K.OUTBOX, outbox);
    alert('Enviamos um link/token para seu e-mail (simulado). Vá em "Redefinir senha".'); show('reset');
};
$('#reset-do').onclick = () => {
    const token = $('#reset-token').value.trim(), ns = $('#reset-new').value, cf = $('#reset-conf').value;
    if (!token || !ns) return alert('Informe token e nova senha.');
    if (ns !== cf) return alert('Confirmação inválida.');
    const r = resets.find(x => x.token === token); if (!r) return alert('Token inválido.');
    if (new Date(r.expISO) < new Date()) return alert('Token expirado.');
    const u = users.find(x => x.cpf === r.cpf); if (!u) return alert('Usuário não encontrado.');
    u.senha = ns; save(K.USERS, users);
    resets = resets.filter(x => x.token !== token); save(K.RESET, resets);
    alert('Senha alterada.'); show('login');
};

/* ===== HOME por perfil (RF9) ===== */
function renderHome() {
    $('#h-nome').textContent = me?.nome ?? ''; $('#h-role').textContent = (me?.perfil ?? '').toUpperCase();
    const atalhos = $('#atalhos'); atalhos.innerHTML = '';
    const aluno = [['Cardápio', 'cardapio'], ['Fazer Pedido', 'pedido'], ['Avaliações', 'avaliacoes'], ['Histórico', 'historico'], ['Reservas', 'reservas'], ['Notificações', 'notifs']];
    const func = [['Painel do Funcionário', 'func'], ...aluno];
    const adm = [...func, ['Administração', 'admin'], ['Criar Contas', () => { show('admin'); setTimeout(() => { $('#adm-tabs [data-tab="a-criar-conta"]').click(); }, 100); }]];
    const items = me.perfil === 'admin' ? adm : me.perfil === 'funcionario' ? func : aluno;
    for (const [label, view] of items) { 
        const d = document.createElement('div'); 
        d.className = 'shortcut'; 
        d.textContent = label; 
        if (typeof view === 'function') {
            d.onclick = view;
        } else {
            d.onclick = () => show(view);
        }
        atalhos.appendChild(d); 
    }
}

/* ===== RF2 Cardápio ===== */
function fillDaySelects() {
    const sc = $('#day-select-cardapio'), sp = $('#day-select-pedido'), sf = $('#f-day');
    if (sc && !sc.childElementCount) { DAYS.forEach(d => { const o = document.createElement('option'); o.value = d; o.textContent = DAY_LABEL[d]; sc.appendChild(o); }); sc.value = activeDayCardapio; sc.onchange = () => { activeDayCardapio = sc.value; renderCardapio(); }; }
    if (sp && !sp.childElementCount) { DAYS.forEach(d => { const o = document.createElement('option'); o.value = d; o.textContent = DAY_LABEL[d]; sp.appendChild(o); }); sp.value = activeDayPedido; sp.onchange = () => { activeDayPedido = sp.value; renderPedidoMenu(); }; }
    if (sf && !sf.childElementCount) { DAYS.forEach(d => { const o = document.createElement('option'); o.value = d; o.textContent = DAY_LABEL[d]; sf.appendChild(o); }); sf.value = activeDayFunc; sf.onchange = () => { activeDayFunc = sf.value; renderFuncCardapio(); }; }
}
$('#verSemana').onclick = () => show('semana');
function getMenu(dayKey) { return (menuByDay[dayKey] || []); }
function setMenu(dayKey, arr) { menuByDay[dayKey] = arr; save(K.MENU, menuByDay); notifyAll('func', 'Cardápio atualizado', `Atualizações no cardápio de ${DAY_LABEL[dayKey]}.`); }

function renderCardapio() {
    const wrap = $('#menu-list'); wrap.innerHTML = '';
    getMenu(activeDayCardapio).forEach(m => {
        const el = document.createElement('div'); el.className = 'item';
        el.innerHTML = `
      <div><strong>${m.nome}</strong><div class="muted">${m.desc}</div><div class="muted">⭐ ${(m.avg || 0).toFixed(1)} (${m.count || 0})</div></div>
      <div><div><strong>${BRL(m.preco)}</strong></div><div class="muted">Estoque: ${m.estoque} • ${m.disp ? 'Disponível' : 'Indisponível'}</div></div>`;
        wrap.appendChild(el);
    });
}
function renderSemana() {
    const grid = $('#semana-grid'); grid.innerHTML = '';
    DAYS.forEach(d => {
        const card = document.createElement('div'); card.className = 'card';
        const list = getMenu(d).map(m => `<li>${m.nome} — <strong>${BRL(m.preco)}</strong> ${m.disp ? '' : '(indisp.)'}</li>`).join('');
        card.innerHTML = `<h3>${DAY_LABEL[d]}</h3><ul>${list || '<li class="muted">Sem itens.</li>'}</ul>`;
        grid.appendChild(card);
    });
}

/* ===== RF3/4/11 Pedido + pagamento ===== */
function renderPedidoMenu() {
    const wrap = $('#pedido-menu'); wrap.innerHTML = '';
    getMenu(activeDayPedido).forEach(m => {
        const el = document.createElement('div'); el.className = 'item';
        el.innerHTML = `
      <div><strong>${m.nome}</strong><div class="muted">${m.desc}</div><div class="muted small">Estoque: ${m.estoque} • ${m.disp ? 'Ok' : 'Indisp.'}</div></div>
      <div class="row">
        <strong>${BRL(m.preco)}</strong>
        <input type="number" min="1" max="${m.estoque}" value="1" data-qtd-for="${m.id}">
        <button class="btn small" type="button" data-add="${m.id}" ${(!m.disp || m.estoque <= 0) ? 'disabled' : ''}>Adicionar</button>
      </div>`;
        wrap.appendChild(el);
    });
}
document.addEventListener('click', e => {
    const btn = e.target.closest('[data-add]'); if (!btn) return;
    if (!$('#pedido').classList.contains('active')) return;
    const id = btn.getAttribute('data-add'), menu = getMenu(activeDayPedido), prod = menu.find(x => x.id === id);
    if (!prod || !prod.disp || prod.estoque <= 0) return alert('Item indisponível.');
    const qtyInput = btn.closest('.row')?.querySelector(`[data-qtd-for="${id}"]`);
    let qtd = Math.max(1, Math.min(parseInt(qtyInput?.value || '1', 10), prod.estoque));
    const i = S.cart.findIndex(x => x.id === id && x.day === activeDayPedido);
    if (i >= 0) S.cart[i].qtd = Math.min(S.cart[i].qtd + qtd, prod.estoque);
    else S.cart.push({ id: prod.id, day: activeDayPedido, nome: prod.nome, preco: prod.preco, qtd });
    renderCarrinho(); toast('Item adicionado');
});
function renderCarrinho() {
    const wrap = $('#cart'); wrap.innerHTML = '';
    if (!S.cart.length) { wrap.innerHTML = '<div class="muted">Carrinho vazio.</div>'; $('#total').textContent = BRL(0); return; }
    let total = 0;
    S.cart.forEach(l => {
        const prod = getMenu(l.day).find(x => x.id === l.id); const max = prod ? prod.estoque : l.qtd;
        l.qtd = Math.max(1, Math.min(l.qtd, max)); total += l.preco * l.qtd;
        const row = document.createElement('div'); row.className = 'item';
        row.innerHTML = `
      <div><strong>${l.nome}</strong><div class="muted">${DAY_LABEL[l.day]} • ${BRL(l.preco)} • qtd 
        <input type="number" min="1" max="${max}" value="${l.qtd}" data-qtd-cart="${l.id}_${l.day}" style="width:70px"></div></div>
      <div class="row"><button class="btn ghost small" data-del="${l.id}_${l.day}" type="button">🗑</button></div>`;
        row.querySelector(`[data-qtd-cart="${l.id}_${l.day}"]`).addEventListener('input', ev => {
            const v = Math.max(1, Math.min(parseInt(ev.target.value || '1', 10), max));
            const i = S.cart.findIndex(x => x.id === l.id && x.day === l.day); if (i >= 0) { S.cart[i].qtd = v; renderCarrinho(); }
        });
        row.querySelector(`[data-del="${l.id}_${l.day}"]`).onclick = () => { S.cart = S.cart.filter(x => !(x.id === l.id && x.day === l.day)); renderCarrinho(); };
        wrap.appendChild(row);
    });
    $('#total').textContent = BRL(total);
}
$('#pagar').onclick = () => {
    if (!S.cart.length) return alert('Carrinho vazio.');
    for (const it of S.cart) {
        const prod = getMenu(it.day).find(x => x.id === it.id);
        if (!prod || !prod.disp) return alert(`Indisponível: ${it.nome} (${DAY_LABEL[it.day]})`);
        if (prod.estoque < it.qtd) return alert(`Estoque insuficiente para ${it.nome} (${DAY_LABEL[it.day]})`);
    }
    const tipo = prompt('Tipo de pagamento (PIX, Cartão, Boleto):'); if (!tipo) return;
    const ok = confirm(`Confirmar pagamento via ${tipo}?`);
    if (!ok) { alert('❌ Pedido cancelado.'); return; } // não cria pedido

    // pago → cria pedido pendente e baixa estoque exibido (estoque real baixa na entrega)
    S.cart.forEach(it => {
        const prod = getMenu(it.day).find(x => x.id === it.id);
        prod.estoque = Math.max(0, prod.estoque - it.qtd); setMenu(it.day, getMenu(it.day));
    });
    const code = 'RU' + Math.floor(100000 + Math.random() * 900000);
    const total = S.cart.reduce((s, i) => s + i.preco * i.qtd, 0);
    const order = { code, cpf: me.cpf, ra: me.ra || '', total, itens: structuredClone(S.cart), status: 'Pendente', paymentMethod: tipo, paymentStatus: 'Pago', createdAt: todayISO() };
    pedidos.unshift(order); save(K.PEDIDOS, pedidos);
    const comp = `Comprovante RU\nPedido ${code}\nCPF/RA: ${order.cpf || order.ra}\nTotal: ${BRL(total)}\nPago via ${tipo} em ${new Date(order.createdAt).toLocaleString('pt-BR')}`;
    outbox.push({ to: me.email, subject: `Comprovante ${code}`, body: comp, ts: todayISO() }); save(K.OUTBOX, outbox);
    notify(me.cpf, 'Pagamento aprovado', `Seu pedido ${code} foi criado e está Pendente.`);
    alert('✅ Pagamento aprovado! Pedido ' + code + ' criado.\nMostre o código na retirada.');
    S.cart = []; renderCarrinho(); show('historico');
};

/* ===== RF4 Painel de Pedidos/Fluxo ===== */
function nextStatus(o) { const flow = ['Pendente', 'Em preparo', 'Pronto', 'Entregue']; const ix = flow.indexOf(o.status); return flow[Math.min(ix + 1, flow.length - 1)]; }
function renderFuncTabs() {
    $('#func-tabs').onclick = (e) => {
        const b = e.target.closest('.tab'); if (!b) return;
        $$('#func .tab').forEach(x => x.classList.remove('active')); b.classList.add('active');
        const id = b.dataset.tab; $$('#func .tabPanel').forEach(p => p.classList.remove('active')); $('#' + id).classList.add('active');
    };
}
function renderFuncPedidos() {
    const wrap = $('#f-orders'); wrap.innerHTML = '';
    pedidos.forEach(o => {
        const row = document.createElement('div'); row.className = 'item';
        row.innerHTML = `
      <div>
        <strong>${o.code}</strong>
        <div class="muted">${o.itens.map(i => `${i.nome} x${i.qtd} (${DAY_LABEL[i.day]})`).join(', ')}</div>
        <div class="muted">${new Date(o.createdAt).toLocaleString('pt-BR')}</div>
        <div class="smallnote">CPF/RA: ${o.cpf || o.ra}</div>
      </div>
      <div class="row">
        <span class="muted">${o.status}</span>
        ${o.status !== 'Entregue' ? `<button class="btn small" data-next="${o.code}" type="button">Avançar</button>` : ''}
        ${o.status === 'Pronto' ? `<button class="btn ghost small" data-retira="${o.code}" type="button">Confirmar retirada</button>` : ''}
      </div>`;
        row.querySelector('[data-next]')?.addEventListener('click', () => {
            const ns = nextStatus(o); o.status = ns; save(K.PEDIDOS, pedidos);
            if (ns === 'Pronto') { notify(o.cpf, 'Pedido pronto', `Seu pedido ${o.code} está pronto para retirada.`); }
            if ($('#historico').classList.contains('active')) renderHistorico();
            renderFuncPedidos();
        });
        row.querySelector('[data-retira]')?.addEventListener('click', () => {
            const doc = prompt('Informe CPF/RA ou código do pedido para confirmar retirada:');
            if (!doc) return;
            if (doc !== o.cpf && doc !== o.ra && doc !== o.code) return alert('Documento/código não confere.');
            o.status = 'Entregue'; save(K.PEDIDOS, pedidos);
            baixarInsumosDoPedido(o);
            notify(o.cpf, 'Pedido entregue', `Pedido ${o.code} entregue. Bom apetite!`);
            renderFuncPedidos(); renderHistorico(); renderAlertas();
        });
        wrap.appendChild(row);
    });
}

/* ===== RF10 Avaliações ===== */
function renderAvaliacoes() {
    const wrap = $('#aval-list'); wrap.innerHTML = '';
    DAYS.forEach(day => {
        const block = document.createElement('div'); block.className = 'card';
        block.innerHTML = `<h3>${DAY_LABEL[day]}</h3>`;
        getMenu(day).forEach(m => {
            const avg = (m.avg || 0).toFixed(1), cnt = (m.count || 0);
            const row = document.createElement('div'); row.className = 'item';
            row.innerHTML = `
        <div><strong>${m.nome}</strong><div class="muted">⭐ ${avg} (${cnt})</div></div>
        <div class="row">
          <select data-stars="${m.id}_${day}">
            <option value="5">5</option><option value="4">4</option><option value="3">3</option><option value="2">2</option><option value="1">1</option>
          </select>
          <button class="btn small" data-rate="${m.id}_${day}" type="button">Avaliar</button>
        </div>`;
            row.querySelector(`[data-rate="${m.id}_${day}"]`).onclick = () => {
                const s = Number(block.querySelector(`[data-stars="${m.id}_${day}"]`).value);
                avals.push({ menuId: m.id, dayKey: day, stars: s, cpf: me.cpf, ts: todayISO() }); save(K.AVALS, avals);
                recomputeRatings(); renderCardapio(); renderAvaliacoes();
            };
            block.appendChild(row);
        });
        wrap.appendChild(block);
    });
}
function recomputeRatings() {
    DAYS.forEach(day => {
        const list = getMenu(day);
        list.forEach(m => {
            const r = avals.filter(a => a.menuId === m.id && a.dayKey === day);
            if (r.length) { m.avg = r.reduce((s, a) => s + a.stars, 0) / r.length; m.count = r.length; } else { m.avg = 0; m.count = 0; }
        });
        setMenu(day, list);
    });
}

/* ===== RF12 Histórico ===== */
function renderHistorico() {
    const wrap = $('#hist-list'); wrap.innerHTML = '';
    const meus = pedidos.filter(p => p.cpf === me?.cpf);
    if (!meus.length) { wrap.innerHTML = '<div class="muted">Nenhum pedido ainda.</div>'; return; }
    meus.forEach(o => {
        const el = document.createElement('div'); el.className = 'item';
        const qr = `<div class="qr"><code>${o.code}</code></div>`;
        el.innerHTML = `
      <div>
        <strong>${o.code}</strong>
        <div class="muted">${new Date(o.createdAt).toLocaleString('pt-BR')}</div>
        <div class="muted">${o.itens.map(i => `${i.nome} x${i.qtd} (${DAY_LABEL[i.day]})`).join(', ')}</div>
        <div class="smallnote">Mostre este código na retirada:</div>
        ${qr}
      </div>
      <div>
        <div><strong>${BRL(o.total)}</strong></div>
        <div class="muted">${o.status}</div>
      </div>`;
        wrap.appendChild(el);
    });
}

/* ===== RF7 Reservas ===== */
const TOTAL_MESAS = 20, MESA_CAP_MAX = 8, NOSHOW_MIN = 10;
function mesaOcupadaNow(mesa) {
    const now = Date.now();
    return reservas.find(r => r.mesa === mesa && new Date(r.iniISO).getTime() <= now && new Date(r.ateISO).getTime() > now && r.checkin !== true);
}
function renderReservasUI() {
    const sel = $('#res-mesa'); sel.innerHTML = ''; for (let i = 1; i <= TOTAL_MESAS; i++) { const o = document.createElement('option'); o.value = String(i); o.textContent = 'Mesa ' + i; sel.appendChild(o); }
    const dt = $('#res-data'), hr = $('#res-hora'); const t = new Date();
    const yyyy = t.getFullYear(); const mm = String(t.getMonth() + 1).padStart(2, '0'); const dd = String(t.getDate()).padStart(2, '0');
    dt.value = `${yyyy}-${mm}-${dd}`;
    hr.value = String(t.getHours()).padStart(2, '0') + ':' + String(Math.max(0, Math.floor(t.getMinutes() / 5) * 5)).padStart(2, '0');
    renderMapaList();
}
function renderMapaList() {
    const wrap = $('#res-list'); wrap.innerHTML = '';
    for (let i = 1; i <= TOTAL_MESAS; i++) {
        const busy = mesaOcupadaNow(String(i));
        const el = document.createElement('div'); el.className = 'item';
        el.innerHTML = `<div><strong>Mesa ${i}</strong><div class="muted">${busy ? `Reservada até ${fmtHora(busy.ateISO)} por ${busy.nome} • ${busy.pessoas} pessoa(s)` : 'Livre'}</div></div><div><span class="badge ${busy ? 'busy' : 'free'}">${busy ? 'OCUPADA' : 'LIVRE'}</span></div>`;
        wrap.appendChild(el);
    }
    const ativas = reservas.filter(r => new Date(r.ateISO) > new Date()).sort((a, b) => a.iniISO.localeCompare(b.iniISO));
    if (!ativas.length) { const el = document.createElement('div'); el.className = 'muted'; el.style.marginTop = '6px'; el.textContent = 'Nenhuma reserva futura/ativa.'; wrap.appendChild(el); }
}
$('#res-criar').onclick = () => {
    if (!me) return show('login');
    const mesa = $('#res-mesa').value, dur = parseInt($('#res-dur').value, 10);
    let pessoas = parseInt($('#res-pessoas').value, 10); if (isNaN(pessoas) || pessoas < 1) pessoas = 1; if (pessoas > MESA_CAP_MAX) return alert(`Capacidade por mesa: até ${MESA_CAP_MAX} pessoas.`);
    const d = $('#res-data').value, h = $('#res-hora').value; if (!d || !h) return alert('Informe data e hora.');
    const ini = new Date(`${d}T${h}:00`);
    const ate = new Date(ini.getTime() + dur * 60000);
    const confl = reservas.find(r => r.mesa === mesa && !(new Date(r.ateISO) <= ini || new Date(r.iniISO) >= ate));
    if (confl) return alert(`Conflito: já existe reserva entre ${fmtHora(confl.iniISO)} e ${fmtHora(confl.ateISO)}.`);
    reservas.push({ mesa, iniISO: ini.toISOString(), ateISO: ate.toISOString(), cpf: me.cpf, nome: me.nome, pessoas, checkin: false });
    save(K.RES, reservas); alert(`✅ Mesa ${mesa} reservada ${fmtHora(ini.toISOString())} → ${fmtHora(ate.toISOString())} para ${pessoas} pessoa(s).`);
    renderMapaList();
};
$('#res-cancelar').onclick = () => {
    if (!me) return show('login');
    const mesa = $('#res-mesa').value; const d = $('#res-data').value, h = $('#res-hora').value; if (!d || !h) return alert('Informe data/hora.');
    const ini = new Date(`${d}T${h}:00`).toISOString();
    const before = reservas.length;
    reservas = reservas.filter(r => !(r.mesa === mesa && r.cpf === me.cpf && r.iniISO === ini));
    if (before === reservas.length) return alert('Reserva não encontrada.');
    save(K.RES, reservas); toast('Reserva cancelada.'); renderMapaList();
};
$('#res-checkin').onclick = () => {
    if (!me) return show('login');
    const mesa = $('#res-mesa').value; const now = new Date();
    const r = reservas.find(x => x.mesa === mesa && x.cpf === me.cpf && new Date(x.iniISO) <= now && new Date(x.ateISO) > now);
    if (!r) return alert('Nenhuma reserva ativa para você nesta mesa.');
    r.checkin = true; save(K.RES, reservas); toast('Check-in confirmado.'); renderMapaList();
};
setInterval(() => {
    const now = new Date();
    const changed = reservas.some(r => {
        const start = new Date(r.iniISO);
        return (r.checkin !== true) && (now - start > NOSHOW_MIN * 60000) && (now < new Date(r.ateISO));
    });
    if (changed) {
        reservas = reservas.filter(r => {
            const start = new Date(r.iniISO);
            const noshow = (r.checkin !== true) && (new Date() - start > NOSHOW_MIN * 60000) && (new Date() < new Date(r.ateISO));
            if (noshow) { notify(r.cpf, 'Reserva cancelada por no-show', `Sua reserva na mesa ${r.mesa} foi cancelada.`); }
            return !noshow;
        });
        save(K.RES, reservas);
        if ($('#reservas').classList.contains('active')) renderMapaList();
    }
}, 15000);

/* ===== RF5/13 Estoque + Alertas + Cardápio (func) ===== */
function renderFuncDay() {
    const sel = $('#f-day'); if (sel && !sel.childElementCount) { DAYS.forEach(d => { const o = document.createElement('option'); o.value = d; o.textContent = DAY_LABEL[d]; sel.appendChild(o); }); sel.value = activeDayFunc; sel.onchange = () => { activeDayFunc = sel.value; renderFuncCardapio(); }; }
}
function renderFuncCardapio() {
    const wrap = $('#f-menu'); wrap.innerHTML = '';
    const menu = getMenu(activeDayFunc);
    menu.forEach(m => {
        const row = document.createElement('div'); row.className = 'item';
        row.innerHTML = `
      <div><strong>${m.nome}</strong><div class="muted">${BRL(m.preco)} • Estoque: ${m.estoque} • ${m.disp ? 'Disponível' : 'Indisponível'}</div><div class="smallnote">Receita: ${(m.recipe || []).map(r => r.join(':')).join('; ') || '-'}</div></div>
      <div class="row">
        <button class="btn ghost small" data-tg="${m.id}" type="button">${m.disp ? 'Desativar' : 'Ativar'}</button>
        <button class="btn ghost small" data-del="${m.id}" type="button">Excluir</button>
      </div>`;
        row.querySelector('[data-tg]').onclick = () => { m.disp = !m.disp; setMenu(activeDayFunc, menu); renderFuncCardapio(); };
        row.querySelector('[data-del]').onclick = () => { const n = menu.filter(x => x.id !== m.id); setMenu(activeDayFunc, n); renderFuncCardapio(); };
        wrap.appendChild(row);
    });
}
$('#mSalvar').onclick = () => {
    if (me?.perfil === 'aluno') return alert('Somente funcionário/admin.');
    const nome = $('#mNome').value.trim(), desc = $('#mDesc').value.trim(), preco = parseFloat($('#mPreco').value || '0'), estoque = parseInt($('#mEstoque').value || '0', 10);
    const recStr = $('#mRecipe').value.trim();
    if (!nome || !desc || !preco) return alert('Preencha nome, descrição e preço.');
    const recipe = recStr ? recStr.split(';').map(p => p.trim()).filter(Boolean).map(pair => { const [id, q] = pair.split(':'); return [id.trim(), Number(q || 1)]; }) : [];
    const it = { id: activeDayFunc.slice(0, 3) + '_' + Math.random().toString(36).slice(2, 7), nome, desc, preco, disp: true, estoque, avg: 0, count: 0, recipe };
    const list = getMenu(activeDayFunc); list.push(it); setMenu(activeDayFunc, list);
    $('#mNome').value = $('#mDesc').value = $('#mPreco').value = $('#mEstoque').value = $('#mRecipe').value = '';
    toast('Item salvo.');
};
function renderFuncEstoque() {
    const wrap = $('#f-stock'); wrap.innerHTML = '';
    insumos.forEach(ins => {
        const row = document.createElement('div'); row.className = 'item';
        row.innerHTML = `
      <div><strong>${ins.nome}</strong>
        <div class="muted">Qtd: ${ins.qtd} • Mínimo: ${ins.min} • Validade: ${fmtHora(ins.validade)}</div>
      </div>
      <div class="row">
        <button class="btn ghost small" data-mais="${ins.id}" type="button">+5</button>
        <button class="btn ghost small" data-menos="${ins.id}" type="button">-1</button>
        <button class="btn ghost small" data-edit="${ins.id}" type="button">Editar</button>
      </div>`;
        row.querySelector('[data-mais]').onclick = () => { ins.qtd += 5; save(K.INV, insumos); renderFuncEstoque(); };
        row.querySelector('[data-menos]').onclick = () => { ins.qtd = Math.max(0, ins.qtd - 1); save(K.INV, insumos); renderFuncEstoque(); };
        row.querySelector('[data-edit]').onclick = () => {
            const nq = Number(prompt('Nova quantidade:', ins.qtd)); if (!isNaN(nq)) ins.qtd = nq;
            const nm = Number(prompt('Novo mínimo:', ins.min)); if (!isNaN(nm)) ins.min = nm;
            const nv = prompt('Nova validade ISO (yyyy-mm-dd):', ins.validade.slice(0, 10)); if (nv) ins.validade = new Date(nv).toISOString();
            save(K.INV, insumos); renderFuncEstoque(); renderAlertas();
        };
        wrap.appendChild(row);
    });
}
$('#inv-add').onclick = () => {
    const nome = prompt('Nome do insumo:'); if (!nome) return;
    const id = nome.toLowerCase().replace(/\s+/g, '_'); insumos.push({ id, nome, qtd: 0, min: 0, validade: addDays(new Date(), 30).toISOString() });
    save(K.INV, insumos); renderFuncEstoque();
};
function renderAlertas() {
    const wrap = $('#alert-list'); wrap.innerHTML = '';
    const now = new Date(); const soon = addDays(now, 3);
    let found = false;
    insumos.forEach(ins => {
        if (ins.qtd <= ins.min) { found = true; const el = document.createElement('div'); el.className = 'item'; el.innerHTML = `<div><strong>Estoque baixo:</strong> ${ins.nome}</div><div class="muted">Qtd ${ins.qtd} ≤ min ${ins.min}</div>`; wrap.appendChild(el); }
        if (new Date(ins.validade) <= soon) { found = true; const el = document.createElement('div'); el.className = 'item'; el.innerHTML = `<div><strong>Validade próxima:</strong> ${ins.nome}</div><div class="muted">Vence em ${fmtHora(ins.validade)}</div>`; wrap.appendChild(el); }
    });
    if (!found) { wrap.innerHTML = '<div class="muted">Sem alertas no momento.</div>'; }
}
/* baixar insumos ao entregar */
function baixarInsumosDoPedido(ped) {
    ped.itens.forEach(it => {
        const menu = getMenu(it.day); const dish = menu.find(x => x.id === it.id);
        (dish?.recipe || []).forEach(([iid, qty]) => {
            const ins = insumos.find(z => z.id === iid); if (ins) { ins.qtd = Math.max(0, ins.qtd - qty * it.qtd); }
        });
    });
    save(K.INV, insumos);
}

/* ===== RF6 Notificações ===== */
function toast(msg) {
    const t = $('#toast'); t.textContent = msg; t.style.display = 'block';
    setTimeout(() => { t.style.display = 'none'; }, 1800);
}
function notify(cpf, title, body) { notifs.unshift({ cpf, audience: 'user', title, body, ts: todayISO() }); save(K.NOTIF, notifs); updateNotifBadge(); }
function notifyAll(audience, title, body) { notifs.unshift({ audience, title, body, ts: todayISO() }); save(K.NOTIF, notifs); updateNotifBadge(); }
function updateNotifBadge() {
    const base = Array.isArray(notifs) ? notifs : [];
    const mine = base.filter(n =>
        n.audience === 'all' ||
        (me && ((n.audience === 'user' && n.cpf === me.cpf) || (n.audience === 'func' && (me.perfil !== 'aluno'))))
    );
    $('#notifCount').textContent = String(mine.length);
}
function renderNotifs() {
    const wrap = $('#notif-list'); wrap.innerHTML = '';
    const base = Array.isArray(notifs) ? notifs : [];
    const mine = base.filter(n =>
        n.audience === 'all' ||
        (me && ((n.audience === 'user' && n.cpf === me.cpf) || (n.audience === 'func' && (me.perfil !== 'aluno'))))
    );
    if (!mine.length) { wrap.innerHTML = '<div class="muted">Sem notificações.</div>'; return; }
    mine.forEach(n => {
        const el = document.createElement('div'); el.className = 'item';
        el.innerHTML = `<div><strong>${n.title}</strong><div class="muted">${new Date(n.ts).toLocaleString('pt-BR')}</div><div>${n.body}</div></div>`;
        wrap.appendChild(el);
    });
}
$('#btnNotif').onclick = () => show('notifs');

/* ===== RF8/RF9/RF12 Admin ===== */
function renderAdminTabs() {
    $('#adm-tabs').onclick = (e) => {
        const b = e.target.closest('.tab'); if (!b) return;
        $$('#admin .tab').forEach(x => x.classList.remove('active')); b.classList.add('active');
        const id = b.dataset.tab; $$('#admin .tabPanel').forEach(p => p.classList.remove('active')); $('#' + id).classList.add('active');
        if (id === 'a-criar-conta') {
            setupAdminCreateAccount();
        }
    };
}

let adminRegRole = 'aluno';

function setupAdminCreateAccount() {
    $('#adminRegRole').onclick = (e) => {
        const b = e.target.closest('.pill'); if (!b) return;
        $('#adminRegRole .active')?.classList.remove('active'); 
        b.classList.add('active');
        adminRegRole = b.dataset.role;
    };
    
    $('#admin-cad-nome').value = '';
    $('#admin-cad-cpf').value = '';
    $('#admin-cad-email').value = '';
    $('#admin-cad-ra').value = '';
    $('#admin-cad-senha').value = '';
    $('#admin-cad-confirm').value = '';
    
    $('#adminRegRole .active')?.classList.remove('active');
    $('#adminRegRole [data-role="aluno"]').classList.add('active');
    adminRegRole = 'aluno';
}

document.addEventListener('DOMContentLoaded', () => {
    const adminBtnCadastrar = document.getElementById('adminBtnCadastrar');
    if (adminBtnCadastrar) {
        adminBtnCadastrar.onclick = () => {
            if (!isCurrentUserAdmin()) {
                return alert('Acesso negado. Apenas administradores podem criar contas.');
            }
            
            const nome = $('#admin-cad-nome').value.trim();
            const cpf = $('#admin-cad-cpf').value.trim();
            const email = $('#admin-cad-email').value.trim();
            const ra = $('#admin-cad-ra').value.trim();
            const senha = $('#admin-cad-senha').value;
            const conf = $('#admin-cad-confirm').value;
            const perfil = adminRegRole;
            
            if (!nome || !cpf || !email || !senha) {
                return alert('Preencha nome, CPF, e-mail e senha.');
            }
            if (perfil === 'aluno' && !ra) {
                return alert('RA é obrigatório para Aluno.');
            }
            if (!/@fei\.edu\.br$/i.test(email)) {
                return alert('Use e-mail institucional @fei.edu.br.');
            }
            if (senha !== conf) {
                return alert('As senhas não conferem.');
            }
            if (users.some(u => u.cpf === cpf)) {
                return alert('CPF já cadastrado.');
            }
            
            users.push({ nome, cpf, email, ra, senha, perfil }); 
            save(K.USERS, users);
            
            alert(`Conta criada com sucesso!\nNome: ${nome}\nPerfil: ${perfil.toUpperCase()}`);
            
            setupAdminCreateAccount();
            
            renderUsers();
        };
    }
});
function renderUsers() {
    const wrap = $('#users-list'); wrap.innerHTML = '';
    users.forEach(u => {
        const row = document.createElement('div'); row.className = 'item';
        row.innerHTML = `
      <div><strong>${u.nome}</strong><div class="muted">${u.email} • CPF ${u.cpf} • RA ${u.ra || '-'}</div></div>
      <div class="row">
        <button class="btn ghost small" data-role="aluno" data-cpf="${u.cpf}" type="button">Aluno</button>
        <button class="btn ghost small" data-role="funcionario" data-cpf="${u.cpf}" type="button">Funcionário</button>
        <button class="btn ghost small" data-role="admin" data-cpf="${u.cpf}" type="button">Administrador</button>
      </div>`;
        wrap.appendChild(row);
    });
    wrap.onclick = (e) => {
        const b = e.target.closest('[data-role]'); if (!b) return;
        const u = users.find(x => x.cpf === b.dataset.cpf); if (!u) return;
        u.perfil = b.dataset.role; save(K.USERS, users);
        if (me && me.cpf === u.cpf) { me = u; save(K.SESSION, me); show('home'); }
        toast(`Perfil de "${u.nome}" → ${u.perfil}`);
    };
}
function renderRelatorios() {
    const last30 = addDays(new Date(), -30);
    const recents = pedidos.filter(p => new Date(p.createdAt) >= last30);
    const total = recents.reduce((s, p) => s + p.total, 0);
    $('#kpi-vendas').textContent = BRL(total);
    $('#kpi-pedidos').textContent = String(recents.length);
    const countMap = {};
    pedidos.forEach(p => p.itens.forEach(i => { countMap[i.nome] = (countMap[i.nome] || 0) + i.qtd; }));
    const top = Object.entries(countMap).sort((a, b) => b[1] - a[1]).slice(0, 5);
    const topDiv = $('#kpi-top'); topDiv.innerHTML = top.length ? top.map(([n, c]) => `<div>${n} — ${c}</div>`).join('') : '<div class="muted">Sem dados.</div>';
    const tbl = $('#tbl-rel'); tbl.innerHTML = '';
    pedidos.forEach(p => {
        const el = document.createElement('div'); el.className = 'item';
        el.innerHTML = `<div><strong>${p.code}</strong><div class="muted">${new Date(p.createdAt).toLocaleString('pt-BR')}</div><div>${p.itens.map(i => `${i.nome} x${i.qtd}`).join(', ')}</div></div><div><strong>${BRL(p.total)}</strong></div>`;
        tbl.appendChild(el);
    });
}
$('#exp-csv').onclick = () => {
    const rows = [['code', 'data', 'cpf/ra', 'total', 'itens']];
    pedidos.forEach(p => rows.push([p.code, p.createdAt, p.cpf || p.ra, p.total, p.itens.map(i => `${i.nome} x${i.qtd}`).join('|')]));
    const csv = rows.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' }); const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'relatorio_ru.csv'; a.click(); URL.revokeObjectURL(url);
};
$('#print-pdf').onclick = () => { window.print(); };

/* ===== Listeners de storage (tempo real) ===== */
window.addEventListener('storage', ev => {
    if (ev.key === K.MENU) { menuByDay = loadJSON(K.MENU, menuByDay || {}); if ($('#cardapio').classList.contains('active')) renderCardapio(); if ($('#semana').classList.contains('active')) renderSemana(); if ($('#pedido').classList.contains('active')) { renderPedidoMenu(); renderCarrinho(); } }
    if (ev.key === K.PEDIDOS) { pedidos = loadJSON(K.PEDIDOS, []); if ($('#historico').classList.contains('active')) renderHistorico(); if ($('#func').classList.contains('active')) renderFuncPedidos(); }
    if (ev.key === K.RES) { reservas = loadJSON(K.RES, []); if ($('#reservas').classList.contains('active')) renderMapaList(); }
    if (ev.key === K.INV) { insumos = loadJSON(K.INV, []); if ($('#func').classList.contains('active')) { renderFuncEstoque(); renderAlertas(); } }
    if (ev.key === K.NOTIF) { notifs = loadJSON(K.NOTIF, []); updateNotifBadge(); if ($('#notifs').classList.contains('active')) renderNotifs(); }
});

/* ===== Boot ===== */
window.addEventListener('DOMContentLoaded', () => {
    $$('#views [data-back]').forEach(b => b.addEventListener('click', () => show(b.dataset.back || 'home')));
    updateNotifBadge();
    updateCadastroOptions();
    const dow = new Date().getDay(); // 1..5
    if (dow >= 1 && dow <= 5) {
        activeDayCardapio = ['segunda', 'terca', 'quarta', 'quinta', 'sexta'][dow - 1];
        activeDayPedido = activeDayCardapio;
        activeDayFunc = activeDayCardapio;
    }
    show(me ? 'home' : 'login');
});
