import { NextResponse } from "next/server";
import { ejecutarConsulta } from "@/libs/db.js";

export const GET = async () => {
  const resultado = await ejecutarConsulta(
    "select tipo_pago from ctss_metodos_pagos as mp, ctss_contratos as c where c.id_metodo_pago = mp.id_metodo_pago",
  );

  return NextResponse.json(resultado);
};

export const POST = async () => {
  const resultado = await ejecutarConsulta(
    "select capacidad from ctss_paquetes_turisticos as pt, ctss_tipos_servicios as ts where pt.id_paquete_turistico = ts.id_paquete_turistico",
  );

  return NextResponse.json(resultado);
};
