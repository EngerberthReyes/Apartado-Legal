"use client";

import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import useSWR from "swr";
import stylesBusqueda from "./style-busqueda.module.css";

const fetcher = async (url) => {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error("Error al cargar los contratos");
  }
  return response.json();
};

const normalizarTexto = (texto) =>
  (texto ?? "")
    .toString()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

const BuscadorContratos = ({ textosFiltrados }) => {
  const [valor, setValor] = useState("");
  const [mostrarContenido, setMostrarContenido] = useState(false);

  const inputRef = useRef(null);
  const rootRef = useRef(null);

  const { data, error, isLoading } = useSWR("/API/ctss_contratos", fetcher, {
    refreshInterval: 5000,
    keepPreviousData: true,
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

  const limpiarBusqueda = () => {
    setValor("");
    setMostrarContenido(false);
    notificarFiltro("");
    inputRef.current?.focus();
  };

  const seleccionarSugerencia = useCallback(
    (textoSeleccionado) => {
      const textoLimpio = (textoSeleccionado ?? "").toString().trim();
      setValor(textoLimpio);
      setMostrarContenido(false);
      notificarFiltro(textoLimpio);
    },
    [notificarFiltro],
  );

  const letraPresionada = (event) => {
    if (event.key === "Escape") {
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

  const elementosFiltrados = useMemo(() => {
    const listaContratos = Array.isArray(data)
      ? data
      : Array.isArray(data?.data)
        ? data.data
        : [];

    const termino = normalizarTexto(valor);

    return listaContratos.filter((item) => {
      if (Number(item?.id_tipo_contrato) > 3) return false;
      if (!termino) return true;

      return (
        normalizarTexto(item?.razon_social).includes(termino) ||
        normalizarTexto(item?.categoria_empresa).includes(termino)
      );
    });
  }, [data, valor]);

  return (
    <section
      ref={rootRef}
      className={`contenedor-principal ${stylesBusqueda.contenedorPrincipal}`}
    >
      <label
        htmlFor="input-buscador-contratos"
        className={stylesBusqueda.etiqueta}
      >
        Buscador de Contratos en Servicios
      </label>

      <section className={stylesBusqueda.campoWrapper}>
        <input
          id="input-buscador-contratos"
          ref={inputRef}
          type="text"
          className={`buscador ${stylesBusqueda.buscador}`}
          placeholder="Ej.: Razón social o tipo de servicio"
          value={valor}
          onChange={manejadorInput}
          onKeyDown={letraPresionada}
          onFocus={() => {
            if (valor.trim().length > 0) {
              setMostrarContenido(true);
            }
          }}
          autoComplete="off"
        />

        {valor && (
          <button
            type="button"
            onClick={limpiarBusqueda}
            className={stylesBusqueda.botonLimpiar}
            aria-label="Limpiar búsqueda"
          >
            ✕
          </button>
        )}
      </section>

      {mostrarContenido && (
        <section
          className={`container ${stylesBusqueda.container} ${stylesBusqueda.containerAbierto}`}
          role="listbox"
          aria-label="Resultados de búsqueda"
        >
          {isLoading && !data ? (
            <p className={stylesBusqueda.estadoMensaje}>
              Cargando contratos...
            </p>
          ) : error ? (
            <p className={stylesBusqueda.estadoMensaje}>
              Error al cargar las predicciones de los registros.
            </p>
          ) : elementosFiltrados.length === 0 ? (
            <p
              className={stylesBusqueda.estadoMensaje}
              style={{
                cursor: "default",
              }}
            >
              Sin resultados.
            </p>
          ) : (
            elementosFiltrados.map((item, index) => {
              const razonSocial = item?.razon_social ?? "Sin razón social";
              const categoria = item?.categoria_empresa ?? "Sin categoría";

              return (
                <section className={stylesBusqueda.campoWrapper}>
                  <input
                    id="input-buscador-contratos"
                    ref={inputRef}
                    type="text"
                    className={`buscador ${stylesBusqueda.buscador} ${
                      mostrarContenido ? stylesBusqueda.buscadorAbierto : ""
                    }`}
                    placeholder="Ej.: Razón social o tipo de servicio"
                    value={valor}
                    onChange={manejadorInput}
                    onKeyDown={letraPresionada}
                    onFocus={() => {
                      if (valor.trim().length > 0) {
                        setMostrarContenido(true);
                      }
                    }}
                    autoComplete="off"
                  />

                  {valor && (
                    <button
                      type="button"
                      onClick={limpiarBusqueda}
                      className={stylesBusqueda.botonLimpiar}
                      aria-label="Limpiar búsqueda"
                    >
                      ✕
                    </button>
                  )}

                  {mostrarContenido && (
                    <section
                      className={`container ${stylesBusqueda.container} ${stylesBusqueda.containerAbierto}`}
                      role="listbox"
                      aria-label="Resultados de búsqueda"
                    >
                      {/* ...contenido de resultados... */}
                    </section>
                  )}
                </section>
              );
            })
          )}
        </section>
      )}
    </section>
  );
};

export default BuscadorContratos;
