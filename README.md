# Contratos y Demandas a Empresas de Servicios [Apartado Legal]

En Este Sistema Podrá Contratar y Demandar a Empresas de Servicios de Terceros. Creado con Next.JS y MySQL.

Descargue o Clone El Proyecto.

Para Ejecutarlo:

Puede usar Xampp Como Programa de Gestión de Base de Datos.

Crear una Base de Datos Llamada: contrataciones_turisticas_servicios_seguros y Dentro de Ella, Importar El Siguiente Archivo: contrataciones_turisticas_servicios_seguros.sql

Dentro de la Carpeta Usar El Comando Para Descargar Las Dependencias Con: "pnpm i" en Una Terminal, Una Vez Descargadas e Instaladas Las Dependencias

# MariaDB y PowerShell 7

Desde la Raíz:

contrataciones_turisticas_servicios_seguros:

mariadb -u root -pCONTRASEÑA -e "DROP DATABASE IF EXISTS contrataciones_turisticas_servicios_seguros; CREATE DATABASE IF NOT EXISTS contrataciones_turisticas_servicios_seguros;"; Get-Content contrataciones_turisticas_servicios_seguros.sql | mariadb -u root -pCONTRASEÑA contrataciones_turisticas_servicios_seguros;

Proceda a Ejecutar el Proyecto Usando: "pnpm dev" o "pnpm build y pnpm start".

Engerberth Reyes 2027.
