# Contratos y Demandas a Empresas de Servicios [Apartado Legal]

En Este Sistema Podrá Contratar y Demandar a Empresas de Servicios de Terceros. Creado con Next.JS y MySQL.

Descargue o Clone El Proyecto.

Para Ejecutarlo:

Puede usar Xampp o Laragon Como Programa de Gestión de Base de Datos.

Crear una Base de Datos Llamada: contrataciones_turisticas_servicios_seguros y Dentro de Ella, Importar El Siguiente Archivo: contrataciones_turisticas_servicios_seguros.sql

Dentro de la Carpeta Usar El Comando Para Descargar Las Dependencias Con: "pnpm i" en Una Terminal, Una Vez Descargadas e Instaladas Las Dependencias

# MariaDB y PowerShell 7

Desde la Raíz:

contrataciones_turisticas_servicios_seguros:

mariadb -u root -pCONTRASEÑA -e "DROP DATABASE IF EXISTS contrataciones_turisticas_servicios_seguros; CREATE DATABASE contrataciones_turisticas_servicios_seguros CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci; USE contrataciones_turisticas_servicios_seguros; SOURCE ./contrataciones_turisticas_servicios_seguros.sql;"

Luego:

ALTER USER 'USUARIO'@'localhost' IDENTIFIED VIA mysql_native_password USING PASSWORD('CONTRASEÑA');
ALTER USER 'USUARIO'@'127.0.0.1' IDENTIFIED VIA mysql_native_password USING PASSWORD('CONTRASEÑA');
FLUSH PRIVILEGES;

Esto se hace para evitar cualquier fallo.

Luego, Proceda a Ejecutar el Proyecto Usando: "pnpm dev" o "pnpm build y pnpm start".

Engerberth Reyes 2027.
