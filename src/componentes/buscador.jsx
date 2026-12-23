"use client";

import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import useSWR from "swr";
import stylesBusqueda from "./style-busqueda.module.css";
import Loading from "./loading.jsx";

const fetcher = async (url) => {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error("Error al obtener las demandas");
  }
  return response.json();
};

const obtenerTextoBusqueda = (item) => {
  if (!item || typeof item !== "object") return "";
  return (
    item.servicio_demandado ?? item.razon_social ?? item.nombre_empresa ?? ""
  );
};

const Buscador = ({ textosFiltrados }) => {
  const [valor, setValor] = useState("");
  const [mostrarContenido, setMostrarContenido] = useState(false);

  const inputRef = useRef(null);
  const rootRef = useRef(null);

  const { data, error, isLoading } = useSWR("/API/demandas", fetcher, {
    refreshInterval: 5000,
    revalidateOnFocus: false,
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

  const seleccionarElemento = (textoElemento) => {
    const limpio = String(textoElemento ?? "");
    setValor(limpio);
    setMostrarContenido(false);
    notificarFiltro(limpio);
  };

  const limpiarBusqueda = () => {
    setValor("");
    setMostrarContenido(false);
    notificarFiltro("");
    inputRef.current?.focus();
  };

  const teclaPresionada = (event) => {
    if (event.key === "Enter") {
      setMostrarContenido(false);
    } else if (event.key === "Escape") {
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

    const termino = valor.trim().toLowerCase();
    if (!termino) return [];

    return listaDemandas.filter((item) => {
      const servicio = String(item?.servicio_demandado ?? "").toLowerCase();
      const empresa = String(
        item?.razon_social ?? item?.nombre_empresa ?? "",
      ).toLowerCase();
      return servicio.includes(termino) || empresa.includes(termino);
    });
  }, [data, valor]);

  if (error) {
    return (
      <section className={stylesBusqueda.contenedorPrincipal}>
        <p className={stylesBusqueda.elemento}>
          Error al cargar los resultados.
        </p>
      </section>
    );
  }

  if (isLoading && !data) {
    return <Loading />;
  }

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
          placeholder="Buscar por servicio o empresa demandada"
          value={valor}
          onChange={manejadorInput}
          onKeyDown={teclaPresionada}
          onFocus={() => {
            if (valor.trim().length > 0) {
              setMostrarContenido(true);
            }
          }}
        />
        {valor.length > 0 && (
          <button
            type="button"
            onClick={limpiarBusqueda}
            aria-label="Limpiar búsqueda"
            style={{
              position: "absolute",
              right: "0.6rem",
              background: "transparent",
              border: "none",
              color: "#94a3b8",
              cursor: "pointer",
              fontSize: "0.9rem",
              lineHeight: 1,
              padding: "0.2rem",
            }}
          >
            ✕
          </button>
        )}
      </section>

      {mostrarContenido && (
        <section
          className={`container ${stylesBusqueda.container}`}
          style={{ display: "block", zIndex: 250 }}
        >
          {elementosFiltrados.length === 0 ? (
            <p className={stylesBusqueda.elemento}>Sin resultados</p>
          ) : (
            elementosFiltrados.map((item, index) => {
              const textoVisible = obtenerTextoBusqueda(item);
              const subtexto =
                item?.razon_social &&
                item?.servicio_demandado &&
                item.razon_social !== item.servicio_demandado
                  ? item.razon_social
                  : "";

              return (
                <p
                  key={
                    item.id ??
                    item.id_demanda ??
                    item.id_incidente ??
                    `${textoVisible}-${index}`
                  }
                  className={`elemento ${stylesBusqueda.elemento}`}
                  style={{ cursor: "pointer" }}
                  onClick={() => seleccionarElemento(textoVisible)}
                >
                  <span>{textoVisible || "Sin especificar"}</span>
                  {subtexto && (
                    <small style={{ marginLeft: "0.5rem", opacity: 0.75 }}>
                      ({subtexto})
                    </small>
                  )}
                </p>
              );
            })
          )}
        </section>
      )}
    </section>
  );
};

export default Buscador;
