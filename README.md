# 🥚 Distribuidora de Huevos JD

Aplicación web que lleva huevo fresco hasta la puerta de los hogares y panaderías de la urbanización Tricentenario (Medellín), con pedidos en línea o por WhatsApp, pago contraentrega y control de inventario por lotes.

> **Propuesta de valor:** llevar huevo fresco, con máximo 7 días desde la postura, hasta la puerta de cada hogar de Tricentenario, con pedidos en línea o por WhatsApp y pago contraentrega.

---

## 🎯 Problema y solución

**Problema:** los habitantes de la urbanización Tricentenario no cuentan con un medio que les lleve huevo fresco hasta su casa. Para comprarlo deben desplazarse a tiendas donde el producto suele ser poco fresco, de calidad regular y con precios altos por la cadena de intermediarios.

**Solución:** una aplicación web que conecta a los hogares y panaderías con la distribuidora. El cliente se registra con su dirección de entrega, hace el pedido en línea o por WhatsApp y lo recibe en su casa con pago contraentrega. La distribuidora organiza las entregas, controla la frescura de cada lote y le confirma el pedido al cliente por correo.

---

## 📋 Funcionalidades

- **Nosotros:** misión, visión, objetivo y tamaños de huevo (peso y características).
- **Prueba de frescura:** guía interactiva para saber si un huevo está fresco.
- **Recetas y nutrición:** recetas para hogar y panadería y aportes nutricionales del huevo.
- **Registro e ingreso:** con correo, celular y dirección de entrega, guardados en MySQL.
- **Pedidos a domicilio:** venta al detal o por mayor (mínimo 10 cubetas), pago contraentrega, guardado en la base de datos y envío opcional por WhatsApp.
- **Correo de confirmación:** el cliente recibe en su correo el resumen del pedido y la dirección de entrega.
- **Inventario (solo administrador):** lotes con fecha de postura, estado de frescura, descuento por FIFO y seguimiento del estado de los pedidos (Pendiente → Despachado → Entregado).

---

## 🛠️ Tecnologías

| Capa | Tecnología |
|---|---|
| Frontend | HTML5, CSS3, JavaScript |
| Servidor | Node.js con Express |
| Base de datos | MySQL (librería `mysql2`) |
| Correo | Gmail con Nodemailer |
| Contenedores | Docker y Docker Compose |
| Control de versiones | Git y GitHub |
| Comunicación con el cliente | WhatsApp Business |

---

## 📁 Estructura del proyecto

```
distribuidora-huevos-jd/
├── package.json             → arranque del proyecto (npm start) y dependencias para Vercel
├── server.js                → punto de entrada para Vercel
├── Dockerfile               → imagen de la aplicación
├── docker-compose.yml       → arranque con Docker
├── public/                  → página (frontend)
│   ├── index.html           → estructura de la página
│   ├── css/styles.css       → diseño y colores
│   ├── js/app.js            → lógica e interactividad
│   └── img/logo.png
├── backend/
│   ├── server.js            → servidor Express y API REST
│   ├── db.js                → conexión a MySQL
│   ├── correo.js            → correo de confirmación del pedido
│   ├── verificar-config.js  → verificación de la configuración
│   ├── probar-correo.js     → prueba del envío de correo
│   ├── .env.example         → plantilla de variables de entorno
│   └── package.json         → dependencias del servidor
├── database/
│   └── script.sql           → creación de tablas y datos iniciales
└── docs/
    └── diagramas/           → arquitectura y modelo de base de datos

---

## ▶️ Instalación y ejecución

**Requisitos:** [Node.js](https://nodejs.org) (versión LTS) y MySQL 8 o superior (con MySQL Workbench).

```bash
# 1. Clonar el repositorio
git clone https://github.com/sjuandasat05-sudo/distribuidora_de_huevos_jd_pagina.git
cd distribuidora_de_huevos_jd_pagina

# 2. Instalar dependencias
npm --prefix backend install

# 3. Crear la base de datos (o abrir database/script.sql en MySQL Workbench y ejecutarlo)
mysql -u root -p < database/script.sql

