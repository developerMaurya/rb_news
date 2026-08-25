export interface StateItem {
  id: string;
  _id?: string;
  name: string;
  hindiName?: string;
  code?: string;
  slug: string;
}

export interface DistrictItem {
  id: string;
  _id?: string;
  name: string;
  hindiName?: string;
  code?: string;
  slug: string;
  stateId?: string;
  state?: any;
}

export interface TehsilItem {
  id: string;
  _id?: string;
  name: string;
  hindiName?: string;
  slug: string;
  districtId?: string;
  district?: any;
}

export interface JobItem {
  id: string;
  _id?: string;
  title: string;
  slug: string;
  organization: string;
  description?: string;
  vacancies?: number;
  vacancyCount?: number;
  location?: string;
  salary?: string;
  lastDate?: string;
  qualification?: string;
  applyUrl?: string;
  applicationUrl?: string;
  content?: string;
  status: string;
  publishedAt?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface SchemeItem {
  id: string;
  _id?: string;
  title: string;
  slug: string;
  ministry?: string;
  department?: string;
  description?: string;
  benefits?: string;
  eligibility?: string;
  documentsRequired?: string;
  officialUrl?: string;
  applicationUrl?: string;
  content?: string;
  status: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface WeatherData {
  city: string;
  temperature: number;
  condition: string;
  humidity?: number;
  windSpeed?: number;
  high?: number;
  low?: number;
  icon?: string;
  forecast?: Array<{
    day: string;
    temp: number;
    condition: string;
  }>;
}

export interface HoroscopeItem {
  id?: string;
  _id?: string;
  sign: string;
  zodiacSign?: string;
  hindiSign: string;
  prediction: string;
  date: string;
  luckRating?: number;
  luckyColor?: string;
  luckyNumber?: number | string;
}
