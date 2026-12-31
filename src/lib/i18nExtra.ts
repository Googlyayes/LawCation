import type { CaseSummaryLabels } from './caseSummary.ts';
import type { FollowUpQuestion, SupportedLanguageCode } from './types.ts';

export interface ExtraLocaleStrings {
  locale: string;
  translatingNote: string;
  exampleTexts: Record<'upi-refund' | 'broken-laptop' | 'frozen-account', string>;
  caseSummary: CaseSummaryLabels;
  fallbackQuestions: FollowUpQuestion[];
}

export const EXTRA_LOCALE_STRINGS: Record<SupportedLanguageCode, ExtraLocaleStrings> = {
  en: {
    locale: 'en-IN',
    translatingNote: 'Translating...',
    exampleTexts: {
      'upi-refund':
        'My bank refused to refund an unauthorized UPI transaction of ₹18,500 even though I complained in writing over 35 days ago.',
      'broken-laptop':
        'I ordered a laptop online for personal use and it arrived with a cracked screen. The seller and shopping app have ignored my refund emails.',
      'frozen-account':
        'Cyber cell froze my bank account right after my tenant transferred monthly rent to me. I need urgent help to understand what to do next.',
    },
    caseSummary: {
      title: 'LAWCATION — PLAIN-ENGLISH CASE SUMMARY',
      datePrepared: 'Date prepared',
      language: 'Preferred intake language',
      sectionStory: 'What happened (sensitive numbers removed)',
      notProvided: 'Not provided yet.',
      sectionFacts: 'Key facts shared',
      sectionLegalAid: 'Why human legal aid is recommended',
      sectionForums: 'Forums identified for initial reference',
      bindingOrder: 'Binding order',
      nonBinding: 'Non-binding facilitation',
      helpline: 'Helpline',
      note: 'Note: Prepared with LawCation for initial discussion with Tele-Law (14454), your local District Legal Services Authority (NALSA 15100), or an enrolled advocate. This is routing information, not legal advice.',
    },
    fallbackQuestions: [],
  },
  hi: {
    locale: 'hi-IN',
    translatingNote: 'अनुवाद हो रहा है...',
    exampleTexts: {
      'upi-refund':
        '35 दिन पहले लिखित शिकायत करने के बाद भी मेरे बैंक ने ₹18,500 के अनधिकृत UPI लेनदेन का रिफंड देने से मना कर दिया।',
      'broken-laptop':
        'मैंने निजी उपयोग के लिए ऑनलाइन लैपटॉप ऑर्डर किया था और उसकी स्क्रीन टूटी हुई आई। विक्रेता और शॉपिंग ऐप मेरे रिफंड ईमेल का जवाब नहीं दे रहे हैं।',
      'frozen-account':
        'मेरे किरायेदार द्वारा मासिक किराया भेजने के तुरंत बाद साइबर सेल ने मेरा बैंक खाता फ्रीज़ कर दिया। मुझे तुरंत समझना है कि आगे क्या करूँ।',
    },
    caseSummary: {
      title: 'LAWCATION — सरल केस सारांश',
      datePrepared: 'तैयार करने की तिथि',
      language: 'चुनी गई भाषा',
      sectionStory: 'क्या हुआ (संवेदनशील नंबर हटाए गए)',
      notProvided: 'अभी विवरण नहीं दिया गया।',
      sectionFacts: 'साझा की गई मुख्य बातें',
      sectionLegalAid: 'कानूनी सहायता की सलाह क्यों है',
      sectionForums: 'प्रारंभिक संदर्भ के लिए उपयुक्त मंच',
      bindingOrder: 'बाध्यकारी आदेश',
      nonBinding: 'गैर-बाध्यकारी मध्यस्थता',
      helpline: 'हेल्पलाइन',
      note: 'नोट: यह सारांश टेली-लॉ (14454), स्थानीय DLSA (NALSA 15100), या पंजीकृत वकील से प्रारंभिक बातचीत के लिए बनाया गया है। यह केवल मार्गदर्शन है, कानूनी सलाह नहीं।',
    },
    fallbackQuestions: [
      {
        id: 'hi_amount',
        question: 'इस मामले में लगभग कितनी राशि शामिल है?',
        options: ['कोई राशि नहीं / अधिकार मामला', '₹50,000 से कम', '₹50,000 से ₹50 लाख', '₹50 लाख से अधिक'],
      },
      {
        id: 'hi_complained',
        question: 'क्या आपने पहले बैंक, विक्रेता या कार्यालय में लिखित शिकायत की है?',
        options: ['हाँ, 30+ दिन बीत गए', 'हाँ, संतोषजनक जवाब नहीं मिला', 'नहीं, अभी नहीं'],
      },
      {
        id: 'hi_when',
        question: 'यह समस्या कब हुई थी?',
        options: ['पिछले कुछ दिनों में', '1 से 12 महीने पहले', '1 से 2 साल पहले', '2 साल से पहले'],
      },
    ],
  },
  'hi-Latn': {
    locale: 'en-IN',
    translatingNote: 'Translate ho raha hai...',
    exampleTexts: {
      'upi-refund':
        'Maine 35 din pehle written complaint ki thi, phir bhi mere bank ne ₹18,500 ke unauthorized UPI transaction ka refund dene se mana kar diya.',
      'broken-laptop':
        'Maine personal use ke liye online laptop order kiya tha aur uski screen tooti hui aayi. Seller aur app mere refund emails ignore kar rahe hain.',
      'frozen-account':
        'Mere tenant ne monthly rent transfer kiya aur uske turant baad cyber cell ne mera bank account freeze kar diya. Mujhe urgent madad chahiye.',
    },
    caseSummary: {
      title: 'LAWCATION — SIMPLE CASE SUMMARY',
      datePrepared: 'Date',
      language: 'Selected language',
      sectionStory: 'Kya hua (sensitive numbers hataye hue)',
      notProvided: 'Abhi likha nahi gaya.',
      sectionFacts: 'Share kiye gaye facts',
      sectionLegalAid: 'Human legal aid kyon zaroori hai',
      sectionForums: 'Initial reference ke liye forums',
      bindingOrder: 'Binding order',
      nonBinding: 'Non-binding facilitation',
      helpline: 'Helpline',
      note: 'Note: Yeh summary Tele-Law (14454), local DLSA (NALSA 15100), ya enrolled advocate se baat karne ke liye hai. Yeh routing information hai, legal advice nahi.',
    },
    fallbackQuestions: [
      {
        id: 'hl_amount',
        question: 'Is issue mein lagbhag kitne paise involved hain?',
        options: ['Paise nahi / rights issue', '₹50,000 se kam', '₹50,000 se ₹50 lakh', '₹50 lakh se zyada'],
      },
      {
        id: 'hl_complained',
        question: 'Kya aapne bank, seller ya office ko written complaint ki hai?',
        options: ['Haan, 30+ din ho gaye', 'Haan, sahi jawab nahi mila', 'Nahi, abhi nahi'],
      },
      {
        id: 'hl_when',
        question: 'Yeh problem kab hui thi?',
        options: ['Kuch din pehle', '1 se 12 mahine pehle', '1 se 2 saal pehle', '2 saal se zyada pehle'],
      },
    ],
  },
  ta: {
    locale: 'ta-IN',
    translatingNote: 'மொழிபெயர்க்கிறது...',
    exampleTexts: {
      'upi-refund':
        '35 நாட்களுக்கு முன்பே எழுத்துப்பூர்வமாகப் புகார் அளித்தும், ₹18,500 அங்கீகாரமற்ற UPI பணத்தை வங்கி திருப்பித் தர மறுக்கிறது.',
      'broken-laptop':
        'தனிப்பட்ட பயன்பாட்டிற்காக ஆன்லைனில் வாங்கிய மடிக்கணினி திரை உடைந்து வந்தது. விற்பனையாளரும் செயலியும் எனது மின்னஞ்சல்களைப் புறக்கணிக்கின்றனர்.',
      'frozen-account':
        'எனது வாடகைதாரர் வாடகை அனுப்பியவுடன் சைபர் பிரிவு எனது வங்கிக் கணக்கை முடக்கியது. அடுத்து என்ன செய்வது என்று அவசர உதவி தேவை.',
    },
    caseSummary: {
      title: 'LAWCATION — வழக்குச் சுருக்கம்',
      datePrepared: 'தயாரிக்கப்பட்ட தேதி',
      language: 'தேர்ந்தெடுத்த மொழி',
      sectionStory: 'நடந்தது என்ன (தனிப்பட்ட எண்கள் நீக்கப்பட்டது)',
      notProvided: 'இன்னும் வழங்கப்படவில்லை.',
      sectionFacts: 'பகிர்ந்த முக்கிய விவரங்கள்',
      sectionLegalAid: 'சட்ட உதவி ஏன் பரிந்துரைக்கப்படுகிறது',
      sectionForums: 'தொடக்கக் குறிப்பிற்கான மன்றங்கள்',
      bindingOrder: 'கட்டுப்படுத்தும் உத்தரவு',
      nonBinding: 'சமரச உதவி',
      helpline: 'உதவி எண்',
      note: 'குறிப்பு: இது டெலி-லா (14454), உள்ளூர் DLSA (NALSA 15100), அல்லது வழக்கறிஞருடன் பேசுவதற்கான சுருக்கம் மட்டுமே. சட்ட ஆலோசனை அல்ல.',
    },
    fallbackQuestions: [
      {
        id: 'ta_amount',
        question: 'இந்தப் பிரச்சினையில் தோராயமாக எவ்வளவு தொகை சம்பந்தப்பட்டுள்ளது?',
        options: ['பணம் இல்லை / உரிமை பிரச்சினை', '₹50,000 கீழ்', '₹50,000 முதல் ₹50 லட்சம்', '₹50 லட்சத்திற்கு மேல்'],
      },
      {
        id: 'ta_complained',
        question: 'வங்கி, விற்பனையாளர் அல்லது அலுவலகத்தில் எழுத்துப்பூர்வமாகப் புகார் அளித்தீர்களா?',
        options: ['ஆம், 30+ நாட்கள் ஆகிவிட்டன', 'ஆம், திருப்தியான பதில் இல்லை', 'இல்லை, இன்னும் இல்லை'],
      },
      {
        id: 'ta_when',
        question: 'இந்தப் பிரச்சினை எப்போது நடந்தது?',
        options: ['கடந்த சில நாட்களில்', '1 முதல் 12 மாதங்களுக்கு முன்', '1 முதல் 2 ஆண்டுகளுக்கு முன்', '2 ஆண்டுகளுக்கு மேல்'],
      },
    ],
  },
  te: {
    locale: 'te-IN',
    translatingNote: 'అనువదిస్తోంది...',
    exampleTexts: {
      'upi-refund':
        '35 రోజుల క్రితమే రాతపూర్వకంగా ఫిర్యాదు చేసినా, ₹18,500 అనధికార UPI లావాదేవీ రీఫండ్‌ను నా బ్యాంక్ తిరస్కరించింది.',
      'broken-laptop':
        'వ్యక్తిగత ఉపయోగం కోసం ఆన్‌లైన్‌లో ఆర్డర్ చేసిన ల్యాప్‌టాప్ స్క్రీన్ పగిలిపోయి వచ్చింది. విక్రేత మరియు యాప్ నా ఇమెయిళ్లను పట్టించుకోవడం లేదు.',
      'frozen-account':
        'నా అద్దెదారు అద్దె పంపిన వెంటనే సైబర్ సెల్ నా బ్యాంక్ ఖాతాను ఫ్రీజ్ చేసింది. తర్వాత ఏమి చేయాలో తక్షణ సహాయం కావాలి.',
    },
    caseSummary: {
      title: 'LAWCATION — కేసు సారాంశం',
      datePrepared: 'తేదీ',
      language: 'ఎంచుకున్న భాష',
      sectionStory: 'ఏమి జరిగింది (సున్నితమైన సంఖ్యలు తొలగించబడ్డాయి)',
      notProvided: 'ఇంకా ఇవ్వలేదు.',
      sectionFacts: 'మీరు పంచుకున్న వివరాలు',
      sectionLegalAid: 'న్యాయ సహాయం ఎందుకు సూచించబడింది',
      sectionForums: 'ప్రారంభ సూచన కోసం ఫోరమ్‌లు',
      bindingOrder: 'బైండింగ్ ఆర్డర్',
      nonBinding: 'సమన్వయ సహాయం',
      helpline: 'హెల్ప్‌లైన్',
      note: 'గమనిక: ఇది టెలి-లా (14454), స్థానిక DLSA (NALSA 15100), లేదా న్యాయవాదితో ప్రారంభ చర్చ కోసం మాత్రమే. ఇది న్యాయ సలహా కాదు.',
    },
    fallbackQuestions: [
      {
        id: 'te_amount',
        question: 'ఇందులో సుమారు ఎంత డబ్బు ఉంది?',
        options: ['డబ్బు లేదు / హక్కుల సమస్య', '₹50,000 లోపు', '₹50,000 నుండి ₹50 లక్షలు', '₹50 లక్షల పైన'],
      },
      {
        id: 'te_complained',
        question: 'బ్యాంక్, విక్రేత లేదా కార్యాలయంలో రాతపూర్వకంగా ఫిర్యాదు చేశారా?',
        options: ['అవును, 30+ రోజులు దాటింది', 'అవును, సరైన సమాధానం రాలేదు', 'లేదు, ఇంకా చేయలేదు'],
      },
      {
        id: 'te_when',
        question: 'ఈ సమస్య ఎప్పుడు జరిగింది?',
        options: ['కొన్ని రోజుల క్రితం', '1 నుండి 12 నెలల క్రితం', '1 నుండి 2 ఏళ్ల క్రితం', '2 ఏళ్ల క్రితం'],
      },
    ],
  },
  bn: {
    locale: 'bn-IN',
    translatingNote: 'অনুবাদ হচ্ছে...',
    exampleTexts: {
      'upi-refund':
        '৩৫ দিন আগে লিখিত অভিযোগ করার পরেও আমার ব্যাংক ₹18,500 অননুমোদিত UPI লেনদেনের রিফান্ড দিতে অস্বীকার করেছে।',
      'broken-laptop':
        'ব্যক্তিগত ব্যবহারের জন্য অনলাইনে অর্ডার করা ল্যাপটপের স্ক্রিন ভাঙা এসেছে। বিক্রেতা ও শপিং অ্যাপ আমার রিফান্ড ইমেইলের উত্তর দিচ্ছে না।',
      'frozen-account':
        'ভাড়াটে মাসিক ভাড়া পাঠানোর পরপরই সাইবার সেল আমার ব্যাংক অ্যাকাউন্ট ফ্রিজ করেছে। এখন কী করব তা নিয়ে জরুরি সাহায্য দরকার।',
    },
    caseSummary: {
      title: 'LAWCATION — কেস সারসংক্ষেপ',
      datePrepared: 'তারিখ',
      language: 'নির্বাচিত ভাষা',
      sectionStory: 'কী ঘটেছে (সংবেদনশীল নম্বর মুছে ফেলা হয়েছে)',
      notProvided: 'এখনো দেওয়া হয়নি।',
      sectionFacts: 'প্রদত্ত মূল তথ্য',
      sectionLegalAid: 'কেন আইনি সহায়তার পরামর্শ দেওয়া হচ্ছে',
      sectionForums: 'প্রাথমিক সূত্রের জন্য ফোরাম',
      bindingOrder: 'বাধ্যতামূলক আদেশ',
      nonBinding: 'অ-বাধ্যতামূলক মধ্যস্থতা',
      helpline: 'হেল্পলাইন',
      note: 'দ্রষ্টব্য: এটি টেলি-ল (14454), স্থানীয় DLSA (NALSA 15100), বা আইনজীবীর সাথে প্রাথমিক আলোচনার জন্য তৈরি। এটি আইনি পরামর্শ নয়।',
    },
    fallbackQuestions: [
      {
        id: 'bn_amount',
        question: 'এই সমস্যায় আনুমানিক কত টাকা জড়িত?',
        options: ['টাকা নয় / অধিকারের বিষয়', '₹50,000 এর কম', '₹50,000 থেকে ₹50 লক্ষ', '₹50 লক্ষের বেশি'],
      },
      {
        id: 'bn_complained',
        question: 'আপনি কি ইতিমধ্যে ব্যাংক, বিক্রেতা বা অফিসে লিখিত অভিযোগ করেছেন?',
        options: ['হ্যাঁ, ৩০+ দিন হয়ে গেছে', 'হ্যাঁ, সন্তোষজনক উত্তর পাইনি', 'না, এখনো করিনি'],
      },
      {
        id: 'bn_when',
        question: 'এই সমস্যাটি কবে ঘটেছিল?',
        options: ['গত কয়েক দিনে', '১ থেকে ১২ মাস আগে', '১ থেকে ২ বছর আগে', '২ বছরের বেশি আগে'],
      },
    ],
  },
  mr: {
    locale: 'mr-IN',
    translatingNote: 'भाषांतर होत आहे...',
    exampleTexts: {
      'upi-refund':
        '35 दिवसांपूर्वी लेखी तक्रार करूनही माझ्या बँकेने ₹18,500 च्या अनधिकृत UPI व्यवहाराचा परतावा नाकारला आहे.',
      'broken-laptop':
        'मी वैयक्तिक वापरासाठी ऑनलाइन लॅपटॉप मागवला होता आणि त्याची स्क्रीन तुटलेली आली. विक्रेता आणि अॅप माझ्या ईमेलकडे दुर्लक्ष करत आहेत.',
      'frozen-account':
        'माझ्या भाडेकरूने भाडे पाठवताच सायबर सेलने माझे बँक खाते फ्रीझ केले. पुढे काय करावे यासाठी तातडीची मदत हवी आहे.',
    },
    caseSummary: {
      title: 'LAWCATION — केस सारांश',
      datePrepared: 'तयार केल्याची तारीख',
      language: 'निवडलेली भाषा',
      sectionStory: 'काय घडले (संवेदनशील नंबर काढले)',
      notProvided: 'अजून दिलेले नाही.',
      sectionFacts: 'सांगितलेले मुख्य मुद्दे',
      sectionLegalAid: 'कायदेशीर मदतीचा सल्ला का दिला आहे',
      sectionForums: 'प्राथमिक संदर्भासाठी मंच',
      bindingOrder: 'बंधनकारक आदेश',
      nonBinding: 'सल्लागार मध्यस्थी',
      helpline: 'हेल्पलाइन',
      note: 'टीप: हा सारांश टेली-लॉ (14454), स्थानिक DLSA (NALSA 15100), किंवा नोंदणीकृत वकिलाशी सुरुवातीच्या चर्चेसाठी आहे. हा कायदेशीर सल्ला नाही.',
    },
    fallbackQuestions: [
      {
        id: 'mr_amount',
        question: 'या प्रकरणात अंदाजे किती रक्कम गुंतली आहे?',
        options: ['रक्कम नाही / हक्काचा विषय', '₹50,000 पेक्षा कमी', '₹50,000 ते ₹50 लाख', '₹50 लाखांपेक्षा जास्त'],
      },
      {
        id: 'mr_complained',
        question: 'तुम्ही बँक, विक्रेता किंवा कार्यालयाकडे लेखी तक्रार केली आहे का?',
        options: ['होय, 30+ दिवस झाले', 'होय, समाधानकारक उत्तर नाही', 'नाही, अजून नाही'],
      },
      {
        id: 'mr_when',
        question: 'ही समस्या केव्हा घडली?',
        options: ['गेल्या काही दिवसांत', '1 ते 12 महिन्यांपूर्वी', '1 ते 2 वर्षांपूर्वी', '2 वर्षांपेक्षा अधिक'],
      },
    ],
  },
  gu: {
    locale: 'gu-IN',
    translatingNote: 'અનુવાદ થાય છે...',
    exampleTexts: {
      'upi-refund':
        '35 દિવસ પહેલાં લેખિત ફરિયાદ કરી હોવા છતાં મારી બેંકે ₹18,500 ના અનધિકૃત UPI વ્યવહારનું રિફંડ આપવાની ના પાડી છે.',
      'broken-laptop':
        'મેં અંગત વપરાશ માટે ઓનલાઈન લેપટોપ મંગાવ્યો હતો અને તેની સ્ક્રીન તૂટેલી આવી. વિક્રેતા અને એપ મારા રિફંડ ઈમેલનો જવાબ આપતા નથી.',
      'frozen-account':
        'મારા ભાડૂઆતે ભાડું મોકલ્યા પછી તરત જ સાયબર સેલે મારું બેંક ખાતું ફ્રીઝ કરી દીધું. આગળ શું કરવું તે માટે તાત્કાલિક મદદ જોઈએ છે.',
    },
    caseSummary: {
      title: 'LAWCATION — કેસ સારાંશ',
      datePrepared: 'તારીખ',
      language: 'પસંદ કરેલી ભાષા',
      sectionStory: 'શું થયું (સંવેદનશીલ નંબરો દૂર કરેલા)',
      notProvided: 'હજી આપવામાં આવ્યું નથી.',
      sectionFacts: 'આપેલી મુખ્ય વિગતો',
      sectionLegalAid: 'કાનૂની સહાયની સલાહ કેમ અપાઈ છે',
      sectionForums: 'પ્રાથમિક સંદર્ભ માટે મંચો',
      bindingOrder: 'બંધનકર્તા આદેશ',
      nonBinding: 'મધ્યસ્થતા સહાય',
      helpline: 'હેલ્પલાઇન',
      note: 'નોંધ: આ સારાંશ ટેલી-લૉ (14454), સ્થાનિક DLSA (NALSA 15100), અથવા વકીલ સાથે પ્રારંભિક ચર્ચા માટે છે. આ કાનૂની સલાહ નથી.',
    },
    fallbackQuestions: [
      {
        id: 'gu_amount',
        question: 'આ મામલે અંદાજે કેટલી રકમ સામેલ છે?',
        options: ['રકમ નથી / અધિકારનો પ્રશ્ન', '₹50,000 થી ઓછી', '₹50,000 થી ₹50 લાખ', '₹50 લાખથી વધુ'],
      },
      {
        id: 'gu_complained',
        question: 'શું તમે બેંક, વિક્રેતા કે ઓફિસને લેખિત ફરિયાદ કરી છે?',
        options: ['હા, 30+ દિવસ થઈ ગયા', 'હા, સંતોષકારક જવાબ નથી', 'ના, હજી નથી'],
      },
      {
        id: 'gu_when',
        question: 'આ સમસ્યા ક્યારે બની હતી?',
        options: ['છેલ્લા થોડા દિવસોમાં', '1 થી 12 મહિના પહેલાં', '1 થી 2 વર્ષ પહેલાં', '2 વર્ષથી વધુ પહેલાં'],
      },
    ],
  },
  kn: {
    locale: 'kn-IN',
    translatingNote: 'ಅನುವಾದಿಸಲಾಗುತ್ತಿದೆ...',
    exampleTexts: {
      'upi-refund':
        '35 ದಿನಗಳ ಹಿಂದೆಯೇ ಲಿಖಿತ ದೂರು ನೀಡಿದ್ದರೂ, ನನ್ನ ಬ್ಯಾಂಕ್ ₹18,500 ಅನಧಿಕೃತ UPI ವಹಿವಾಟಿನ ಮರುಪಾವತಿಯನ್ನು ನಿರಾಕರಿಸಿದೆ.',
      'broken-laptop':
        'ನಾನು ವೈಯಕ್ತಿಕ ಬಳಕೆಗಾಗಿ ಆನ್‌ಲೈನ್‌ನಲ್ಲಿ ಲ್ಯಾಪ್‌ಟಾಪ್ ಆರ್ಡರ್ ಮಾಡಿದ್ದೆ, ಆದರೆ ಅದರ ಸ್ಕ್ರೀನ್ ಒಡೆದು ಬಂದಿದೆ. ಮಾರಾಟಗಾರರು ಮತ್ತು ಆ್ಯಪ್ ನನ್ನ ಇಮೇಲ್‌ಗಳಿಗೆ ಉತ್ತರಿಸುತ್ತಿಲ್ಲ.',
      'frozen-account':
        'ನನ್ನ ಬಾಡಿಗೆದಾರರು ಮಾಸಿಕ ಬಾಡಿಗೆ ಕಳುಹಿಸಿದ ತಕ್ಷಣವೇ ಸೈಬರ್ ಸೆಲ್ ನನ್ನ ಬ್ಯಾಂಕ್ ಖಾತೆಯನ್ನು ಫ್ರೀಜ್ ಮಾಡಿದೆ. ಮುಂದೆ ಏನು ಮಾಡಬೇಕೆಂದು ತುರ್ತು ಸಹಾಯ ಬೇಕಾಗಿದೆ.',
    },
    caseSummary: {
      title: 'LAWCATION — ಪ್ರಕರಣದ ಸಾರಾಂಶ',
      datePrepared: 'ದಿನಾಂಕ',
      language: 'ಆಯ್ಕೆ ಮಾಡಿದ ಭಾಷೆ',
      sectionStory: 'ಏನಾಯಿತು (ಸೂಕ್ಷ್ಮ ಸಂಖ್ಯೆಗಳನ್ನು ತೆಗೆದುಹಾಕಲಾಗಿದೆ)',
      notProvided: 'ಇನ್ನೂ ನೀಡಿಲ್ಲ.',
      sectionFacts: 'ಹಂಚಿಕೊಂಡ ಪ್ರಮುಖ ವಿವರಗಳು',
      sectionLegalAid: 'ಕಾನೂನು ನೆರವು ಏಕೆ ಶಿಫಾರಸು ಮಾಡಲಾಗಿದೆ',
      sectionForums: 'ಪ್ರಾಥಮಿಕ ಉಲ್ಲೇಖಕ್ಕಾಗಿ ವೇದಿಕೆಗಳು',
      bindingOrder: 'ಬದ್ಧ ಆದೇಶ',
      nonBinding: 'ಮಧ್ಯಸ್ಥಿಕೆ ನೆರವು',
      helpline: 'ಸಹಾಯವಾಣಿ',
      note: 'ಸೂಚನೆ: ಇದು ಟೆಲಿ-ಲಾ (14454), ಸ್ಥಳೀಯ DLSA (NALSA 15100), ಅಥವಾ ನೋಂದಾಯಿತ ವಕೀಲರೊಂದಿಗೆ ಪ್ರಾಥಮಿಕ ಚರ್ಚೆಗಾಗಿ ಸಿದ್ಧಪಡಿಸಲಾಗಿದೆ. ಇದು ಕಾನೂನು ಸಲಹೆ ಅಲ್ಲ.',
    },
    fallbackQuestions: [
      {
        id: 'kn_amount',
        question: 'ಈ ವಿಷಯದಲ್ಲಿ ಸುಮಾರು ಎಷ್ಟು ಹಣ ಒಳಗೊಂಡಿದೆ?',
        options: ['ಹಣವಿಲ್ಲ / ಹಕ್ಕಿನ ವಿಷಯ', '₹50,000 ಒಳಗೆ', '₹50,000 ರಿಂದ ₹50 ಲಕ್ಷ', '₹50 ಲಕ್ಷಕ್ಕಿಂತ ಹೆಚ್ಚು'],
      },
      {
        id: 'kn_complained',
        question: 'ನೀವು ಈಗಾಗಲೇ ಬ್ಯಾಂಕ್, ಮಾರಾಟಗಾರರು ಅಥವಾ ಕಚೇರಿಗೆ ಲಿಖಿತ ದೂರು ನೀಡಿದ್ದೀರಾ?',
        options: ['ಹೌದು, 30+ ದಿನಗಳು ಕಳೆದಿವೆ', 'ಹೌದು, ತೃಪ್ತಿಕರ ಉತ್ತರ ಬಂದಿಲ್ಲ', 'ಇಲ್ಲ, ಇನ್ನೂ ನೀಡಿಲ್ಲ'],
      },
      {
        id: 'kn_when',
        question: 'ಈ ಸಮಸ್ಯೆ ಯಾವಾಗ ಸಂಭವಿಸಿದೆ?',
        options: ['ಕಳೆದ ಕೆಲವು ದಿನಗಳಲ್ಲಿ', '1 ರಿಂದ 12 ತಿಂಗಳ ಹಿಂದೆ', '1 ರಿಂದ 2 ವರ್ಷಗಳ ಹಿಂದೆ', '2 ವರ್ಷಗಳಿಗಿಂತ ಹೆಚ್ಚು ಹಿಂದೆ'],
      },
    ],
  },
  ml: {
    locale: 'ml-IN',
    translatingNote: 'വിവർത്തനം ചെയ്യുന്നു...',
    exampleTexts: {
      'upi-refund':
        '35 ദിവസം മുമ്പ് രേഖാമൂലം പരാതി നൽകിയിട്ടും ₹18,500 അനധികൃത UPI ഇടപാടിന്റെ റീഫണ്ട് ബാങ്ക് നിരസിച്ചു.',
      'broken-laptop':
        'വ്യക്തിഗത ആവശ്യത്തിന് ഓൺലൈനിൽ ഓർഡർ ചെയ്ത ലാപ്‌ടോപ്പിന്റെ സ്ക്രീൻ തകർന്ന നിലയിലാണ് ലഭിച്ചത്. വിൽപ്പനക്കാരും ആപ്പും എന്റെ ഇമെയിലുകൾ അവഗണിക്കുന്നു.',
      'frozen-account':
        'വാടകക്കാരൻ വാടക അയച്ചതിന് തൊട്ടുപിന്നാലെ സൈബർ സെൽ എന്റെ ബാങ്ക് അക്കൗണ്ട് ഫ്രീസ് ചെയ്തു. അടുത്തതായി എന്തുചെയ്യണമെന്ന് അടിയന്തര സഹായം വേണം.',
    },
    caseSummary: {
      title: 'LAWCATION — കേസ് സംഗ്രഹം',
      datePrepared: 'തീയതി',
      language: 'തിരഞ്ഞെടുത്ത ഭാഷ',
      sectionStory: 'എന്ത് സംഭവിച്ചു (സ്വകാര്യ നമ്പറുകൾ നീക്കം ചെയ്തു)',
      notProvided: 'ഇതുവരെ നൽകിയിട്ടില്ല.',
      sectionFacts: 'പങ്കുവെച്ച പ്രധാന വിവരങ്ങൾ',
      sectionLegalAid: 'നിയമ സഹായം ശുപാർശ ചെയ്യാനുള്ള കാരണം',
      sectionForums: 'പ്രാരംഭ റഫറൻസിനുള്ള വേദികൾ',
      bindingOrder: 'ബാധ്യതയുള്ള ഉത്തരവ്',
      nonBinding: 'മധ്യസ്ഥത സഹായം',
      helpline: 'ഹെൽപ്പ്‌ലൈൻ',
      note: 'കുറിപ്പ്: ഇത് ടെലി-ലോ (14454), പ്രാദേശിക DLSA (NALSA 15100), അല്ലെങ്കിൽ അഭിഭാഷകനുമായി സംസാരിക്കാനുള്ള സംഗ്രഹമാണ്. ഇത് നിയമ ഉപദേശമല്ല.',
    },
    fallbackQuestions: [
      {
        id: 'ml_amount',
        question: 'ഈ പ്രശ്നത്തിൽ ഏകദേശം എത്ര തുക ഉൾപ്പെട്ടിരിക്കുന്നു?',
        options: ['പണമില്ല / അവകാശ പ്രശ്നം', '₹50,000-ന് താഴെ', '₹50,000 മുതൽ ₹50 ലക്ഷം വരെ', '₹50 ലക്ഷത്തിന് മുകളിൽ'],
      },
      {
        id: 'ml_complained',
        question: 'ബാങ്കിനോടോ വിൽപ്പനക്കാരനോടോ ഓഫീസിനോടോ രേഖാമൂലം പരാതി നൽകിയിട്ടുണ്ടോ?',
        options: ['അതെ, 30+ ദിവസം കഴിഞ്ഞു', 'അതെ, തൃപ്തികരമായ മറുപടിയില്ല', 'ഇല്ല, ഇതുവരെയില്ല'],
      },
      {
        id: 'ml_when',
        question: 'ഈ പ്രശ്നം എപ്പോഴാണ് സംഭവിച്ചത്?',
        options: ['കഴിഞ്ഞ കുറച്ച് ദിവസങ്ങളിൽ', '1 മുതൽ 12 മാസം മുമ്പ്', '1 മുതൽ 2 വർഷം മുമ്പ്', '2 വർഷത്തിലധികം മുമ്പ്'],
      },
    ],
  },
};

export function getExtraLocaleStrings(code: SupportedLanguageCode): ExtraLocaleStrings {
  return EXTRA_LOCALE_STRINGS[code] ?? EXTRA_LOCALE_STRINGS.en;
}
