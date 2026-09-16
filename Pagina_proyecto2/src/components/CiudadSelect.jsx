import { useMemo } from 'react'
import { CIUDADES_COLOMBIA } from '../lib/ciudades'

function CiudadSelect({ valor, cambio, requerido = false, id, invalido = false }) {
  const grupos = useMemo(() => {
    const mapa = new Map()
    CIUDADES_COLOMBIA.forEach(({ departamento, ciudad }) => {
      if (!mapa.has(departamento)) mapa.set(departamento, [])
      mapa.get(departamento).push(ciudad)
    })
    return [...mapa.entries()].map(([departamento, ciudades]) => ({ departamento, ciudades }))
  }, [])

  const valorConocido =
    valor === '' || CIUDADES_COLOMBIA.some((municipio) => municipio.ciudad === valor)
  const valorAntiguo = valorConocido ? '' : valor
  const claseSelect = invalido ? ' select-invalido' : ''

  return (
    <select
      id={id}
      value={valor}
      onChange={cambio}
      required={requerido}
      className={`select-ciudad${claseSelect}`}
    >
      <option value="">Selecciona tu ciudad</option>
      {valorAntiguo && <option value={valorAntiguo}>{valorAntiguo}</option>}
      {grupos.map(({ departamento, ciudades }) => (
        <optgroup key={departamento} label={departamento}>
          {ciudades.map((ciudad) => (
            <option key={`${departamento}-${ciudad}`} value={ciudad}>
              {ciudad}
            </option>
          ))}
        </optgroup>
      ))}
    </select>
  )
}

export default CiudadSelect