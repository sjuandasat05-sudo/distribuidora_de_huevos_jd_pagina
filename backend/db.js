import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

// Lee backend/.env aunque el servidor se arranque desde la raíz del proyecto
const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '.env'), quiet: true });

// Quita espacios y saltos de línea que se cuelan al copiar y pegar los datos
const leer = (nombre, valorPorDefecto) => (process.env[nombre] ?? valorPorDefecto ?? '').trim();

// Conjunto de conexiones a MySQL
export const db = mysql.createPool({
  host: leer('DB_HOST', '127.0.0.1'),
  port: Number(leer('DB_PORT', '3306')),
  user: leer('DB_USER', 'root'),
  password: leer('DB_PASSWORD'),
  database: leer('DB_NAME', 'huevos_jd'),
  waitForConnections: true,
  connectionLimit: 10,
  // TiDB Cloud exige conexión segura (SSL). En tu PC, DB_SSL no existe y se conecta normal.
  ssl: leer('DB_SSL') === 'true' ? { minVersion: 'TLSv1.2', rejectUnauthorized: true } : undefined
});