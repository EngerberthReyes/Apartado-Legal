import { NextResponse } from "next/server";
import { ejecutarConsulta } from "@/libs/db.js";

export const GET = async () => {
  const resultado = await ejecutarConsulta("select * from ctss_tipos_seguros;");

  return NextResponse.json(resultado);
};
