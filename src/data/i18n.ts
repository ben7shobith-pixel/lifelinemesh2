import type { Language } from '../types/domain';

export interface UiDictionary {
  readonly appTitle: string;
  readonly appSubtitle: string;
  readonly skipToMain: string;
  readonly play: string;
  readonly pause: string;
  readonly reset: string;
  readonly speed: string;
  readonly role: string;
  readonly language: string;
  readonly lowBandwidth: string;
  readonly llmMode: string;
  readonly llmOffline: string;
  readonly llmOnline: string;
  readonly mapView: string;
  readonly tableView: string;
  readonly meshView: string;
  readonly naiveView: string;
  readonly auditLog: string;
  readonly selfTest: string;
  readonly shortcuts: string;
  readonly chaosTitle: string;
  readonly benchmarkTitle: string;
  readonly guardianTitle: string;
  readonly inspectorTitle: string;
  readonly commsTitle: string;
  readonly agentFeedTitle: string;
  readonly demandServed: string;
  readonly avgFirstAid: string;
  readonly vulnerableWait: string;
  readonly replanLatency: string;
  readonly coldChainSaved: string;
  readonly threatsBlocked: string;
  readonly approve: string;
  readonly veto: string;
  readonly noHolds: string;
  readonly offlineQueue: string;
  readonly syncNow: string;
}

