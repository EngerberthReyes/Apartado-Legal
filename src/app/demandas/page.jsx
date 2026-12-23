"use client";

import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import axios from "axios";
import styles from "./styles-index.module.css";
import ContenedorContratos from "@/componentes/demandas/contenedorDeContratos.jsx";
import ListadoDemandas from "@/componentes/demandas/listadoDemandas.jsx";
import ListadoSeguros from "@/componentes/demandas/listadoSeguros.jsx";

const formatearFecha = (fecha) => {
  if (!fecha) return fecha;
  const fechaSinHora = String(fecha).split("T")[0];
  const partes = fechaSinHora.split("-");
  if (partes.length === 3) {
    return `${partes[2]}-${partes[1]}-${partes[0]}`;
  }
  return fechaSinHora;
};

const normalizarDemandas = (lista) =>
  lista.map((item) => ({
    ...item,
    fecha_emision: item.fecha_emision
      ? formatearFecha(item.fecha_emision)
      : item.fecha_emision,
    fecha_inicio: item.fecha_inicio
      ? formatearFecha(item.fecha_inicio)
      : item.fecha_inicio,
    fecha_fin: item.fecha_fin ? formatearFecha(item.fecha_fin) : item.fecha_fin,
  }));

const extraerListaApi = (payload) => {
  if (Array.isArray(payload)) {
    if (Array.isArray(payload[0])) {
      return payload[0];
    }
    return payload;
  }
  if (Array.isArray(payload?.data)) {
    return payload.data;
  }
  return [];
};

