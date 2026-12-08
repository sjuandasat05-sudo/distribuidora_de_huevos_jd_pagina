/* =========================================================
   Distribuidora de Huevos JD · Verificación de configuración
   Uso (desde la raíz del proyecto):
     node backend/verificar-config.js          → verificación completa
     node backend/verificar-config.js --local  → sin probar MySQL ni Gmail
   Termina con código 0 si todo está bien y 1 si hay errores.
   ========================================================= */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import mysql from 'mysql2/promise';
import nodemailer from 'nodemailer';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const RUTA_EJEMPLO = path.join(__dirname, '.env.example');
const RUTA_ENV = path.join(__dirname, '.env');
const SOLO_LOCAL = process.argv.includes('--local');

let errores = 0;
const ok = (msg) => console.log(`  ✅ ${msg}`);
const advertencia = (msg) => console.log(`  ⚠️  ${msg}`);
const error = (msg) => { errores++; console.log(`  ❌ ${msg}`); };

// Oculta los secretos: solo muestra los 2 primeros y 2 últimos caracteres
const enmascarar = () => '********';   // nunca muestra ninguna parte de los secretos

// Esquema de configuración: variables obligatorias, si son secretas y cómo validarlas
const ESQUEMA = {
  PORT:           { obligatoria: false, secreta: false, validar: v => /^\d+$/.test(v) && +v > 0 && +v < 65536, regla: 'número entre 1 y 65535' },
  DB_HOST:        { obligatoria: true,  secreta: false, validar: v => v.length > 0, regla: 'nombre de host o IP' },
  DB_PORT:        { obligatoria: true,  secreta: false, validar: v => /^\d+$/.test(v) && +v > 0 && +v < 65536, regla: 'número entre 1 y 65535' },
  DB_USER:        { obligatoria: true,  secreta: false, validar: v => /^[\w.-]+$/.test(v), regla: 'letras, números, punto o guion' },
  DB_PASSWORD:    { obligatoria: true,  secreta: true,  validar: v => v.length >= 4, regla: 'mínimo 4 caracteres' },
  DB_NAME:        { obligatoria: true,  secreta: false, validar: v => /^\w+$/.test(v), regla: 'letras, números o guion bajo' },
  CORREO_USUARIO: { obligatoria: true,  secreta: false, validar: v => /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(v), regla: 'correo electrónico válido' },
  CORREO_CLAVE:   { obligatoria: true,  secreta: true,  validar: v => /^[a-z]{16}$/i.test(v), regla: '16 letras sin espacios (contraseña de aplicación)' }
};

const leer = (ruta) => fs.existsSync(ruta) ? dotenv.parse(fs.readFileSync(ruta)) : null;

console.log('\n🔎 Verificación de configuración · Distribuidora de Huevos JD\n');

// ---------- Archivo de ejemplo completo (punto 1 del documento) ----------
console.log('1. Archivo de ejemplo (backend/.env.example)');
const ejemplo = leer(RUTA_EJEMPLO);
const env = leer(RUTA_ENV);
if (!ejemplo) {
  error('No existe backend/.env.example');
} else {
  const faltanEnEjemplo = Object.keys(ESQUEMA).filter(k => ESQUEMA[k].obligatoria && !(k in ejemplo));
  faltanEnEjemplo.length ? faltanEnEjemplo.forEach(k => error(`Falta ${k} en .env.example`))
                         : ok(`Contiene las ${Object.keys(ejemplo).length} variables necesarias`);
}
if (!env) {
  error('No existe backend/.env (cópielo desde .env.example y complete los valores)');
} else if (ejemplo) {
  const faltanEnEnv = Object.keys(ejemplo).filter(k => !(k in env));
  faltanEnEnv.length ? faltanEnEnv.forEach(k => error(`Falta ${k} en .env`))
                     : ok('backend/.env tiene todas las variables del ejemplo');
}

// ---------- Variables críticas sin valores vacíos (punto 2 del documento) ----------
console.log('\n2. Variables críticas sin valores vacíos');
if (!env) advertencia('Omitida: no existe backend/.env');
if (env) {
  const vacias = Object.keys(ESQUEMA).filter(k => ESQUEMA[k].obligatoria && !(env[k] || '').trim());
  vacias.length ? vacias.forEach(k => error(`${k} está vacía`)) : ok('Todas las variables críticas tienen valor');
  // Detecta valores que se quedaron igual al ejemplo
  if (ejemplo) {
    ['DB_PASSWORD', 'CORREO_USUARIO', 'CORREO_CLAVE'].forEach(k => {
      if (env[k] && env[k] === ejemplo[k]) error(`${k} todavía tiene el valor de ejemplo`);
    });
  }
}

