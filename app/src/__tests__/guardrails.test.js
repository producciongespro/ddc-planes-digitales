import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';

describe('Suite 4: guardrails (Auditoría Automatizada de Seguridad y Arnés)', () => {
  const rootDir = path.resolve(__dirname, '../../');
  const srcDir = path.join(rootDir, 'src');
  const catalogPath = path.join(rootDir, 'public/assets/data/ddc-datos.json');

  const publicDir = path.join(rootDir, 'public');
  const baseFilesDir = path.join(publicDir, 'assets/data/ddc-planeamientos');

  // Función auxiliar recursiva para listar archivos de código excluyendo pruebas
  function getProductionFilesRecursively(dir, extensions = ['.js', '.jsx', '.json', '.html']) {
    let results = [];
    if (!fs.existsSync(dir)) return results;
    const list = fs.readdirSync(dir);
    list.forEach((file) => {
      const filePath = path.join(dir, file);
      const stat = fs.statSync(filePath);
      if (stat && stat.isDirectory()) {
        if (file !== 'node_modules' && file !== '.git' && file !== 'dist' && file !== '__tests__') {
          results = results.concat(getProductionFilesRecursively(filePath, extensions));
        }
      } else {
        if (extensions.some((ext) => file.endsWith(ext))) {
          results.push(filePath);
        }
      }
    });
    return results;
  }

  // Función recursiva para auditar directorios físicos en el árbol público
  function getDirectoriesRecursively(dir) {
    let results = [];
    if (!fs.existsSync(dir)) return results;
    const list = fs.readdirSync(dir, { withFileTypes: true });
    for (const item of list) {
      if (item.isDirectory()) {
        const full = path.join(dir, item.name);
        results.push(full);
        results = results.concat(getDirectoriesRecursively(full));
      }
    }
    return results;
  }

  // Función recursiva para auditar archivos físicos en el árbol público
  function getFilesRecursively(dir) {
    let results = [];
    if (!fs.existsSync(dir)) return results;
    const list = fs.readdirSync(dir, { withFileTypes: true });
    for (const item of list) {
      const full = path.join(dir, item.name);
      if (item.isDirectory()) {
        results = results.concat(getFilesRecursively(full));
      } else {
        results.push(full);
      }
    }
    return results;
  }

  it('TEST-18: Certificación Anti-Mojibake en código fuente y catálogo JSON', () => {
    const filesToAudit = [
      ...getProductionFilesRecursively(srcDir),
      catalogPath
    ];

    const mojibakePatterns = [
      'Ã¡', 'Ã©', 'Ã­', 'Ã³', 'Ãº', 'Ã±', 'Ã‘', 'Â°', 'â€“', 'â€”', 'Ã', 'Ã‰', 'Ã', 'Ã“', 'Ãš'
    ];

    const corruptedFiles = [];

    filesToAudit.forEach((filePath) => {
      if (fs.existsSync(filePath)) {
        const content = fs.readFileSync(filePath, 'utf8');
        mojibakePatterns.forEach((pattern) => {
          if (content.includes(pattern)) {
            corruptedFiles.push({ file: path.relative(rootDir, filePath), pattern });
          }
        });
      }
    });

    expect(
      corruptedFiles,
      `Se detectó mojibake en los siguientes archivos: ${JSON.stringify(corruptedFiles)}`
    ).toEqual([]);
  });

  it('TEST-19: Certificación Zero-Windows-Paths en public/assets/data/ddc-datos.json', () => {
    expect(fs.existsSync(catalogPath)).toBe(true);
    const content = fs.readFileSync(catalogPath, 'utf8');
    const catalog = JSON.parse(content);

    expect(Array.isArray(catalog)).toBe(true);
    expect(catalog.length).toBeGreaterThanOrEqual(200);

    catalog.forEach((item) => {
      expect(item).not.toHaveProperty('carpetaFisica');
      expect(item.rutaRelativa).not.toMatch(/^[a-zA-Z]:\\/);
      expect(item.rutaDescarga).not.toMatch(/^[a-zA-Z]:\\/);
      expect(item.rutaRelativa).toMatch(/^assets\/data\/ddc-planeamientos\//);
      if (item.rutaDescarga) {
        expect(item.rutaDescarga).toMatch(/^\/?assets\/data\/ddc-planeamientos\//);
      }
    });
  });

  it('TEST-20: Certificación de Desacople del Bundle en React (Cero import de catálogos JSON)', () => {
    const srcFiles = getProductionFilesRecursively(srcDir, ['.js', '.jsx']);
    const offendingImports = [];

    srcFiles.forEach((filePath) => {
      const content = fs.readFileSync(filePath, 'utf8');
      if (/import\s+.*from\s+['"].*(planes2027|ddc-planeamientos|ddc-datos)\.json['"]/i.test(content)) {
        offendingImports.push(path.relative(rootDir, filePath));
      }
    });

    expect(
      offendingImports,
      `Los siguientes archivos acoplan el catálogo al bundle de React: ${offendingImports.join(', ')}`
    ).toEqual([]);
  });

  it('TEST-21: Certificación de tratamiento de respeto institucional («usted»)', () => {
    const headerPath = path.join(srcDir, 'components/Header.jsx');
    const content = fs.readFileSync(headerPath, 'utf8');
    expect(content).not.toMatch(/\btu planeamiento\b/i);
    expect(content).not.toMatch(/\bdescarga tus\b/i);
  });

  it('TEST-25: Certificación de Rutas Web Limpias y Kebab-case (Cero puntos en carpetas y cero espacios en URLs)', () => {
    const content = fs.readFileSync(catalogPath, 'utf8');
    const catalog = JSON.parse(content);

    catalog.forEach((item) => {
      // 1. Cero puntos en nombres de carpetas relativas
      expect(item.rutaRelativa).not.toMatch(/\./);
      // 2. Cero espacios en blanco en rutas web de descarga
      expect(item.rutaDescarga).not.toMatch(/\s/);
      // 3. Cero caracteres especiales o mayúsculas en las rutas de descarga
      expect(item.rutaDescarga).toEqual(item.rutaDescarga.toLowerCase());
      // 4. Formato kebab-case POSIX estricto
      expect(item.rutaRelativa).toMatch(/^[a-z0-9-]+(\/[a-z0-9-]+)*$/);
    });
  });

  it('TEST-26: Certificación de Visualización Limpia Docente (Cero prefijos numéricos o puntos en UI)', () => {
    const content = fs.readFileSync(catalogPath, 'utf8');
    const catalog = JSON.parse(content);

    catalog.forEach((item) => {
      // Cero prefijos como "1.", "2. ", etc. en asignaturas, grados u ofertas
      expect(item.asignatura).not.toMatch(/^\d+\./);
      expect(item.grado).not.toMatch(/^\d+\./);
      expect(item.ofertaNombre).not.toMatch(/^\d+\./);
    });
  });

  it('TEST-27: Verificación de integridad estructural y carpetas físicas del catálogo', () => {
    const content = fs.readFileSync(catalogPath, 'utf8');
    const catalog = JSON.parse(content);

    expect(catalog.length).toBeGreaterThanOrEqual(200);

    const hasPhysicalDirs = fs.existsSync(baseFilesDir);
    const physicalFiles = hasPhysicalDirs ? getFilesRecursively(baseFilesDir) : [];

    catalog.forEach((item) => {
      expect(item.id).toBeTruthy();
      expect(item.ofertaCodigo).toBeTruthy();
      expect(item.asignatura).toBeTruthy();
      expect(item.grado).toBeTruthy();
      expect(item.rutaRelativa).toBeTruthy();

      if (hasPhysicalDirs) {
        expect(fs.existsSync(path.join(publicDir, item.rutaRelativa))).toBe(true);
      }
      if (physicalFiles.length > 0 && item.rutaDescarga) {
        expect(fs.existsSync(path.join(publicDir, item.rutaDescarga))).toBe(true);
        (item.archivos || []).forEach((archivo) => {
          expect(fs.existsSync(path.join(publicDir, archivo.ruta))).toBe(true);
        });
      }
    });
  });

  it('TEST-28: Guardrail Físico de Directorios (Folder Kebab-Case Guardrail)', () => {
    if (!fs.existsSync(baseFilesDir)) return;
    const allDirs = getDirectoriesRecursively(baseFilesDir);
    if (allDirs.length === 0) return;

    const offendingDirs = [];

    allDirs.forEach((dirPath) => {
      const folderName = path.basename(dirPath);
      const relativeFolder = path.relative(publicDir, dirPath).replace(/\\/g, '/');

      // Validar: kebab-case estricto (solo minúsculas y guiones), sin puntos, sin espacios, sin mayúsculas
      if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(folderName)) {
        offendingDirs.push({
          ruta: relativeFolder,
          nombreCarpeta: folderName,
          motivo: 'Debe contener exclusivamente minúsculas y guiones medios (kebab-case), sin puntos, espacios ni números de orden.'
        });
      }
    });

    expect(
      offendingDirs,
      `[GUARDRAIL ERROR - CARPETA INVÁLIDA DETECTADA EN DISCO]\nLas siguientes carpetas violan las mejores prácticas web:\n${JSON.stringify(offendingDirs, null, 2)}`
    ).toEqual([]);
  });

  it('TEST-29: Guardrail de Nomenclatura de Archivos (Kebab-Case POSIX y formatos permitidos)', () => {
    const content = fs.readFileSync(catalogPath, 'utf8');
    const catalog = JSON.parse(content);
    const allowedFileRe = /^[a-z0-9]+(-[a-z0-9]+)*\.(zip|pdf|docx|doc|xlsx|pptx|7z)$/;
    const offendingFiles = [];

    catalog.forEach((item) => {
      (item.archivos || []).forEach((archivo) => {
        const fileName = path.posix.basename(archivo.ruta || '');
        if (!allowedFileRe.test(fileName)) {
          offendingFiles.push({ archivo: archivo.ruta, nombreArchivo: fileName });
        }
      });
    });

    if (fs.existsSync(baseFilesDir)) {
      getFilesRecursively(baseFilesDir).forEach((filePath) => {
        const fileName = path.basename(filePath);
        if (!allowedFileRe.test(fileName)) {
          offendingFiles.push({
            archivo: path.relative(publicDir, filePath).replace(/\\/g, '/'),
            nombreArchivo: fileName
          });
        }
      });
    }

    expect(
      offendingFiles,
      `[GUARDRAIL ERROR - ARCHIVO INVÁLIDO DETECTADO]\n${JSON.stringify(offendingFiles, null, 2)}`
    ).toEqual([]);
  });

  it('TEST-30: Guardrail de Paridad y Unicidad del Catálogo (Zero Duplicados y Paridad Física)', () => {
    const content = fs.readFileSync(catalogPath, 'utf8');
    const catalog = JSON.parse(content);

    const ids = catalog.map((c) => c.id);
    const duplicateIds = ids.filter((id, index) => ids.indexOf(id) !== index);
    expect(duplicateIds, 'Cada registro curricular debe tener un ID único').toEqual([]);

    const catalogFiles = catalog.flatMap((c) =>
      (c.archivos || []).map((archivo) => archivo.ruta.replace(/^\//, ''))
    );
    const primaryFiles = catalog
      .map((c) => (c.rutaDescarga || '').replace(/^\//, ''))
      .filter(Boolean);

    const catalogSet = new Set(catalogFiles);
    const principalesSinAnexo = primaryFiles.filter((f) => !catalogSet.has(f));
    const referenciasDuplicadas = catalogFiles.filter((f, index) => catalogFiles.indexOf(f) !== index);

    expect(principalesSinAnexo, 'Las rutas principales deben aparecer en archivos[].ruta').toEqual([]);
    expect(referenciasDuplicadas, 'Cada documento debe figurar una sola vez en archivos[]').toEqual([]);

    // Si los archivos físicos existen localmente en disco, validar paridad bidireccional 1:1
    if (fs.existsSync(baseFilesDir)) {
      const physicalFiles = getFilesRecursively(baseFilesDir).map((p) =>
        path.relative(publicDir, p).replace(/\\/g, '/')
      );
      if (physicalFiles.length > 0) {
        const physicalSet = new Set(physicalFiles);
        const huerfanos = physicalFiles.filter((f) => !catalogSet.has(f));
        const rotos = catalogFiles.filter((f) => !physicalSet.has(f));
        expect(huerfanos, `Archivos huérfanos en disco:\n${huerfanos.join('\n')}`).toEqual([]);
        expect(rotos, `Enlaces rotos en catálogo:\n${rotos.join('\n')}`).toEqual([]);
        expect(physicalFiles.length).toBe(catalogFiles.length);
      }
    }
  });
});
