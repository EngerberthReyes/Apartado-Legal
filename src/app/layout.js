import { Inter } from "next/font/google";
import "./globales.css";
import "./animate.min.css";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  display: "swap",
});

export const metadata = {
  title: {
    default: "Gestión de Contratos y Demandas",
    template: "%s | Gestión de Contratos y Demandas",
  },
  description:
    "Sistema de gestión de paquetes turísticos, contratos de servicios y seguros, y demandas.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="es" className="dark">
      <body className={inter.className}>{children}</body>
    </html>
  );
}
