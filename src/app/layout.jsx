import "./globales.css";
import "./animate.min.css";

export const metadata = {
  title: {
    default: "Actualización de Contratos",
    template: "Actualización de %s",
  },
  description:
    "Sistema de gestión de paquetes turísticos, contratos de servicios y seguros, y demandas.",
};

const RootLayout = ({ children }) => {
  return (
    <html lang="es" className="dark">
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
};

export default RootLayout;
