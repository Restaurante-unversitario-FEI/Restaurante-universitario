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
  KeyboardAvoidingView,
  Platform,
} from "react-native";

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

// ---------- Funções auxiliares ----------
const hash = (pw) => {
  let h = 0;
  for (let i = 0; i < pw.length; i++) h = (h * 31 + pw.charCodeAt(i)) >>> 0;
  return String(h);
};

const USERS_KEY = "RU_USERS";
const SESSION_KEY = "RU_SESSION";

async function getUsers() {
  const raw = await Storage.getItem(USERS_KEY);
  return raw ? JSON.parse(raw) : [];
}
async function saveUsers(list) {
  await Storage.setItem(USERS_KEY, JSON.stringify(list));
}

// ---------- Regras de negócio ----------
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

// ---------- Componentes de UI ----------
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

// ---------- Telas ----------
function RegisterScreen({ goLogin, onDone }) {
  const [name, setName] = useState("");
  const [cpf, setCpf] = useState("");
  const [raMat, setRaMat] = useState("");
  const [role, setRole] = useState("aluno");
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
      const user = await register({ name, cpf, raMat, role, password });
      Alert.alert("Sucesso", `Bem-vindo(a), ${user.name}!`);
      onDone(user);
    } catch (e) {
      Alert.alert("Erro", e.message);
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
      <View style={{ flexDirection: "row", gap: 10 }}>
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
      }}
    >
      <Text style={{ fontWeight: "700", color: active ? "#1d4ed8" : "#111" }}>{role}</Text>
    </TouchableOpacity>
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
      Alert.alert("Erro no login", e.message);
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

function Home({ user, onLogout }) {
  return (
    <View style={{ flex: 1, padding: 20 }}>
      <SafeAreaView />
      <Text style={{ fontSize: 22, fontWeight: "900" }}>Bem-vindo(a) ao RU</Text>
      <View style={{ marginTop: 16, backgroundColor: "#f9fafb", padding: 16, borderRadius: 12 }}>
        <Text style={{ fontWeight: "700", marginBottom: 4 }}>Usuário: {user.name}</Text>
        <Text>CPF: {user.cpf}</Text>
        <Text>Perfil: {user.role}</Text>
        <Text>RA/Matrícula: {user.raMat}</Text>
      </View>
      <Button title="Sair" onPress={onLogout} />
    </View>
  );
}

// ---------- App principal ----------
export default function App() {
  const [screen, setScreen] = useState("loading");
  const [user, setUser] = useState(null);

  useEffect(() => {
    (async () => {
      const u = await currentUser();
      if (u) {
        setUser(u);
        setScreen("home");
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
    return <RegisterScreen goLogin={() => setScreen("login")} onDone={(u) => { setUser(u); setScreen("home"); }} />;

  if (screen === "home") return <Home user={user} onLogout={doLogout} />;

  return <LoginScreen goRegister={() => setScreen("register")} onLogin={(u) => { setUser(u); setScreen("home"); }} />;
}
