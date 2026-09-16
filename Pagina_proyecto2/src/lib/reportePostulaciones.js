import { jsPDF } from 'jspdf'
import autoTable from 'jspdf-autotable'
import { nombreTipoContrato } from './constantes'

const formatearFecha = (fecha) => {
  if (!fecha) return ''
  const fechaValida = new Date(fecha)
  if (Number.isNaN(fechaValida.getTime())) return ''
  return fechaValida.toLocaleDateString('es-CO', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  })
}

const formatearDinero = (valor) => {
  const numero = Number(valor)
  if (!Number.isFinite(numero) || numero <= 0) return 'No asignado'
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0,
  }).format(numero)
}

const nombreMes = (cadena) => {
  if (!cadena) return ''
  const [anio, mes] = cadena.split('-').map(Number)
  if (!anio || !mes) return ''
  return new Date(anio, mes - 1, 1).toLocaleDateString('es-CO', {
    month: 'long',
    year: 'numeric',
  })
}

const coincideMes = (fecha, cadena) => {
  if (!cadena) return true
  const [anio, mes] = cadena.split('-').map(Number)
  return fecha.getFullYear() === anio && fecha.getMonth() + 1 === mes
}

export const generarReportePostulaciones = ({
  ofertas,
  postulaciones,
  mes = '',
  desde = '',
  hasta = '',
  empresa = '',
  estado = '',
}) => {
  const doc = new jsPDF()
  const anchoPagina = doc.internal.pageSize.getWidth()
  const margen = 14
  const margenInferior = doc.internal.pageSize.getHeight() - 20

  const ofertasFiltradas = ofertas.filter((o) => !empresa || (o.razonSocial ?? '') === empresa)

  const datos = postulaciones.filter((p) => {
    const fecha = new Date(p.fechaPostulacion)
    if (Number.isNaN(fecha.getTime())) return false
    if (empresa && (p.nombreEmpresa ?? '') !== empresa) return false
    if (!coincideMes(fecha, mes)) return false
    if (desde && fecha < new Date(`${desde}T00:00:00`)) return false
    if (hasta && fecha > new Date(`${hasta}T23:59:59`)) return false
    if (estado && (p.estadoPostulacion ?? '') !== estado) return false
    return true
  })

  const razonesSociales = [...new Set(ofertasFiltradas.map((o) => o.razonSocial))]
  const razonSocial = empresa || (razonesSociales.length === 1 ? razonesSociales[0] : 'Todas las empresas')
  const nit = ofertasFiltradas[0]?.nitEmpresa ?? ''
  const titulo = mes ? `Reporte mensual - ${nombreMes(mes)}` : 'Reporte de postulaciones'

  let y = 20

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(16)
  doc.text(titulo, anchoPagina / 2, y, { align: 'center' })
  y += 8

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(10)
  doc.text(`Empresa: ${razonSocial}${nit ? ` (NIT ${nit})` : ''}`, margen, y)
  y += 5

  let periodo = 'Periodo: Todo el historial'
  if (mes) periodo = `Periodo: ${nombreMes(mes)}`
  else if (desde && hasta) periodo = `Periodo: ${formatearFecha(desde)} al ${formatearFecha(hasta)}`
  else if (desde) periodo = `Periodo: desde ${formatearFecha(desde)}`
  else if (hasta) periodo = `Periodo: hasta ${formatearFecha(hasta)}`
  doc.text(periodo, margen, y)
  y += 5
  if (estado) {
    doc.text(`Estado: ${estado}`, margen, y)
    y += 5
  }
  doc.text(`Generado el: ${new Date().toLocaleString('es-CO')}`, margen, y)
  y += 8

  if (!ofertasFiltradas.length) {
    doc.text('No hay ofertas registradas.', margen, y)
  }

  ofertasFiltradas.forEach((oferta) => {
    if (y > margenInferior - 20) {
      doc.addPage()
      y = 20
    }

    doc.setFont('helvetica', 'bold')
    doc.setFontSize(11)
    doc.text(`${oferta.nombreOferta} - ${oferta.ciudadOferta ?? ''}`, margen, y)
    doc.setFontSize(9)
    doc.text(
      `Salario: ${formatearDinero(oferta.salarioOferta)} | Tipo de contrato: ${nombreTipoContrato(
        oferta.tipoContrato,
      )} | Horas semanales: ${oferta.intHoraria ?? 0}`,
      margen,
      y + 5,
    )
    y += 12

    const postulantes = datos.filter((p) => p.idOferta === oferta.idOferta)

    autoTable(doc, {
      startY: y,
      head: [['#', 'Aspirante', 'Documento', 'Estado', 'Fecha de postulacion']],
      body:
        postulantes.length > 0
          ? postulantes.map((p, i) => [
              i + 1,
              p.nombreAspirante ?? '',
              p.numDoc != null ? String(p.numDoc) : '',
              p.estadoPostulacion ?? '',
              formatearFecha(p.fechaPostulacion),
            ])
          : [['-', 'Sin postulaciones', '', '', '']],
      styles: { fontSize: 9, cellPadding: 3 },
      headStyles: { fillColor: [31, 114, 209], textColor: 255, fontStyle: 'bold' },
      columnStyles: {
        0: { cellWidth: 12, halign: 'center' },
        2: { cellWidth: 32, halign: 'center' },
        3: { cellWidth: 38, halign: 'center' },
        4: { cellWidth: 38, halign: 'center' },
      },
      alternateRowStyles: { fillColor: [241, 245, 250] },
    })

    y = (doc.lastAutoTable?.finalY ?? y) + 12
  })

  if (ofertasFiltradas.length) {
    if (y > margenInferior - 14) {
      doc.addPage()
      y = 20
    }
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(10)
    doc.text(
      `Total de ofertas: ${ofertasFiltradas.length} | Total de postulaciones: ${datos.length}`,
      margen,
      y,
    )
  }

  doc.save(`reporte_postulaciones_${nit || 'empresa'}.pdf`)
}