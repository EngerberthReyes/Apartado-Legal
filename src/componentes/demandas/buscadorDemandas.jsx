"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import useSWR from "swr";
import stylesBusqueda from "./style-busqueda.module.css";
import Loading from "./loading.jsx";

const fetcher = async (url) => {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error("Error al cargar las demandas");
  }
  return response.json();
};

const normalizarTexto = (texto) => (texto ?? "").toString().toLowerCase();

const BuscadorDemandas = ({ textosFiltrados }) => {
  const [valor, setValor] = useState("");
  const [mostrarContenido, setMostrarContenido] = useState(false);

  const inputRef = useRef(null);
  const rootRef = useRef(null);

  const { data, error, isLoading } = useSWR("/API/ctss_demandas", fetcher, {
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

  const teclaPresionada = (event) => {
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
          Error al cargar los resultados.
        </p>
      </section>
    );
  }

  if (isLoading || !data) {
    return <Loading />;
  }

  const listaDemandas = Array.isArray(data)
    ? data
    : Array.isArray(data?.data)
      ? data.data
      : [];

  const termino = valor.trim().toLowerCase();

  const elementosFiltrados = listaDemandas.filter((item) => {
    if (!termino) return true;

    return (
      normalizarTexto(item?.servicio_demandado).includes(termino) ||
      normalizarTexto(item?.tipo_de_servicio_demandado).includes(termino)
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
          alignItems: "center",
          justifyContent: "flex-end",
        }}
      >
        <input
          ref={inputRef}
          type="text"
          className={`buscador ${stylesBusqueda.buscador}`}
          placeholder="Nombre o tipo de servicio demandado"
          value={valor}
          onChange={manejadorInput}
          onKeyDown={teclaPresionada}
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
            background: "#eeeeeee8",
            height: elementosFiltrados.length < 3 ? "auto" : "40vh",
            overflow: "auto",
          }}
        >
          {elementosFiltrados.length === 0 ? (
            <p className={stylesBusqueda.elemento}>Sin resultados</p>
          ) : (
            elementosFiltrados.map((item, index) => (
              <section key={item.id ?? `demanda-${index}`}>
                <p
                  className={`elemento ${stylesBusqueda.elemento}`}
                  style={{ cursor: "pointer" }}
                  onClick={() => seleccionarSugerencia(item.servicio_demandado)}
                >
                  {item.servicio_demandado}
                </p>
                <section>
                  <p
                    style={{ background: "#f2d709ab", color: "#000000" }}
                    className={stylesBusqueda.elemento}
                  >
                    Tipo de Servicio Demandado:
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
                      seleccionarSugerencia(item.tipo_de_servicio_demandado)
                    }
                  >
                    {item.tipo_de_servicio_demandado}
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

export default BuscadorDemandas;
