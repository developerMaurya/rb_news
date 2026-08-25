import { connectDatabase, closeDatabase } from '../config/database';
import { News, NewsStatus } from '../modules/news/news.model';
import { Category } from '../modules/categories/category.model';
import { User } from '../modules/users/user.model';
import { SystemRoles } from '../common/constants/roles';
import slugify from 'slugify';

export const autoGenerateFreshNews = async (count = 25) => {
  console.log(`🤖 [AI News Scraper & Generator] Generating ${count} fresh category-specific Hindi news articles...`);

  await connectDatabase();

  const categories = await Category.find({ isActive: true });
  const reporter = (await User.findOne({ role: SystemRoles.REPORTER })) || (await User.findOne({}));

  if (categories.length === 0) {
    console.error('❌ Categories not found. Please run main seed first.');
    return;
  }

  const categoryNewsMap: Record<string, string[]> = {
    politics: [
      'विधानसभा चुनाव 2026: नए गठबंधन की घोषणा से राजनीतिक हलचल तेज',
      'संसद के मानसून सत्र में जनहित विधेयकों पर जोरदार बहस, विपक्षी नेताओं का हंगामा',
      'कैबिनेट का बड़ा फैसला: ग्रामीण अवसंरचना विकास के लिए ₹15,000 करोड़ का पैकेज मंजूर',
      'उत्तर प्रदेश में प्रशासनिक फेरबदल, 12 आईएएस और 18 आईपीएस अधिकारियों के तबादले',
    ],
    sports: [
      'विश्व कप 2026: भारतीय टीम ने अंतिम ओवर के रोमांचक मुकाबले में दर्ज की शानदार जीत',
      'ओलंपिक तैयारियों के तहत भारतीय एथलीटों का राष्ट्रीय प्रशिक्षण शिविर शुरू',
      'आईपीएल 2026 मिनी नीलामी: युवा ऑलराउंडर पर लगी रिकॉर्ड बोली',
      'अंतरराष्ट्रीय मुक्केबाजी चैंपियनशिप में भारत को मिला स्वर्ण पदक',
    ],
    entertainment: [
      'फिल्म फेयर अवॉर्ड्स 2026: स्टार-स्टडेड नाइट में बेस्ट एक्टर और एक्ट्रेस की घोषणा',
      'बॉलीवुड ब्लॉकबस्टर स्त्री 3 का ग्रैंड टीज़र रिलीज़, फैंस में जबरदस्त उत्साह',
      'ओटीटी प्लेटफॉर्म पर रिलीज़ हुई नई थ्रिलर वेब सीरीज़ ने तोड़े रिकॉर्ड्स',
      'संगीत जगत के दिग्गजों ने सुरमई संध्या में बांधा समां, दर्शकों से खचाखच भरा ऑडिटोरियम',
    ],
    'main-news': [
      'डिजिटल भारत मिशन 2.0: 50 नए तकनीकी हब और स्टार्ट-अप्स को प्रत्यक्ष सब्सिडी',
      'स्टार्टअप इंडिया मिशन: युवाओं को रोजगार के नए अवसर प्रदान करने हेतु विशेष प्रोत्साहन योजना',
      'भारतीय अंतरिक्ष एजेंसी ISRO का नया मुकाम: गगनयान मिशन का अंतिम परीक्षण सफल',
      'उत्तर प्रदेश में नई शिक्षा नीति के तहत 500 नए मॉडल स्कूलों का होगा विस्तार',
    ],
    business: [
      'शेयर बाजार में नया रिकॉर्ड स्तर, सेंसेक्स 85,000 अंक के पार पहुंचा',
      'भारतीय रिजर्व बैंक (RBI) ने रेपो रेट में कटौती का संकेत दिया, होम लोन होंगे सस्ते',
      'जीएसटी संग्रह में 15% की बढ़ोतरी, अर्थव्यवस्था में तेजी का संकेत',
      'टेक सेक्टर में नए निवेश की लहर, 10,000 युवाओं को मिलेगी नौकरी',
    ],
    technology: [
      '5G नेटवर्क का देशव्यापी विस्तार पूरा, 6G स्वदेशी तकनीक पर अनुसंधान शुरू',
      'एआई संचालित नया भारतीय भाषा मॉडल लॉन्च, 22 क्षेत्रीय भाषाओं का मिलेगा समर्थन',
      'स्मार्टफोन बाज़ार में नई बैटरी तकनीक से 3 दिन तक बिना चार्ज चलेगा फोन',
      'साइबर सुरक्षा हेतु सरकार की नई गाइडलाइन्स जारी, वित्तीय धोखाधड़ी पर लगेगी रोक',
    ],
  };

  const genericHeadlines = [
    'वाराणसी में नई स्मार्ट सिटी परियोजना का शिलान्यास, सीएम ने दिए सख्त निर्देश',
    'लखनऊ में इंफ्रास्ट्रक्चर विकास योजना को मिली मंजूरी, कई बड़े प्रोजेक्ट शामिल',
    'प्रयागराज कुंभ मेला 2026 की तैयारियां तेज, सुरक्षा व्यवस्था के व्यापक इंतजाम',
    'कानपुर में ग्रीन पार्क स्टेडियम का जीर्णोद्धार पूरा, अंतरराष्ट्रीय मैच की मेजबानी तय',
  ];

  const places = ['वाराणसी', 'लखनऊ', 'प्रयागराज', 'गोरखपुर', 'कानपुर', 'नोएडा', 'दिल्ली', 'अहमदाबाद'];

  const generatedArticles: any[] = [];
  const now = new Date();

  for (let i = 0; i < count; i++) {
    const category = categories[i % categories.length];
    const catSlug = category.slug || 'main-news';
    const specificList = categoryNewsMap[catSlug] || genericHeadlines;
    const baseHeadline = specificList[i % specificList.length];

    const place = places[i % places.length];
    const timeSuffix = new Date(now.getTime() - i * 3600000 * 3).toLocaleDateString('hi-IN');
    const headline = `${baseHeadline} [${place}]`;
    const slug = slugify(baseHeadline, { lower: true, strict: true }) + '-' + Date.now() + '-' + i;

    const article = {
      title: headline,
      slug: slug,
      summary: `${place}: ${headline} के संदर्भ में आज उच्चस्तरीय बैठक संपन्न हुई। अधिकारियों को पारदर्शी और समयबद्ध तरीके से कार्य पूरा करने का निर्देश दिया गया है।`,
      content: `<p><strong>${place} (जन संवाद प्रतिनिधि, ${timeSuffix}):</strong> ${headline} के क्रियान्वयन को लेकर शासन स्तर पर विस्तृत समीक्षा की गई।</p><p>बैठक में उपस्थित अधिकारियों ने योजना के विभिन्न पहलुओं पर प्रकाश डाला और समयबद्ध तरीके से इसे पूरा करने की प्रतिबद्धता जताई।</p><p>स्थानीय नागरिकों ने इस निर्णय का स्वागत किया है और इसे क्षेत्र के विकास के लिए एक मील का पत्थर बताया है।</p>`,
      category: category._id,
      status: NewsStatus.PUBLISHED,
      author: reporter?._id,
      address: `${place}, उत्तर प्रदेश, भारत`,
      place: place,
      subject: 'विकास व जनहित समाचार',
      imageUrl: `https://images.unsplash.com/photo-${1585829365295 + (i % 20)}?w=1200&auto=format&fit=crop&q=80`,
      youtubeVideoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
      viewsCount: Math.floor(Math.random() * 450) + 120,
      publishedAt: new Date(now.getTime() - i * 1800000),
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    generatedArticles.push(article);
  }

  await News.insertMany(generatedArticles);
  console.log(`✅ [AI News Scraper & Generator] Successfully created ${count} fresh news articles across all categories in MongoDB!`);

  await closeDatabase();
};

if (require.main === module) {
  autoGenerateFreshNews(25)
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('❌ AI News Generator Error:', err);
      process.exit(1);
    });
}

