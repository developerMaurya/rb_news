import http from 'http';

const testGetBySlug = () => {
  const options = {
    hostname: 'localhost',
    port: process.env.PORT || 7362,
    path: '/api/v1/public/news/politics-article-4-mt6y0l4e',
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    },
  };

  const req = http.request(options, (res) => {
    let body = '';
    res.on('data', (c) => (body += c));
    res.on('end', () => {
      console.log('✅ GET /api/v1/public/news/:slug Status:', res.statusCode);
      try {
        const json = JSON.parse(body);
        console.log('📌 Article Title:', json.data?.article?.title);
        console.log('📂 Category Object:', JSON.stringify(json.data?.article?.category));
        console.log('🏛️ State Object:', JSON.stringify(json.data?.article?.state));
        console.log('📍 District Object:', JSON.stringify(json.data?.article?.district));
        console.log('🔗 Related News Count:', json.data?.relatedNews?.length);
      } catch (e) {
        console.log('Error:', body);
      }
    });
  });
  req.end();
};

testGetBySlug();
