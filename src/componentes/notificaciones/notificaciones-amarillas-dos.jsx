import styleContenedorFixed from "../informacionModal.module.css";

const obtenerAncho = (index) => {
  const texto = String(index ?? "");
  return texto.length < 16 ? "auto" : "";
};

const estaCreacionActiva = (valor) => {
  if (Array.isArray(valor)) return valor.length > 0;
  return Boolean(valor);
};

const renderNotificacion = ({
  activa,
  index,
  estatusActivo,
  mensaje,
  estiloContenedor = {},
}) => {
  if (!activa) return null;

  const claseInformacion = estatusActivo
    ? `${styleContenedorFixed.sectionInformacionEliminar} ${styleContenedorFixed.especialMente}`
    : styleContenedorFixed.sectionInformacionEliminar;

  return (
    <section
      style={estiloContenedor}
      className={`animate__animated ${styleContenedorFixed.sectionEliminar} animate__fadeInUp`}
    >
      <section className={claseInformacion}>
        <section
          className={`${styleContenedorFixed.contenedor} animate__animated`}
        >
          <h2 className={styleContenedorFixed.tituloSection}>{mensaje}</h2>
        </section>
      </section>
    </section>
  );
};

const NotificacionCreacion = ({ weaActivaCreacion, estatusActivo }) =>
  renderNotificacion({
    activa: estaCreacionActiva(weaActivaCreacion),
    estatusActivo,
    mensaje: "El Contrato Creado Exitosamente.",
    estiloContenedor: {
      width: "auto",
      background: "green",
    },
  });

const NotificacionVisualizar = ({ weaActiva, index, especialActivo }) =>
  renderNotificacion({
    activa: Boolean(weaActiva),
    index,
    estatusActivo: especialActivo,
    mensaje: `Visualizar el Contrato: ${index ?? ""}`,
    estiloContenedor: {
      width: obtenerAncho(index),
      background: "white",
    },
  });

const NotificacionEditar = ({ weaActivaEditar, index, especialActivo }) =>
  renderNotificacion({
    activa: Boolean(weaActivaEditar),
    index,
    estatusActivo: especialActivo,
    mensaje: `Editar el Contrato: ${index ?? ""}`,
    estiloContenedor: {
      width: obtenerAncho(index),
    },
  });

const NotificacionEliminar = ({ weaActivaEliminar, index, especialActivo }) =>
  renderNotificacion({
    activa: Boolean(weaActivaEliminar),
    index,
    estatusActivo: especialActivo,
    mensaje: `Eliminar el Contrato: ${index ?? ""}`,
    estiloContenedor: {
      width: obtenerAncho(index),
      background: "red",
      color: "white",
    },
  });

export {
  NotificacionVisualizar,
  NotificacionEditar,
  NotificacionEliminar,
  NotificacionCreacion,
};
