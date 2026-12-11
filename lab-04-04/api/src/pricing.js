// The server works out prices itself. Never trust a total sent by the
// browser: anyone can edit a request and send "total": 1.
export const DELIVERY_FEE = 1000;
export const FREE_DELIVERY_FROM = 15000;

export function priceOrder(lines, fulfilment) {
  const subtotal = lines.reduce((sum, line) => sum + line.price * line.quantity, 0);
  const delivery = fulfilment === 'delivery' && subtotal < FREE_DELIVERY_FROM ? DELIVERY_FEE : 0;
  return { subtotal, delivery, total: subtotal + delivery };
}
