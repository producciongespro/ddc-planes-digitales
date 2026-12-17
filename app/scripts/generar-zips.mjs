#!/usr/bin/env node
/**
 * Genera un único paquete ZIP (modo store, sin recomprimir) por cada registro
 * de `public/assets/data/ddc-datos.json` que tenga 2 o más archivos.
 *
 * - Los ZIP se guardan en `public/assets/data/zips/` (ignorado por Git).
 * - Actualiza únicamente el campo `zip: { nombre, ruta, tamanoBytes, tamanoLegible }`
 *   en `public/assets/data/ddc-datos.json` cuando corresponde.
 * - Es incremental: si el ZIP ya existe y es más reciente que todos sus archivos
 *   fuente, no lo regenera.
 *
 * Uso: npm run generar-zips
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import archiver from 'archiver';
import { formatearTamano } from '../src/utils/formato.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const appRoot = path.resolve(__dirname, '..');
const publicDir = path.join(appRoot, 'public');
const catalogPath = path.join(publicDir, 'assets', 'data', 'ddc-datos.json');
const zipsDir = path.join(publicDir, 'assets', 'data', 'zips');

function crearZipStore(archivosFisicos, destinoZip) {
  return new Promise((resolve, reject) => {
    fs.mkdirSync(path.dirname(destinoZip), { recursive: true });
    const output = fs.createWriteStream(destinoZip);
    // store: true evita recomprimir PDFs o ZIPs ya comprimidos (muy rápido incluso con 100 MB)
    const archive = archiver('zip', { store: true });

    output.on('close', () => resolve(archive.pointer()));
    output.on('error', reject);
    archive.on('error', reject);

    archive.pipe(output);
    for (const { rutaFisica, nombre } of archivosFisicos) {
      archive.file(rutaFisica, { name: nombre });
    }
    archive.finalize();
  });
}

async function main() {
  if (!fs.existsSync(catalogPath)) {
    console.error(`No se encontró el catálogo: ${catalogPath}`);
    process.exit(1);
  }

  const catalogo = JSON.parse(fs.readFileSync(catalogPath, 'utf8'));
  let generados = 0;
  let omitidos = 0;
  let faltantes = 0;
  let modificoCatalogo = false;

  for (const item of catalogo) {
    const archivos = Array.isArray(item.archivos) ? item.archivos : [];
    if (archivos.length < 2) {
      if (item.zip) {
        delete item.zip;
        modificoCatalogo = true;
      }
      continue;
    }

    const archivosFisicos = archivos.map((arch) => ({
      nombre: arch.nombre || path.basename(arch.ruta),
      rutaFisica: path.join(publicDir, arch.ruta.replace(/^\/+/, ''))
    }));

    const existenTodos = archivosFisicos.every((a) => fs.existsSync(a.rutaFisica));
    if (!existenTodos) {
      faltantes += 1;
      console.warn(`[AVISO] Faltan archivos físicos para ${item.id} (${item.asignatura} - ${item.grado})`);
      continue;
    }

    const nombreZip = `${item.id.toLowerCase()}.zip`;
    const destinoZip = path.join(zipsDir, nombreZip);
    const rutaWeb = `assets/data/zips/${nombreZip}`;

    const maxMtimeFuente = Math.max(...archivosFisicos.map((a) => fs.statSync(a.rutaFisica).mtimeMs));
    const zipVigente = fs.existsSync(destinoZip) && fs.statSync(destinoZip).mtimeMs >= maxMtimeFuente;

    let tamanoBytes;
    if (zipVigente) {
      tamanoBytes = fs.statSync(destinoZip).size;
      omitidos += 1;
    } else {
      tamanoBytes = await crearZipStore(archivosFisicos, destinoZip);
      generados += 1;
    }

    const nuevoZip = {
      nombre: nombreZip,
      ruta: rutaWeb,
      tamanoBytes,
      tamanoLegible: formatearTamano(tamanoBytes)
    };

    if (JSON.stringify(item.zip) !== JSON.stringify(nuevoZip)) {
      item.zip = nuevoZip;
      modificoCatalogo = true;
    }
  }

  if (modificoCatalogo) {
    fs.writeFileSync(catalogPath, `${JSON.stringify(catalogo, null, 2)}\n`, 'utf8');
  }

  console.log(
    `ZIPs procesados → generados: ${generados}, vigentes (omitidos): ${omitidos}, incompletos: ${faltantes}`
  );
}

main().catch((err) => {
  console.error('Error generando ZIPs:', err);
  process.exit(1);
});