// ---------- Validación automática del esquema (punto 4 del documento) ----------
console.log('\n3. Validación del esquema (formato de cada variable)');
if (!env) advertencia('Omitida: no existe backend/.env');
if (env) {
  for (const [clave, regla] of Object.entries(ESQUEMA)) {
    const valor = (env[clave] || '').trim();
    if (!valor) { if (!regla.obligatoria) advertencia(`${clave} no definida (se usará el valor por defecto)`); continue; }
    const mostrado = regla.secreta ? enmascarar(valor) : valor;
    regla.validar(valor) ? ok(`${clave} = ${mostrado}`) : error(`${clave} = ${mostrado} → debe ser ${regla.regla}`);
  }
}

// ---------- Conectividad con BD y servicios externos (punto 3 del documento) ----------
console.log('\n4. Conectividad con MySQL y Gmail');
if (SOLO_LOCAL) {
  advertencia('Omitida (modo --local)');
} else if (env && errores === 0) {
  try {
    const conexion = await mysql.createConnection({
      host: env.DB_HOST, port: Number(env.DB_PORT), user: env.DB_USER,
      password: env.DB_PASSWORD, database: env.DB_NAME, connectTimeout: 5000
    });
    const [tablas] = await conexion.query('SHOW TABLES');
    const nombres = tablas.map(t => Object.values(t)[0]);
    const esperadas = ['usuarios', 'productos', 'pedidos', 'detalle_pedido'];
    const faltan = esperadas.filter(t => !nombres.includes(t));
    ok(`Conexión a MySQL ${env.DB_HOST}:${env.DB_PORT}/${env.DB_NAME}`);
    faltan.length ? error(`Faltan tablas: ${faltan.join(', ')} (ejecute database/script.sql)`)
                  : ok(`Tablas encontradas: ${esperadas.join(', ')}`);
    await conexion.end();
  } catch (e) {
    error(`MySQL: ${e.code || 'ERROR'} → ${e.message.replace(env.DB_PASSWORD, '****')}`);
  }
  try {
    const transporte = nodemailer.createTransport({ service: 'gmail', auth: { user: env.CORREO_USUARIO, pass: env.CORREO_CLAVE } });
    await transporte.verify();
    ok(`Gmail SMTP aceptó la cuenta ${env.CORREO_USUARIO}`);
  } catch (e) {
    error(`Gmail SMTP: ${e.code || 'ERROR'} → revise CORREO_USUARIO y CORREO_CLAVE`);
  }
} else {
  advertencia('Omitida: corrija primero los errores anteriores');
}

// ---------- Logs sin secretos (punto 5 del documento) ----------
console.log('\n5. Revisión de logs (que no impriman secretos)');
const archivos = fs.readdirSync(__dirname).filter(f => f.endsWith('.js') && f !== 'verificar-config.js');
const peligrosos = [];
// Quita los textos entre comillas (solo mencionan nombres) y deja lo que realmente se imprime
const loQueSeImprime = (linea) => linea
  .replace(/'[^']*'|"[^"]*"/g, '')
  .replace(/`[^`]*`/g, t => (t.match(/\$\{[^}]*\}/g) || []).join(' '));
const SECRETO = /process\.env(?!\.(PORT|DB_HOST|DB_PORT|DB_USER|DB_NAME|CORREO_USUARIO)\b)|\b(clave|password|pass|DB_PASSWORD|CORREO_CLAVE)\b(?!\s*\?|\.length)/i;
for (const archivo of archivos) {
  fs.readFileSync(path.join(__dirname, archivo), 'utf8').split('\n').forEach((linea, i) => {
    if (/console\.(log|error|warn|info)/.test(linea) && SECRETO.test(loQueSeImprime(linea))) {
      peligrosos.push(`${archivo}:${i + 1} → ${linea.trim()}`);
    }
  });
}
peligrosos.length ? peligrosos.forEach(p => error(`Posible secreto en un log: ${p}`))
                  : ok(`Ningún console.log de ${archivos.join(', ')} imprime contraseñas`);
if (env) {
  const gitignore = path.join(__dirname, '..', '.gitignore');
  const ignorado = fs.existsSync(gitignore) && fs.readFileSync(gitignore, 'utf8').split(/\r?\n/).some(l => l.trim() === '.env' || l.trim() === 'backend/.env');
  ignorado ? ok('.env está en .gitignore (no se sube a GitHub)') : error('.env NO está en .gitignore');
}

// ---------- Resultado ----------
console.log(errores ? `\n❌ Configuración con ${errores} error(es).\n` : '\n✅ Configuración correcta.\n');
process.exit(errores ? 1 : 0);