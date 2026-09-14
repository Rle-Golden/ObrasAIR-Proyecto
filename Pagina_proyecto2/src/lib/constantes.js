export const TIPOS_CONTRATO = [
  { value: 1, label: 'Termino Fijo' },
  { value: 2, label: 'Termino Indefinido' },
  { value: 3, label: 'Prestacion De Servicios' },
  { value: 4, label: 'Obra O Labor' },
  { value: 5, label: 'Aprendizaje' },
]

export const ESTADOS_POSTULACION = [
  'Preseleccion',
  'En revision',
  'Rechazado',
  'Retirado',
  'Contratado',
]

export const TIPOS_DOCUMENTO = [
  '(CC) Cedula de Ciudadania',
  '(CE) Cedula de Extranjeria',
  '(PA) Pasaporte',
  '(PPT) Permiso de Proteccion Temporal',
  '(PEP) Permiso Especial de Permanencia',
]

export const CIUDADES_COLOMBIA = [
  'Acacias',
  'Aguachica',
  'Apartado',
  'Arauca',
  'Armenia',
  'Barrancabermeja',
  'Barranquilla',
  'Bello',
  'Bogota',
  'Bucaramanga',
  'Buenaventura',
  'Buga',
  'Caicedonia',
  'Calarca',
  'Cali',
  'Cartagena de Indias',
  'Cartago',
  'Caucasia',
  'Chia',
  'Chinchina',
  'Chinu',
  'Cienaga',
  'Copacabana',
  'Cucuta',
  'Duitama',
  'Envigado',
  'El Espinal',
  'Facatativa',
  'Florencia',
  'Floridablanca',
  'Funza',
  'Girardot',
  'Giron',
  'Ibague',
  'Inirida',
  'Ipiales',
  'Itagui',
  'Jamundi',
  'La Dorada',
  'La Plata',
  'Leticia',
  'Lorica',
  'Maicao',
  'Malambo',
  'Manizales',
  'Marinilla',
  'Medellin',
  'Mitu',
  'Mocoa',
  'Monteria',
  'Mosquera',
  'Neiva',
  'Ocana',
  'Palmira',
  'Pamplona',
  'Pasto',
  'Pereira',
  'Piedecuesta',
  'Pitalito',
  'Popayan',
  'Puerto Asis',
  'Puerto Berrio',
  'Puerto Boyaca',
  'Puerto Carreno',
  'Puerto Lopez',
  'Quibdo',
  'Rionegro',
  'Riohacha',
  'Sabanalarga',
  'Sabaneta',
  'Sahagun',
  'San Andres',
  'San Jose del Guaviare',
  'San Marcos',
  'San Vicente de Chucuri',
  'Santa Marta',
  'Sincelejo',
  'Soacha',
  'Sogamoso',
  'Soledad',
  'Tulua',
  'Tumaco',
  'Tunja',
  'Turbo',
  'Valledupar',
  'Villavicencio',
  'Villanueva',
  'Yopal',
  'Yumbo',
  'Zipaquira',
]

export const VACANTES_CONSTRUCCION = [
  'Maestro de obra',
  'Oficial de construccion',
  'Ayudante de construccion',
  'Sobrestante',
  'Encofrador',
  'Herrero',
  'Fierrero',
  'Soldador',
  'Carpintero',
  'Albanil',
  'Pintor',
  'Electricista',
  'Plomero',
  'Instalador de redes hidraulicas',
  'Operador de retroexcavadora',
  'Operador de grua torre',
  'Operador de volqueta',
  'Conductor de maquinaria pesada',
  'Tecnico en seguridad y salud en el trabajo',
  'Residente de obra',
  'Ingeniero civil de obra',
  'Arquitecto residente',
  'Topografo',
  'Laboratorista de suelos',
  'Almacenista de obra',
  'Vigia de seguridad en obra',
  'Supervisor de calidad',
]

export const nombreTipoContrato = (value) =>
  TIPOS_CONTRATO.find((t) => t.value === value)?.label ?? 'Desconocido'

export const unirCiudadDireccion = (ciudad, direccion) => {
  const c = (ciudad ?? '').trim()
  const d = ((direccion ?? '').trim()).replace(/^,\s*/, '')
  return c ? `${c}, ${d}` : d
}

const normalizarTexto = (texto) =>
  (texto ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')

const distanciaLevenshtein = (a, b) => {
  const m = a.length
  const n = b.length
  const d = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0))
  for (let i = 0; i <= m; i += 1) d[i][0] = i
  for (let j = 0; j <= n; j += 1) d[0][j] = j
  for (let i = 1; i <= m; i += 1) {
    for (let j = 1; j <= n; j += 1) {
      const costo = a[i - 1] === b[j - 1] ? 0 : 1
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + costo)
    }
  }
  return d[m][n]
}

const coincideTolerante = (campo, termino) => {
  const c = normalizarTexto(campo)
  const t = normalizarTexto(termino)
  if (!t) return true
  if (!c) return false
  if (c.includes(t)) return true

  const tokensTermino = t.split(/\s+/).filter((x) => x)
  const tokensCampo = c.split(/\s+/).filter((x) => x)

  const coincidePorToken = tokensTermino.some((tok) => tok.length > 1 && c.includes(tok))
  if (coincidePorToken) return true

  return tokensTermino.some((tt) =>
    tokensCampo.some((cc) => {
      const max = Math.min(cc.length, tt.length)
      return max > 2 && distanciaLevenshtein(cc, tt) <= Math.max(1, Math.floor(max / 3))
    }),
  )
}

export const filtrarOfertas = (ofertas, filtro) => {
  const trabajo = normalizarTexto(filtro.trabajo)
  const ubicacion = normalizarTexto(filtro.ubicacion)

  return ofertas.filter((oferta) => {
    const coincideTrabajo = !trabajo || coincideTolerante(oferta.nombreOferta, trabajo)
    const coincideUbicacion =
      !ubicacion || coincideTolerante(`${oferta.ciudad ?? ''} ${oferta.dirOferta ?? ''}`, ubicacion)
    return coincideTrabajo && coincideUbicacion
  })
}

export const formatoMoneda = (valor) =>
  new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0,
  }).format(valor)