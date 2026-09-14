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

export const generarReportePostulaciones = ({ ofertas, postulaciones }) => {
  const doc = new jsPDF()
  const anchoPagina = doc.internal.pageSize.getWidth()
  const margen = 14
  const margenInferior = doc.internal.pageSize.getHeight() - 20

  const razonSocial = ofertas[0]?.razonSocial ?? 'Empresa'
  const nit = ofertas[0]?.nitEmpresa ?? ''

  let y = 20

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(16)
  doc.text('Reporte de postulaciones', anchoPagina / 2, y, { align: 'center' })
  y += 8

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(10)
  doc.text(`Empresa: ${razonSocial}${nit ? ` (NIT ${nit})` : ''}`, margen, y)
  y += 5
  doc.text(`Generado el: ${new Date().toLocaleString('es-CO')}`, margen, y)
  y += 8

  if (!ofertas.length) {
    doc.text('No hay ofertas registradas.', margen, y)
  }

  ofertas.forEach((oferta) => {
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

    const postulantes = postulaciones.filter((p) => p.idOferta === oferta.idOferta)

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

  if (ofertas.length) {
    if (y > margenInferior - 14) {
      doc.addPage()
      y = 20
    }
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(10)
    doc.text(
      `Total de ofertas: ${ofertas.length} | Total de postulaciones: ${postulaciones.length}`,
      margen,
      y,
    )
  }

  doc.save(`reporte_postulaciones_${nit || 'empresa'}.pdf`)
}