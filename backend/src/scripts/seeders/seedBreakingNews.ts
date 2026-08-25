import { BreakingNews } from '../../modules/special-content/breakingNews.model';

export const seedBreakingNewsAlerts = async (defaultAuthorId?: any) => {
  console.log('  └─ [4/6] Seeding Live Breaking News Ticker Alerts...');

  const breakingNewsList = [
    { title: 'वाराणसी स्मार्ट सिटी विकास परियोजनाओं का शिलान्यास, सीएम ने दिए त्वरित निस्तारण के निर्देश।', place: 'वाराणसी', theme: 'red', img: 'https://images.unsplash.com/photo-1585829365295-ab7cd400c167?w=800&auto=format&fit=crop&q=80' },
    { title: 'गाजीपुर में साइबर सुरक्षा हेल्प डेस्क की बड़ी कार्रवाई, पीड़ित को 2.5 लाख रुपये वापस कराए।', place: 'गाजीपुर', theme: 'orange', img: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=800&auto=format&fit=crop&q=80' },
    { title: 'उत्तर प्रदेश विधान सभा बजट सत्र: शिक्षा और चिकित्सा क्षेत्र में अभूतपूर्व बजट आवंटन।', place: 'लखनऊ', theme: 'dark', img: 'https://images.unsplash.com/photo-1541872703-74c5e44368f9?w=800&auto=format&fit=crop&q=80' },
    { title: 'मौसम विभाग की चेतावनी: आगामी 24 घंटों में पूर्वांचल के कई जिलों में भारी बारिश का रेड अलर्ट।', place: 'पूर्वांचल', theme: 'red', img: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&auto=format&fit=crop&q=80' },
    { title: 'भारतीय क्रिकेट टीम की शानदार जीत, इंग्लैंड को टी-20 मुकाबले में 45 रनों से हराया।', place: 'कानपुर', theme: 'orange', img: 'https://images.unsplash.com/photo-1531415074968-036ba1b575da?w=800&auto=format&fit=crop&q=80' },
  ];

  for (let i = 0; i < breakingNewsList.length; i++) {
    const item = breakingNewsList[i];
    await BreakingNews.create({
      headline: item.title,
      title: item.title,
      shortText: item.title,
      description: item.title,
      imageUrl: item.img,
      image: item.img,
      place: item.place,
      theme: item.theme,
      priority: 10 - i,
      displayOrder: i + 1,
      status: 'ACTIVE',
      isActive: true,
      startsAt: new Date(),
      expiresAt: new Date(Date.now() + 30 * 86400000),
      createdBy: defaultAuthorId,
    });
  }

  console.log(`     ✅ ${breakingNewsList.length} Breaking News Items Seeded.`);
};
