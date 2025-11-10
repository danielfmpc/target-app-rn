import { List } from "@/components/List";
import { PageHeader } from "@/components/PageHeader";
import { Progress } from "@/components/Progress";
import { router, useFocusEffect, useLocalSearchParams } from "expo-router";
import { Alert, StatusBar, View } from "react-native";
import { Transaction, TransactionProps } from "@components/Transaction";
import { Button } from "@/components/Button";
import { useTargetDatabase } from "@/database/useTargetDatabase";
import React, { useCallback, useState } from "react";
import { numberToCurrency } from "@/utils/numberToCurrency";
import { Loading } from "@/components/Loading";
import { useTransactionDatabase } from "@/database/useTransactionDatabase";
import { TransactionTypes } from "@/utils/transactionsType";
import dayjs from "dayjs";

export default function InProgress() {
  const [transactions, setTransactions] = useState<TransactionProps[]>([]);
  const [isFetching, setIsFetching] = useState(true);

  const [details, setDetails] = useState({
    name: "",
    current: "R$ 0,00",
    target: "R$ 0,00",
    percentage: 0,
  });
  const params = useLocalSearchParams<{ id: string }>();
  const targetDatabase = useTargetDatabase();
  const transactionDatabase = useTransactionDatabase();

  async function fetchDatails() {
    try {
      const response = await targetDatabase.show(Number(params.id));

      setDetails({
        name: response.name,
        current: numberToCurrency(response.current),
        percentage: response.percentage,
        target: numberToCurrency(response.amount),
      });
    } catch (error) {
      console.log(error);
      Alert.alert("Erro", "Não foi possivel carregar os detalhes da meta");
    }
  }

  async function fetchTransactions() {
    console.log(params.id);
    try {
      const response = await transactionDatabase.listByTargetId(
        Number(params.id)
      );

      console.log("response", response);

      const teste = response.map((item) => ({
        id: String(item.id),
        value: numberToCurrency(item.amount),
        date: dayjs(item.created_at).format("DD/MM/YYYY [às] HH:mm:ss"),
        description: item.observation,
        type:
          item.amount < 0 ? TransactionTypes.Output : TransactionTypes.Input,
      }));

      setTransactions(teste);
    } catch (error) {
      console.log(error);
      Alert.alert("Erro", "Não foi possivel carregar as transações");
    }
  }

  async function remove(id: string) {
    try {
      await transactionDatabase.remove(Number(id));
      fetchData();
      Alert.alert("Transação", "Transação removida com sucesso");
    } catch (error) {
      console.log(error);
      Alert.alert("Erro", "Não foi possivel remover a transação");
    }
  }

  async function handleTransactionRemove(id: string) {
    Alert.alert("Remover", "Deseja realmente remover?", [
      { text: "Não", style: "cancel" },
      { text: "Sim", onPress: () => remove(id) },
    ]);
  }

  async function fetchData() {
    const fetchDetailsPromise = fetchDatails();
    const fetchTransactionsPromise = fetchTransactions();

    await Promise.all([fetchDetailsPromise, fetchTransactionsPromise]);

    setIsFetching(false);
  }

  useFocusEffect(
    useCallback(() => {
      fetchData();
    }, [])
  );

  if (isFetching) return <Loading />;

  return (
    <View style={{ flex: 1, padding: 24, gap: 32 }}>
      <StatusBar barStyle="dark-content" />

      <PageHeader
        title={details.name}
        rightButton={{
          icon: "edit",
          onPress: () => router.navigate(`/target?id=${params.id}`),
        }}
      />
      <Progress data={details} />
      <List
        title="Transações"
        data={transactions}
        renderItem={({ item }) => (
          <Transaction
            data={item}
            onRemove={() => handleTransactionRemove(item.id)}
          />
        )}
        emptyMessage="Nenhum transação. Toque em nova transação para guardar seu primeiro dinheiro aqui."
      />
      <Button
        title="Nova transação"
        onPress={() => router.navigate(`/transaction/${params.id}`)}
      />
    </View>
  );
}
