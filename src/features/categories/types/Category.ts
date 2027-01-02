export interface Subcategory {
  id: number;
  name: string;
  color: string | null;
}

export interface Category {
  id: number;
  name: string;
  color: string | null;
  type: string;
  code?: string | null;
  subcategories?: Subcategory[];
}
