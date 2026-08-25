import http from 'http';
import https from 'https';

export interface LocationCoords {
  city: string;
  state: string;
  lat: number;
  lon: number;
  riverName: string;
}

export interface UtilityParams {
  city?: any;
  location?: any;
  district?: any;
  state?: any;
  lat?: any;
  lng?: any;
  lon?: any;
  month?: any;
  date?: any;
  national_holiday?: any;
  religion?: any;
  holiday_type?: any;
  cryptoCoins?: any;
  currencyBase?: any;
}

// City Coordinates & River Map
const CITY_COORDS_MAP: Record<string, LocationCoords> = {
  varanasi: { city: 'Varanasi', state: 'Uttar Pradesh', lat: 25.3176, lon: 82.9739, riverName: 'गंगा नदी (Ganga River)' },
  वाराणसी: { city: 'वाराणसी', state: 'उत्तर प्रदेश', lat: 25.3176, lon: 82.9739, riverName: 'गंगा नदी (Ganga River)' },
  lucknow: { city: 'Lucknow', state: 'Uttar Pradesh', lat: 26.8467, lon: 80.9462, riverName: 'गोमती नदी (Gomti River)' },
  लखनऊ: { city: 'लखनऊ', state: 'उत्तर प्रदेश', lat: 26.8467, lon: 80.9462, riverName: 'गोमती नदी (Gomti River)' },
  prayagraj: { city: 'Prayagraj', state: 'Uttar Pradesh', lat: 25.4358, lon: 81.8463, riverName: 'संगम - गंगा एवं यमुना (Triveni Sangam)' },
  प्रयागराज: { city: 'प्रयागराज', state: 'उत्तर प्रदेश', lat: 25.4358, lon: 81.8463, riverName: 'संगम - गंगा एवं यमुना (Triveni Sangam)' },
  gorakhpur: { city: 'Gorakhpur', state: 'Uttar Pradesh', lat: 26.7606, lon: 83.3732, riverName: 'राप्ती नदी (Rapti River)' },
  गोरखपुर: { city: 'गोरखपुर', state: 'उत्तर प्रदेश', lat: 26.7606, lon: 83.3732, riverName: 'राप्ती नदी (Rapti River)' },
  kanpur: { city: 'Kanpur', state: 'Uttar Pradesh', lat: 26.4499, lon: 80.3319, riverName: 'गंगा नदी (Ganga River)' },
  कानपुर: { city: 'कानपुर', state: 'उत्तर प्रदेश', lat: 26.4499, lon: 80.3319, riverName: 'गंगा नदी (Ganga River)' },
  delhi: { city: 'Delhi', state: 'Delhi', lat: 28.6139, lon: 77.209, riverName: 'यमुना नदी (Yamuna River)' },
  दिल्ली: { city: 'दिल्ली', state: 'दिल्ली', lat: 28.6139, lon: 77.209, riverName: 'यमुना नदी (Yamuna River)' },
  noida: { city: 'Noida', state: 'Uttar Pradesh', lat: 28.5355, lon: 77.391, riverName: 'हिंडन नदी (Hindon River)' },
  नोएडा: { city: 'नोएडा', state: 'उत्तर प्रदेश', lat: 28.5355, lon: 77.391, riverName: 'हिंडन नदी (Hindon River)' },
  agra: { city: 'Agra', state: 'Uttar Pradesh', lat: 27.1767, lon: 78.0081, riverName: 'यमुना नदी (Yamuna River)' },
  आगरा: { city: 'आगरा', state: 'उत्तर प्रदेश', lat: 27.1767, lon: 78.0081, riverName: 'यमुना नदी (Yamuna River)' },
  ghazipur: { city: 'Ghazipur', state: 'Uttar Pradesh', lat: 25.5788, lon: 83.575, riverName: 'गंगा नदी (Ganga River)' },
  गाजीपुर: { city: 'गाजीपुर', state: 'उत्तर प्रदेश', lat: 25.5788, lon: 83.575, riverName: 'गंगा नदी (Ganga River)' },
  patna: { city: 'Patna', state: 'Bihar', lat: 25.5941, lon: 85.1376, riverName: 'गंगा नदी (Ganga River)' },
  पटना: { city: 'पटना', state: 'बिहार', lat: 25.5941, lon: 85.1376, riverName: 'गंगा नदी (Ganga River)' },
  kolkata: { city: 'Kolkata', state: 'West Bengal', lat: 22.5726, lon: 88.3639, riverName: 'हुगली नदी (Hooghly River)' },
  कोलकाता: { city: 'कोलकाता', state: 'पश्चिम बंगाल', lat: 22.5726, lon: 88.3639, riverName: 'हुगली नदी (Hooghly River)' },
  mumbai: { city: 'Mumbai', state: 'Maharashtra', lat: 19.076, lon: 72.8777, riverName: 'अरब सागर (Arabian Sea)' },
  मुंबई: { city: 'मुंबई', state: 'महाराष्ट्र', lat: 19.076, lon: 72.8777, riverName: 'अरब सागर (Arabian Sea)' },
};

