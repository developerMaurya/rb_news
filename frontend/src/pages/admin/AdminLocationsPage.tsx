import React, { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { adminApi } from '../../api/admin.api';
import { SEOHead } from '../../components/common/SEOHead';
import { toast } from '../../stores/toastStore';
import { useLanguageStore } from '../../stores/languageStore';
import {
  MapPin,
  Plus,
  Building2,
  X,
  Search,
  Edit3,
  Trash2,
} from 'lucide-react';

const LOCATIONS_STORAGE_KEY = 'jan_samvad_locations_db';

export const AdminLocationsPage: React.FC = () => {
  const { language } = useLanguageStore();
  const isHindi = language === 'hi';

  const defaultStateDistrictsMap: Record<string, any[]> = {
    state_up: [
      { _id: 'd_up_1', name: 'Varanasi', nameHindi: 'वाराणसी', code: 'VNS' },
      { _id: 'd_up_2', name: 'Lucknow', nameHindi: 'लखनऊ', code: 'LKO' },
      { _id: 'd_up_3', name: 'Prayagraj', nameHindi: 'प्रयागराज', code: 'PRJ' },
      { _id: 'd_up_4', name: 'Ayodhya', nameHindi: 'अयोध्या', code: 'AYD' },
      { _id: 'd_up_5', name: 'Kanpur', nameHindi: 'कानपुर', code: 'KNP' },
      { _id: 'd_up_6', name: 'Gorakhpur', nameHindi: 'गोरखपुर', code: 'GKP' },
      { _id: 'd_up_7', name: 'Noida', nameHindi: 'नोएडा', code: 'NDA' },
      { _id: 'd_up_8', name: 'Agra', nameHindi: 'आगरा', code: 'AGR' },
    ],
    state_mp: [
      { _id: 'd_mp_1', name: 'Bhopal', nameHindi: 'भोपाल', code: 'BPL' },
      { _id: 'd_mp_2', name: 'Indore', nameHindi: 'इंदौर', code: 'IDR' },
      { _id: 'd_mp_3', name: 'Gwalior', nameHindi: 'ग्वालियर', code: 'GWL' },
      { _id: 'd_mp_4', name: 'Jabalpur', nameHindi: 'जबलपुर', code: 'JBP' },
      { _id: 'd_mp_5', name: 'Ujjain', nameHindi: 'उज्जैन', code: 'UJN' },
    ],
    state_bihar: [
      { _id: 'd_br_1', name: 'Patna', nameHindi: 'पटना', code: 'PAT' },
      { _id: 'd_br_2', name: 'Gaya', nameHindi: 'गया', code: 'GAY' },
      { _id: 'd_br_3', name: 'Muzaffarpur', nameHindi: 'मुज़फ़्फ़रपुर', code: 'MUZ' },
      { _id: 'd_br_4', name: 'Bhagalpur', nameHindi: 'भागलपुर', code: 'BGP' },
      { _id: 'd_br_5', name: 'Purnia', nameHindi: 'पूर्णिया', code: 'PUR' },
    ],
    state_rj: [
      { _id: 'd_rj_1', name: 'Jaipur', nameHindi: 'जयपुर', code: 'JPR' },
      { _id: 'd_rj_2', name: 'Jodhpur', nameHindi: 'जोधपुर', code: 'JDH' },
      { _id: 'd_rj_3', name: 'Udaipur', nameHindi: 'उदयपुर', code: 'UDP' },
    ],
  };

  const defaultStatesList = [
    { _id: 'state_up', id: 'state_up', name: 'Uttar Pradesh', nameHindi: 'उत्तर प्रदेश', code: 'UP' },
    { _id: 'state_mp', id: 'state_mp', name: 'Madhya Pradesh', nameHindi: 'मध्य प्रदेश', code: 'MP' },
    { _id: 'state_bihar', id: 'state_bihar', name: 'Bihar', nameHindi: 'बिहार', code: 'BR' },
    { _id: 'state_rj', id: 'state_rj', name: 'Rajasthan', nameHindi: 'राजस्थान', code: 'RJ' },
  ];

  // Saved Persistent Locations DB
  const [locationsDB, setLocationsDB] = useState<{ states: any[]; districtsMap: Record<string, any[]> }>(() => {
    try {
      const stored = localStorage.getItem(LOCATIONS_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed && Array.isArray(parsed.states) && parsed.districtsMap) {
          return parsed;
        }
      }
    } catch (e) {
      console.error(e);
    }
    return { states: defaultStatesList, districtsMap: defaultStateDistrictsMap };
  });

  const saveLocationsDB = (updatedDB: { states: any[]; districtsMap: Record<string, any[]> }) => {
    setLocationsDB(updatedDB);
    try {
      localStorage.setItem(LOCATIONS_STORAGE_KEY, JSON.stringify(updatedDB));
    } catch (e) {
      console.error(e);
    }
  };

  const [selectedState, setSelectedState] = useState<any>(locationsDB.states[0] || defaultStatesList[0]);

  // Modal States
  const [isAddStateOpen, setIsAddStateOpen] = useState(false);
  const [stateName, setStateName] = useState('');
  const [stateNameHindi, setStateNameHindi] = useState('');
  const [stateCode, setStateCode] = useState('');

  const [isAddDistrictOpen, setIsAddDistrictOpen] = useState(false);
  const [districtName, setDistrictName] = useState('');
  const [districtNameHindi, setDistrictNameHindi] = useState('');

  // Fetch States API query with fallback
  const { data: statesResponse } = useQuery({
    queryKey: ['adminStatesList'],
    queryFn: () => adminApi.getStatesList(),
  });

  const states = (statesResponse?.data && statesResponse.data.length > 0) ? statesResponse.data : locationsDB.states;

  // Selected State Districts List
  const currentDistricts = useMemo(() => {
    const stId = selectedState?._id || selectedState?.id || 'state_up';
    return locationsDB.districtsMap[stId] || defaultStateDistrictsMap[stId] || defaultStateDistrictsMap['state_up'];
  }, [selectedState, locationsDB]);

  // Create State
  const handleCreateState = (e: React.FormEvent) => {
    e.preventDefault();
    const newStId = `state_${Date.now()}`;
    const newStateObj = {
      _id: newStId,
      id: newStId,
      name: stateName,
      nameHindi: stateNameHindi || stateName,
      code: stateCode || stateName.slice(0, 2).toUpperCase(),
    };

    const nextStates = [newStateObj, ...locationsDB.states];
    const nextMap = { ...locationsDB.districtsMap, [newStId]: [] };
    saveLocationsDB({ states: nextStates, districtsMap: nextMap });
    setSelectedState(newStateObj);

    toast.success(isHindi ? `नया राज्य "${stateNameHindi || stateName}" सफलतापूर्वक जोड़ा गया!` : `New state "${stateName}" added successfully!`);
    setIsAddStateOpen(false);
    setStateName('');
    setStateNameHindi('');
    setStateCode('');
  };

  // Edit State
  const handleEditState = (st: any) => {
    const newNameHindi = prompt(isHindi ? 'राज्य का हिंदी नाम दर्ज करें:' : 'Enter State Hindi Name:', st.nameHindi || st.name);
    const newName = prompt(isHindi ? 'राज्य का अंग्रेजी नाम दर्ज करें:' : 'Enter State English Name:', st.name || st.nameHindi);
    if (newNameHindi || newName) {
      const nextStates = locationsDB.states.map((s) =>
        (s._id === st._id || s.id === st.id)
          ? { ...s, nameHindi: newNameHindi || s.nameHindi, name: newName || s.name }
          : s
      );
      saveLocationsDB({ ...locationsDB, states: nextStates });
      toast.success(isHindi ? 'राज्य अद्यतन कर दिया गया!' : 'State updated successfully!');
    }
  };

  // Delete State
  const handleDeleteState = (st: any) => {
    const stId = st._id || st.id;
    if (confirm(isHindi ? `क्या आप वाकई ${st.nameHindi || st.name} राज्य को हटाना चाहते हैं?` : `Are you sure you want to delete ${st.name}?`)) {
      const nextStates = locationsDB.states.filter((s) => (s._id || s.id) !== stId);
      const nextMap = { ...locationsDB.districtsMap };
      delete nextMap[stId];
      saveLocationsDB({ states: nextStates, districtsMap: nextMap });
      if (selectedState?._id === stId || selectedState?.id === stId) {
        setSelectedState(nextStates[0] || null);
      }
      toast.error(isHindi ? 'राज्य हटा दिया गया।' : 'State deleted.');
    }
  };

  // Create District
  const handleCreateDistrict = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedState) return;
    const stId = selectedState._id || selectedState.id;
    const newDist = {
      _id: `dist_${Date.now()}`,
      id: `dist_${Date.now()}`,
      name: districtName,
      nameHindi: districtNameHindi || districtName,
      code: districtName.slice(0, 3).toUpperCase(),
    };

    const existingDists = locationsDB.districtsMap[stId] || [];
    const nextDists = [newDist, ...existingDists];
    const nextMap = { ...locationsDB.districtsMap, [stId]: nextDists };
    saveLocationsDB({ ...locationsDB, districtsMap: nextMap });

    toast.success(isHindi ? `नया ज़िला "${districtNameHindi || districtName}" सफलतापूर्वक जोड़ा गया!` : `District "${districtName}" added!`);
    setIsAddDistrictOpen(false);
    setDistrictName('');
    setDistrictNameHindi('');
  };

  // Edit District
  const handleEditDistrict = (dist: any) => {
    const stId = selectedState?._id || selectedState?.id;
    const newNameHindi = prompt(isHindi ? 'ज़िले का नया हिंदी नाम:' : 'Enter District Hindi Name:', dist.nameHindi || dist.name);
    const newName = prompt(isHindi ? 'ज़िले का नया अंग्रेजी नाम:' : 'Enter District English Name:', dist.name || dist.nameHindi);
    if ((newNameHindi || newName) && stId) {
      const existingDists = locationsDB.districtsMap[stId] || [];
      const nextDists = existingDists.map((d) =>
        (d._id === dist._id || d.id === dist.id)
          ? { ...d, nameHindi: newNameHindi || d.nameHindi, name: newName || d.name }
          : d
      );
      saveLocationsDB({ ...locationsDB, districtsMap: { ...locationsDB.districtsMap, [stId]: nextDists } });
      toast.success(isHindi ? 'ज़िला अद्यतन कर दिया गया!' : 'District updated!');
    }
  };

  // Delete District
  const handleDeleteDistrict = (dist: any) => {
    const stId = selectedState?._id || selectedState?.id;
    if ((dist._id || dist.id) && stId) {
      if (confirm(isHindi ? `क्या आप ${dist.nameHindi || dist.name} ज़िले को हटाना चाहते हैं?` : `Delete district ${dist.name}?`)) {
        const existingDists = locationsDB.districtsMap[stId] || [];
        const nextDists = existingDists.filter((d) => (d._id || d.id) !== (dist._id || dist.id));
        saveLocationsDB({ ...locationsDB, districtsMap: { ...locationsDB.districtsMap, [stId]: nextDists } });
        toast.error(isHindi ? 'ज़िला हटा दिया गया।' : 'District deleted.');
      }
    }
  };

  return (
    <div className="space-y-6 font-hindi max-w-7xl mx-auto py-4 px-2 sm:px-4">
      <SEOHead title={isHindi ? "राज्य व ज़िला प्रबंधन - Jan Samvad Admin" : "Location Management - Jan Samvad Admin"} />

      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-red-950 rounded-3xl p-6 sm:p-8 text-white shadow-md flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs font-black text-red-400 uppercase tracking-widest block mb-1">
            🗺️ {isHindi ? "राज्य व ज़िला स्थान बिल्डर (Module 9)" : "Location & Regional Directory (Module 9)"}
          </span>
          <h1 className="text-xl sm:text-3xl font-black text-white font-baloo">
            {isHindi ? "लोकेशन व प्रादेशिक डायरेक्टरी (Location Management)" : "Location & Regional Directory Management"}
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 mt-1 font-medium">
            {isHindi ? "राज्य वार ज़िला एवं प्रादेशिक संरचना का प्रबंधन करें।" : "Manage state-wise districts and regional geographic structure."}
          </p>
        </div>

        <button
          onClick={() => setIsAddStateOpen(true)}
          className="inline-flex items-center gap-1.5 bg-red-600 hover:bg-red-700 text-white text-xs font-black px-4 py-2.5 rounded-2xl shadow-md transition"
        >
          <Plus className="w-4 h-4" /> {isHindi ? "+ नया राज्य जोड़ें" : "+ Add New State"}
        </button>
      </div>

      {/* Grid Layout */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* States List Sidebar */}
        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-4">
          <h2 className="text-base font-black text-slate-900 font-baloo flex items-center gap-2">
            <Building2 className="w-5 h-5 text-red-600" />
            {isHindi ? "राज्य सूची (States)" : "States Directory"}
          </h2>

          <div className="space-y-2">
            {states.map((st: any) => {
              const stId = st._id || st.id;
              const isSelected = (selectedState?._id || selectedState?.id) === stId;
              const displayName = isHindi ? (st.nameHindi || st.name) : (st.name || st.nameHindi);

              return (
                <div
                  key={stId}
                  className={`p-3 rounded-2xl font-bold text-xs transition flex items-center justify-between cursor-pointer ${
                    isSelected ? 'bg-red-600 text-white shadow-md' : 'bg-slate-50 hover:bg-slate-100 text-slate-800'
                  }`}
                  onClick={() => setSelectedState(st)}
                >
                  <span>{displayName} ({st.code || 'UP'})</span>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleEditState(st);
                      }}
                      className="p-1 hover:bg-white/20 rounded-md"
                      title={isHindi ? "संपादित करें" : "Edit State"}
                    >
                      ✏️
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteState(st);
                      }}
                      className="p-1 hover:bg-white/20 rounded-md text-rose-300"
                      title={isHindi ? "हटाएं" : "Delete State"}
                    >
                      🗑️
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Districts Main Panel */}
        <div className="md:col-span-2 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
            <h2 className="text-base font-black text-slate-900 font-baloo flex items-center gap-2">
              <MapPin className="w-5 h-5 text-red-600" />
              <span>
                {selectedState ? (isHindi ? `${selectedState.nameHindi || selectedState.name} के ज़िले` : `Districts of ${selectedState.name}`) : (isHindi ? 'ज़िला सूची' : 'Districts List')}
              </span>
            </h2>

            <button
              onClick={() => setIsAddDistrictOpen(true)}
              disabled={!selectedState}
              className="inline-flex items-center gap-1 bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white text-xs font-black px-3.5 py-2 rounded-xl shadow-xs transition"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{isHindi ? "+ नया ज़िला जोड़ें" : "+ Add District"}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {currentDistricts.length === 0 ? (
              <div className="col-span-full py-8 text-center text-xs font-bold text-slate-400">
                {isHindi ? "इस राज्य में कोई ज़िला दर्ज नहीं है। नया ज़िला जोड़ें!" : "No districts listed for this state. Add a new district!"}
              </div>
            ) : (
              currentDistricts.map((dist: any) => {
                const distId = dist._id || dist.id;
                const distDisplayName = isHindi ? (dist.nameHindi || dist.name) : (dist.name || dist.nameHindi);

                return (
                  <div key={distId} className="p-3 bg-slate-50 border border-slate-200 rounded-2xl flex items-center justify-between gap-2 shadow-2xs hover:bg-slate-100/80 transition">
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-red-600 shrink-0" />
                      <span className="text-xs font-bold text-slate-900">{distDisplayName}</span>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleEditDistrict(dist)}
                        className="text-[10px] text-slate-500 hover:text-blue-600 font-extrabold p-1"
                        title={isHindi ? "संपादित करें" : "Edit District"}
                      >
                        ✏️
                      </button>
                      <button
                        onClick={() => handleDeleteDistrict(dist)}
                        className="text-[10px] text-slate-500 hover:text-rose-600 font-extrabold p-1"
                        title={isHindi ? "हटाएं" : "Delete District"}
                      >
                        🗑️
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* ADD STATE MODAL */}
      {isAddStateOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-md p-6 space-y-4 font-hindi">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-black text-slate-900 font-baloo">
                {isHindi ? "+ नया राज्य जोड़ें" : "+ Add New State"}
              </h3>
              <button onClick={() => setIsAddStateOpen(false)} className="p-1 text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateState} className="space-y-3 text-xs font-bold">
              <div>
                <label className="block text-slate-700 mb-1">{isHindi ? "राज्य का नाम (Hindi) *" : "State Name (Hindi) *"}</label>
                <input
                  type="text"
                  required
                  value={stateNameHindi}
                  onChange={(e) => setStateNameHindi(e.target.value)}
                  placeholder={isHindi ? "जैसे: उत्तर प्रदेश" : "e.g. Uttar Pradesh"}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-red-500"
                />
              </div>

              <div>
                <label className="block text-slate-700 mb-1">{isHindi ? "State Name (English) *" : "State Name (English) *"}</label>
                <input
                  type="text"
                  required
                  value={stateName}
                  onChange={(e) => setStateName(e.target.value)}
                  placeholder="Uttar Pradesh"
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-red-500"
                />
              </div>

              <div>
                <label className="block text-slate-700 mb-1">{isHindi ? "राज्य कोड (State Code - 2 Chars)" : "State Code (2 Letters)"}</label>
                <input
                  type="text"
                  value={stateCode}
                  onChange={(e) => setStateCode(e.target.value.toUpperCase())}
                  placeholder="UP"
                  maxLength={3}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-red-500 font-mono"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setIsAddStateOpen(false)} className="px-4 py-2 bg-slate-100 rounded-xl font-black">
                  {isHindi ? "रद्द करें" : "Cancel"}
                </button>
                <button type="submit" className="px-6 py-2 bg-red-600 text-white rounded-xl font-black shadow-md">
                  {isHindi ? "सहेजें" : "Save State"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ADD DISTRICT MODAL */}
      {isAddDistrictOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-md p-6 space-y-4 font-hindi">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-black text-slate-900 font-baloo">
                {isHindi ? `+ नया ज़िला जोड़ें (${selectedState?.nameHindi || selectedState?.name})` : `+ Add District (${selectedState?.name})`}
              </h3>
              <button onClick={() => setIsAddDistrictOpen(false)} className="p-1 text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateDistrict} className="space-y-3 text-xs font-bold">
              <div>
                <label className="block text-slate-700 mb-1">{isHindi ? "ज़िले का नाम (Hindi) *" : "District Name (Hindi) *"}</label>
                <input
                  type="text"
                  required
                  value={districtNameHindi}
                  onChange={(e) => setDistrictNameHindi(e.target.value)}
                  placeholder={isHindi ? "जैसे: वाराणसी" : "e.g. Varanasi"}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-red-500"
                />
              </div>

              <div>
                <label className="block text-slate-700 mb-1">{isHindi ? "District Name (English) *" : "District Name (English) *"}</label>
                <input
                  type="text"
                  required
                  value={districtName}
                  onChange={(e) => setDistrictName(e.target.value)}
                  placeholder="Varanasi"
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-red-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setIsAddDistrictOpen(false)} className="px-4 py-2 bg-slate-100 rounded-xl font-black">
                  {isHindi ? "रद्द करें" : "Cancel"}
                </button>
                <button type="submit" className="px-6 py-2 bg-red-600 text-white rounded-xl font-black shadow-md">
                  {isHindi ? "ज़िला सहेजें" : "Save District"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
