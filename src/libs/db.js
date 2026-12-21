import mysql from "serverless-mysql";

const configuracionDb = {
  host: process.env.DB_HOST ?? "localhost",
  user: process.env.DB_USER ?? "root",
  password: process.env.DB_PASSWORD ?? "",
  port: Number(process.env.DB_PORT ?? 3306),
  database:
    process.env.DB_NAME ?? "contrataciones_turisticas_servicios_seguros",
};

const globalForDb = globalThis;

export const conexion =
  globalForDb.__ctssMysqlConnection ??
  mysql({
    config: configuracionDb,
  });

if (process.env.NODE_ENV !== "production") {
  globalForDb.__ctssMysqlConnection = conexion;
}

export async function ejecutarConsulta(sql, valores = []) {
  try {
    const resultados = await conexion.query(sql, valores);
    return resultados;
  } finally {
    await conexion.end();
  }
}
