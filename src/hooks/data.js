import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import * as productsDb from '../lib/db/products'
import * as ordersDb from '../lib/db/orders'
import * as reviewsDb from '../lib/db/reviews'

/* ---------- Produtos ---------- */
export const useProducts = (filters = {}) =>
  useQuery({ queryKey: ['products', filters], queryFn: () => productsDb.listProducts(filters) })

export const useProduct = (id) =>
  useQuery({ queryKey: ['product', id], queryFn: () => productsDb.getProduct(id), enabled: Boolean(id) })

export function useProductMutations() {
  const qc = useQueryClient()
  const inv = () => qc.invalidateQueries({ queryKey: ['products'] })
  return {
    create: useMutation({ mutationFn: productsDb.createProduct, onSuccess: inv }),
    update: useMutation({ mutationFn: ({ id, patch }) => productsDb.updateProduct(id, patch), onSuccess: inv }),
    remove: useMutation({ mutationFn: productsDb.deleteProduct, onSuccess: inv }),
  }
}

/* ---------- Pedidos ---------- */
export const useOrders = () => useQuery({ queryKey: ['orders'], queryFn: ordersDb.listOrders })

export function useUpdateOrderStatus() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, status }) => ordersDb.updateOrderStatus(id, status),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['orders'] }),
  })
}

/* ---------- Avaliações ---------- */
export const useReviews = (productId) =>
  useQuery({ queryKey: ['reviews', productId], queryFn: () => reviewsDb.listReviews(productId), enabled: Boolean(productId) })

export function useCreateReview(productId) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (review) => reviewsDb.createReview(review),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['reviews', productId] }),
  })
}
