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