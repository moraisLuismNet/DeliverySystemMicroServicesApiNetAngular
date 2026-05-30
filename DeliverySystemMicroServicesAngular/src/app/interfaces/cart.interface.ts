export interface ICart {
  id: number;
  userEmail: string;
  items: ICartItem[];
  totalPrice: number;
  createdAt: string;
}

export interface ICartItem {
  id: number;
  menuItemId: number;
  menuItemName: string;
  imageUrl?: string;
  stock: number;
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

export interface IAddToCart {
  menuItemId: number;
  quantity: number;
}

export interface IUpdateCartItem {
  menuItemId: number;
  quantity: number;
}
