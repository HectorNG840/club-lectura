# Velum - Plataforma de Club de Lectura - TFM

Repositorio correspondiente al Trabajo Final de Máster del Máster de Desarrollo de Sitios y Aplicaciones Web de la UOC.
Este proyecto contiene el prototipo y la arquitectura base de una plataforma literaria interaciva, dividida en cliente (Angular) y servidor (Node.js).

## Funcionalidades implementadas
* **Autenticación y sesiones:** Registro, inicio de sesión con JWT y protección de rutas.
* **Gestión de clubes:** Creación, exploración, filtrado por género y búsqueda global desde el header.
* **Integración con Google Books API:** Búsqueda de libros por título, autor o ISBN con filtrado de idioma y carga automática de portada y sinopsis.
* **Participación en clubes:** Unirse o salir de un club, vista de mis clubes y eliminación de clubes por parte del coordinador.
* **Planificación e hitos:** Linea temporal de hitos de lectura.
* **Foro por Club:** Espacio de debate donde los usuarios pueden publicar mensajes.

## Tecnologías utilizadas
* **Front-end:** Angular, SCSS (Arquitectura ITCSS y metodología BEM).
* **Back-end:** Node.js, Express.
* **Base de datos:** MariaDB.
* **API externa:** Google Books API.

## Requisitos previos
Para poder ejecutar el proyecto en local, es necesario tener instalado:
* [Node.js](https://nodejs.org/es) (Versión 18 o superior)
* [Angular CLI](https://v17.angular.io/docs) (`npm install -g @angular/cli`)
* Servidor local de bases de datos MariaDB.

## Intrucciones de Instalación y Ejecución

El proyecto está dividido en dos carpetas, una correspondiente al Front-end y la otra al Back-end. Se deben abrir dos terminales distintas para ejecutar ambas partes del proyecto.

## 1. Configuración de la base de datos

1. Crea una base de datos en MariaDB llamada `club_lectura_db`.
2. Importa el archivo `.sql` incluido en la carpeta del *back-end* para generar las tablas (`usuarios`, `clubes`, `usuarios_clubes`, `eventos_hitos` y `mensajes_foro`).

## 2. Configuración del Back-end (Servidor)
1. Abre una terminal y sitúate en la carpeta del servidor:
    cd backend-club-lectura

2. Instala las dependencias del proyecto:
    ```bash
    npm install
    ```

3. Variables de entorno:
   * Copia el archivo de ejemplo `.env.example` y renómbralo a `.env`.
   * Abre el archivo `.env` e introduce tus credenciales locales de MariaDB (usuario, contraseña y base de datos).

4. Arranca el servidor:
    ```bash
    node src/index.js
    ```


### 3. Configuración del Front-end (Cliente)
1. Abre una nueva terminal y sitúate en la carpeta del cliente:
    ```bash
    cd frontend-club-lectura
    ```

2. Instala las dependencias del proyecto:
    ```bash
    npm install
    ```

3. Levanta el servidor de desarrollo de Angular:
    ```bash
    ng serve
    ```

4. Abre tu navegador y accede a `http://localhost:4200/`.