import { createContext } from 'react';

// Context lets any component read the cart without passing it through
// every level as props ("prop drilling").
export const CartContext = createContext(null);
