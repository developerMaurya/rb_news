export interface StateItem {
  id: string;
  _id?: string;
  name: string;
  hindiName?: string;
  code: string;
  slug: string;
  isActive: boolean;
}

export interface DistrictItem {
  id: string;
  _id?: string;
  name: string;
  hindiName?: string;
  slug: string;
  state: string | StateItem;
  isActive: boolean;
}

export interface TehsilItem {
  id: string;
  _id?: string;
  name: string;
  hindiName?: string;
  slug: string;
  district: string | DistrictItem;
  state: string | StateItem;
  isActive: boolean;
}
