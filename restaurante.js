// App.js
import React, { useState, useEffect, useMemo } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  Alert,
  ActivityIndicator,
  RefreshControl,
} from "react-native";

/* ============================
   Armazenamento (AsyncStorage c/ fallback)
============================ */
let Storage;
try {
  Storage = require("@react-native-async-storage/async-storage").default;
} catch {
  const mem = {};
  Storage = {
    async getItem(k) { return mem[k] || null; },
    async setItem(k, v) { mem[k] = v; },
    async removeItem(k) { delete mem[k]; },
  };
}

/* ============================
   Utilidades / Constantes
============================ */
const hash = (pw) => {
  let h = 0;
  for (let i = 0; i < pw.length; i++) h = (h * 31 + pw.charCodeAt(i)) >>> 0;
  return String(h);
};

const USERS_KEY = "RU_USERS";
const SESSION_KEY = "RU_SESSION";

/* ============================
   Autenticação (Cadastro/Login)
============================ */
async function getUsers() {
  const raw = await Storage.getItem(USERS_KEY);
  return raw ? JSON.parse(raw) : [];
}
async function saveUsers(list) {
  await Storage.setItem(USERS_KEY, JSON.stringify(list));
}

async function register({ name, cpf, raMat, role, password }) {
  const users = await getUsers();
  if (users.some((u) => u.raMat === raMat))
    throw new Error("Já existe um usuário com este RA/Matrícula.");

  const newUser = {
    name,
    cpf,
    raMat,
    role,
    passwordHash: hash(password),
    createdAt: Date.now(),
  };
  users.push(newUser);
  await saveUsers(users);
  await Storage.setItem(SESSION_KEY, JSON.stringify({ raMat }));
  return newUser;
}

async function login({ raMat, password }) {
  const users = await getUsers();
  const user = users.find((u) => u.raMat === raMat);
  if (!user) throw new Error("Usuário não encontrado.");
  if (user.passwordHash !== hash(password)) throw new Error("Senha incorreta.");
  await Storage.setItem(SESSION_KEY, JSON.stringify({ raMat }));
  return user;
}

async function currentUser() {
  const raw = await Storage.getItem(SESSION_KEY);
  if (!raw) return null;
  const { raMat } = JSON.parse(raw);
  const users = await getUsers();
  return users.find((u) => u.raMat === raMat) || null;
}
async function logout() {
  await Storage.removeItem(SESSION_KEY);
}

/* ============================
   Componentes de UI
============================ */
const Input = ({ label, value, onChangeText, secureTextEntry, keyboardType }) => (
  <View style={{ marginBottom: 10 }}>
    <Text style={{ fontWeight: "600", marginBottom: 5 }}>{label}</Text>
    <TextInput
      value={value}
      onChangeText={onChangeText}
      secureTextEntry={secureTextEntry}
      keyboardType={keyboardType}
      style={{
        borderWidth: 1,
        borderColor: "#ccc",
        borderRadius: 10,
        padding: 10,
        backgroundColor: "#fff",
      }}
    />
  </View>
);

const Button = ({ title, onPress, variant = "primary", disabled }) => {
  const bg = variant === "secondary" ? "#e5e7eb" : "#2563eb";
  const fg = variant === "secondary" ? "#111827" : "#fff";
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled}
      style={{
        backgroundColor: disabled ? "#9ca3af" : bg,
        padding: 12,
        borderRadius: 12,
        alignItems: "center",
        marginTop: 10,
      }}
    >
      <Text style={{ color: fg, fontWeight: "700" }}>{title}</Text>
    </TouchableOpacity>
  );
};

function RolePill({ current, role, onSelect }) {
  const active = current === role;
  return (
    <TouchableOpacity
      onPress={() => onSelect(role)}
      style={{
        borderWidth: 1,
        borderColor: active ? "#2563eb" : "#ccc",
        backgroundColor: active ? "#dbeafe" : "#fff",
        borderRadius: 20,
        paddingVertical: 6,
        paddingHorizontal: 12,
        marginRight: 8,
      }}
    >
      <Text style={{ fontWeight: "700", color: active ? "#1d4ed8" : "#111" }}>{role}</Text>
    </TouchableOpacity>
  );
}

