"use client";

import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import useSWR from "swr";
import stylesBusqueda from "./style-busqueda.module.css";

const fetcher = async (url) => {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error("Error al cargar los contratos de seguros");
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

const BuscadorContratosSeguros = ({ textosFiltrados }) => {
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
    setMostrarContenido(true);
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
      const idTipo = Number(item?.id_tipo_contrato);
      if (idTipo <= 3 || Number.isNaN(idTipo)) return false;
      if (!termino) return true;

      return (
        normalizarTexto(item?.razon_social).includes(termino) ||
        normalizarTexto(item?.categoria_empresa).includes(termino) ||
        normalizarTexto(item?.tipo_contrato).includes(termino)
      );
    });
  }, [data, valor]);

  return (
    <section
      ref={rootRef}
      className={`contenedor-principal ${stylesBusqueda.contenedorPrincipal}`}
    >
      <label
        htmlFor="input-buscador-contratos-seguros"
        className={stylesBusqueda.etiqueta}
      >
        Buscador de Contratos en Seguros
      </label>

      <section className={stylesBusqueda.campoWrapper}>
        <input
          id="input-buscador-contratos-seguros"
          ref={inputRef}
          type="text"
          className={`buscador ${stylesBusqueda.buscador} ${
            mostrarContenido ? stylesBusqueda.buscadorAbierto : ""
          }`}
          placeholder="Ej.: Razón social o tipo de seguro"
          value={valor}
          onChange={manejadorInput}
          onKeyDown={letraPresionada}
          onFocus={() => setMostrarContenido(true)}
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
            className={`${stylesBusqueda.container} ${stylesBusqueda.containerAbierto}`}
            role="listbox"
            aria-label="Resultados de búsqueda de seguros"
          >
            {isLoading && !data ? (
              <p className={stylesBusqueda.estadoMensaje}>
                Cargando contratos de seguros...
              </p>
            ) : error ? (
              <p className={stylesBusqueda.estadoMensaje}>
                Error al cargar las predicciones de los registros.
              </p>
            ) : elementosFiltrados.length === 0 ? (
              <p className={stylesBusqueda.estadoMensaje}>Sin resultados.</p>
            ) : (
              elementosFiltrados.map((item, index) => {
                const razonSocial = item?.razon_social ?? "Sin razón social";
                const categoria =
                  item?.categoria_empresa ??
                  item?.tipo_contrato ??
                  "Sin categoría";
                const claveUnica = `${item?.id_contrato ?? "seguro"}-${index}`;

                return (
                  <section
                    key={claveUnica}
                    className={stylesBusqueda.grupoResultado}
                  >
                    <button
                      type="button"
                      className={`${stylesBusqueda.elemento} ${stylesBusqueda.elementoEncontrado}`}
                      onClick={() => seleccionarSugerencia(razonSocial)}
                    >
                      {razonSocial}
                    </button>

                    <button
                      type="button"
                      className={stylesBusqueda.subElemento}
                      onClick={() => seleccionarSugerencia(categoria)}
                    >
                      <span className={stylesBusqueda.etiquetaServicio}>
                        Tipo de Seguro:
                      </span>
                      <span className={stylesBusqueda.valorServicio}>
                        {categoria}
                      </span>
                    </button>
                  </section>
                );
              })
            )}
          </section>
        )}
      </section>
    </section>
  );
};

export default BuscadorContratosSeguros;
