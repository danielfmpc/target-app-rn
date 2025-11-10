import { useSQLiteContext } from "expo-sqlite";

export type TargetCreate = {
  name: string;
  amount: number;
};

export type TargetUpdate = TargetCreate & {
  id: number;
};

export type TargetResponse = {
  id: string;
  name: string;
  amount: number;
  current: number;
  percentage: number;
  created_at: Date;
  updated_at: Date;
};

export function useTargetDatabase() {
  const database = useSQLiteContext();

  async function create(data: TargetCreate) {
    const statement = await database.prepareAsync(
      "INSERT INTO targets (name, amount) VALUES ($name, $amount)"
    );

    statement.executeAsync({
      $name: data.name,
      $amount: data.amount,
    });
  }

  async function listByClosestTarget() {
    return await database.getAllAsync<TargetResponse>(
      `
        SELECT 
          t1.id, 
          t1.name, 
          t1.amount,
          COALESCE(SUM(t2.amount), 0) as current,
          COALESCE((SUM(t2.amount) / t1.amount) * 100, 0) as percentage,
          t1.created_at,
          t1.updated_at
        FROM targets t1
        LEFT JOIN transactions t2 ON t1.id = t2.target_id
        GROUP BY t1.id, t1.name, t1.amount
        ORDER BY percentage DESC
      `
    );
  }

  async function show(id: number) {
    return await database.getFirstAsync<TargetResponse>(
      `
        SELECT 
          t1.id, 
          t1.name, 
          t1.amount,
          COALESCE(SUM(t2.amount), 0) as current,
          COALESCE((SUM(t2.amount) / t1.amount) * 100, 0) as percentage,
          t1.created_at,
          t1.updated_at
        FROM targets t1
        LEFT JOIN transactions t2 ON t1.id = t2.target_id
        WHERE t1.id = $id
      `,
      {
        $id: id,
      }
    );
  }

  async function update(data: TargetUpdate) {
    const statement = await database.prepareAsync(
      `
        UPDATE targets SET
          name = $name,
          amount = $amount,
          updated_at = CURRENT_TIMESTAMP
        WHERE id = $id
      `
    );

    statement.executeAsync({
      $name: data.name,
      $amount: data.amount,
      $id: data.id,
    });
  }

  async function remove(id: number) {
    await database.runAsync("DELETE FROM targets WHERE id = ?", id);
  }

  return {
    create,
    listBySavedValue: listByClosestTarget,
    show,
    update,
    remove,
  };
}
