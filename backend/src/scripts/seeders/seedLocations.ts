import { State } from '../../modules/locations/state.model';
import { District } from '../../modules/locations/district.model';

export const seedLocations = async () => {
  console.log('  └─ [3/6] Seeding States & Districts...');

  const stateUP = await State.findOneAndUpdate(
    { code: 'UP' },
    { name: 'Uttar Pradesh', nameHindi: 'उत्तर प्रदेश', code: 'UP', slug: 'uttar-pradesh', isActive: true },
    { upsert: true, new: true }
  );

  const stateMP = await State.findOneAndUpdate(
    { code: 'MP' },
    { name: 'Madhya Pradesh', nameHindi: 'मध्य प्रदेश', code: 'MP', slug: 'madhya-pradesh', isActive: true },
    { upsert: true, new: true }
  );

  const stateBihar = await State.findOneAndUpdate(
    { code: 'BH' },
    { name: 'Bihar', nameHindi: 'बिहार', code: 'BH', slug: 'bihar', isActive: true },
    { upsert: true, new: true }
  );

  const stateRajasthan = await State.findOneAndUpdate(
    { code: 'RJ' },
    { name: 'Rajasthan', nameHindi: 'राजस्थान', code: 'RJ', slug: 'rajasthan', isActive: true },
    { upsert: true, new: true }
  );

  const statePunjab = await State.findOneAndUpdate(
    { code: 'PB' },
    { name: 'Punjab', nameHindi: 'पंजाब', code: 'PB', slug: 'punjab', isActive: true },
    { upsert: true, new: true }
  );

  const stateDelhi = await State.findOneAndUpdate(
    { code: 'DL' },
    { name: 'Delhi', nameHindi: 'दिल्ली', code: 'DL', slug: 'delhi', isActive: true },
    { upsert: true, new: true }
  );

  // Districts under UP
  const distVNS = await District.findOneAndUpdate(
    { slug: 'varanasi' },
    { state: stateUP._id, name: 'Varanasi', nameHindi: 'वाराणसी', code: 'VNS', slug: 'varanasi', isActive: true },
    { upsert: true, new: true }
  );

  const distLKO = await District.findOneAndUpdate(
    { slug: 'lucknow' },
    { state: stateUP._id, name: 'Lucknow', nameHindi: 'लखनऊ', code: 'LKO', slug: 'lucknow', isActive: true },
    { upsert: true, new: true }
  );

  const distPRJ = await District.findOneAndUpdate(
    { slug: 'prayagraj' },
    { state: stateUP._id, name: 'Prayagraj', nameHindi: 'प्रयागराज', code: 'PRJ', slug: 'prayagraj', isActive: true },
    { upsert: true, new: true }
  );

  const distAYD = await District.findOneAndUpdate(
    { slug: 'ayodhya' },
    { state: stateUP._id, name: 'Ayodhya', nameHindi: 'अयोध्या', code: 'AYD', slug: 'ayodhya', isActive: true },
    { upsert: true, new: true }
  );

  const distKNP = await District.findOneAndUpdate(
    { slug: 'kanpur' },
    { state: stateUP._id, name: 'Kanpur', nameHindi: 'कानपुर', code: 'KNP', slug: 'kanpur', isActive: true },
    { upsert: true, new: true }
  );

  const distGKP = await District.findOneAndUpdate(
    { slug: 'gorakhpur' },
    { state: stateUP._id, name: 'Gorakhpur', nameHindi: 'गोरखपुर', code: 'GKP', slug: 'gorakhpur', isActive: true },
    { upsert: true, new: true }
  );

  const distGNB = await District.findOneAndUpdate(
    { slug: 'noida' },
    { state: stateUP._id, name: 'Noida', nameHindi: 'नोएडा', code: 'GNB', slug: 'noida', isActive: true },
    { upsert: true, new: true }
  );

  const distAGR = await District.findOneAndUpdate(
    { slug: 'agra' },
    { state: stateUP._id, name: 'Agra', nameHindi: 'आगरा', code: 'AGR', slug: 'agra', isActive: true },
    { upsert: true, new: true }
  );

  return { stateUP, stateMP, stateBihar, stateRajasthan, statePunjab, stateDelhi, distVNS, distLKO, distPRJ, distAYD, distKNP, distGKP, distGNB, distAGR };
};
