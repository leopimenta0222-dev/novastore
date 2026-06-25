import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'

export const asDate = (d) => (d instanceof Date ? d : new Date(d))

export function formatBRL(value) {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })
    .format(Number(value) || 0)
    .replace(/\s/g, ' ')
}

export const formatDate = (d) => format(asDate(d), 'dd/MM/yyyy', { locale: ptBR })
export const formatDateTime = (d) => format(asDate(d), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR })
