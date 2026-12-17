import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const appDir = path.resolve(__dirname, '..');
const baseDir = path.join(appDir, 'public', 'assets', 'data', 'ddc-planeamientos');
const outputJsonPath = path.join(appDir, 'public', 'assets', 'data', 'ddc-datos.json');

const OFERTA_META = {
  '1.PREESCOLAR': {
    codigo: 'PREESCOLAR',
    nombre: 'Educación Preescolar',
    badgeColor: 'amber'
  },
  '2.PRIMERO Y SEGUNDO CICLOS': {
    codigo: 'I-II-CICLOS',
    nombre: 'I y II Ciclos',
    badgeColor: 'blue'
  },
  '3.TERCER CICLO Y EDUCACIÓN DIVERSIFICADA': {
    codigo: 'III-DIVERSIFICADA',
    nombre: 'III Ciclo y Educación Diversificada',
    badgeColor: 'indigo'
  },
  '4.EDUCACIÓN PERSONAS JÓVENES Y ADULTAS': {
    codigo: 'EPJA',
    nombre: 'Educación para Personas Jóvenes y Adultas',
    badgeColor: 'emerald'
  },
  '5.EDUCACIÓN ESPECIAL': {
    codigo: 'ESPECIAL',
    nombre: 'Educación Especial',
    badgeColor: 'purple'
  },
  '6.EDUCACIÓN INTERCULTURAL': {
    codigo: 'INTERCULTURAL',
    nombre: 'Educación Intercultural',
    badgeColor: 'rose'
  },
  '7.UNIDOCENTES': {
    codigo: 'UNIDOCENTES',
    nombre: 'Unidocentes',
    badgeColor: 'teal'
  }
};

const PALABRAS_MENORES = new Set([
  'a', 'al', 'con', 'de', 'del', 'e', 'el', 'en', 'la', 'las', 'los', 'o', 'para', 'por', 'u', 'y'
]);

const SIGLAS = new Map([
  ['i', 'I'],
  ['ii', 'II'],
  ['iii', 'III'],
  ['iv', 'IV'],
  ['cee', 'CEE'],
  ['sapec', 'SAPEC'],
  ['mep', 'MEP'],
  ['ddc', 'DDC'],
  ['steam', 'STEAM'],
  ['cindea', 'CINDEA'],
  ['ipec', 'IPEC']
]);

function limpiarPrefijo(nombre = '') {
  return String(nombre)
    .replace(/^\d+\s*[.-]\s*/, '')
    .trim();
}

function toTitleCaseEs(texto = '') {
  const limpio = limpiarPrefijo(texto);
  if (!limpio) return '';
  return limpio
    .toLowerCase()
    .split(/(\s+|[()/-])/)
    .map((token, idx) => {
      if (!token || /^[\s()/-]+$/.test(token)) return token;
      if (SIGLAS.has(token)) return SIGLAS.get(token);
      if (idx > 0 && PALABRAS_MENORES.has(token)) return token;
      return token.charAt(0).toUpperCase() + token.slice(1);
    })
    .join('')
    .replace(/\b(E|I|O|U)ducacion\b/gi, (m) => m.replace(/cion$/i, 'ción'));
}

function normalizarGrado(rawDirName = '', relDir = '') {
  // Caso puntual detectado: 5.DÉCIMO en Música e Italiano (Secundaria) corresponde a Undécimo Año (11°)
  if (
    /EDUCACI[ÓO]N MUSICAL\/5\.D[ÉE]CIMO$/i.test(relDir) ||
    /ITALIANO\/5\.D[ÉE]CIMO$/i.test(relDir)
  ) {
    return 'Undécimo Año (11°)';
  }

  // Niveles EPJA CINDEA/IPEC
  if (/nivel[_-]ii[_-]cindea[_-]ipec/i.test(rawDirName)) {
    return 'Nivel II (CINDEA / IPEC)';
  }
  if (/nivel[_-]iii[_-]cindea[_-]ipec/i.test(rawDirName)) {
    return 'Nivel III (CINDEA / IPEC)';
  }

  const limpio = limpiarPrefijo(rawDirName).toUpperCase();
  const mapaGrados = {
    'PRIMERO': 'Primer Año (1°)',
    'SEGUNDO': 'Segundo Año (2°)',
    'TERCERO': 'Tercer Año (3°)',
    'CUARTO': 'Cuarto Año (4°)',
    'QUINTO': 'Quinto Año (5°)',
    'SEXTO': 'Sexto Año (6°)',
    'SÉPTIMO': 'Sétimo Año (7°)',
    'SÉTIMO': 'Sétimo Año (7°)',
    'SEPTIMO': 'Sétimo Año (7°)',
    'SETIMO': 'Sétimo Año (7°)',
    'OCTAVO': 'Octavo Año (8°)',
    'NOVENO': 'Noveno Año (9°)',
    'DÉCIMO': 'Décimo Año (10°)',
    'DECIMO': 'Décimo Año (10°)',
    'UNDÉCIMO': 'Undécimo Año (11°)',
    'UNDECIMO': 'Undécimo Año (11°)',
    'DUODÉCIMO': 'Duodécimo Año (12°)',
    'DUODECIMO': 'Duodécimo Año (12°)',
    'INTERACTIVO I': 'Materno Infantil (Interactivo I)',
    'INTERACTIVO II': 'Interactivo II',
    'TRANSICIÓN': 'Transición',
    'HETEROGÉNEO': 'Grupo Heterogéneo',
    'BÁSICO': 'Básico',
    'ÓPTIMO': 'Óptimo'
  };

  if (mapaGrados[limpio]) return mapaGrados[limpio];
  return toTitleCaseEs(rawDirName);
}

