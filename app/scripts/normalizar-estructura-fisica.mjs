import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const appDir = path.resolve(__dirname, '..');
const baseDir = path.join(appDir, 'public', 'assets', 'data', 'ddc-planeamientos');
const jsonPath = path.join(appDir, 'public', 'assets', 'data', 'ddc-datos.json');

function slugifyFolder(name = '', parentRel = '') {
  // Caso puntual: 5.DÉCIMO en Música e Italiano (Secundaria) -> undecimo
  if (
    (parentRel.toLowerCase().includes('musical') || parentRel.toLowerCase().includes('italiano')) &&
    /^5\.d[eé]cimo$/i.test(name.trim())
  ) {
    return 'undecimo';
  }
  // 00_Orientaciones / 0.ORIENTACIONES / 1.ORIENTACIONES* -> orientaciones
  if (/^(?:00_orientaciones|0\.orientaciones|1\.orientaciones(?:\s+generales)?)$/i.test(name.trim())) {
    return 'orientaciones';
  }
  const sinPrefijo = String(name).replace(/^\d+\s*[.-]\s*/, '').trim();
  const base = sinPrefijo || String(name);
  return base
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .replace(/-{2,}/g, '-');
}

function slugifyFile(filename = '') {
  const extRaw = path.extname(filename).toLowerCase();
  const ext = extRaw.replace(/[^a-z0-9.]/g, '');
  const stem = filename.slice(0, filename.length - extRaw.length);
  const cleanStem = stem
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .replace(/-{2,}/g, '-');
  return `${cleanStem || 'archivo'}${ext}`;
}

function normalizarArbol() {
  if (!fs.existsSync(baseDir)) {
    throw new Error(`No existe ${baseDir}`);
  }
  const catalog = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));

  // Map old relative path (from baseDir, forward slashes) -> new relative path
  const dirMap = new Map();
  const fileMap = new Map();

  // First pass: compute new paths top-down without mutating disk yet
  const renameOps = []; // { oldFull, newFull, depth, isDir }

  function planWalk(currentFull, oldRel, newRel, depth) {
    const entries = fs.readdirSync(currentFull, { withFileTypes: true });
    const usedNames = new Set();

    // Sort deterministically
    entries.sort((a, b) => a.name.localeCompare(b.name, 'es', { numeric: true }));

    for (const entry of entries) {
      const entryOldFull = path.join(currentFull, entry.name);
      const entryOldRel = oldRel ? `${oldRel}/${entry.name}` : entry.name;

      let candidate = entry.isDirectory()
        ? slugifyFolder(entry.name, oldRel)
        : slugifyFile(entry.name);

      // Avoid collisions in the same directory
      if (usedNames.has(candidate)) {
        const ext = entry.isDirectory() ? '' : path.extname(candidate);
        const stem = ext ? candidate.slice(0, -ext.length) : candidate;
        let n = 2;
        while (usedNames.has(`${stem}-${n}${ext}`)) n++;
        candidate = `${stem}-${n}${ext}`;
      }
      usedNames.add(candidate);

      const entryNewRel = newRel ? `${newRel}/${candidate}` : candidate;

      if (entry.isDirectory()) {
        dirMap.set(entryOldRel, entryNewRel);
        planWalk(entryOldFull, entryOldRel, entryNewRel, depth + 1);
        renameOps.push({
          parentOldFull: currentFull,
          oldName: entry.name,
          newName: candidate,
          depth,
          isDir: true
        });
      } else if (entry.isFile()) {
        fileMap.set(entryOldRel, entryNewRel);
        renameOps.push({
          parentOldFull: currentFull,
          oldName: entry.name,
          newName: candidate,
          depth,
          isDir: false
        });
      }
    }
  }

  planWalk(baseDir, '', '', 1);

  // Execute renames bottom-up (highest depth first, files before dirs at same depth)
  renameOps.sort((a, b) => {
    if (b.depth !== a.depth) return b.depth - a.depth;
    if (a.isDir !== b.isDir) return a.isDir ? 1 : -1;
    return 0;
  });

  let renamedDirs = 0;
  let renamedFiles = 0;

  for (const op of renameOps) {
    if (op.oldName === op.newName) continue;
    const src = path.join(op.parentOldFull, op.oldName);
    const dst = path.join(op.parentOldFull, op.newName);

    // On Windows (case-insensitive FS), rename via temp name if only case changed
    if (op.oldName.toLowerCase() === op.newName.toLowerCase()) {
      const tmp = path.join(op.parentOldFull, `${op.newName}.__tmp_rename__`);
      fs.renameSync(src, tmp);
      fs.renameSync(tmp, dst);
    } else {
      fs.renameSync(src, dst);
    }

    if (op.isDir) renamedDirs++;
    else renamedFiles++;
  }

  // Update ddc-datos.json preserving all official display names!
  const prefix = 'assets/data/ddc-planeamientos/';
  let updatedRecords = 0;
  let missingOnDisk = 0;

  const newCatalog = catalog.map((rec) => {
    const oldDirRel = (rec.rutaRelativa || '').startsWith(prefix)
      ? rec.rutaRelativa.slice(prefix.length)
      : rec.rutaRelativa;
    const newDirRel = dirMap.get(oldDirRel) ?? oldDirRel;

    const newArchivos = (rec.archivos || []).map((arch) => {
      const oldFileRel = (arch.ruta || '').startsWith(prefix)
        ? arch.ruta.slice(prefix.length)
        : arch.ruta;
      const newFileRel = fileMap.get(oldFileRel) ?? oldFileRel;
      const fullCheck = path.join(baseDir, newFileRel);
      if (!fs.existsSync(fullCheck)) missingOnDisk++;
      return {
        ...arch,
        ruta: `${prefix}${newFileRel}`
      };
    });

    const oldDescargaRel = (rec.rutaDescarga || '').startsWith(prefix)
      ? rec.rutaDescarga.slice(prefix.length)
      : rec.rutaDescarga;
    const newDescargaRel = oldDescargaRel ? (fileMap.get(oldDescargaRel) ?? oldDescargaRel) : '';

    updatedRecords++;
    return {
      ...rec,
      rutaRelativa: `${prefix}${newDirRel}`,
      archivos: newArchivos,
      rutaDescarga: newDescargaRel ? `${prefix}${newDescargaRel}` : ''
    };
  });

  fs.writeFileSync(jsonPath, `${JSON.stringify(newCatalog, null, 2)}\n`, 'utf8');

  console.log(
    JSON.stringify(
      {
        renamedDirs,
        renamedFiles,
        updatedRecords,
        missingOnDisk
      },
      null,
      2
    )
  );
}

normalizarArbol();