/* ============================
   Telas: Cadastro / Login
============================ */
function RegisterScreen({ goLogin, onDone }) {
  const [name, setName] = useState("");
  const [cpf, setCpf] = useState("");
  const [raMat, setRaMat] = useState("");
  const [role, setRole] = useState("aluno"); // aluno | funcionario | admin
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);

  const valid = useMemo(
    () => name && cpf && raMat && password && password === confirm && !loading,
    [name, cpf, raMat, password, confirm, loading]
  );

  async function handle() {
    try {
      setLoading(true);
      if (!name?.trim()) throw new Error("Preencha o nome completo.");
      if (!cpf?.trim()) throw new Error("Preencha o CPF.");
      if (!raMat?.trim()) throw new Error("Preencha o RA/Matrícula.");
      if (!password || password !== confirm) throw new Error("As senhas não conferem.");

      const user = await register({ name, cpf, raMat, role, password });
      Alert.alert("Cadastro concluído", `Bem-vindo(a), ${user.name}!`);
      if (typeof onDone === "function") onDone(user); // navega
    } catch (e) {
      Alert.alert("Erro no cadastro", e?.message || "Tente novamente.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={{ padding: 20 }}>
      <SafeAreaView />
      <Text style={{ fontSize: 22, fontWeight: "900", marginBottom: 10 }}>Criar conta</Text>
      <Input label="Nome completo" value={name} onChangeText={setName} />
      <Input label="CPF" value={cpf} onChangeText={setCpf} keyboardType="numeric" />
      <Input
        label={role === "aluno" ? "RA (Aluno)" : "Matrícula (Funcionário/Admin)"}
        value={raMat}
        onChangeText={setRaMat}
      />
      <View style={{ flexDirection: "row", marginBottom: 8 }}>
        <RolePill current={role} role="aluno" onSelect={setRole} />
        <RolePill current={role} role="funcionario" onSelect={setRole} />
        <RolePill current={role} role="admin" onSelect={setRole} />
      </View>
      <Input label="Senha" value={password} onChangeText={setPassword} secureTextEntry />
      <Input label="Confirmar senha" value={confirm} onChangeText={setConfirm} secureTextEntry />
      <Button title={loading ? "Cadastrando..." : "Cadastrar"} onPress={handle} disabled={!valid} />
      <Button title="Já tenho conta" onPress={goLogin} variant="secondary" />
    </ScrollView>
  );
}

function LoginScreen({ goRegister, onLogin }) {
  const [raMat, setRaMat] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const valid = raMat && password && !loading;

  async function handle() {
    try {
      setLoading(true);
      const user = await login({ raMat, password });
      Alert.alert("Bem-vindo", `Olá, ${user.name}!`);
      onLogin(user);
    } catch (e) {
      Alert.alert("Erro no login", e?.message || "Verifique suas credenciais.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={{ padding: 20 }}>
      <SafeAreaView />
      <Text style={{ fontSize: 22, fontWeight: "900", marginBottom: 10 }}>Entrar</Text>
      <Input label="RA/Matrícula" value={raMat} onChangeText={setRaMat} />
      <Input label="Senha" value={password} onChangeText={setPassword} secureTextEntry />
      <Button title={loading ? "Entrando..." : "Entrar"} onPress={handle} disabled={!valid} />
      <Button title="Criar conta" onPress={goRegister} variant="secondary" />
    </ScrollView>
  );
}

/* ============================
   RF2 – Store Reativo de Cardápio
============================ */
const MENU_KEY = "RU_MENU_V1";

function seedMenu() {
  return {
    updatedAt: Date.now(),
    daily: {
      pratos: [
        { id: "hoje-1", tipo: "Prato principal", nome: "Arroz, feijão e frango grelhado", preco: 12.5, disponivel: true },
        { id: "hoje-2", tipo: "Acompanhamento", nome: "Salada de folhas", preco: 0, disponivel: true },
        { id: "hoje-3", tipo: "Sobremesa", nome: "Gelatina", preco: 3, disponivel: true },
      ],
    },
    weekly: {
      segunda: [
        { id: "seg-1", tipo: "Prato principal", nome: "Carne moída com legumes", preco: 13.9, disponivel: true },
        { id: "seg-2", tipo: "Vegetariano", nome: "Lasanha de abobrinha", preco: 12, disponivel: true },
      ],
      terca: [
        { id: "ter-1", tipo: "Prato principal", nome: "Strogonoff de frango", preco: 14.5, disponivel: true },
      ],
      quarta: [
        { id: "qua-1", tipo: "Prato principal", nome: "Macarrão ao sugo com almôndegas", preco: 13.5, disponivel: true },
      ],
      quinta: [
        { id: "qui-1", tipo: "Prato principal", nome: "Feijoada", preco: 15.0, disponivel: true },
      ],
      sexta: [
        { id: "sex-1", tipo: "Prato principal", nome: "Peixe assado com batatas", preco: 16.0, disponivel: true },
      ],
    },
  };
}

const MenuStore = (() => {
  let state = null;
  const listeners = new Set();

  async function load() {
    if (state) return state;
    const raw = await Storage.getItem(MENU_KEY);
    state = raw ? JSON.parse(raw) : seedMenu();
    return state;
  }
  async function persist() {
    await Storage.setItem(MENU_KEY, JSON.stringify(state));
  }
  function notify() { for (const fn of listeners) fn(state); }

  return {
    subscribe(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    async get() {
      await load();
      return state;
    },
    async set(next) {
      await load();
      state = { ...next, updatedAt: Date.now() };
      await persist(); notify();
    },
    async patch(updater) {
      await load();
      state = { ...state, ...updater(state) };
      state.updatedAt = Date.now();
      await persist(); notify();
    },
    async addItemDia({ dia, item }) {
      await load();
      const wk = { ...state.weekly };
      wk[dia] = [...(wk[dia] || []), item];
      state = { ...state, weekly: wk, updatedAt: Date.now() };
      await persist(); notify();
    },
    async updateItem({ scope, dia, id, patch }) {
      await load();
      if (scope === "daily") {
        const list = state.daily.pratos.map((p) => (p.id === id ? { ...p, ...patch } : p));
        state = { ...state, daily: { ...state.daily, pratos: list }, updatedAt: Date.now() };
      } else {
        const list = (state.weekly[dia] || []).map((p) => (p.id === id ? { ...p, ...patch } : p));
        state = { ...state, weekly: { ...state.weekly, [dia]: list }, updatedAt: Date.now() };
      }
      await persist(); notify();
    },
  };
})();

/* ============================
   RF2 – Componentes de Cardápio
============================ */
const DIAS = ["segunda", "terca", "quarta", "quinta", "sexta"];
const capitalize = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s);
const isStaff = (u) => u?.role === "admin" || u?.role === "funcionario";
const dayOfWeekPT = () => ({1:"segunda",2:"terca",3:"quarta",4:"quinta",5:"sexta"})[new Date().getDay()] || "segunda";

function useMenuRealtime() {
  const [menu, setMenu] = useState(null);
  useEffect(() => {
    let mounted = true;
    MenuStore.get().then((s) => mounted && setMenu(s));
    const unsub = MenuStore.subscribe((s) => setMenu({ ...s }));
    return () => { mounted = false; unsub(); };
  }, []);
  return menu;
}

function TabPill({ title, active, onPress }) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={{
        borderWidth: 1,
        borderColor: active ? "#2563eb" : "#ccc",
        backgroundColor: active ? "#dbeafe" : "#fff",
        borderRadius: 20,
        paddingVertical: 6,
        paddingHorizontal: 12,
        marginRight: 8,
      }}
    >
      <Text style={{ fontWeight: "700", color: active ? "#1d4ed8" : "#111" }}>{title}</Text>
    </TouchableOpacity>
  );
}
function DiaPill({ title, active, onPress }) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={{
        borderWidth: 1,
        borderColor: active ? "#10b981" : "#ccc",
        backgroundColor: active ? "#d1fae5" : "#fff",
        borderRadius: 20,
        paddingVertical: 6,
        paddingHorizontal: 12,
        marginRight: 8, marginBottom: 8,
      }}
    >
      <Text style={{ fontWeight: "700", color: active ? "#065f46" : "#111" }}>{title}</Text>
    </TouchableOpacity>
  );
}

