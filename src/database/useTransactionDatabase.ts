import { useSQLiteContext } from "expo-sqlite";

export type TransactionCreate = {
  target_id: number;
  amount: number;
  observation?: string;
};
export type TransactionResponse = {
  id: number;
  target_id: number;
  amount: number;
  observation?: string;
  created_at: Date;
  updated_at: Date;
};

export type SummaryResponse = {
  input: number;
  output: number;
};
export function useTransactionDatabase() {
  const database = useSQLiteContext();

  async function create(data: TransactionCreate) {
    const statement = await database.prepareAsync(
      `
        INSERT INTO transactions (target_id, amount, observation) 
        VALUES ($target_id, $amount, $observation)
      `
    );

    statement.executeAsync({
      $target_id: data.target_id,
      $amount: data.amount,
      $observation: data.observation,
    });
  }

  async function listByTargetId(id: number) {
    return await database.getAllAsync<TransactionResponse>(
      `
        SELECT
          t1.id,
          t1.target_id,
          t1.amount,
          t1.observation,
          t1.created_at,
          t1.updated_at
        FROM transactions t1
        WHERE t1.target_id = $id
        ORDER BY t1.created_at DESC
      `,
      { $id: id }
    );
  }

  async function remove(id: number) {
    await database.runAsync("DELETE FROM transactions WHERE id = ?", id);
  }

  async function summary() {
    return await database.getFirstAsync<SummaryResponse>(
      `
        SELECT
          COALESCE(SUM(CASE WHEN t1.amount > 0 THEN t1.amount ELSE 0 END), 0) AS input,
          COALESCE(SUM(CASE WHEN t1.amount < 0 THEN t1.amount ELSE 0 END), 0) AS output
        FROM transactions t1
      `
    );
  }

  return {
    create,
    listByTargetId,
    remove,
    summary,
  };
}
