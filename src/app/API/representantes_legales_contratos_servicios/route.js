import { NextResponse } from "next/server";
import { ejecutarConsulta } from "@/libs/db.js";

export const GET = async () => {
  const resultado = await ejecutarConsulta(
    "select * from representantes_legales_contratos_servicios;",
  );

  return NextResponse.json(resultado);
};
