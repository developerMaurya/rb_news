export interface CategoryItem {
  id: string;
  _id?: string;
  name: string;
  hindiName?: string;
  nameHindi?: string;
  slug: string;
  description?: string;
  icon?: string;
  color?: string;
  parent?: string | CategoryItem;
  subCategories?: any[];
  subcategories?: any[];
  children?: any[];
  order?: number;
  isActive?: boolean;
  metaTitle?: string;
  metaDescription?: string;
  createdAt?: string;
  updatedAt?: string;
}

export type Category = CategoryItem;

export interface TagItem {
  id: string;
  _id?: string;
  name: string;
  slug: string;
  count?: number;
}

export type Tag = TagItem;