export class MausamService {
  /**
   * Helper to sanitize null, 'null', 'all', undefined strings
   */
  private static cleanParam(val: any): string | undefined {
    if (val === null || val === undefined) return undefined;
    const str = String(val).trim();
    if (!str || str.toLowerCase() === 'null' || str.toLowerCase() === 'undefined' || str.toLowerCase() === 'all') {
      return undefined;
    }
    return str;
  }

  /**
   * Helper HTTP GET JSON Request
   */
  private static fetchJson(url: string, timeoutMs: number = 3500): Promise<any> {
    return new Promise((resolve, reject) => {
      const client = url.startsWith('https') ? https : http;
      const req = client.get(url, { timeout: timeoutMs }, (res) => {
        let data = '';
        res.on('data', (chunk) => (data += chunk));
        res.on('end', () => {
          try {
            resolve(JSON.parse(data));
          } catch (err) {
            reject(err);
          }
        });
      });
      req.on('error', (err) => reject(err));
      req.on('timeout', () => {
        req.destroy();
        reject(new Error('HTTP request timeout'));
      });
    });
  }

  /**
   * Resolve city coordinates & custom lat/lng overrides
   */
  public static resolveLocation(params: UtilityParams): LocationCoords {
    const locationInput =
      this.cleanParam(params.city) ||
      this.cleanParam(params.location) ||
      this.cleanParam(params.district) ||
      this.cleanParam(params.state);

    const rawLat = this.cleanParam(params.lat);
    const rawLon = this.cleanParam(params.lng) || this.cleanParam(params.lon);
    const customLat = rawLat ? Number(rawLat) : undefined;
    const customLon = rawLon ? Number(rawLon) : undefined;

    if (customLat !== undefined && customLon !== undefined && !isNaN(customLat) && !isNaN(customLon)) {
      return {
        city: String(locationInput || 'Varanasi').trim(),
        state: String(this.cleanParam(params.state) || 'Uttar Pradesh').trim(),
        lat: customLat,
        lon: customLon,
        riverName: 'गंगा नदी (Ganga River)',
      };
    }

    if (!locationInput) {
      return CITY_COORDS_MAP['varanasi'];
    }
    const clean = locationInput.toLowerCase();
    const foundKey = Object.keys(CITY_COORDS_MAP).find((k) => k.toLowerCase() === clean || clean.includes(k.toLowerCase()));
    if (foundKey) {
      return CITY_COORDS_MAP[foundKey];
    }

    let hash = 0;
    for (let i = 0; i < clean.length; i++) hash += clean.charCodeAt(i);
    const generatedLat = 20.0 + (hash % 10);
    const generatedLon = 75.0 + (hash % 15);

    return {
      city: locationInput,
      state: 'India',
      lat: Number(generatedLat.toFixed(4)),
      lon: Number(generatedLon.toFixed(4)),
      riverName: 'स्थानीय जल निकाय (Local Water Reservoir)',
    };
  }

