"use client";

import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import useSWR from "swr";
import stylesBusqueda from "./style-busqueda.module.css";
import Loading from "./loading.jsx";

const MAX_TIPO_CONTRATO_SERVICIO = 3;

const fetcher = async (url) => {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error("Error al cargar los contratos");
  }
  return response.json();
};

const normalizarTexto = (texto) => (texto ?? "").toString().toLowerCase();

const BuscadorContratos = ({
  textFiltrado,
  textosFiltrados,
  setTextosFiltrados,
  modo = "general",
}) => {
  const callbackFiltro = setTextosFiltrados ?? textosFiltrados;
  const valorExterno = typeof textFiltrado === "string" ? textFiltrado : "";

  const [valor, setValor] = useState(valorExterno);
  const [mostrarContenido, setMostrarContenido] = useState(false);

  const inputRef = useRef(null);
  const rootRef = useRef(null);

  useEffect(() => {
    if (typeof textFiltrado === "string" && textFiltrado !== valor) {
      setValor(textFiltrado);
    }
  }, [textFiltrado, valor]);

  const { data, error, isLoading } = useSWR("/API/ctss_contratos", fetcher, {
    refreshInterval: 5000,
    revalidateOnFocus: false,
    keepPreviousData: true,
  });

  const notificarFiltro = useCallback(
    (nuevoTexto) => {
      if (typeof callbackFiltro === "function") {
        callbackFiltro(nuevoTexto);
      }
    },
    [callbackFiltro],
  );

  const manejadorInput = (event) => {
    const nuevoValor = event.target.value;
    setValor(nuevoValor);
    setMostrarContenido(nuevoValor.trim().length > 0);
    notificarFiltro(nuevoValor);
  };

  const seleccionarSugerencia = useCallback(
    (textoSeleccionado) => {
      const textoLimpio = (textoSeleccionado ?? "").toString();
      setValor(textoLimpio);
      setMostrarContenido(false);
      notificarFiltro(textoLimpio);
    },
    [notificarFiltro],
  );

  const elementosFiltrados = useMemo(() => {
    const listaContratos = Array.isArray(data)
      ? data
      : Array.isArray(data?.data)
        ? data.data
        : [];

    const termino = valor.trim().toLowerCase();

    const filtrados = listaContratos.filter((item) => {
      if (
        modo === "servicios" &&
        Number(item?.id_tipo_contrato) > MAX_TIPO_CONTRATO_SERVICIO
      ) {
        return false;
      }
      if (!termino) return true;

      return (
        normalizarTexto(item?.razon_social).includes(termino) ||
        normalizarTexto(item?.categoria_empresa).includes(termino)
      );
    });

    const vistos = new Set();
    return filtrados.filter((item) => {
      const clave = `${normalizarTexto(item?.razon_social)}|${normalizarTexto(item?.categoria_empresa)}`;
      if (vistos.has(clave)) return false;
      vistos.add(clave);
      return true;
    });
  }, [data, valor, modo]);

  const letraPresionada = (event) => {
    if (event.key === "Escape") {
      setMostrarContenido(false);
    } else if (
      event.key === "Enter" &&
      mostrarContenido &&
      elementosFiltrados.length > 0
    ) {
      event.preventDefault();
      const primera = elementosFiltrados[0];
      seleccionarSugerencia(
        primera?.razon_social || primera?.categoria_empresa || "",
      );
    }
  };

  useEffect(() => {
    const clickFuera = (event) => {
      if (rootRef.current && !rootRef.current.contains(event.target)) {
        setMostrarContenido(false);
      }
    };

    document.addEventListener("mousedown", clickFuera);
    return () => {
      document.removeEventListener("mousedown", clickFuera);
    };
  }, []);

  if (error) {
    return (
      <section className={stylesBusqueda.contenedorPrincipal}>
        <p className={stylesBusqueda.elemento}>
          Error al cargar las predicciones de los registros.
        </p>
      </section>
    );
  }

  if (isLoading && !data) {
    return <Loading />;
  }

  const tituloBuscador =
    modo === "servicios"
      ? "Buscador de Contratos en Servicios:"
      : "Buscador de Contratos:";

  const etiquetaTipo =
    modo === "servicios" ? "Tipo de Servicio:" : "Tipo / Categoría:";

  return (
    <section
      ref={rootRef}
      style={{ position: "relative" }}
      className={`contenedor-principal ${stylesBusqueda.contenedorPrincipal}`}
    >
      <section
        style={{
          position: "relative",
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-start",
          justifyContent: "flex-end",
        }}
      >
        <p style={{ fontSize: "15px" }}>{tituloBuscador}</p>
        <input
          ref={inputRef}
          type="text"
          className={`buscador ${stylesBusqueda.buscador}`}
          placeholder="Ej.: Razón social o tipo de contrato"
          value={valor}
          onChange={manejadorInput}
          onKeyDown={letraPresionada}
          onFocus={() => {
            if (valor.trim().length > 0) {
              setMostrarContenido(true);
            }
          }}
        />
      </section>

      {mostrarContenido && (
        <section
          className={`container ${stylesBusqueda.container}`}
          style={{
            display: "block",
            zIndex: 250,
            top: "4.4rem",
            background: "#eeeeeee8",
            height: elementosFiltrados.length < 3 ? "auto" : "40vh",
            overflow: "auto",
          }}
        >
          {elementosFiltrados.length === 0 ? (
            <p className={stylesBusqueda.elemento}>Sin resultados.</p>
          ) : (
            elementosFiltrados.map((item, index) => (
              <section
                key={
                  item.id ??
                  item.id_contrato ??
                  `${item.razon_social ?? "contrato"}-${index}`
                }
              >
                <p
                  className={`elemento ${stylesBusqueda.elemento}`}
                  style={{ cursor: "pointer" }}
                  onClick={() => seleccionarSugerencia(item.razon_social)}
                >
                  {item.razon_social}
                </p>
                <section>
                  <p
                    style={{ background: "#f2d709ab", color: "#000000" }}
                    className={stylesBusqueda.elemento}
                  >
                    {etiquetaTipo}
                  </p>
                  <p
                    style={{
                      background: "#f2d709e8",
                      color: "#000000",
                      borderRadius: "5px",
                      cursor: "pointer",
                    }}
                    className={`elemento ${stylesBusqueda.elemento}`}
                    onClick={() =>
                      seleccionarSugerencia(item.categoria_empresa)
                    }
                  >
                    {item.categoria_empresa}
                  </p>
                </section>
              </section>
            ))
          )}
        </section>
      )}
    </section>
  );
};

export default BuscadorContratos;
