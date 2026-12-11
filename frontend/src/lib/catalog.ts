import type { DocumentType } from './types'

export interface ResearchDocument {
  id: string
  title: string
  year: string
  type: DocumentType
  period: string
}
export const documents: ResearchDocument[] = [
  {
    id: 'ReporteNoAuditado_4T-2024',
    title: 'Reporte de resultados',
    year: '2024',
    type: 'Reporte de resultados',
    period: 'Cuarto trimestre · No auditado',
  },
  {
    id: 'Informe_Auditado_EEFF_Separados_2022',
    title: 'Estados financieros separados',
    year: '2022',
    type: 'Estados financieros',
    period: 'Informe auditado',
  },
  {
    id: 'Informe_Auditado_EEFF_Consolidados_2023',
    title: 'Estados financieros consolidados',
    year: '2023',
    type: 'Estados financieros',
    period: 'Informe auditado',
  },
  {
    id: 'HechosDeImportancia_Otros_Diciembre-2022',
    title: 'Hecho de importancia',
    year: '2022',
    type: 'Hecho de importancia',
    period: 'Diciembre · Otros',
  },
  {
    id: 'HechosDeImportancia_ConvocatoriaAJuntaDeAccionistas_Febrero-2023',
    title: 'Convocatoria a junta de accionistas',
    year: '2023',
    type: 'Hecho de importancia',
    period: 'Febrero',
  },
  {
    id: 'HechosDeImportancia_EmisionDeValores_Diciembre-2023',
    title: 'Emisión de valores',
    year: '2023',
    type: 'Hecho de importancia',
    period: 'Diciembre',
  },
  {
    id: 'HechosDeImportancia_ConvocatoriaAJuntaDeAccionistas_Febrero-2024',
    title: 'Convocatoria a junta de accionistas',
    year: '2024',
    type: 'Hecho de importancia',
    period: 'Febrero',
  },
  {
    id: 'HechosDeImportancia_Recompra-Redencion-Rescate_Septiembre-2024',
    title: 'Recompra, redención y rescate',
    year: '2024',
    type: 'Hecho de importancia',
    period: 'Septiembre',
  },
]
export const documentTypes: DocumentType[] = [
  'Estados financieros',
  'Hecho de importancia',
  'Reporte de resultados',
]
export const validTypes: Record<string, DocumentType[]> = {
  '2022': ['Estados financieros', 'Hecho de importancia'],
  '2023': ['Estados financieros', 'Hecho de importancia'],
  '2024': ['Hecho de importancia', 'Reporte de resultados'],
}
export const suggestions = [
  {
    label: 'Resultados del trimestre',
    topic: 'Resultados · 2024',
    question:
      'Según el reporte de resultados del cuarto trimestre de 2024, ¿qué volumen total vendió Alicorp?',
  },
  {
    label: 'Margen EBITDA ajustado',
    topic: 'Rentabilidad · 2024',
    question:
      'Según el reporte de resultados del cuarto trimestre de 2024, ¿cuál fue el margen EBITDA ajustado consolidado de Alicorp?',
  },
  {
    label: 'EBITDA consolidado',
    topic: 'Resultados · 2024',
    question: '¿Cuál fue el EBITDA ajustado consolidado de Alicorp en el cuarto trimestre de 2024?',
  },
  {
    label: 'Utilidad neta',
    topic: 'Estados financieros · 2022',
    question:
      'Según los estados financieros separados, ¿cuál fue la utilidad neta de Alicorp durante 2022?',
  },
  {
    label: 'Efectivo y equivalentes',
    topic: 'Liquidez · 2022',
    question:
      'Según los estados financieros separados, ¿cuánto ascendió el efectivo y equivalente de efectivo al 31 de diciembre de 2022?',
  },
  {
    label: 'Utilidad bruta',
    topic: 'Estados financieros · 2023',
    question: 'Según los estados financieros consolidados, ¿cuál fue la utilidad bruta de Alicorp?',
  },
  {
    label: 'Ventas netas',
    topic: 'Resultados · 2023',
    question:
      'Según el estado consolidado de resultados publicado en febrero de 2024, ¿cuál fue el total de ventas netas de Alicorp y subsidiarias durante 2023?',
  },
  {
    label: 'Emisión de bonos',
    topic: 'Hechos de importancia · 2023',
    question:
      '¿Qué monto colocó Alicorp en su emisión de bonos corporativos informada en diciembre de 2023?',
  },
  {
    label: 'Recompra de acciones',
    topic: 'Hechos de importancia · 2022',
    question:
      'En diciembre de 2022, ¿cuántas acciones comunes había adquirido Alicorp al alcanzar el límite autorizado de recompra?',
  },
  {
    label: 'Acciones recompradas',
    topic: 'Hechos de importancia · 2024',
    question:
      'Según el hecho de importancia de septiembre de 2024, ¿qué porcentaje de las acciones comunes emitidas representaban las acciones recompradas acumuladas por Alicorp?',
  },
]
export const friendlyName = (id: string) => {
  const doc = documents.find((d) => d.id === id)
  return doc ? `${doc.title} (${doc.year})` : id
}