function ListaPratos({ scope, dia, items, staff }) {
  if (!items?.length) return <Text style={{ color: "#6b7280", marginTop: 10 }}>Sem itens cadastrados.</Text>;
  return (
    <View style={{ gap: 10, marginTop: 10 }}>
      {items.map((p) => <PratoCard key={p.id} scope={scope} dia={dia} prato={p} staff={staff} />)}
    </View>
  );
}

function PratoCard({ scope, dia, prato, staff }) {
  const [editPreco, setEditPreco] = useState(String(prato.preco ?? 0));
  async function toggleDisponivel() {
    await MenuStore.updateItem({ scope, dia, id: prato.id, patch: { disponivel: !prato.disponivel } });
  }
  async function salvarPreco() {
    const val = Number((editPreco || "").replace(",", "."));
    if (Number.isNaN(val) || val < 0) { Alert.alert("Preço inválido", "Informe um número válido."); return; }
    await MenuStore.updateItem({ scope, dia, id: prato.id, patch: { preco: val } });
  }
  return (
    <View style={{ backgroundColor: "#f9fafb", borderWidth: 1, borderColor: "#e5e7eb", borderRadius: 12, padding: 12 }}>
      <Text style={{ fontSize: 16, fontWeight: "800" }}>{prato.tipo}</Text>
      <Text style={{ marginTop: 2 }}>{prato.nome}</Text>
      <Text style={{ marginTop: 6, fontWeight: "700" }}>
        {prato.preco > 0 ? `R$ ${prato.preco.toFixed(2)}` : "Sem custo adicional"}
      </Text>
      <Text style={{ marginTop: 4, color: prato.disponivel ? "#065f46" : "#991b1b", fontWeight: "700" }}>
        {prato.disponivel ? "Disponível" : "Indisponível"}
      </Text>

      {staff && (
        <View style={{ marginTop: 10 }}>
          <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
            <Text style={{ fontWeight: "600" }}>Preço:</Text>
            <TextInput
              value={editPreco}
              onChangeText={setEditPreco}
              keyboardType="decimal-pad"
              style={{ borderWidth: 1, borderColor: "#ccc", borderRadius: 8, paddingHorizontal: 8, paddingVertical: 6, minWidth: 80, backgroundColor: "#fff" }}
            />
            <Button title="Salvar" onPress={salvarPreco} variant="secondary" />
          </View>
          <Button title={prato.disponivel ? "Marcar como indisponível" : "Marcar como disponível"} onPress={toggleDisponivel} />
        </View>
      )}
    </View>
  );
}