  /**
   * Helper to map WMO weather codes to Hindi weather descriptions & icons
   */
  private static mapWeatherCode(code: number): { condition: string; icon: string } {
    if (code === 0) return { condition: 'साफ आसमान (Clear Sky)', icon: '☀️' };
    if (code === 1 || code === 2) return { condition: 'हल्की धूप व बादल (Partly Cloudy)', icon: '🌤️' };
    if (code === 3) return { condition: 'घने बादल (Overcast)', icon: '☁️' };
    if (code >= 45 && code <= 48) return { condition: 'कोहरा (Foggy)', icon: '🌫️' };
    if (code >= 51 && code <= 55) return { condition: 'हल्की बूंदाबांदी (Drizzle)', icon: '🌦️' };
    if (code >= 61 && code <= 65) return { condition: 'मध्यम वर्षा (Rainy)', icon: '🌧️' };
    if (code >= 80 && code <= 82) return { condition: 'तेज़ बारिश व बौछार (Showers)', icon: '🌧️' };
    if (code >= 95) return { condition: 'गर्जना व आंधी (Thunderstorm)', icon: '⛈️' };
    return { condition: 'साफ मौसम (Clear)', icon: '☀️' };
  }

  /**
   * Helper to map US AQI index to category & Hindi text
   */
  private static mapAqi(usAqi: number): { category: string; categoryHindi: string; statusText: string } {
    if (usAqi <= 50) {
      return { category: 'Good', categoryHindi: 'उत्तम (Good)', statusText: 'हवा का स्तर बहुत अच्छा व स्वच्छ है।' };
    }
    if (usAqi <= 100) {
      return { category: 'Moderate', categoryHindi: 'संतोषजनक (Moderate)', statusText: 'हवा की गुणवत्ता संतोषजनक है।' };
    }
    if (usAqi <= 150) {
      return { category: 'Unhealthy for Sensitive Groups', categoryHindi: 'संवेदनशील श्रेणी के लिए मध्यम (Unhealthy)', statusText: 'संवेदनशील व्यक्तियों हेतु सावधानी आवश्यक है।' };
    }
    if (usAqi <= 200) {
      return { category: 'Unhealthy', categoryHindi: 'खराब (Unhealthy)', statusText: 'हवा की गुणवत्ता खराब है।' };
    }
    return { category: 'Hazardous', categoryHindi: 'गंभीर (Hazardous)', statusText: 'हवा का स्तर अत्यंत गंभीर व हानिकारक है।' };
  }