function formatearTamano(bytes = 0) {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}

function listarArchivosRecursivo(dir) {
  const resultado = [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      resultado.push(...listarArchivosRecursivo(full));
    } else if (entry.isFile()) {
      const stat = fs.statSync(full);
      const rel = path.relative(baseDir, full).replace(/\\/g, '/');
      const ext = path.extname(entry.name).replace('.', '').toUpperCase() || 'ARCHIVO';
      resultado.push({
        nombre: entry.name,
        ruta: `assets/data/ddc-planeamientos/${rel}`,
        tipo: ext,
        tamanoBytes: stat.size,
        tamanoLegible: formatearTamano(stat.size)
      });
    }
  }
  return resultado.sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
}

function generarCatalogo() {
  if (!fs.existsSync(baseDir)) {
    throw new Error(`No existe el directorio físico: ${baseDir}`);
  }

  const registros = [];
  let seq = 1;

  const ofertasDirs = fs
    .readdirSync(baseDir, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .sort((a, b) => a.name.localeCompare(b.name, 'es', { numeric: true }));

  for (const ofertaDir of ofertasDirs) {
    const meta = OFERTA_META[ofertaDir.name] || {
      codigo: limpiarPrefijo(ofertaDir.name).toUpperCase().replace(/\s+/g, '-'),
      nombre: toTitleCaseEs(ofertaDir.name),
      badgeColor: 'blue'
    };

    const ofertaPath = path.join(baseDir, ofertaDir.name);
    const areaDirs = fs
      .readdirSync(ofertaPath, { withFileTypes: true })
      .filter((d) => d.isDirectory())
      .sort((a, b) => a.name.localeCompare(b.name, 'es', { numeric: true }));

    for (const areaDir of areaDirs) {
      const areaPath = path.join(ofertaPath, areaDir.name);
      const esOrientaciones = /^(?:00_orientaciones|0\.orientaciones|1\.orientaciones(?:\s+generales)?)$/i.test(
        areaDir.name.trim()
      );
      const areaNombre = esOrientaciones ? 'Orientaciones' : toTitleCaseEs(areaDir.name);

      const subDirs = fs
        .readdirSync(areaPath, { withFileTypes: true })
        .filter((d) => d.isDirectory())
        .sort((a, b) => a.name.localeCompare(b.name, 'es', { numeric: true }));

      // Caso especial EPJA: promover Francés e Inglés cuando lenguas-extranjeras está directamente bajo EPJA
      const esLenguasEpjaDirecto =
        meta.codigo === 'EPJA' &&
        /^lenguas[\s_-]+extranjeras$/i.test(limpiarPrefijo(areaDir.name)) &&
        subDirs.length > 0;

      if (esLenguasEpjaDirecto) {
        for (const idiomaDir of subDirs) {
          const idiomaPath = path.join(areaPath, idiomaDir.name);
          const idiomaNombre = toTitleCaseEs(idiomaDir.name);
          const nivelesIdioma = fs
            .readdirSync(idiomaPath, { withFileTypes: true })
            .filter((d) => d.isDirectory())
            .sort((a, b) => a.name.localeCompare(b.name, 'es', { numeric: true }));

          if (nivelesIdioma.length === 0) {
            const relDir = path.relative(baseDir, idiomaPath).replace(/\\/g, '/');
            const archivos = listarArchivosRecursivo(idiomaPath);
            registros.push({
              id: `ddc-2027-${String(seq++).padStart(3, '0')}`,
              ofertaCodigo: meta.codigo,
              ofertaNombre: meta.nombre,
              ofertaBadgeColor: meta.badgeColor,
              asignatura: idiomaNombre,
              grado: 'Nivel Único',
              rutaRelativa: `assets/data/ddc-planeamientos/${relDir}`,
              archivos,
              archivoPrincipal: archivos[0]?.nombre || '',
              rutaDescarga: archivos[0]?.ruta || '',
              descargas: 0,
              vigencia: '2027'
            });
          } else {
            for (const nivDir of nivelesIdioma) {
              const nivPath = path.join(idiomaPath, nivDir.name);
              const relDir = path.relative(baseDir, nivPath).replace(/\\/g, '/');
              const archivos = listarArchivosRecursivo(nivPath);
              registros.push({
                id: `ddc-2027-${String(seq++).padStart(3, '0')}`,
                ofertaCodigo: meta.codigo,
                ofertaNombre: meta.nombre,
                ofertaBadgeColor: meta.badgeColor,
                asignatura: idiomaNombre,
                grado: normalizarGrado(nivDir.name, relDir),
                rutaRelativa: `assets/data/ddc-planeamientos/${relDir}`,
                archivos,
                archivoPrincipal: archivos[0]?.nombre || '',
                rutaDescarga: archivos[0]?.ruta || '',
                descargas: 0,
                vigencia: '2027'
              });
            }
          }
        }
        continue;
      }

      // Caso especial EPJA: desenvolver 2.PLANTILLAS DE PLANEAMIENTO DIDÁCTICO / plantillas-de-planeamiento-didactico
      const esContenedorEpja =
        meta.codigo === 'EPJA' &&
        /^(?:2\.plantillas|plantillas-de-planeamiento-didactico|2\.gu[ií]as|guias-especificas)/i.test(
          areaDir.name.trim()
        );

      if (esContenedorEpja) {
        for (const asigDir of subDirs) {
          const asigPath = path.join(areaPath, asigDir.name);
          const asigSubDirs = fs
            .readdirSync(asigPath, { withFileTypes: true })
            .filter((d) => d.isDirectory())
            .sort((a, b) => a.name.localeCompare(b.name, 'es', { numeric: true }));

          const esLenguasExtranjeras = /^lenguas[\s_-]+extranjeras$/i.test(
            limpiarPrefijo(asigDir.name)
          );

          if (esLenguasExtranjeras && asigSubDirs.length > 0) {
            // Promover Francés e Inglés como asignaturas directas en Vista 2
            for (const idiomaDir of asigSubDirs) {
              const idiomaPath = path.join(asigPath, idiomaDir.name);
              const idiomaNombre = toTitleCaseEs(idiomaDir.name);
              const nivelesIdioma = fs
                .readdirSync(idiomaPath, { withFileTypes: true })
                .filter((d) => d.isDirectory())
                .sort((a, b) => a.name.localeCompare(b.name, 'es', { numeric: true }));

              if (nivelesIdioma.length === 0) {
                const relDir = path.relative(baseDir, idiomaPath).replace(/\\/g, '/');
                const archivos = listarArchivosRecursivo(idiomaPath);
                registros.push({
                  id: `ddc-2027-${String(seq++).padStart(3, '0')}`,
                  ofertaCodigo: meta.codigo,
                  ofertaNombre: meta.nombre,
                  ofertaBadgeColor: meta.badgeColor,
                  asignatura: idiomaNombre,
                  grado: 'Nivel Único',
                  rutaRelativa: `assets/data/ddc-planeamientos/${relDir}`,
                  archivos,
                  archivoPrincipal: archivos[0]?.nombre || '',
                  rutaDescarga: archivos[0]?.ruta || '',
                  descargas: 0,
                  vigencia: '2027'
                });
              } else {
                for (const nivDir of nivelesIdioma) {
                  const nivPath = path.join(idiomaPath, nivDir.name);
                  const relDir = path.relative(baseDir, nivPath).replace(/\\/g, '/');
                  const archivos = listarArchivosRecursivo(nivPath);
                  registros.push({
                    id: `ddc-2027-${String(seq++).padStart(3, '0')}`,
                    ofertaCodigo: meta.codigo,
                    ofertaNombre: meta.nombre,
                    ofertaBadgeColor: meta.badgeColor,
                    asignatura: idiomaNombre,
                    grado: normalizarGrado(nivDir.name, relDir),
                    rutaRelativa: `assets/data/ddc-planeamientos/${relDir}`,
                    archivos,
                    archivoPrincipal: archivos[0]?.nombre || '',
                    rutaDescarga: archivos[0]?.ruta || '',
                    descargas: 0,
                    vigencia: '2027'
                  });
                }
              }
            }
          } else if (asigSubDirs.length === 0) {
            const relDir = path.relative(baseDir, asigPath).replace(/\\/g, '/');
            const archivos = listarArchivosRecursivo(asigPath);
            registros.push({
              id: `ddc-2027-${String(seq++).padStart(3, '0')}`,
              ofertaCodigo: meta.codigo,
              ofertaNombre: meta.nombre,
              ofertaBadgeColor: meta.badgeColor,
              asignatura: toTitleCaseEs(asigDir.name),
              grado: 'Nivel Único',
              rutaRelativa: `assets/data/ddc-planeamientos/${relDir}`,
              archivos,
              archivoPrincipal: archivos[0]?.nombre || '',
              rutaDescarga: archivos[0]?.ruta || '',
              descargas: 0,
              vigencia: '2027'
            });
          } else {
            for (const nivDir of asigSubDirs) {
              const nivPath = path.join(asigPath, nivDir.name);
              const relDir = path.relative(baseDir, nivPath).replace(/\\/g, '/');
              const archivos = listarArchivosRecursivo(nivPath);
              registros.push({
                id: `ddc-2027-${String(seq++).padStart(3, '0')}`,
                ofertaCodigo: meta.codigo,
                ofertaNombre: meta.nombre,
                ofertaBadgeColor: meta.badgeColor,
                asignatura: toTitleCaseEs(asigDir.name),
                grado: normalizarGrado(nivDir.name, relDir),
                rutaRelativa: `assets/data/ddc-planeamientos/${relDir}`,
                archivos,
                archivoPrincipal: archivos[0]?.nombre || '',
                rutaDescarga: archivos[0]?.ruta || '',
                descargas: 0,
                vigencia: '2027'
              });
            }
          }
        }
        continue;
      }

      // En Unidocentes, las subcarpetas de Matemática son paquetes descomprimidos (nivel único)
      const esUnidocentes = meta.codigo === 'UNIDOCENTES';

      if (esOrientaciones || subDirs.length === 0 || esUnidocentes) {
        const relDir = path.relative(baseDir, areaPath).replace(/\\/g, '/');
        const archivos = listarArchivosRecursivo(areaPath);
        const grado = esOrientaciones
          ? 'Orientaciones de Aplicación'
          : esUnidocentes
            ? 'Multigrado / Unidocente'
            : 'Nivel Único';

        const asignatura =
          !esOrientaciones && meta.codigo === 'PREESCOLAR'
            ? normalizarGrado(areaDir.name, relDir)
            : areaNombre;

        registros.push({
          id: `ddc-2027-${String(seq++).padStart(3, '0')}`,
          ofertaCodigo: meta.codigo,
          ofertaNombre: meta.nombre,
          ofertaBadgeColor: meta.badgeColor,
          asignatura,
          grado,
          ...(esOrientaciones ? { esOrientaciones: true } : {}),
          rutaRelativa: `assets/data/ddc-planeamientos/${relDir}`,
          archivos,
          archivoPrincipal: archivos[0]?.nombre || '',
          rutaDescarga: archivos[0]?.ruta || '',
          descargas: 0,
          vigencia: '2027'
        });
      } else {
        for (const nivelDir of subDirs) {
          const nivelPath = path.join(areaPath, nivelDir.name);
          const relDir = path.relative(baseDir, nivelPath).replace(/\\/g, '/');
          const archivos = listarArchivosRecursivo(nivelPath);
          const grado = normalizarGrado(nivelDir.name, relDir);

          registros.push({
            id: `ddc-2027-${String(seq++).padStart(3, '0')}`,
            ofertaCodigo: meta.codigo,
            ofertaNombre: meta.nombre,
            ofertaBadgeColor: meta.badgeColor,
            asignatura: areaNombre,
            grado,
            rutaRelativa: `assets/data/ddc-planeamientos/${relDir}`,
            archivos,
            archivoPrincipal: archivos[0]?.nombre || '',
            rutaDescarga: archivos[0]?.ruta || '',
            descargas: 0,
            vigencia: '2027'
          });
        }
      }
    }
  }

  fs.writeFileSync(outputJsonPath, `${JSON.stringify(registros, null, 2)}\n`, 'utf8');

  const totalArchivos = registros.reduce((acc, r) => acc + r.archivos.length, 0);
  const vacios = registros.filter((r) => r.archivos.length === 0).length;
  console.log(
    `Catálogo generado: ${registros.length} registros, ${totalArchivos} archivos reales, ${vacios} carpetas vacías.`
  );
}

generarCatalogo();