# 4. Crear la configuración y completar los valores reales
cp backend/.env.example backend/.env

# 5. Verificar la configuración (MySQL, tablas, Gmail y seguridad)
node backend/verificar-config.js

# 6. Arrancar el servidor
npm start
```

Abrir en el navegador: **http://localhost:3000**

> `database/script.sql` empieza con `DROP DATABASE IF EXISTS huevos_jd`: ejecútelo solo en una instalación nueva o después de un respaldo.

### Variables de entorno (`backend/.env`)

| Variable | Descripción |
|---|---|
| `PORT` | Puerto del servidor (3000) |
| `DB_HOST`, `DB_PORT` | Servidor y puerto de MySQL |
| `DB_USER`, `DB_PASSWORD` | Usuario y contraseña de MySQL |
| `DB_NAME` | Nombre de la base de datos (`huevos_jd`) |
| `CORREO_USUARIO` | Cuenta de Gmail que envía los correos |
| `CORREO_CLAVE` | Contraseña de aplicación de Google (16 letras) |

El archivo `backend/.env` contiene datos privados y **no se sube al repositorio** (está en `.gitignore`).

### Con Docker

```bash
docker compose up -d --build
```

Abre la página en **http://localhost:3000**. Para apagarlo: `docker compose down`.

---

## 🔌 API REST

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/api/estado` | Estado del servidor (health check) |
| GET | `/api/productos` | Cubetas que se venden y sus precios |
| POST | `/api/usuarios` | Registrar usuario |
| GET | `/api/usuarios/:correo` | Buscar una cuenta existente |
| POST | `/api/pedidos` | Registrar pedido y enviar correo de confirmación |
| GET | `/api/pedidos` | Listar pedidos (administrador) |
| PATCH | `/api/pedidos/:id/estado` | Cambiar el estado de un pedido |

---

## 🗄️ Base de datos

Base `huevos_jd` con 4 tablas: `usuarios`, `productos`, `pedidos` y `detalle_pedido`. Los diagramas de arquitectura y del modelo de datos están en [`docs/diagramas/`](docs/diagramas/).

---

## 🔑 Usuarios de prueba

| Rol | Acceso |
|---|---|
| Administrador (inventario) | Ingresar con el correo `sjuandasat05@gmail.com` |
| Cliente | Registrarse con correo, celular y dirección de entrega |

---

## 🎨 Paleta de colores

| Color | Código | Significado |
|---|---|---|
| Verde | `#0F4D2A` | Confianza y naturalidad |
| Amarillo | `#F6B712` | Alegría y frescura |
| Naranja | `#D8701A` | Energía y venta |
| Crema | `#F8EBD3` | Limpieza y calidad |

---

## 🌿 Flujo de trabajo en Git

- `main` → versión estable para entrega (etiqueta `v1.0.0`).
- `develop` → integración de funcionalidades (rama por defecto).
- `feature/...` → una rama por funcionalidad: `feature/estructura`, `feature/frontend`, `feature/backend`, `feature/docker`, `feature/base-datos`.

Todos los Pull Requests se integran primero en `develop`.

---

## ⚠️ Limitaciones conocidas

- El acceso de administrador se valida solo con el correo, sin contraseña.
- El inventario de lotes se guarda en el navegador (`localStorage`); los usuarios y pedidos sí se guardan en MySQL.
- El contenedor Docker sirve la página, pero no se conecta a MySQL sin configurar `host.docker.internal`.
- La organización de rutas de entrega por bloques se coordina por WhatsApp; la aplicación todavía no la calcula.
- Los precios son de ejemplo.

**Mejoras previstas:** autenticación con contraseña, inventario en la base de datos, rutas de entrega por bloques, historial de pedidos para el cliente y publicación en un hosting.

---

## 👤 Autor

**Juan David Salazar Torres**
Tecnólogo en Análisis y Desarrollo de Software (ADSO) — SENA
Centro de Tecnología de la Manufactura Avanzada (CTMA), Regional Antioquia
Ficha: 3169901
Instructor: Mateo Arroyave