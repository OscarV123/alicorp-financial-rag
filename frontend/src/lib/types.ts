export type ResponseMode = 'strict' | 'explanatory'
export type DocumentType = 'Estados financieros' | 'Hecho de importancia' | 'Reporte de resultados'
export interface QueryOptions {
  year: string
  documentType: DocumentType | ''
  mode: ResponseMode
  topK: number
}
export interface Evidence {
  chunk_id: string
  text: string
  distance: number
  metadata: {
    doc_id?: string
    page_number?: number | string
    year?: string | number
    document_type?: string
    [key: string]: unknown
  }
}
export interface QueryResult {
  answer: string
  evidences: Evidence[]
}
export interface ResearchQuery {
  id: string
  question: string
  options: QueryOptions
  status: 'loading' | 'success' | 'error'
  result?: QueryResult
  error?: string
}
export interface PdfSelection {
  docId: string
  page: number
}
