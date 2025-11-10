import { Button } from "@/components/Button";
import { CurrencyInput } from "@/components/CurrencyInput";
import { Input } from "@/components/Input";
import { PageHeader } from "@/components/PageHeader";
import { useTargetDatabase } from "@/database/useTargetDatabase";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { Alert, StatusBar, View } from "react-native";

export default function Target() {
  const [isProcessing, setIsProcessing] = useState(false);
  const [name, setName] = useState("");
  const [amount, setAmount] = useState(0);

  const params = useLocalSearchParams<{ id?: string }>();
  const database = useTargetDatabase();

  function handleSave() {
    if (!name.trim() || amount <= 0)
      return Alert.alert("Atenção", "Preencha nome e valor.");

    setIsProcessing(true);

    if (params.id) update();
    else create();
  }

  async function create() {
    try {
      await database.create({ name, amount });

      Alert.alert("Nova meta", "Meta criada com sucesso", [
        {
          text: "Ok",
          onPress: () => router.back(),
        },
      ]);
    } catch (error) {
      console.log(error);
      Alert.alert("Erro", "NBão foi possível criar nova meta");
    } finally {
      setIsProcessing(false);
    }
  }

  async function update() {
    try {
      await database.update({ id: Number(params.id), name, amount });

      Alert.alert("Nova meta", "Meta atualizada com sucesso", [
        {
          text: "Ok",
          onPress: () => router.back(),
        },
      ]);
    } catch (error) {
      console.log(error);
      Alert.alert("Erro", "NBão foi possível atualizar a meta");
    } finally {
      setIsProcessing(false);
    }
  }

  async function fetchDatails(id: number) {
    try {
      const response = await database.show(id);

      setName(response.name);
      setAmount(response.amount);
    } catch (error) {
      Alert.alert("Erro", "Erro ao buscar detalhes da meta");
    }
  }

  async function remove() {
    try {
      await database.remove(Number(params.id));
      Alert.alert("Meta", "Meta removida", [
        { text: "Ok", onPress: () => router.dismissAll() },
      ]);
    } catch (error) {
      console.log(error);
      Alert.alert("Erro", "Erro ao deletar da meta");
    }
  }

  async function handleRemove() {
    if (!params.id) return;

    Alert.alert("Remover", "Deseja realmente remover?", [
      { text: "Não", style: "cancel" },
      { text: "Sim", onPress: remove },
    ]);
  }

  useEffect(() => {
    if (params.id) fetchDatails(Number(params.id));
  }, [params.id]);

  return (
    <View style={{ flex: 1, padding: 24 }}>
      <StatusBar barStyle="dark-content" />

      <PageHeader
        title="Meta"
        subTitle="Economize para alcançar sua meta finaceira"
        rightButton={
          params.id ? { icon: "delete", onPress: handleRemove } : undefined
        }
      />
      <View style={{ marginTop: 32, gap: 24 }}>
        <Input
          label="Nome da meta"
          placeholder="Ex: Viagem paraa praia, Apple Watch"
          value={name}
          onChangeText={setName}
        />
        <CurrencyInput
          label="Valor alvo"
          value={amount}
          onChangeValue={setAmount}
        />
        <Button
          title="Salvar"
          isProcessing={isProcessing}
          onPress={handleSave}
        />
      </View>
    </View>
  );
}