const Demandas = () => {
  const router = useRouter();
  const mountedRef = useRef(true);

  const [tipoContratoActivo, setTipoContratoActivo] =
    useState("Tipo de Contrato");
  const [expandido, setExpandido] = useState(false);
  const [vistaActiva, setVistaActiva] = useState(null);

  const [visualizar, setVisualizar] = useState(false);
  const [editar, setEditar] = useState([]);
  const [textFiltrado, setTextosFiltrados] = useState("");
  const [weaActiva, setWeaActiva] = useState(false);
  const [weaActivaEditar, setWeaActivaEditar] = useState(false);
  const [weaActivaEliminar, setWeaActivaEliminar] = useState(false);

  const [demandasApi, setDemandasApi] = useState([]);
  const [datosIniciales, setDatosIniciales] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [especialActivo, setEspecialActivo] = useState(false);
  const [botones, setBotones] = useState(false);
  const [eliminar, setEliminar] = useState([]);
  const [errorBaseDatos, setErrorBaseDatos] = useState(false);

  const limpiarNotificaciones = useCallback(() => {
    setWeaActiva(false);
    setWeaActivaEditar(false);
    setWeaActivaEliminar(false);
  }, []);

  const cambiarVista = useCallback(
    (nuevaVista) => {
      limpiarNotificaciones();
      setTextosFiltrados("");
      setVistaActiva(
        nuevaVista === "servicios" || nuevaVista === "seguros"
          ? nuevaVista
          : null,
      );
    },
    [limpiarNotificaciones],
  );

  const setListadoDeServicios = useCallback(
    (activo) => {
      cambiarVista(activo ? "servicios" : null);
    },
    [cambiarVista],
  );

  const setListadoDeSeguros = useCallback(
    (activo) => {
      cambiarVista(activo ? "seguros" : null);
    },
    [cambiarVista],
  );

  const redireccionarContratos = useCallback(() => {
    router.push("/");
  }, [router]);

  const redireccionarNuevoContrato = useCallback(() => {
    setExpandido((prev) => !prev);
  }, []);

  const loadingData = useCallback(
    async (esRecarga = false) => {
      if (!esRecarga) {
        setIsLoading(true);
      }
      limpiarNotificaciones();

      try {
        const response = await axios.get("/API/ctss_demandas");
        const rawData = extraerListaApi(response.data);

        if (!mountedRef.current) return;
        setDemandasApi(rawData);
        setDatosIniciales(normalizarDemandas(rawData));
        setErrorBaseDatos(false);
        setBotones(true);
      } catch (error) {
        console.error("Error al cargar demandas:", error);
        if (!mountedRef.current) return;
        setErrorBaseDatos("Falta la base de datos o no hay conexión con ella.");
        if (!esRecarga) {
          setDemandasApi([]);
          setDatosIniciales([]);
        }
        setBotones(true);
      } finally {
        if (!mountedRef.current) return;
        limpiarNotificaciones();
        setIsLoading(false);
        setEspecialActivo(false);
      }
    },
    [limpiarNotificaciones],
  );

  const recargarDatos = useCallback(() => {
    loadingData(true);
  }, [loadingData]);

  useEffect(() => {
    mountedRef.current = true;
    loadingData(false);
    return () => {
      mountedRef.current = false;
    };
  }, [loadingData]);

  const buttonText = useMemo(
    () => (expandido ? "Crear Demanda" : "Ampliar Sección"),
    [expandido],
  );

  const propsListadoComunes = {
    setVisualizar,
    setEditar,
    setWeaActiva,
    setWeaActivaEditar,
    setWeaActivaEliminar,
    visualizar,
    editar,
    setEliminar,
    setTextosFiltrados,
    textFiltrado,
    weaActiva,
    weaActivaEditar,
    weaActivaEliminar,
    especialActivo,
    loadingData: recargarDatos,
    datosIniciales,
    isLoading,
    botones,
    eliminar,
    redireccionarNuevoContrato,
    buttonText,
    vistaActiva,
    onCambiarVista: cambiarVista,
    setListadoDeServicios,
    setListadoDeSeguros,
    errorBaseDatos,
  };

  return (
    <section
      data-total-demandas={demandasApi.length}
      className={styles.body}
      style={{
        boxSizing: "border-box",
        minWidth: 0,
        maxWidth: "100%",
        overflowWrap: "anywhere",
      }}
    >
      <header className={styles.cabezera}>
        <section className={styles.contenedorTitulo}>
          <section className={styles.marcaBadge}>
            <Link
              href="/"
              title="Contratos a Servicios y Seguros"
              style={{ display: "inline-block" }}
            >
              <Image
                style={{ display: "block", borderRadius: "6px" }}
                width={48}
                height={40}
                alt="R"
                src="/IMG/Banner/R.png"
              />
            </Link>
          </section>
          <section className={styles.encabezadoTexto}>
            <h1 className={styles.tituloHeader}>Actualización de Demandas</h1>
          </section>
        </section>

        <nav
          id="menu"
          aria-label="Navegación principal"
          className={styles.dropdown}
        >
          <ul className={styles.dropdown__list}>
            <li className={styles.dropdown__list}>
              <button
                type="button"
                className={styles.dropdown__link}
                onClick={redireccionarContratos}
              >
                <Image
                  width={20}
                  height={20}
                  alt=""
                  src="/IMG/Banner/projects.svg"
                  className={styles.nav__icon}
                />
                <span>Contratos a Servicios y Seguros</span>
                <Image
                  width={20}
                  height={20}
                  alt=""
                  src="/IMG/Banner/down.svg"
                  className={styles.dropdown__arrow}
                />
              </button>
            </li>
          </ul>
        </nav>
      </header>

      <main
        data-tipo-contrato={tipoContratoActivo}
        className={styles.contenedorGeneral}
      >
        <section
          className={`${styles.contenedorGeneralDos} ${
            expandido ? styles.seccionExpandida : ""
          }`}
        >
          <ContenedorContratos
            loadingData={recargarDatos}
            onData={setTipoContratoActivo}
            redireccionarDemandas={redireccionarContratos}
            redireccionarNuevoContrato={redireccionarNuevoContrato}
            tipoContratoActivo={tipoContratoActivo}
            visible={!expandido}
          />

          <section className={styles.contenedorInformacion}>
            {vistaActiva === "seguros" ? (
              <ListadoSeguros {...propsListadoComunes} />
            ) : (
              <ListadoDemandas {...propsListadoComunes} />
            )}
          </section>
        </section>
      </main>

      <footer className={styles.footer}>
        <p className={styles.textoFooter}>
          Gestión de Contratos de Servicios, Seguros y Demandas
        </p>
      </footer>
    </section>
  );
};

export default Demandas;
