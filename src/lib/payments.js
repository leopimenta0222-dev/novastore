// 'stripe' usa as funções serverless /api + Stripe Checkout (modo teste).
// 'simulado' (padrão) faz um checkout de teste no próprio front — demo sempre-no-ar.
export const PAYMENT_MODE = import.meta.env.VITE_PAYMENTS === 'stripe' ? 'stripe' : 'simulado'
