import { NextResponse } from "next/server";
import { ejecutarConsulta } from "@/libs/db.js";

export const GET = async (request, context) => {
  const { id } = await context.params;

  const resultado = await ejecutarConsulta(
    "select razon_social from ctss_empresas as e join ctss_tipos_de_empresas as te on te.id_tipo_empresa = e.id_tipo_empresa where te.id_tipo_empresa = ?;",
    [Number(id)],
  );

  return NextResponse.json(resultado);
};
