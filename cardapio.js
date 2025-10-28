function CardapioScreen({ onBack }) {
  const menu = useMenuRealtime();
  const [tab, setTab] = useState("diario"); // diario | semanal
  const [dia, setDia] = useState(dayOfWeekPT());
  const [refreshing, setRefreshing] = useState(false);

  if (!menu) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator />
      </View>
    );
  }

  const pratosHoje = menu?.daily?.pratos || [];
  const pratosDia = menu?.weekly?.[dia] || [];

  async function onRefresh() {
    setRefreshing(true);
    // simula refresh (recarrega do storage)
    const s = await MenuStore.get();
    // setMenu acontece via subscribe; aqui só aguardamos um tick
    setTimeout(() => setRefreshing(false), 400);
  }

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
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {tab === "diario" ? (
          <ListaPratos items={pratosHoje} />
        ) : (
          <ListaPratos items={pratosDia} />
        )}
        <View style={{ height: 40 }} />
      </ScrollView>

      <View style={{ padding: 20 }}>
        <Button title="Voltar" onPress={onBack} variant="secondary" />
      </View>
    </View>
  );
}