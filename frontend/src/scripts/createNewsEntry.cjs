const http = require('http');

const API_BASE = 'http://localhost:7362/api/v1';

async function makeRequest(path, method = 'GET', body = null, token = null) {
  return new Promise((resolve, reject) => {
    const url = new URL(API_BASE + path);
    const options = {
      hostname: url.hostname,
      port: url.port,
      path: url.pathname + url.search,
      method: method,
      headers: {
        'Content-Type': 'application/json',
      },
    };

    if (token) {
      options.headers['Authorization'] = `Bearer ${token}`;
    }

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => (data += chunk));
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, data: JSON.parse(data) });
        } catch (e) {
          resolve({ status: res.statusCode, data });
        }
      });
    });

    req.on('error', (err) => reject(err));
    if (body) req.write(JSON.stringify(body));
    req.end();
  });
}

async function run() {
  console.log('🚀 Creating live news entry for Bihar & UP...');

  // 1. Login as Admin
  const adminLogin = await makeRequest('/auth/login', 'POST', {
    email: 'admin@jansamvad.com',
    password: 'Admin@123456',
  });
  if (!adminLogin.data.success) throw new Error('Admin login failed');
  const token = adminLogin.data.data.accessToken;

  // 2. Fetch categories
  const categoriesRes = await makeRequest('/categories', 'POST');
  const categories = categoriesRes.data?.data || [];
  const mainCat = categories[0]?._id || categories[0]?.id;

  // 3. Create & Publish Article
  const article = {
    title: 'बिहार और उत्तर प्रदेश में नए 4-लेन एक्सप्रेसवे कॉरिडोर को मिली हरी झंडी ' + Date.now(),
    titleHindi: 'बिहार और उत्तर प्रदेश में नए 4-लेन एक्सप्रेसवे कॉरिडोर को मिली हरी झंडी',
    subject: 'राज्य विकास व परिवहन',
    category: mainCat,
    subCategory: 'परिवहन विकास',
    shortDescription: 'बिहार और उत्तर प्रदेश को जोड़ने वाले नए एक्सप्रेसवे कॉरिडोर परियोजना का निर्माण कार्य शुरू।',
    content: 'बिहार और उत्तर प्रदेश के मध्य व्यापार और आवागमन को सुगम बनाने के लिए 4-लेन एक्सप्रेसवे कॉरिडोर को सरकार की हरी झंडी मिल गई है। इससे लाखों यात्रियों को लाभ मिलेगा।',
    state: 'बिहार',
    district: 'पटना',
    tehsil: 'दानापुर',
    place: 'गांधी मैदान',
    address: 'डाकबंगला चौराहा, पटना, बिहार',
    imageUrl: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=800&auto=format&fit=crop&q=80',
    isBreaking: true,
    isFeatured: true,
    status: 'PUBLISHED',
  };

  const createRes = await makeRequest('/news/create', 'POST', article, token);
  if (!createRes.data.success) throw new Error('Creation failed: ' + JSON.stringify(createRes.data));

  console.log(`✅ Article created successfully! ID: ${createRes.data.data.id || createRes.data.data._id}`);
}

run().catch(console.error);