export const I18N: Record<Language, UiDictionary> = {
  en: {
    appTitle: 'LifeLine Mesh',
    appSubtitle: 'Hyderabad / Musi River Flood Emergency Command',
    skipToMain: 'Skip to main command view',
    play: 'Play',
    pause: 'Pause',
    reset: 'Reset',
    speed: 'Speed',
    role: 'Role',
    language: 'Language',
    lowBandwidth: '2G / Low-BW',
    llmMode: 'AI Comms',
    llmOffline: 'Deterministic Offline',
    llmOnline: 'Gemini Flash Active',
    mapView: 'Network Map',
    tableView: 'Tactical Table',
    meshView: 'LifeLine Mesh',
    naiveView: 'Naive Baseline',
    auditLog: 'Audit Chain',
    selfTest: 'Run Verification',
    shortcuts: 'Shortcuts (?)',
    chaosTitle: 'Chaos & Resilience Drills',
    benchmarkTitle: 'Dual-Engine Live Benchmark',
    guardianTitle: 'Guardian Safety Gate',
    inspectorTitle: 'Tactical Inspector & Bids',
    commsTitle: 'Multilingual Comms & Sync',
    agentFeedTitle: 'Agent Mesh Telemetry',
    demandServed: 'Demand Served',
    avgFirstAid: 'Avg First Aid',
    vulnerableWait: 'Vulnerable Wait',
    replanLatency: 'Replan Latency',
    coldChainSaved: 'Cold-Chain Saved',
    threatsBlocked: 'Threats Blocked',
    approve: 'Approve (A)',
    veto: 'Veto (V)',
    noHolds: 'No active Guardian holds. All dispatches within safety envelope.',
    offlineQueue: 'Z6 Nandigama Offline Queue',
    syncNow: 'Sync Burst',
  },
  te: {
    appTitle: 'లైఫ్‌లైన్ మెష్',
    appSubtitle: 'హైదరాబాద్ / మూసీ నది వరద అత్యవసర కమాండ్',
    skipToMain: 'ప్రధాన కమాండ్ వీక్షణకు వెళ్లండి',
    play: 'ప్రారంభించు',
    pause: 'ఆపు',
    reset: 'రీసెట్',
    speed: 'వేగం',
    role: 'పాత్ర',
    language: 'భాష',
    lowBandwidth: '2G / తక్కువ బ్యాండ్‌విడ్త్',
    llmMode: 'AI కమ్యూనికేషన్',
    llmOffline: 'నిర్ణయాత్మక ఆఫ్‌లైన్',
    llmOnline: 'జెమిని ఫ్లాష్ సక్రియం',
    mapView: 'నెట్‌వర్క్ మ్యాప్',
    tableView: 'టాక్టికల్ పట్టిక',
    meshView: 'లైఫ్‌లైన్ మెష్',
    naiveView: 'సాధారణ బేస్‌లైన్',
    auditLog: 'ఆడిట్ గొలుసు',
    selfTest: 'పరీక్షలు నడుపు',
    shortcuts: 'షార్ట్‌కట్‌లు (?)',
    chaosTitle: 'కేయాస్ & స్థితిస్థాపకత పరీక్షలు',
    benchmarkTitle: 'ద్వంద్వ-ఇంజిన్ లైవ్ బెంచ్‌మార్క్',
    guardianTitle: 'గార్డియన్ భద్రతా ద్వారం',
    inspectorTitle: 'టాక్టికల్ ఇన్‌స్పెక్టర్ & బిడ్లు',
    commsTitle: 'బహుభాషా కమ్యూనికేషన్ & సింక్',
    agentFeedTitle: 'ఏజెంట్ మెష్ టెలిమెట్రీ',
    demandServed: 'అందించిన డిమాండ్',
    avgFirstAid: 'సగటు ప్రథమ చికిత్స',
    vulnerableWait: 'బలహీన వర్గాల వేచి సమయం',
    replanLatency: 'రీప్లాన్ ఆలస్యం',
    coldChainSaved: 'కోల్డ్-చైన్ రక్షణ',
    threatsBlocked: 'నిరోధించిన ముప్పులు',
    approve: 'ఆమోదించు (A)',
    veto: 'వీటో (V)',
    noHolds: 'సక్రియ గార్డియన్ హోల్డ్‌లు లేవు.',
    offlineQueue: 'Z6 నందిగామ ఆఫ్‌లైన్ క్యూ',
    syncNow: 'సింక్ చేయి',
  },
  hi: {
    appTitle: 'लाइफलाइन मेश',
    appSubtitle: 'हैदराबाद / मूसी नदी बाढ़ आपातकालीन कमांड',
    skipToMain: 'मुख्य कमांड दृश्य पर जाएं',
    play: 'चलाएं',
    pause: 'रोकें',
    reset: 'रीसेट',
    speed: 'गति',
    role: 'भूमिका',
    language: 'भाषा',
    lowBandwidth: '2G / कम बैंडविड्थ',
    llmMode: 'AI संचार',
    llmOffline: 'निर्धारक ऑफ़लाइन',
    llmOnline: 'जेमिनी फ्लैश सक्रिय',
    mapView: 'नेटवर्क मानचित्र',
    tableView: 'सामरिक तालिका',
    meshView: 'लाइफलाइन मेश',
    naiveView: 'सामान्य बेसलाइन',
    auditLog: 'ऑडिट श्रृंखला',
    selfTest: 'सत्यापन चलाएं',
    shortcuts: 'शॉर्टकट (?)',
    chaosTitle: 'केओस और लचीलापन अभ्यास',
    benchmarkTitle: 'दोहरा-इंजन लाइव बेंचमार्क',
    guardianTitle: 'गार्डियन सुरक्षा द्वार',
    inspectorTitle: 'सामरिक निरीक्षक और बोलियां',
    commsTitle: 'बहुभाषी संचार और सिंक',
    agentFeedTitle: 'एजेंट मेश टेलीमेट्री',
    demandServed: 'पूर्ण मांग',
    avgFirstAid: 'औसत प्राथमिक सहायता',
    vulnerableWait: 'संवेदनशील प्रतीक्षा',
    replanLatency: 'रीप्लान विलंबता',
    coldChainSaved: 'कोल्ड-चेन सुरक्षा',
    threatsBlocked: 'अवरुद्ध खतरे',
    approve: 'स्वीकृत करें (A)',
    veto: 'वीटो (V)',
    noHolds: 'कोई सक्रिय गार्डियन होल्ड नहीं।',
    offlineQueue: 'Z6 नंदीगामा ऑफ़लाइन कतार',
    syncNow: 'सिंक करें',
  },
};
