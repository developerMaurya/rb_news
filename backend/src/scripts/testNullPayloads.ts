import http from 'http';

const testNullPost = () => {
  const data = JSON.stringify({
    date: null,
    city: null,
    lat: null,
    lng: null,
    currencyBase: null,
  });

  const options = {
    hostname: 'localhost',
    port: process.env.PORT || 7362,
    path: '/api/v1/public/weather',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': Buffer.byteLength(data),
    },
  };

  const req = http.request(options, (res) => {
    let body = '';
    res.on('data', (c) => (body += c));
    res.on('end', () => {
      console.log('✅ POST /api/v1/public/weather (with ALL NULL payload) Status:', res.statusCode);
      try {
        const json = JSON.parse(body);
        console.log('📍 Default Location:', JSON.stringify(json.data?.location));
        console.log('🕉️ Default Panchangam Date:', json.data?.panchangam?.date);
        console.log('🌤️ Weather Temp:', json.data?.weather?.temperature);
        console.log('💵 Default Currency Base:', json.data?.currency?.base);
        console.log('💵 USD->INR Rate:', json.data?.currency?.usdToInr);
      } catch (e) {
        console.log('Error:', body);
      }
    });
  });
  req.write(data);
  req.end();
};

testNullPost();
