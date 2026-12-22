"use client";

import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import useSWR from "swr";
import stylesBusqueda from "./style-busqueda.module.css";

const fetcher = async (url) => {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error("Error al cargar las demandas de servicios");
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

const esDemandaServicio = (item) => {
  const tipo = Number(item?.id_tipo_contrato);
  if (Number.isFinite(tipo) && tipo >= 1 && tipo <= 3) return true;
  const texto = normalizarTexto(item?.tipo_contrato);
  return ["hospedaje", "transporte", "restaurante"].some((k) =>
    texto.includes(k),
  );
};

const obtenerServicioDemandado = (item) =>
  item?.servicio_demandado ?? item?.razon_social ?? "";

const obtenerTipoServicioDemandado = (item) =>
  item?.tipo_de_servicio_demandado ?? item?.tipo_contrato ?? "";

const BuscadorDemandasServicios = ({ textosFiltrados }) => {
  const [valor, setValor] = useState("");
  const [mostrarContenido, setMostrarContenido] = useState(false);

  const inputRef = useRef(null);
  const rootRef = useRef(null);

  const { data, error, isLoading } = useSWR("/API/ctss_demandas", fetcher, {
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

  const teclaPresionada = (event) => {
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
    const listaDemandas = Array.isArray(data)
      ? data
      : Array.isArray(data?.data)
        ? data.data
        : [];

    const termino = normalizarTexto(valor);
    const vistos = new Set();

    return listaDemandas
      .filter((item) => {
        if (!esDemandaServicio(item)) return false;
        if (!termino) return true;

        return (
          normalizarTexto(obtenerServicioDemandado(item)).includes(termino) ||
          normalizarTexto(obtenerTipoServicioDemandado(item)).includes(termino)
        );
      })
      .filter((item) => {
        const claveDedupe = `${normalizarTexto(
          obtenerServicioDemandado(item),
        )}|${normalizarTexto(obtenerTipoServicioDemandado(item))}`;
        if (vistos.has(claveDedupe)) return false;
        vistos.add(claveDedupe);
        return true;
      });
  }, [data, valor]);

  return (
    <section
      ref={rootRef}
      className={`contenedor-principal ${stylesBusqueda.contenedorPrincipal}`}
    >
      <label
        htmlFor="input-buscador-demandas-servicios"
        className={stylesBusqueda.etiqueta}
      >
        Buscador de Demandas en Servicios
      </label>

      <section className={stylesBusqueda.campoWrapper}>
        <input
          id="input-buscador-demandas-servicios"
          ref={inputRef}
          type="text"
          className={`buscador ${stylesBusqueda.buscador} ${
            mostrarContenido ? stylesBusqueda.buscadorAbierto : ""
          }`}
          placeholder="Ej.: Razón social o tipo de servicio demandado"
          value={valor}
          onChange={manejadorInput}
          onKeyDown={teclaPresionada}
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
            aria-label="Resultados de búsqueda de demandas en servicios"
          >
            {isLoading && !data ? (
              <p className={stylesBusqueda.estadoMensaje}>
                Cargando demandas de servicios...
              </p>
            ) : error ? (
              <p className={stylesBusqueda.estadoMensaje}>
                Error al cargar las demandas de servicios.
              </p>
            ) : elementosFiltrados.length === 0 ? (
              <p className={stylesBusqueda.estadoMensaje}>Sin resultados</p>
            ) : (
              elementosFiltrados.map((item, index) => {
                const servicio =
                  obtenerServicioDemandado(item) || "Sin servicio demandado";
                const tipoServicio =
                  obtenerTipoServicioDemandado(item) ||
                  "Sin tipo de servicio demandado";
                const idRegistro =
                  item?.id_demanda ??
                  item?.id_incidente ??
                  item?.id ??
                  "demanda";
                const claveUnica = `${idRegistro}-${normalizarTexto(
                  servicio,
                )}-${index}`;

                return (
                  <section
                    key={claveUnica}
                    className={stylesBusqueda.grupoResultado}
                  >
                    <button
                      type="button"
                      role="option"
                      aria-selected={valor === servicio}
                      className={`${stylesBusqueda.elemento} ${stylesBusqueda.elementoEncontrado}`}
                      onClick={() => seleccionarSugerencia(servicio)}
                    >
                      {servicio}
                    </button>

                    <button
                      type="button"
                      role="option"
                      aria-selected={valor === tipoServicio}
                      className={stylesBusqueda.subElemento}
                      onClick={() => seleccionarSugerencia(tipoServicio)}
                    >
                      <span className={stylesBusqueda.etiquetaServicio}>
                        Tipo de Servicio Demandado:
                      </span>
                      <span className={stylesBusqueda.valorServicio}>
                        {tipoServicio}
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

export default BuscadorDemandasServicios;
