import { NextResponse } from "next/server";
import { writeFile } from "fs/promises";
import path from "path";

export const POST = async (request) => {
  try {
    const data = await request.formData();
    const imagen = data.get("file");

    if (!imagen || typeof imagen === "string") {
      return NextResponse.json(
        { error: "No se recibió un archivo válido en el campo 'file'." },
        { status: 400 },
      );
    }

    const bytes = await imagen.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const safeFileName = path.basename(imagen.name);
    const archivoPath = path.join(process.cwd(), "public", safeFileName);

    await writeFile(archivoPath, buffer);

    return NextResponse.json({
      filename: safeFileName,
      size: imagen.size,
      type: imagen.type,
      url: `/${safeFileName}`,
    });
  } catch (error) {
    console.error("Error al guardar el archivo:", error);
    return NextResponse.json(
      { error: "Error al subir el archivo." },
      { status: 500 },
    );
  }
};
