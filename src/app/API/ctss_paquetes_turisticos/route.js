import { NextResponse } from "next/server";
import { ejecutarConsulta } from "@/libs/db.js";

export const GET = async () => {
  const resultado = await ejecutarConsulta(
    "select costo from ctss_paquetes_turisticos as pt, ctss_tipos_servicios as ts where pt.id_paquete_turistico = ts.id_paquete_turistico",
  );

  return NextResponse.json(resultado);
};

export const POST = async () => {
  const resultado = await ejecutarConsulta(
    "select capacidad from ctss_paquetes_turisticos as pt, ctss_tipos_servicios as ts where pt.id_paquete_turistico = ts.id_paquete_turistico",
  );

  return NextResponse.json(resultado);
};
