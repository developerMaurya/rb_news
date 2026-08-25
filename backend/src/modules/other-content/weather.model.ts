import mongoose, { Schema, Document } from 'mongoose';

export interface IWeather extends Document {
  locationName: string;
  city?: string;
  state?: mongoose.Types.ObjectId;
  district?: mongoose.Types.ObjectId;
  latitude?: number;
  longitude?: number;
  temperature: number;
  feelsLike?: number;
  minTemperature?: number;
  maxTemperature?: number;
  humidity?: number;
  windSpeed?: number;
  windDirection?: string;
  pressure?: number;
  visibility?: number;
  condition: string;
  icon?: string;
  sunrise?: string;
  sunset?: string;
  forecast?: Array<{
    day: string;
    temp: number;
    condition: string;
  }>;
  forecastDate: Date;
  provider: string;
  fetchedAt: Date;
  expiresAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const weatherSchema = new Schema<IWeather>(
  {
    locationName: { type: String, required: true, trim: true, index: true },
    city: { type: String, trim: true },
    state: { type: Schema.Types.ObjectId, ref: 'State', index: true },
    district: { type: Schema.Types.ObjectId, ref: 'District', index: true },
    latitude: { type: Number },
    longitude: { type: Number },
    temperature: { type: Number, required: true },
    feelsLike: { type: Number },
    minTemperature: { type: Number },
    maxTemperature: { type: Number },
    humidity: { type: Number },
    windSpeed: { type: Number },
    windDirection: { type: String },
    pressure: { type: Number },
    visibility: { type: Number },
    condition: { type: String, required: true },
    icon: { type: String },
    sunrise: { type: String },
    sunset: { type: String },
    forecast: [
      {
        day: { type: String },
        temp: { type: Number },
        condition: { type: String },
      },
    ],
    forecastDate: { type: Date, required: true, index: true },
    provider: { type: String, default: 'SYSTEM_CACHE' },
    fetchedAt: { type: Date, default: Date.now },
    expiresAt: { type: Date, required: true, index: true },
  },
  { timestamps: true },
);

weatherSchema.index({ locationName: 1, forecastDate: -1 });
weatherSchema.index({ district: 1, forecastDate: -1 });

export const Weather = mongoose.model<IWeather>('Weather', weatherSchema);
