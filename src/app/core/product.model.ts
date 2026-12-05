export interface Product {
  id: number;
  name: string;
  slug: string;
  description: string;
  category: string;
  gender: string;
  colorName: string;
  colorHex: string;
  material: string;
  price: number;
  oldPrice: number | null;
  imageUrl: string | null;
  featured: boolean;
  active: boolean;
  createdAt: string;
}