function EditorAdicionarPrato({ defaultDia, scope }) {
  const [dia, setDia] = useState(defaultDia || "segunda");
  const [tipo, setTipo] = useState("");
  const [nome, setNome] = useState("");
  const [preco, setPreco] = useState("");
  const [saving, setSaving] = useState(false);

  async function add() {
    const price = Number((preco || "0").replace(",", "."));
    if (!nome || !tipo || Number.isNaN(price) || price < 0) {
      Alert.alert("Campos inválidos", "Preencha tipo, nome e preço válido.");
      return;
    }
    setSaving(true);
    const id = `${scope === "daily" ? "hoje" : dia}-${Date.now()}`;
    if (scope === "daily") {
      await MenuStore.patch((s) => {
        const list = [...(s.daily?.pratos || []), { id, tipo, nome, preco: price, disponivel: true }];
        return { daily: { ...s.daily, pratos: list } };
      });
    } else {
      await MenuStore.addItemDia({ dia, item: { id, tipo, nome, preco: price, disponivel: true } });
    }
    setTipo(""); setNome(""); setPreco(""); setSaving(false);
  }

  return (
    <View style={{ backgroundColor: "#eef2ff", borderWidth: 1, borderColor: "#c7d2fe", borderRadius: 12, padding: 12 }}>
      <Text style={{ fontWeight: "900", marginBottom: 8 }}>Adicionar prato ({scope === "daily" ? "Hoje" : "Semanal"})</Text>

      {scope === "weekly" && (
        <View style={{ flexDirection: "row", flexWrap: "wrap", marginBottom: 8 }}>
          {DIAS.map((d) => (
            <DiaPill key={d} title={capitalize(d)} active={dia === d} onPress={() => setDia(d)} />
          ))}
        </View>
      )}

      <Input label="Tipo" value={tipo} onChangeText={setTipo} />
      <Input label="Nome do prato" value={nome} onChangeText={setNome} />
      <Input label="Preço (R$)" value={preco} onChangeText={setPreco} keyboardType="decimal-pad" />
      <Button title={saving ? "Adicionando..." : "Adicionar"} onPress={add} disabled={saving} />
    </View>
  );
}

