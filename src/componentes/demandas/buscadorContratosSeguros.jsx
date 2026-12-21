"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import useSWR from "swr";
import stylesBusqueda from "./style-busqueda.module.css";
import Loading from "./loading.jsx";

const fetcher = async (url) => {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error("Error al cargar los contratos de seguros");
  }
  return response.json();
};

const normalizarTexto = (texto) => (texto ?? "").toString().toLowerCase();

const BuscadorContratosSeguros = ({ textosFiltrados }) => {
  const [valor, setValor] = useState("");
  const [mostrarContenido, setMostrarContenido] = useState(false);

  const inputRef = useRef(null);
  const rootRef = useRef(null);

  const { data, error, isLoading } = useSWR("/API/ctss_contratos", fetcher, {
    refreshInterval: 5000,
  });

  const notificarFiltro = useCallback(
    (nuevoTexto) => {
      if (typeof textosFiltrados === "function") {
        textosFiltrados(nuevoTexto);
      }
    },
    [textosFiltrados],
  );

  const manejadorInput = (event) => {
    const nuevoValor = event.target.value;
    setValor(nuevoValor);
    setMostrarContenido(nuevoValor.trim().length > 0);
    notificarFiltro(nuevoValor);
  };

  const seleccionarSugerencia = (textoSeleccionado) => {
    setValor(textoSeleccionado);
    setMostrarContenido(false);
    notificarFiltro(textoSeleccionado);
  };

  const letraPresionada = (event) => {
    if (event.key === "Enter" || event.key === "Escape") {
      setMostrarContenido(false);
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

  if (isLoading || !data) {
    return <Loading />;
  }

  const listaContratos = Array.isArray(data)
    ? data
    : Array.isArray(data?.data)
      ? data.data
      : [];

  const termino = valor.trim().toLowerCase();

  const elementosFiltrados = listaContratos.filter((item) => {
    if (Number(item?.id_tipo_contrato) <= 3) return false;
    if (!termino) return true;

    return (
      normalizarTexto(item?.razon_social).includes(termino) ||
      normalizarTexto(item?.categoria_empresa).includes(termino)
    );
  });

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
        <p style={{ fontSize: "15px" }}>Buscador de Contratos en Seguros:</p>
        <input
          ref={inputRef}
          type="text"
          className={`buscador ${stylesBusqueda.buscador}`}
          placeholder="Ej.: Razón social o tipo de seguro"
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
              <section key={item.id ?? `seguro-${index}`}>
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
                    Tipo de Seguro:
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

export default BuscadorContratosSeguros;
