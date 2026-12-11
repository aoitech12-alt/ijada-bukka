import { z } from 'zod';

// What a valid order looks like. Zod checks the request body against it and
// gives back clean data (trimmed strings, numbers) or a list of problems.
export const orderSchema = z
  .object({
    name: z.string().trim().min(2, 'Enter your full name').max(80),
    phone: z.string().trim().regex(/^0[789][01]\d{8}$/, 'Phone must be 11 digits, like 08031234567'),
    fulfilment: z.enum(['pickup', 'delivery']),
    address: z.string().trim().max(200).optional(),
    note: z.string().trim().max(300).default(''),
    payment: z.enum(['cash', 'paystack']).default('cash'),
    email: z.email('Enter a valid email for the receipt').trim().toLowerCase().optional(),
    items: z
      .array(
        z.object({
          id: z.string().min(1),
          quantity: z.number().int('Quantity must be a whole number').min(1).max(20),
        }),
      )
      .min(1, 'Your order is empty')
      .max(30),
  })
  .refine((o) => o.fulfilment === 'pickup' || (o.address?.length ?? 0) >= 10, {
    message: 'Enter a delivery address',
    path: ['address'],
  })
  .refine((o) => o.payment === 'cash' || o.email, {
    message: 'Paystack needs an email for your receipt',
    path: ['email'],
  });

// Turn Zod's issues into { field: message } for the front end.
export function fieldErrors(error) {
  const out = {};
  for (const issue of error.issues) {
    const field = issue.path[0] ?? 'form';
    out[field] ??= issue.message;
  }
  return out;
}

export const uuid = z.uuid();