function CardapioScreen({ user, onBack }) {
  const menu = useMenuRealtime();
  const [tab, setTab] = useState("diario"); // diario | semanal
  const [dia, setDia] = useState(dayOfWeekPT());
  const [refreshing, setRefreshing] = useState(false);

  const staff = isStaff(user);
  const pratosHoje = menu?.daily?.pratos || [];
  const pratosDia = (menu?.weekly?.[dia] || []);

  return (
    <View style={{ flex: 1 }}>
      <SafeAreaView />
      <View style={{ paddingHorizontal: 20, paddingTop: 8 }}>
        <Text style={{ fontSize: 22, fontWeight: "900" }}>Cardápio</Text>
        <View style={{ flexDirection: "row", marginTop: 12 }}>
          <TabPill title="Diário (Hoje)" active={tab === "diario"} onPress={() => setTab("diario")} />
          <TabPill title="Semanal" active={tab === "semanal"} onPress={() => setTab("semanal")} />
        </View>
        {tab === "semanal" && (
          <View style={{ flexDirection: "row", flexWrap: "wrap", marginTop: 10 }}>
            {DIAS.map((d) => (
              <DiaPill key={d} title={capitalize(d)} active={dia === d} onPress={() => setDia(d)} />
            ))}
          </View>
        )}
      </View>

      <ScrollView
        style={{ paddingHorizontal: 20, marginTop: 10 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => setRefreshing(false)} />}
      >
        {tab === "diario" ? (
          <ListaPratos scope="daily" dia={null} items={pratosHoje} staff={staff} />
        ) : (
          <ListaPratos scope="weekly" dia={dia} items={pratosDia} staff={staff} />
        )}

        {staff && (
          <View style={{ marginTop: 20 }}>
            <EditorAdicionarPrato defaultDia={dia} scope={tab === "diario" ? "daily" : "weekly"} />
          </View>
        )}

        <View style={{ height: 40 }} />
      </ScrollView>

      <View style={{ padding: 20 }}>
        <Button title="Voltar" onPress={onBack} variant="secondary" />
      </View>
    </View>
  );
}

