import { NextResponse } from "next/server";
import { writeFile, mkdir } from "fs/promises";
import path from "path";
import crypto from "crypto";

const TIPOS_PERMITIDOS = new Map([
  ["image/jpeg", ".jpg"],
  ["image/png", ".png"],
  ["image/webp", ".webp"],
]);

const MAX_BYTES = 5 * 1024 * 1024; // 5 MB

export const POST = async (request) => {
  try {
    const data = await request.formData();
    const archivo = data.get("file");

    if (!archivo || typeof archivo === "string") {
      return NextResponse.json(
        { error: "No se recibió un archivo válido en el campo 'file'." },
        { status: 400 },
      );
    }

    const extension = TIPOS_PERMITIDOS.get(archivo.type);
    if (!extension) {
      return NextResponse.json(
        { error: "Solo se permiten imágenes JPG, PNG o WEBP." },
        { status: 400 },
      );
    }

    if (archivo.size <= 0 || archivo.size > MAX_BYTES) {
      return NextResponse.json(
        { error: "El tamaño del archivo debe ser mayor a 0 y máximo de 5 MB." },
        { status: 400 },
      );
    }

    const bytes = await archivo.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const carpetaDestino = path.join(
      process.cwd(),
      "public",
      "Firmas_de_Representantes_Subidos",
    );
    await mkdir(carpetaDestino, { recursive: true });

    const nombreSeguro = `${crypto.randomUUID()}${extension}`;
    const archivoPath = path.join(carpetaDestino, nombreSeguro);

    await writeFile(archivoPath, buffer);

    return NextResponse.json({
      filename: nombreSeguro,
      originalName: path.basename(archivo.name),
      size: archivo.size,
      type: archivo.type,
      url: `/Firmas_de_Representantes_Subidos/${nombreSeguro}`,
    });
  } catch (error) {
    console.error("Error al guardar el archivo:", error);
    return NextResponse.json(
      { error: "Error al subir el archivo." },
      { status: 500 },
    );
  }
};
