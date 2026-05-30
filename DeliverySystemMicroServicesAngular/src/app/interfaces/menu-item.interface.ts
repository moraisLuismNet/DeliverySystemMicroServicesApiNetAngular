export interface IMenuItem {
  id: number;
  name: string;
  description: string;
  price: number;
  category: string;
  imageUrl: string;
  isAvailable: boolean;
  stock: number;
  restaurantId: number;
  restaurantName: string;
  createdAt: string;
}

export interface ICreateMenuItem {
  name: string;
  description: string;
  price: number;
  category: string;
  imageUrl: string;
  stock: number;
  restaurantId: number;
}

export interface IUpdateMenuItem {
  name: string;
  description: string;
  price: number;
  category: string;
  imageUrl: string;
  isAvailable: boolean;
  stock: number;
  restaurantId: number;
}