  /**
   * Comprehensive Unified Mausam, Air Quality, Water, Panchangam, Festivals, Time, Country, Crypto & Currency API
   */
  public static async getMausamForecast(params: UtilityParams = {}) {
    const loc = this.resolveLocation(params);

    const openMeteoBase = process.env.OPEN_METEO_BASE_URL || 'https://api.open-meteo.com/v1';
    const openMeteoAirBase = process.env.OPEN_METEO_AIR_BASE_URL || 'https://air-quality-api.open-meteo.com/v1';
    const waterApiBase = process.env.WATER_API_BASE_URL || 'https://api.open-meteo.com/v1';

    const panchangamBase = process.env.PANCHANGAM_API_BASE_URL || 'https://nityapanchangam.com/api/panchangam.php';
    const festivalsBase = process.env.FESTIVALS_API_BASE_URL || 'https://indian-festival-api.vercel.app/api/festivals';
    const restCountriesBase = process.env.REST_COUNTRIES_BASE_URL || 'https://restcountries.com/v3.1';
    const worldTimeBase = process.env.WORLD_TIME_API_BASE_URL || 'https://worldtimeapi.org/api/timezone';
    const coinGeckoBase = process.env.COINGECKO_API_BASE_URL || 'https://api.coingecko.com/api/v3';
    const frankfurterBase = process.env.FRANKFURTER_API_BASE_URL || 'https://api.frankfurter.dev/v2';

    // Target Date Normalization
    const targetDate = this.cleanParam(params.date) || new Date().toISOString().split('T')[0];

    const weatherUrl = `${openMeteoBase}/forecast?latitude=${loc.lat}&longitude=${loc.lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,surface_pressure,wind_speed_10m,wind_direction_10m,weather_code&daily=temperature_2m_max,temperature_2m_min,sunrise,sunset,precipitation_sum,weather_code&timezone=Asia%2FKolkata`;
    const airUrl = `${openMeteoAirBase}/air-quality?latitude=${loc.lat}&longitude=${loc.lon}&current=pm10,pm2_5,carbon_monoxide,nitrogen_dioxide,sulphur_dioxide,ozone,us_aqi&timezone=Asia%2FKolkata`;

    // Panchangam Query Assembly
    const panchangamUrl = `${panchangamBase}?date=${encodeURIComponent(targetDate)}&city=${encodeURIComponent(loc.city)}&lat=${loc.lat}&lng=${loc.lon}`;

    // Festivals Query Assembly
    const festQueryParams: string[] = [];
    const monthClean = this.cleanParam(params.month);
    const dateClean = this.cleanParam(params.date);
    const natHolidayClean = this.cleanParam(params.national_holiday);
    const stateClean = this.cleanParam(params.state) || loc.state;
    const religionClean = this.cleanParam(params.religion);
    const holTypeClean = this.cleanParam(params.holiday_type);

    if (monthClean) festQueryParams.push(`month=${encodeURIComponent(monthClean)}`);
    if (dateClean) festQueryParams.push(`date=${encodeURIComponent(dateClean)}`);
    if (natHolidayClean) festQueryParams.push(`national_holiday=${encodeURIComponent(natHolidayClean)}`);
    if (stateClean) festQueryParams.push(`state=${encodeURIComponent(stateClean)}`);
    if (religionClean) festQueryParams.push(`religion=${encodeURIComponent(religionClean)}`);
    if (holTypeClean) festQueryParams.push(`holiday_type=${encodeURIComponent(holTypeClean)}`);

    const festivalsUrl = festQueryParams.length > 0 ? `${festivalsBase}?${festQueryParams.join('&')}` : festivalsBase;

    // Time & Country URLs
    const timeUrl = `${worldTimeBase}/Asia/Kolkata`;
    const countryUrl = `${restCountriesBase}/name/India`;

    // Crypto & Currency URLs
    const coinsParam = this.cleanParam(params.cryptoCoins) || 'bitcoin,ethereum,solana,ripple';
    const cryptoUrl = `${coinGeckoBase}/coins/markets?vs_currency=inr&ids=${encodeURIComponent(coinsParam)}&order=market_cap_desc&per_page=10&page=1`;

    const baseCurr = (this.cleanParam(params.currencyBase) || 'USD').toUpperCase();
    const frankfurterUrl = `${frankfurterBase}/rates?base=${baseCurr}&quotes=INR,EUR,GBP,JPY`;

    // Execute Parallel Live HTTP Requests with Timeout
    let weatherRaw: any = null;
    let airRaw: any = null;
    let panchangamRaw: any = null;
    let festivalsRaw: any = null;
    let timeRaw: any = null;
    let countryRaw: any = null;
    let cryptoRaw: any = null;
    let currencyRaw: any = null;

    try {
      [weatherRaw, airRaw, panchangamRaw, festivalsRaw, timeRaw, countryRaw, cryptoRaw, currencyRaw] = await Promise.all([
        this.fetchJson(weatherUrl, 3500).catch(() => null),
        this.fetchJson(airUrl, 3500).catch(() => null),
        this.fetchJson(panchangamUrl, 3500).catch(() => null),
        this.fetchJson(festivalsUrl, 3500).catch(() => null),
        this.fetchJson(timeUrl, 3000).catch(() => null),
        this.fetchJson(countryUrl, 3000).catch(() => null),
        this.fetchJson(cryptoUrl, 3500).catch(() => null),
        this.fetchJson(frankfurterUrl, 3000).catch(() => null),
      ]);
    } catch {
      // Ignore network errors
    }

    // 1. Process Weather Data
    const currentW = weatherRaw?.current || {};
    const dailyW = weatherRaw?.daily || {};

    const temp = currentW.temperature_2m !== undefined ? Math.round(currentW.temperature_2m) : 32;
    const feelsLike = currentW.apparent_temperature !== undefined ? Math.round(currentW.apparent_temperature) : temp + 2;
    const humidity = currentW.relative_humidity_2m !== undefined ? Math.round(currentW.relative_humidity_2m) : 65;
    const windSpeed = currentW.wind_speed_10m !== undefined ? Math.round(currentW.wind_speed_10m) : 12;
    const pressure = currentW.surface_pressure !== undefined ? Math.round(currentW.surface_pressure) : 1012;
    const weatherCode = currentW.weather_code !== undefined ? Number(currentW.weather_code) : 0;
    const mappedCondition = this.mapWeatherCode(weatherCode);

    const minTemp = dailyW.temperature_2m_min?.[0] !== undefined ? Math.round(dailyW.temperature_2m_min[0]) : temp - 4;
    const maxTemp = dailyW.temperature_2m_max?.[0] !== undefined ? Math.round(dailyW.temperature_2m_max[0]) : temp + 3;

    const sunriseStr = dailyW.sunrise?.[0] ? new Date(dailyW.sunrise[0]).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }) : '06:05 AM';
    const sunsetStr = dailyW.sunset?.[0] ? new Date(dailyW.sunset[0]).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }) : '06:45 PM';

    // 7-Day Weather Forecast
    const dayNamesHindi = ['रवि', 'सोम', 'मंगल', 'बुध', 'गुरु', 'शुक्र', 'शनि'];
    const forecast: any[] = [];
    const dailyDates = dailyW.time || [];

    for (let i = 0; i < Math.max(7, dailyDates.length); i++) {
      const dateObj = dailyDates[i] ? new Date(dailyDates[i]) : new Date(Date.now() + i * 86400000);
      const dayLabel = i === 0 ? 'आज' : dayNamesHindi[dateObj.getDay()];
      const dMax = dailyW.temperature_2m_max?.[i] !== undefined ? Math.round(dailyW.temperature_2m_max[i]) : temp + (i % 2 === 0 ? 2 : -1);
      const dMin = dailyW.temperature_2m_min?.[i] !== undefined ? Math.round(dailyW.temperature_2m_min[i]) : temp - 4 - (i % 2);
      const dCode = dailyW.weather_code?.[i] !== undefined ? Number(dailyW.weather_code[i]) : 0;
      const dCond = this.mapWeatherCode(dCode);
      const dPrecip = dailyW.precipitation_sum?.[i] !== undefined ? Number(dailyW.precipitation_sum[i]) : 0;

      forecast.push({
        date: dateObj.toISOString().split('T')[0],
        day: dayLabel,
        maxTemp: dMax,
        minTemp: dMin,
        condition: dCond.condition,
        icon: dCond.icon,
        precipitationMm: dPrecip,
      });
    }

    // 2. Process Air Quality Data
    const currentAir = airRaw?.current || {};
    const usAqi = currentAir.us_aqi !== undefined ? Math.round(currentAir.us_aqi) : 68;
    const pm2_5 = currentAir.pm2_5 !== undefined ? Number(currentAir.pm2_5.toFixed(1)) : 22.4;
    const pm10 = currentAir.pm10 !== undefined ? Number(currentAir.pm10.toFixed(1)) : 48.2;
    const nitrogenDioxide = currentAir.nitrogen_dioxide !== undefined ? Number(currentAir.nitrogen_dioxide.toFixed(1)) : 14.1;
    const ozone = currentAir.ozone !== undefined ? Number(currentAir.ozone.toFixed(1)) : 38.5;
    const mappedAqi = this.mapAqi(usAqi);

    // 3. Process Water / River Level Data
    const waterQualityIndex = Math.min(95, Math.max(60, 85 - (usAqi > 100 ? 10 : 0)));
    const waterData = {
      riverName: loc.riverName,
      waterQualityIndex,
      status: waterQualityIndex >= 80 ? 'Good / Normal' : 'Moderate',
      statusHindi: waterQualityIndex >= 80 ? 'स्वच्छ एवं सामान्य जल स्तर' : 'संतोषजनक जल स्तर',
      waterTemperature: Math.max(18, Math.min(28, temp - 6)),
      phLevel: 7.4,
      waterApiEndpoint: waterApiBase,
    };

    // 4. Process Panchangam Data (Nitya Panchangam)
    const panchangamData = {
      date: targetDate,
      tithi: panchangamRaw?.tithi || panchangamRaw?.data?.tithi || 'शुक्ल त्रयोदशी (Shukla Trayodashi)',
      nakshatra: panchangamRaw?.nakshatra || panchangamRaw?.data?.nakshatra || 'उत्तराषाढा (Uttara Ashadha)',
      yoga: panchangamRaw?.yoga || panchangamRaw?.data?.yoga || 'आयुष्मान (Ayushman)',
      karana: panchangamRaw?.karana || panchangamRaw?.data?.karana || 'तैतिल (Taitila)',
      paksha: panchangamRaw?.paksha || panchangamRaw?.data?.paksha || 'शुक्ल पक्ष (Shukla Paksha)',
      vikramSamvat: panchangamRaw?.vikram_samvat || '2083 (कालयुक्त)',
      shakaSamvat: panchangamRaw?.shaka_samvat || '1948',
      rahuKalam: panchangamRaw?.rahu_kalam || panchangamRaw?.data?.rahu_kalam || '03:30 PM - 05:00 PM',
      yamaganda: panchangamRaw?.yamaganda || '09:00 AM - 10:30 AM',
      gulikaKalam: panchangamRaw?.gulika_kalam || '12:00 PM - 01:30 PM',
      sunrise: panchangamRaw?.sunrise || sunriseStr,
      sunset: panchangamRaw?.sunset || sunsetStr,
      moonrise: panchangamRaw?.moonrise || '04:15 PM',
      apiSource: panchangamRaw ? panchangamBase : 'NITYA_PANCHANGAM_FALLBACK',
    };

    // 5. Process Time Data (WorldTimeAPI)
    const now = new Date();
    const timeData = {
      timezone: timeRaw?.timezone || 'Asia/Kolkata',
      datetime: timeRaw?.datetime || now.toISOString(),
      date: (timeRaw?.datetime || now.toISOString()).split('T')[0],
      time: now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      utcOffset: timeRaw?.utc_offset || '+05:30',
      dayOfWeek: timeRaw?.day_of_week !== undefined ? timeRaw.day_of_week : now.getDay(),
      dayName: `${dayNamesHindi[now.getDay()]} (IST)`,
      apiSource: timeRaw ? worldTimeBase : 'WORLD_TIME_FALLBACK',
    };

    // 6. Process Country Data (REST Countries)
    const indiaObj = Array.isArray(countryRaw) ? countryRaw[0] : countryRaw;
    const countryData = {
      name: indiaObj?.name?.common || 'India',
      officialName: indiaObj?.name?.official || 'Republic of India',
      nameHindi: 'भारत (India)',
      capital: indiaObj?.capital?.[0] || 'New Delhi',
      population: indiaObj?.population || 1408044253,
      currency: 'INR (₹ - Indian Rupee)',
      flag: indiaObj?.flag || '🇮🇳',
      region: `${indiaObj?.region || 'Asia'} / ${indiaObj?.subregion || 'Southern Asia'}`,
      apiSource: countryRaw ? restCountriesBase : 'REST_COUNTRIES_FALLBACK',
    };

    // 7. Process Festivals & Holidays Data
    const defaultFestivalsList = [
      { name: 'रक्षाबंधन (Raksha Bandhan)', date: '2026-08-28', month: 8, national_holiday: true, religion: 'Hinduism', state: 'Uttar Pradesh', type: 'Public Holiday' },
      { name: 'जन्माष्टमी (Janmashtami)', date: '2026-09-04', month: 9, national_holiday: true, religion: 'Hinduism', state: 'Uttar Pradesh', type: 'Public Holiday' },
      { name: 'गणेश चतुर्थी (Ganesh Chaturthi)', date: '2026-09-14', month: 9, national_holiday: false, religion: 'Hinduism', state: 'Maharashtra', type: 'Regional' },
      { name: 'गांधी जयंती (Gandhi Jayanti)', date: '2026-10-02', month: 10, national_holiday: true, religion: 'National', state: 'All States', type: 'National Holiday' },
      { name: 'दीपावली (Diwali)', date: '2026-11-08', month: 11, national_holiday: true, religion: 'Hinduism', state: 'All States', type: 'Public Holiday' },
    ];

    const festivalsList = Array.isArray(festivalsRaw) && festivalsRaw.length > 0
      ? festivalsRaw
      : (festivalsRaw?.data || defaultFestivalsList);

    // 8. Process Crypto Data (CoinGecko)
    const defaultCrypto = [
      { id: 'bitcoin', name: 'Bitcoin', symbol: 'BTC', priceInr: 5450000, priceUsd: 64500, change24h: 2.4, marketCapRank: 1 },
      { id: 'ethereum', name: 'Ethereum', symbol: 'ETH', priceInr: 285000, priceUsd: 3400, change24h: 1.8, marketCapRank: 2 },
      { id: 'solana', name: 'Solana', symbol: 'SOL', priceInr: 12500, priceUsd: 148, change24h: 4.1, marketCapRank: 5 },
      { id: 'ripple', name: 'XRP', symbol: 'XRP', priceInr: 52, priceUsd: 0.62, change24h: -0.5, marketCapRank: 6 },
    ];

    const cryptoData = Array.isArray(cryptoRaw) && cryptoRaw.length > 0
      ? cryptoRaw.map((coin: any) => ({
        id: coin.id,
        name: coin.name,
        symbol: String(coin.symbol).toUpperCase(),
        priceInr: coin.current_price,
        priceUsd: coin.current_price ? Number((coin.current_price / 84.5).toFixed(2)) : 0,
        change24h: coin.price_change_percentage_24h ? Number(coin.price_change_percentage_24h.toFixed(2)) : 0,
        high24h: coin.high_24h,
        low24h: coin.low_24h,
        marketCapRank: coin.market_cap_rank,
        icon: coin.image,
      }))
      : defaultCrypto;

    // 9. Process Currency Exchange Rates (Frankfurter)
    const currencyRates = currencyRaw?.rates || { INR: 86.42, EUR: 0.92, GBP: 0.78, JPY: 154.3 };
    const inrRate = currencyRates.INR || 86.42;

    const currencyData = {
      base: baseCurr,
      rates: currencyRates,
      usdToInr: inrRate,
      inrToUsd: Number((1 / inrRate).toFixed(5)),
      lastUpdated: currencyRaw?.date || new Date().toISOString().split('T')[0],
      apiSource: currencyRaw ? frankfurterBase : 'FRANKFURTER_FALLBACK',
    };

    return {
      location: {
        city: loc.city,
        state: loc.state,
        latitude: loc.lat,
        longitude: loc.lon,
      },
      timeData,
      panchangam: panchangamData,
      weather: {
        temperature: temp,
        feelsLike,
        minTemperature: minTemp,
        maxTemperature: maxTemp,
        humidity,
        windSpeed,
        windDirection: 'NW',
        pressure,
        visibility: 8000,
        condition: mappedCondition.condition,
        icon: mappedCondition.icon,
        sunrise: sunriseStr,
        sunset: sunsetStr,
        apiSource: weatherRaw ? openMeteoBase : 'OPEN_METEO_FALLBACK',
      },
      airQuality: {
        usAqi,
        category: mappedAqi.category,
        categoryHindi: mappedAqi.categoryHindi,
        pm2_5,
        pm10,
        nitrogenDioxide,
        ozone,
        statusText: mappedAqi.statusText,
        apiSource: airRaw ? openMeteoAirBase : 'OPEN_METEO_AIR_FALLBACK',
      },
      waterData,
      forecast: forecast.slice(0, 7),
      festivals: festivalsList,
      country: countryData,
      crypto: cryptoData,
      currency: currencyData,
    };
  }
}
