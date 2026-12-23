import mysql from "mysql2/promise";

const configuracionDb = {
  host: process.env.DB_HOST ?? "127.0.0.1",
  user: process.env.DB_USER ?? "root",
  password: process.env.DB_PASSWORD ?? "",
  port: Number(process.env.DB_PORT ?? 3306),
  database:
    process.env.DB_NAME ?? "contrataciones_turisticas_servicios_seguros",
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
};

const globalForDb = globalThis;

export const conexion =
  globalForDb.__ctssMysqlConnection ?? mysql.createPool(configuracionDb);

if (process.env.NODE_ENV !== "production") {
  globalForDb.__ctssMysqlConnection = conexion;
}

const ejecutarConsulta = async (sql, valores = []) => {
  const [resultados] = await conexion.execute(sql, valores);
  return resultados;
};

export { conexion, ejecutarConsulta };