/* ============================
   Home de Menu + Telas Vazias
============================ */
function MenuHome({ user, go, onLogout }) {
  return (
    <View style={{ flex: 1, padding: 20 }}>
      <SafeAreaView />
      <Text style={{ fontSize: 22, fontWeight: "900", marginBottom: 12 }}>
        RU — Menu Principal
      </Text>

      <View style={{ marginBottom: 16, backgroundColor: "#f9fafb", padding: 12, borderRadius: 12, borderWidth: 1, borderColor: "#e5e7eb" }}>
        <Text style={{ fontWeight: "700" }}>Olá, {user?.name || "usuário"}!</Text>
        <Text>Perfil: {user?.role}</Text>
        <Text>RA/Matrícula: {user?.raMat}</Text>
      </View>

      <Button title="Cardápio" onPress={() => go("cardapio")} />
      <Button title="Fazer Pedido" onPress={() => go("pedidos")} />
      <Button title="Status do Pedido" onPress={() => go("status")} />
      <Button title="Mesas e Reservas" onPress={() => go("mesas")} />
      <Button title="Avaliação e Feedback" onPress={() => go("avaliacoes")} />
      <Button title="Histórico de Pedidos" onPress={() => go("historico")} />

      <Button title="Sair" onPress={onLogout} variant="secondary" />
    </View>
  );
}

function PlaceholderScreen({ title, onBack }) {
  return (
    <View style={{ flex: 1, padding: 20 }}>
      <SafeAreaView />
      <Text style={{ fontSize: 22, fontWeight: "900", marginBottom: 8 }}>{title}</Text>
      <Text style={{ color: "#6b7280", marginBottom: 16 }}>Em breve…</Text>
      <Button title="Voltar" onPress={onBack} variant="secondary" />
    </View>
  );
}

/* ============================
   App principal (navegação simples por estado)
============================ */
export default function App() {
  const [screen, setScreen] = useState("loading"); // loading | login | register | menu | cardapio | pedidos | status | mesas | avaliacoes | historico
  const [user, setUser] = useState(null);

  useEffect(() => {
    (async () => {
      const u = await currentUser();
      if (u) {
        setUser(u);
        setScreen("menu"); // vai direto ao Menu após autologin
      } else setScreen("login");
    })();
  }, []);

  async function doLogout() {
    await logout();
    setUser(null);
    setScreen("login");
  }

  if (screen === "loading")
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator />
      </View>
    );

  if (screen === "register")
    return <RegisterScreen goLogin={() => setScreen("login")} onDone={(u) => { setUser(u); setScreen("menu"); }} />;

  if (screen === "login")
    return <LoginScreen goRegister={() => setScreen("register")} onLogin={(u) => { setUser(u); setScreen("menu"); }} />;

  if (screen === "menu")
    return (
      <MenuHome
        user={user}
        go={(to) => setScreen(to)}
        onLogout={doLogout}
      />
    );

  if (screen === "cardapio")
    return <CardapioScreen user={user} onBack={() => setScreen("menu")} />;

  if (screen === "pedidos")
    return <PlaceholderScreen title="Fazer Pedido" onBack={() => setScreen("menu")} />;

  if (screen === "status")
    return <PlaceholderScreen title="Status do Pedido" onBack={() => setScreen("menu")} />;

  if (screen === "mesas")
    return <PlaceholderScreen title="Mesas e Reservas" onBack={() => setScreen("menu")} />;

  if (screen === "avaliacoes")
    return <PlaceholderScreen title="Avaliação e Feedback" onBack={() => setScreen("menu")} />;

  if (screen === "historico")
    return <PlaceholderScreen title="Histórico de Pedidos" onBack={() => setScreen("menu")} />;

  // fallback
  return (
    <View style={{ flex: 1, justifyContent: "center", alignItems: "center", padding: 20 }}>
      <Text style={{ fontWeight: "700", marginBottom: 10 }}>Tela desconhecida: {String(screen)}</Text>
      <Button title="Voltar ao Menu" onPress={() => setScreen("menu")} />
    </View>
  );
}
