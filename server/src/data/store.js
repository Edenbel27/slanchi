// In-memory data store for Slanchi (synthetic demonstration data — SRS NFR-9.1)

const users = [];

function pickLang(obj, lang) {
  if (!obj || typeof obj !== 'object') return obj;
  if ('en' in obj) return obj[lang] || obj.en;
  return obj;
}

const learnTopics = [
  {
    topicId: 'topic_001',
    title: {
      en: 'GBV Basics',
      am: 'የጾታ-ተኮር ጥቃት መሰረታዊ',
      so: 'Aasaaska Xadgudubka Jinsiga',
      om: 'Bu’uura GBV',
    },
    description: {
      en: 'Understand what gender-based violence is and what forms it can take.',
      am: 'ጾታ-ተኮር ጥቃት ምን እንደሆነ እና ምን ዓይነት መልኮች እንዳሉት ይረዱ።',
      so: 'Faham waxa uu yahay xadgudubka ku salaysan jinsiga iyo noocyadiisa.',
      om: 'Miidhaan saala irratti hundaa’e maal akka ta’ee fi bifa kamiin akka mul’atu hubadhu.',
    },
    icon: '📚',
    lessonCount: 3,
    order: 1,
  },
  {
    topicId: 'topic_002',
    title: {
      en: 'Healthy Relationships',
      am: 'ጤናማ ግንኙነቶች',
      so: 'Xiriirrada Caafimaadka Qaba',
      om: 'Hidhata Fayyaalessa',
    },
    description: {
      en: 'Learn what respect, trust, and care look like in a healthy relationship.',
      am: 'በጤናማ ግንኙነት ውስጥ ክብር፣ እምነት እና እንክብካቤ ምን እንደሚመስሉ ይማሩ።',
      so: 'Baro sida ixtiraamka, kalsoonida, iyo daryeelku uga muuqdaan xiriir wanaagsan.',
      om: 'Kabajni, amanamummaa fi kunuunsi hidhata fayyaalessa keessatti maal akka fakkaatan baradhu.',
    },
    icon: '💜',
    lessonCount: 2,
    order: 2,
  },
  {
    topicId: 'topic_003',
    title: {
      en: 'Boundaries & Consent',
      am: 'ወሰኖች እና ፈቃድ',
      so: 'Xuduudaha & Ogolaanshaha',
      om: 'Daangaa fi Hayyama',
    },
    description: {
      en: 'Understand personal boundaries and what consent really means.',
      am: 'የግል ወሰኖችን እና ፈቃድ በእውነት ምን ማለት እንደሆነ ይረዱ።',
      so: 'Faham xuduudaha shakhsi ahaaneed iyo macnaha dhabta ah ee ogolaanshaha.',
      om: 'Daangaa dhuunfaa fi hiikni dhugaa hayyamaa maal akka ta’e hubadhu.',
    },
    icon: '🛡️',
    lessonCount: 2,
    order: 3,
  },
  {
    topicId: 'topic_004',
    title: {
      en: 'Mental Health',
      am: 'የአዕምሮ ጤና',
      so: 'Caafimaadka Maskaxda',
      om: 'Fayyaa Sammuu',
    },
    description: {
      en: 'Learn how GBV affects mental health and how to seek support.',
      am: 'ጥቃት በአዕምሮ ጤና ላይ የሚያደርሰውን ተጽእኖ እና ድጋፍ እንዴት ማግኘት እንደሚቻል ይወቁ።',
      so: 'Baro sida xadgudubku u saameeyo caafimaadka maskaxda iyo sida loo raadsado taageero.',
      om: 'GBV fayyaa sammuu akkamitti akka miidhuu fi gargaarsa akkamitti akka argattu baradhu.',
    },
    icon: '🧠',
    lessonCount: 1,
    order: 4,
  },
  {
    topicId: 'topic_005',
    title: {
      en: 'Self-Care & Rights',
      am: 'ራስን መንከባከብ እና መብቶች',
      so: 'Is-Daryeelka & Xuquuqda',
      om: 'Of-Kunuunsuu fi Mirga',
    },
    description: {
      en: 'Simple ways to care for yourself and know your basic rights.',
      am: 'ራስሽን የምትንከባከቢባቸው ቀላል መንገዶች እና መሰረታዊ መብቶችሽ።',
      so: 'Habab fudud oo aad naftaada ku daryeesho kuna ogaato xuquuqdaada.',
      om: 'Karaalee salphaa ittiin of kunuunsituu fi mirga kee bu’uuraa itti beektu.',
    },
    icon: '🌸',
    lessonCount: 1,
    order: 5,
  },
];

const lessons = [
  {
    lessonId: 'lesson_001',
    topicId: 'topic_001',
    order: 1,
    title: {
      en: 'What is GBV?',
      am: 'ጾታ-ተኮር ጥቃት (GBV) ምንድነው?',
      so: 'Waa maxay Xadgudubka Jinsiga (GBV)?',
      om: 'GBV Maalii dha?',
    },
    content: {
      en: 'Gender-based violence (GBV) refers to harmful acts directed at a person based on their gender. It includes physical, sexual, emotional, and economic abuse. GBV can happen in any relationship — between partners, family members, or strangers. It is never the fault of the person experiencing it.',
      am: 'ጾታ-ተኮር ጥቃት (GBV) በአንድ ሰው ላይ በጾታው ምክንያት የሚፈጸም ማንኛውም ጎጂ ድርጊት ነው። አካላዊ፣ ወሲባዊ፣ ስሜታዊ እና ኢኮኖሚያዊ ጥቃቶችን ያካትታል። በትዳር አጋሮች፣ በቤተሰብ አባላት ወይም በማይታወቁ ሰዎች መካከል ሊከሰት ይችላል። ጥቃቱ የደረሰበት ሰው በፍጹም ጥፋተኛ አይደለም።',
      so: 'Xadgudubka ku salaysan jinsiga (GBV) waxaa loola jeedaa falalka waxyeelada leh ee qofka lagula kaco sababtoo ah jinsigiisa. Waxaa ka mid ah xadgudub jireed, mid galmo, mid shucuureed, iyo mid dhaqaale. Weligaa adigu khalad ma lihid.',
      om: 'Miidhaan saala irratti hundaa’e (GBV) gocha miidhaa nama irratti saala isaatiin walqabatee raawwatamuu dha. Miidhaa qaamaa, saalaa, miiraa fi dinagdee dabalata. Kun gonkumaa balleessaa nama miidhaan irra gahee miti.',
    },
    scenarios: [
      {
        scenarioId: 'scen_001',
        prompt: {
          en: 'Your partner constantly criticises the way you dress and tells you that you are embarrassing them in public. This is:',
          am: 'አጋርሽ አለባበስሽን ያለማቋረጥ ይነቅፋል እንዲሁም በሰው ፊት እንደምታሳፍሪው ይነግርሻል። ይህ፡',
          so: 'Lammaanahaagu wuxuu joogto u dhaleeceeyaa sida aad u labisato, wuxuuna kuu sheegaa inaad ceebeyso dadka hortooda. Tani waa:',
          om: 'Hiriyaan kee yeroo hunda akkaataa uffannaa keetii qeeqa, namoota duratti akka isa qaanesitu sitti hima. Kun:',
        },
        options: [
          {
            optionId: 'opt_a',
            text: {
              en: 'Normal — partners should give each other feedback',
              am: 'የተለመደ ነው — አጋሮች አስተያየት መሰጣጠት አለባቸው',
              so: 'Caadi — lammaanuhu waa inay is siiyaan talo',
              om: 'Baramaa dha — hiriyaan wal qeequu qaba',
            },
          },
          {
            optionId: 'opt_b',
            text: {
              en: 'Emotional abuse — controlling behaviour and put-downs are harmful',
              am: 'ስሜታዊ ጥቃት — የመቆጣጠር ባህሪ እና ማዋረድ ጎጂ ናቸው',
              so: 'Xadgudub shucuureed — xakamaynta iyo bahdilku waa waxyeelo',
              om: 'Miidhaa miiraa — to’annaa fi salphisuun miidhaa qaba',
            },
          },
          {
            optionId: 'opt_c',
            text: {
              en: 'Only a problem if it happens every day',
              am: 'በየቀኑ ከተከሰተ ብቻ ነው ችግር የሚሆነው',
              so: 'Kaliya waa dhibaato haddii ay maalin walba dhacdo',
              om: 'Guyyaa guyyaan yoo ta’e qofa rakkoodha',
            },
          },
        ],
        correctOptionId: 'opt_b',
        explanation: {
          en: 'Constant criticism about your appearance or behaviour is a form of emotional abuse. It lowers your confidence and increases control. Everyone deserves to feel respected in their relationship.',
          am: 'ስለ አለባበስሽ ወይም ባህሪሽ ያለማቋረጥ መነቀፍ የስሜታዊ ጥቃት አይነት ነው። በራስ መተማመንሽን ይቀንሳል እና ቁጥጥርን ይጨምራል። ሁሉም ሰው በግንኙነቱ ውስጥ ክብር ይገባዋል።',
          so: 'Dhaleeceynta joogtada ah ee muuqaalkaaga ama dhaqankaaga waa nooc ka mid ah xadgudubka shucuureed. Qof kastaa wuxuu mudan yahay ixtiraam.',
          om: 'Yeroo hunda haala uffannaa ykn amala keetii qeequun gosa miidhaa miiraati. Namni hundi hidhata isaa keessatti kabaja argachuu qaba.',
        },
        supportiveNote: {
          en: 'Recognising what hurts you has a name takes courage. You are not alone, and it is not your fault.',
          am: 'የሚጎዳሽን ነገር ስም እንዳለው መገንዘብ ድፍረት ይጠይቃል። ብቻሽን አይደለሽም፣ ጥፋትሽም አይደለም።',
          so: 'Inaad aqoonsato waxa ku dhaawacaya waxay u baahan tahay geesinimo. Keli ma tihid, khaladkaagana ma aha.',
          om: 'Wanti si miidhu maqaa akka qabu hubachuun onnee gaafata. Kophaa miti, balleessaa kees miti.',
        },
      },
    ],
    relatedLessons: ['lesson_002'],
  },
  {
    lessonId: 'lesson_002',
    topicId: 'topic_001',
    order: 2,
    title: {
      en: '5 Signs of an Unhealthy Relationship',
      am: 'ጤናማ ያልሆነ ግንኙነት 5 ምልክቶች',
      so: '5 Calaamadood oo Xiriir Aan Caafimaad Qabin',
      om: 'Mallattoolee 5 Hidhata Fayyaalessa Hin Taane',
    },
    content: {
      en: 'Unhealthy relationships can be hard to see when you are inside them. Warning signs include: controlling behaviour (monitoring your phone, money, or movements), jealousy framed as love, isolation from friends and family, emotional put-downs, and making you feel responsible for their actions.',
      am: 'ጤናማ ያልሆኑ ግንኙነቶችን በውስጣቸው ስትሆኚ ለማየት አስቸጋሪ ሊሆን ይችላል። የማስጠንቀቂያ ምልክቶች፡ ስልክሽን፣ ገንዘብሽን ወይም እንቅስቃሴሽን መቆጣጠር፣ ቅናትን እንደ ፍቅር ማቅረብ፣ ከጓደኞችና ከቤተሰብ ማራቅ፣ ስሜታዊ ስድብ እና ለድርጊታቸው ተጠያቂ ማድረግ ናቸው።',
      so: 'Xiriirrada aan caafimaadka qabin way adag tahay in la arko markaad ku dhex jirto. Calaamadaha waxaa ka mid ah: xakamaynta taleefankaaga ama lacagtaada, masayr loo ekeysiiyo jacayl, ka go’doominta qoyska, iyo bahdil.',
      om: 'Hidhata fayyaalessa hin taane keessa yeroo jirtu arguun ulfaataa ta’uu danda’a. Mallattooleen akeekkachiisaa: bilbila ykn maallaqa kee to’achuu, hinaaffaa akka jaalalaatti dhiyeessuu, maatii fi hiriyoota irraa si adda baasuu dha.',
    },
    scenarios: [
      {
        scenarioId: 'scen_002',
        prompt: {
          en: 'Your partner says they check your phone "because they love you and are worried." This is:',
          am: 'አጋርሽ ስልክሽን የሚፈትሸው "ስለሚወድሽ እና ስለሚጨነቅ" እንደሆነ ይናገራል። ይህ፡',
          so: 'Lammaanahaagu wuxuu yiraahdaa taleefankaaga ayuu baaraa "sababtoo ah wuu ku jecel yahay". Tani waa:',
          om: 'Hiriyaan kee "waan si jaalladhuufan yaadda’ee" bilbila kee ilaala jedha. Kun:',
        },
        options: [
          {
            optionId: 'opt_a',
            text: { en: 'A sign they care deeply about you', am: 'በጣም እንደሚያስብልሽ የሚያሳይ ምልክት', so: 'Calaamad muujinaysa daryeel qoto dheer', om: 'Mallattoo baay’ee siif yaaduu' },
          },
          {
            optionId: 'opt_b',
            text: { en: 'Controlling behaviour — love does not require surveillance', am: 'የመቆጣጠር ባህሪ — ፍቅር ክትትልን አይፈልግም', so: 'Dhaqan xakamayn ah — jacaylku uma baahna basaasnimo', om: 'Amala to’annaa — jaalalli basaasuu hin gaafatu' },
          },
          {
            optionId: 'opt_c',
            text: { en: 'Fine as long as you can check their phone too', am: 'አንቺም የእሱን ስልክ ማየት ከቻልሽ ችግር የለም', so: 'Waa caadi haddii adiguna aad baari karto kiisa', om: 'Atis kan isaa yoo ilaalte rakkoo hin qabu' },
          },
        ],
        correctOptionId: 'opt_b',
        explanation: {
          en: 'Checking a partner\'s phone without free consent is a form of control, not love. Healthy relationships are built on trust, not surveillance.',
          am: 'ያለ ነፃ ፈቃድ የአጋርን ስልክ መፈተሽ የመቆጣጠር ባህሪ እንጂ ፍቅር አይደለም። ጤናማ ግንኙነቶች በመተማመን ላይ ይገነባሉ።',
          so: 'Baaritaanka taleefanka lammaanaha ogolaansho la’aan waa xakamayn, ma aha jacayl.',
          om: 'Hayyama malee bilbila hiriyaa sakatta’uun to’annaa dha malee jaalala miti.',
        },
        supportiveNote: {
          en: 'It is okay if you did not see this clearly before — unhealthy patterns are often disguised as care.',
          am: 'ይህን ከዚህ በፊት በግልጽ ባታዪውም ችግር የለውም — የመቆጣጠር ባህሪያት ብዙ ጊዜ እንደ እንክብካቤ ይመስላሉ።',
          so: 'Waa caadi haddii aadan hore u arag — dhaqammada xakamaynta inta badan waxaa lagu qariyaa daryeel.',
          om: 'Kana dura ifatti yoo arguu baatte rakkoo hin qabu — amalli to’annaa yeroo baay’ee akka kunuunsaatti dhokata.',
        },
      },
    ],
    relatedLessons: ['lesson_001', 'lesson_003'],
  },
  {
    lessonId: 'lesson_003',
    topicId: 'topic_001',
    order: 3,
    title: {
      en: 'You Are Not Alone',
      am: 'ብቻሽን አይደለሽም',
      so: 'Keli Ma Tihid',
      om: 'Kophaa Miti',
    },
    content: {
      en: 'Many women and girls experience GBV and feel isolated or ashamed. These feelings are a result of the abuse, not a reflection of your worth. Support exists. Talking to a trusted person — a friend, family member, counsellor, or support service — is a brave and important step.',
      am: 'ብዙ ሴቶች እና ልጃገረዶች ጥቃት ሲደርስባቸው ብቸኝነት ወይም እፍረት ይሰማቸዋል። እነዚህ ስሜቶች የጥቃቱ ውጤት እንጂ የዋጋሽ መለኪያ አይደሉም። ድጋፍ አለ።',
      so: 'Dumar iyo gabdho badan ayaa la kulma xadgudub waxayna dareemaan go’doon. Dareenkaasi waa natiijada xadgudubka, ma aha qiimahaaga. Taageero way jirtaa.',
      om: 'Dubartootaa fi shamarran hedduun GBV irra gahee kophaa fi qaaniin itti dhagahama. Miirri kun bu’aa miidhaa sanaati malee gatii kee miti. Gargaarsi ni jira.',
    },
    scenarios: [],
    relatedLessons: ['lesson_004'],
  },
  {
    lessonId: 'lesson_004',
    topicId: 'topic_002',
    order: 1,
    title: {
      en: 'What Does a Healthy Relationship Look Like?',
      am: 'ጤናማ ግንኙነት ምን ይመስላል?',
      so: 'Sidee u Muuqdaa Xiriir Caafimaad Qaba?',
      om: 'Hidhatni Fayyaalessi Maal Fakkaata?',
    },
    content: {
      en: 'Healthy relationships are built on mutual respect, trust, honesty, and support. Both people feel safe to express their feelings, make decisions together, and keep their own friendships and space.',
      am: 'ጤናማ ግንኙነቶች በጋራ መከባበር፣ እምነት፣ ታማኝነት እና ድጋፍ ላይ ይገነባሉ። ሁለቱም ሰዎች ስሜታቸውን ለመግለጽ ደህንነት ይሰማቸዋል።',
      so: 'Xiriirrada caafimaadka qaba waxay ku dhisan yihiin ixtiraam, kalsooni, daacadnimo, iyo taageero.',
      om: 'Hidhatni fayyaalessi kabaja walii, amanamummaa, dhugaa fi deeggarsa irratti ijaarama.',
    },
    scenarios: [
      {
        scenarioId: 'scen_003',
        prompt: {
          en: 'In a healthy relationship, disagreements are:',
          am: 'በጤናማ ግንኙነት ውስጥ አለመግባባቶች፡',
          so: 'Xiriir caafimaad qaba dhexdiisa, khilaafyadu waa:',
          om: 'Hidhata fayyaalessa keessatti wal-dhabdeen:',
        },
        options: [
          { optionId: 'opt_a', text: { en: 'A sign the relationship is failing', am: 'ግንኙነቱ እየወደቀ መሆኑን የሚያሳይ ምልክት', so: 'Calaamad muujinaysa burburka xiriirka', om: 'Mallattoo hidhatichi diigamuu' } },
          { optionId: 'opt_b', text: { en: 'Normal — both people feel safe to speak and are heard without fear', am: 'የተለመደ — ሁለቱም ያለ ፍርሃት መናገር እና መደመጥ ይችላሉ', so: 'Caadi — labaduba waxay dareemaan nabad si ay u hadlaan', om: 'Baramaa — lachuu sodaa malee dubbachuu fi dhaggeeffatamuu danda’u' } },
          { optionId: 'opt_c', text: { en: 'Always the fault of the quieter person', am: 'ሁልጊዜ የዝምተኛው ሰው ጥፋት', so: 'Had iyo jeer khaladka qofka aamusan', om: 'Yeroo hunda balleessaa nama callisuu' } },
        ],
        correctOptionId: 'opt_b',
        explanation: {
          en: 'Disagreements are normal in any relationship. What matters is that both people feel safe to share their feelings without fear of anger or retaliation.',
          am: 'አለመግባባቶች በማንኛውም ግንኙነት ውስጥ የተለመዱ ናቸው። ዋናው ነገር ሁለቱም ያለ ፍርሃት ስሜታቸውን ማካፈል መቻላቸው ነው።',
          so: 'Khilaafyadu waa caadi. Waxa muhiimka ah waa in labada qofba ay dareemaan ammaan.',
          om: 'Wal-dhabdeen hidhata kamiyyuu keessatti ni mudata. Wanti barbaachisaan sodaa malee wal dhaggeeffachuu dha.',
        },
        supportiveNote: {
          en: 'You deserve a relationship where your voice is heard and respected.',
          am: 'ድምጽሽ የሚሰማበት እና የሚከበርበት ግንኙነት ይገባሻል።',
          so: 'Waxaad mudan tahay xiriir codkaaga la maqlo lana ixtiraamo.',
          om: 'Hidhata sagaleen kee itti dhagahamuu fi kabajamu siif mala.',
        },
      },
    ],
    relatedLessons: ['lesson_005'],
  },
  {
    lessonId: 'lesson_005',
    topicId: 'topic_003',
    order: 1,
    title: {
      en: 'Understanding Consent & Boundaries',
      am: 'ፈቃድ እና ወሰኖችን መረዳት',
      so: 'Fahamka Ogolaanshaha & Xuduudaha',
      om: 'Hayyamaa fi Daangaa Hubachuu',
    },
    content: {
      en: 'Consent means freely and clearly agreeing to something without pressure, manipulation, or fear. Consent can be withdrawn at any time. Silence or not saying no is not consent. Past consent does not mean future consent.',
      am: 'ፈቃድ ማለት ያለ ጫና፣ ማታለል ወይም ፍርሃት በነፃነት እና በግልጽ መስማማት ነው። ፈቃድ በማንኛውም ጊዜ ሊነሳ ይችላል። ዝምታ ፈቃድ አይደለም።',
      so: 'Ogolaanshuhu wuxuu la macno yahay in si xor ah oo cad loo ogolaado cadaadis iyo cabsi la’aan. Waqtiga aad doonto ayaad ka noqon kartaa.',
      om: 'Hayyamni dhiibbaa, gowwoomsaa ykn sodaa malee bilisaan walii galuu dha. Yeroo kamiyyuu deebifamuu ni danda’a.',
    },
    scenarios: [
      {
        scenarioId: 'scen_004',
        prompt: {
          en: 'Someone agrees to something because they are afraid of their partner\'s reaction if they say no. This is:',
          am: 'አንድ ሰው "አይ" ቢል አጋሩ የሚያሳየውን ቁጣ ስለሚፈራ ከተስማማ፣ ይህ፡',
          so: 'Qof baa wax ogolaaday sababtoo ah wuu ka baqayaa falcelinta lammaanaha haddii uu maya yiraahdo. Tani waa:',
          om: 'Namni tokko yoo lakkii jedhe dheekkamsa hiriyaa waan sodaatuuf yoo walii gale, kun:',
        },
        options: [
          { optionId: 'opt_a', text: { en: 'Valid consent — they did agree', am: 'ትክክለኛ ፈቃድ — ተስማምተዋል', so: 'Ogolaansho sax ah', om: 'Hayyama sirrii' } },
          { optionId: 'opt_b', text: { en: 'Not consent — agreement under fear or pressure is not freely given', am: 'ፈቃድ አይደለም — በፍርሃት ወይም በጫና የተሰጠ ስምምነት ነፃ አይደለም', so: 'Ma aha ogolaansho — cabsi ama cadaadis hoostiis laguma bixiyo', om: 'Hayyama miti — waliigalteen sodaa ykn dhiibbaa jala jiru bilisa miti' } },
          { optionId: 'opt_c', text: { en: 'Depends on how long they have been together', am: 'አብረው በቆዩበት ጊዜ ላይ ይወሰናል', so: 'Waxay ku xiran tahay muddada ay wada joogeen', om: 'Yeroo waliin turan irratti hundaa’a' } },
        ],
        correctOptionId: 'opt_b',
        explanation: {
          en: 'Consent must be freely given without fear, pressure, or guilt. If someone feels unsafe to say no, it is not genuine consent.',
          am: 'ፈቃድ ያለ ፍርሃት እና ጫና በነፃነት መሰጠት አለበት። "አይ" ለማለት ደህንነት ካልተሰማ፣ ትክክለኛ ፈቃድ አይደለም።',
          so: 'Ogolaanshuhu waa inuu ahaadaa mid xor ah oo cabsi la’aan ah.',
          om: 'Hayyamni sodaa fi dhiibbaa malee bilisaan kennamuu qaba.',
        },
        supportiveNote: {
          en: 'You always have the right to say no and have your boundaries respected.',
          am: 'ሁልጊዜ "አይ" የማለት እና ወሰኖችሽ እንዲከበሩ የማድረግ መብት አለሽ።',
          so: 'Had iyo jeer waxaad xaq u leedahay inaad maya tiraahdo.',
          om: 'Yeroo hunda lakkii jechuu fi daangaan kee akka kabajamu mirga qabda.',
        },
      },
    ],
    relatedLessons: ['lesson_006'],
  },
  {
    lessonId: 'lesson_006',
    topicId: 'topic_004',
    order: 1,
    title: {
      en: 'Healing the Mind & Finding Calm',
      am: 'አዕምሮን ማከም እና መረጋጋትን ማግኘት',
      so: 'Bogsashada Maskaxda & Helitaanka Deganaansho',
      om: 'Fayyina Sammuu fi Tasgabbii Argachuu',
    },
    content: {
      en: 'Living in fear or silence weighs heavily on the mind and can bring overwhelming sadness or hopelessness. You do not have to carry that weight alone. Speaking with a mental health professional or someone you trust can help your shoulders soften.',
      am: 'በፍርሃትና በዝምታ መኖር በአዕምሮ ላይ ከባድ ጫና ይፈጥራል። ያንን ሸክም ብቻሽን መሸከም የለብሽም። ከአዕምሮ ጤና ባለሙያ ወይም ከምታምኚው ሰው ጋር መነጋገር ትልቅ እፎይታ ያመጣል።',
      so: 'Ku noolaanshaha cabsida iyo aamusnaanta waxay culays ku keentaa maskaxda. Keligaa maaha inaad xambaarto. La hadalka la-taliye caafimaadka maskaxda ayaa kaa caawin kara.',
      om: 'Sodaa fi callisaan jiraachuun sammuu irratti ulfaata. Ba’aa sana kophaa baachuu hin qabdu. Ogeessa fayyaa sammuu ykn nama amantu haasofsiisuun si gargaara.',
    },
    scenarios: [],
    relatedLessons: ['lesson_007'],
  },
  {
    lessonId: 'lesson_007',
    topicId: 'topic_005',
    order: 1,
    title: {
      en: 'Self-Care & Knowing Your Rights',
      am: 'ራስን መንከባከብ እና መብቶችሽን ማወቅ',
      so: 'Is-Daryeelka & Ogaanshaha Xuquuqdaada',
      om: 'Of-Kunuunsuu fi Mirga Kee Beekuu',
    },
    content: {
      en: 'Limited knowledge of rights can feel like a barrier to justice. Every woman and girl has the right to live free from violence, seek medical care, and explore legal protection. Small daily acts of self-care — breathing, resting, and staying connected — support your healing.',
      am: 'ስለ መብቶች በቂ እውቀት አለመኖር ለፍትህ እንቅፋት ሊመስል ይችላል። እያንዳንዷ ሴት ከጥቃት ነፃ ሆና የመኖር፣ የጤና እንክብካቤ እና የህግ ጥበቃ የማግኘት መብት አላት።',
      so: 'Haweeney kasta iyo gabar kasta waxay xaq u leedahay inay ku noolaato nolol ka xor ah rabshad, heshona daryeel caafimaad iyo ilaalin sharci.',
      om: 'Dubartiinii fi shamarreen hundi mirga miidhaa irraa bilisa ta’anii jiraachuu, tajaajila fayyaa fi eegumsa seeraa argachuu qabdi.',
    },
    scenarios: [],
    relatedLessons: [],
  },
];

const blogPosts = [
  {
    postId: 'blog_001',
    title: {
      en: 'It Was Never Your Fault: Letting Go of Self-Blame',
      am: 'በፍጹም ጥፋትሽ አልነበረም፡ ራስን ከመውቀስ መላቀቅ',
      so: 'Weligaa Khaladkaaga Ma Ahayn: Ka Tagidda Is-Eedaynta',
      om: 'Gonkumaa Balleessaa Kee Hin Turre: Of-Komachuu Dhiisuu',
    },
    author: {
      en: 'Dr. Selamawit T. — Mental Health Counselor (Prototype Profile)',
      am: 'ዶ/ር ሰላማዊት ቲ. — የአዕምሮ ጤና አማካሪ (ናሙና)',
      so: 'Dr. Selamawit T. — La-taliyaha Caafimaadka Maskaxda (Muunad)',
      om: 'Dr. Selamawit T. — Gorsituu Fayyaa Sammuu (Fakkeenya)',
    },
    readTime: { en: '4 min read', am: 'የ4 ደቂቃ ንባብ', so: '4 daqiiqo akhris', om: 'Dubbisa daqiiqaa 4' },
    excerpt: {
      en: 'Many survivors are told that silence keeps peace. Here is why healing begins when we name what happened without blaming ourselves.',
      am: 'ብዙ ሴቶች ዝምታ ሰላምን እንደሚጠብቅ ይነገራቸዋል። ራሳችንን ሳንወቅስ መፈወስ የሚጀምረው እንዴት እንደሆነ እዚህ ይመልከቱ።',
      so: 'Dumar badan ayaa loo sheegaa in aamusnaantu ilaaliso nabadda. Halkan ka baro sida bogsashadu ku bilaabato.',
      om: 'Dubartoota hedduutti callisuun nagaa eega jedhama. Of komachuu malee fayyinni akkamitti akka jalqabu hubadhu.',
    },
    body: {
      en: 'Over your morning coffee, take one gentle truth with you: abuse is always the choice of the person who causes harm — never the fault of the person experiencing it. Whether someone tried to silence you through fear, shame, or economic control, your dignity remains whole. You deserve to be heard, believed, and supported at your own pace.',
      am: 'በጠዋት ቡናሽ ላይ አንድ እውነት ከአንቺ ጋር ይሁን፡ ጥቃት ሁልጊዜ የአጥቂው ምርጫ እንጂ የደረሰበት ሰው ጥፋት አይደለም። በፍርሃትም ሆነ በእፍረት ዝም እንድትዪ ቢሞከርም ክብርሽ ሙሉ ነው። መደመጥ፣ መታመን እና በራስሽ ፍጥነት ድጋፍ ማግኘት ይገባሻል።',
      so: 'Qaxwahaaga subaxnimo la qaado hal xaqiiqo oo dabacsan: xadgudubku mar walba waa doorashada qofka waxyeelada geysta — weligaa khaladkaaga ma aha. Waxaad mudan tahay in lagu maqlo, lagu rumaysto, oo lagu taageero.',
      om: 'Buna ganamaa kee waliin dhugaa tokko qabadhu: miidhaan yeroo hunda filannoo nama miidhaa geessisuu ti — gonkumaa balleessaa nama irra gahuu miti. Dhaggeeffatamuu, amanamuu fi deeggarsa argachuun siif mala.',
    },
    publishedAt: '2026-12-01',
    isSynthetic: true,
  },
  {
    postId: 'blog_002',
    title: {
      en: 'Understanding Your Legal Options Without Guessing',
      am: 'ያለ ግምት የህግ አማራጮችሽን መረዳት',
      so: 'Fahamka Ikhtiyaarradaada Sharci Adigoon Qiyaasin',
      om: 'Tilmaama Malee Filannoo Seeraa Kee Hubachuu',
    },
    author: {
      en: 'Hanna B. — Legal Rights Consultant (Prototype Profile)',
      am: 'ሃና ቢ. — የህግ መብቶች አማካሪ (ናሙና)',
      so: 'Hanna B. — La-taliyaha Xuquuqda Sharciga (Muunad)',
      om: 'Hanna B. — Gorsituu Mirga Seeraa (Fakkeenya)',
    },
    readTime: { en: '5 min read', am: 'የ5 ደቂቃ ንባብ', so: '5 daqiiqo akhris', om: 'Dubbisa daqiiqaa 5' },
    excerpt: {
      en: 'Limited knowledge of rights is often a barrier to justice. Learn what protection orders and free legal aid clinics offer.',
      am: 'ስለ መብቶች ያለው ውስን እውቀት ብዙ ጊዜ ለፍትህ እንቅፋት ይሆናል። የጥበቃ ትእዛዞች እና ነፃ የህግ እርዳታ ምን እንደሚሰጡ ይወቁ።',
      so: 'Aqoonta yar ee xuquuqda waxay inta badan caqabad ku tahay caddaaladda. Baro waxa ay bixiyaan rugaha gargaarka sharciga.',
      om: 'Beekumsi mirgaa xiqqaachuun yeroo baay’ee haqa argachuuf gufuu ta’a. Tajaajilli gargaarsa seeraa bilisaa maal akka kennu baradhu.',
    },
    body: {
      en: 'You never have to navigate legal questions alone. Even before deciding whether to file a report, you can speak confidentially with a legal consultant to learn about protection orders, safe documentation, family law rights, and free legal aid clinics. Knowledge puts choices back in your hands.',
      am: 'የህግ ጥያቄዎችን ብቻሽን መፍታት የለብሽም። ሪፖርት ለማድረግ ከመወሰንሽ በፊት እንኳን ስለ ጥበቃ ትእዛዞች፣ ስለ መብቶችሽ እና ስለ ነፃ የህግ እርዳታ በሚስጥር ከህግ አማካሪ ጋር መነጋገር ትችያለሽ።',
      so: 'Weligaa keligaa maaha inaad barato su’aalaha sharciga. Xitaa ka hor intaadan go’aansan warbixin, waxaad si qarsoodi ah ula hadli kartaa la-taliye sharci.',
      om: 'Gaaffilee seeraa kophaa kee furuu hin qabdu. Gabaasa dhiyeessuu murteessuun dura illee ogeessa seeraa waliin iccitiin mari’attee mirga kee barachuu dandeessa.',
    },
    publishedAt: '2026-11-28',
    isSynthetic: true,
  },
  {
    postId: 'blog_003',
    title: {
      en: 'Setting Healthy Boundaries & Rebuilding Confidence',
      am: 'ጤናማ ወሰኖችን ማስቀመጥ እና በራስ መተማመንን መገንባት',
      so: 'Dejinta Xuduudaha Caafimaadka Qaba & Kalsoonida',
      om: 'Daangaa Fayyaalessa Kaa’uu fi Ofitti Amanamummaa Ijaaruu',
    },
    author: {
      en: 'Amina K. — Women\'s Empowerment Educator (Prototype Profile)',
      am: 'አሚና ኬ. — የሴቶች ማብቃት አስተማሪ (ናሙና)',
      so: 'Amina K. — Baraha Xoojinta Dumarka (Muunad)',
      om: 'Amina K. — Barsiistuu Humneessuu Dubartootaa (Fakkeenya)',
    },
    readTime: { en: '3 min read', am: 'የ3 ደቂቃ ንባብ', so: '3 daqiiqo akhris', om: 'Dubbisa daqiiqaa 3' },
    excerpt: {
      en: 'Boundaries protect your wellbeing. Learn how to start small, speak calmly, and trust your instincts.',
      am: 'ወሰኖች ደህንነትሽን ይጠብቃሉ። በትንሹ እንዴት መጀመር እና ስሜትሽን ማመን እንደምትችዪ ተማሪ።',
      so: 'Xuduuduhu waxay ilaaliyaan fayo-qabkaaga. Baro sida yar looga bilaabo oo aad ugu kalsoonaato dareenkaaga.',
      om: 'Daangaan nageenya kee eega. Akkaataa xiqqaa irraa jalqabdee miira kee amantuu baradhu.',
    },
    body: {
      en: 'Setting boundaries is not selfish — it is how you honour your safety and peace. Start by noticing what makes you uncomfortable. Saying "I need space" or "I do not feel comfortable with that" is valid. When someone respects you, they respect your boundaries.',
      am: 'ወሰን ማስቀመጥ ራስ ወዳድነት አይደለም — ሰላምሽንና ደህንነትሽን የምትጠብቂበት መንገድ ነው። የሚያስጨንቅሽን ነገር በማስተዋል ጀምሪ። የሚያከብርሽ ሰው ወሰኖችሽን ያከብራል።',
      so: 'Dejinta xuduudaha ma aha danaysi — waa sida aad u ilaaliso nabaddaada. Marka qof ku ixtiraamo, wuxuu ixtiraamaa xuduudahaaga.',
      om: 'Daangaa kaa’uun ofittummaa miti — nagaa fi nageenya kee eeguu dha. Namni si kabaju daangaa kee ni kabaja.',
    },
    publishedAt: '2026-11-25',
    isSynthetic: true,
  },
  {
    postId: 'blog_004',
    title: {
      en: 'Listening Is a Relationship Skill',
      am: 'ማዳመጥ የግንኙነት ችሎታ ነው',
      so: 'Dhegeysigu Waa Xirfad Xiriir',
      om: 'Dhaggeeffachuun Dandeettii Hidhataati',
    },
    author: {
      en: 'Mekdes A. — Relationship Counselor (Prototype Profile)',
      am: 'መቅደስ ኤ. — የግንኙነት አማካሪ (ናሙና)',
      so: 'Mekdes A. — La-taliyaha Xiriirka (Muunad)',
      om: 'Mekdes A. — Gorsituu Hidhataa (Fakkeenya)',
    },
    readTime: { en: '3 min read', am: 'የ3 ደቂቃ ንባብ', so: '3 daqiiqo akhris', om: 'Dubbisa daqiiqaa 3' },
    excerpt: {
      en: 'Respectful listening makes room for both people to speak, disagree, and feel heard.',
      am: 'አክብሮት ያለው ማዳመጥ ሁለቱም ሰዎች እንዲናገሩ፣ እንዳይስማሙ እና እንዲደመጡ ቦታ ይፈጥራል።',
      so: 'Dhegeysi ixtiraam leh wuxuu labada qofba siinayaa meel ay ku hadlaan oo lagu maqlo.',
      om: 'Dhaggeeffannaan kabajaa namoota lamaan dubbachuu fi dhagahamuuf carraa kenna.',
    },
    body: {
      en: 'In a respectful relationship, listening is more than waiting for your turn to speak. Each person can share a concern without being mocked, threatened, or punished. It is normal to disagree; what matters is that both people can speak honestly and take a pause when emotions run high. You deserve conversations where your voice matters.',
      am: 'በአክብሮት የተመሠረተ ግንኙነት ውስጥ ማዳመጥ የራስዎን ተራ እስኪመጣ መጠበቅ ብቻ አይደለም። ሁሉም ሰው ሳይሳለቅበት፣ ሳይፈራራ ወይም ሳይቀጣ ስጋቱን ማካፈል ይችላል። አለመስማማት የተለመደ ነው፤ አስፈላጊው ሁለቱም በነፃነት መናገር እና ስሜት ሲጨምር እረፍት መውሰድ መቻላቸው ነው።',
      so: 'Xiriir ixtiraam leh, dhegeysigu ma aha oo keliya inaad sugto markaaga hadalka. Qof kastaa wuxuu walaac la wadaagi karaa isaga oo aan lagu jeesjeesin, loo hanjabin, ama la ciqaabin. Khilaafku waa caadi; waxa muhiimka ahi waa in labadiinuba si daacad ah u hadli kartaan oo aad hakad qaadan kartaan marka dareenku kaco.',
      om: 'Hidhata kabajaa keessatti dhaggeeffachuun yeroo kee dubbachuu eeguu qofa miti. Namni hundi osoo hin tuffatamin, hin doorsifamin ykn hin adabamin yaaddoo isaa qooduu danda’a. Wal-dhabdeen baramaadha; barbaachisaa kan ta’e lamaan keessan dhugaa dubbachuu fi yeroo miirri ol ka’u boqonnaa fudhachuu danda’uu keessan.',
    },
    reflectionQuiz: {
      question: {
        en: 'When you share a concern, what usually happens?',
        am: 'ስጋትዎን ሲያካፍሉ፣ አብዛኛውን ጊዜ ምን ይከሰታል?',
        so: 'Markaad walaac la wadaagto, maxaa badanaa dhaca?',
        om: 'Yeroo yaaddoo kee qooddattu, yeroo baay’ee maaltu ta’a?',
      },
      options: [
        {
          optionId: 'listening_often',
          text: { en: 'I am usually heard and taken seriously.', am: 'ብዙ ጊዜ ይሰሙኛል እና በቁም ነገር ይወስዱታል።', so: 'Badanaa waa la i maqlaa oo si dhab ah ayaa la ii qaataa.', om: 'Yeroo baay’ee na dhaggeeffatu, dhimma koo cimaan ilaalu.' },
          reflection: { en: 'Being heard is a helpful part of respectful communication.', am: 'መደመጥ አክብሮት ያለው ግንኙነት አስፈላጊ ክፍል ነው።', so: 'In lagu maqlo waa qayb muhiim ah oo ka mid ah wada xiriirka ixtiraamka leh.', om: 'Dhagahamuun qaama qunnamtii kabajaa ti.' },
        },
        {
          optionId: 'listening_sometimes',
          text: { en: 'It depends; sometimes we need a pause before talking.', am: 'እንደ ሁኔታው ነው፤ አንዳንድ ጊዜ ከመነጋገራችን በፊት እረፍት እንፈልጋለን።', so: 'Way ku xiran tahay; mararka qaar waxaan u baahan nahay hakad.', om: 'Haala irratti hundaa’a; yeroo tokko tokko boqonnaa barbaanna.' },
          reflection: { en: 'A pause can be healthy when both people return to the conversation respectfully.', am: 'ሁለቱም በአክብሮት ወደ ውይይቱ ከተመለሱ እረፍት መውሰድ ጤናማ ሊሆን ይችላል።', so: 'Hakadka wuu fiicnaan karaa haddii labadiinuba wada hadalka ugu soo noqotaan si ixtiraam leh.', om: 'Lamaan keessan kabajaan mariitti yoo deebitan boqonnaan fayyaalessa ta’uu danda’a.' },
        },
        {
          optionId: 'listening_rarely',
          text: { en: 'I often feel dismissed, mocked, or afraid to bring things up.', am: 'ብዙ ጊዜ የተናቅሁ፣ የተሳለቁብኝ ወይም ለመናገር የፈራሁ ይሰማኛል።', so: 'Badanaa waxaan dareemaa in la i diido, la igu jeesjeeso, ama aan ka baqo inaan hadlo.', om: 'Yeroo baay’ee tuffatamuu, itti qoosamuu ykn dubbachuu sodaachuu natti dhagahama.' },
          reflection: { en: 'That sounds difficult. You deserve to feel safe speaking; consider reaching out to someone you trust.', am: 'ይህ ከባድ ሊሆን ይችላል። በደህና መናገር ይገባዎታል፤ የሚያምኑትን ሰው ማነጋገር ያስቡ።', so: 'Taasi way adkaan kartaa. Waxaad mudan tahay inaad si ammaan ah u hadasho; la xiriir qof aad ku kalsoon tahay.', om: 'Kun ulfaataa ta’uu danda’a. Nageenyaan dubbachuun siif mala; nama amantu qunnamuu yaadi.' },
        },
      ],
    },
    publishedAt: '2026-12-02',
    isSynthetic: true,
  },
  {
    postId: 'blog_005',
    title: {
      en: 'Boundaries and Digital Privacy',
      am: 'ወሰኖች እና የዲጂታል ግላዊነት',
      so: 'Xuduudaha iyo Asturnaanta Dijitaalka',
      om: 'Daangaa fi Iccitii Dijitaalaa',
    },
    author: {
      en: 'Aster G. — Family Therapist (Prototype Profile)',
      am: 'አስቴር ጂ. — የቤተሰብ ቴራፒስት (ናሙና)',
      so: 'Aster G. — Daaweeyaha Qoyska (Muunad)',
      om: 'Aster G. — Ogeessa Wal’aansa Maatii (Fakkeenya)',
    },
    readTime: { en: '3 min read', am: 'የ3 ደቂቃ ንባብ', so: '3 daqiiqo akhris', om: 'Dubbisa daqiiqaa 3' },
    excerpt: {
      en: 'Trust does not require sharing passwords or giving up private conversations.',
      am: 'እምነት የይለፍ ቃል ማጋራትን ወይም የግል ውይይቶችን መተውን አይጠይቅም።',
      so: 'Kalsoonidu uma baahna wadaagista furaha sirta ama ka tanaasulka wada sheekaysiga gaarka ah.',
      om: 'Amanamummaan jecha iccitii qooduu ykn marii dhuunfaa dhiisuu hin gaafatu.',
    },
    body: {
      en: 'People in a relationship still have a right to privacy. Sharing a phone password should be a choice, not a test of love. Healthy trust grows through honest conversations and respect for each person’s space. If you feel pressured or monitored, it may help to discuss it with someone you trust.',
      am: 'በግንኙነት ውስጥ ያሉ ሰዎች የግል ግላዊነት መብታቸው ይቀጥላል። የስልክ የይለፍ ቃል ማጋራት ምርጫ እንጂ የፍቅር ፈተና መሆን የለበትም። ጤናማ እምነት በቅን ውይይት እና የእያንዳንዱን ሰው የግል ቦታ በማክበር ይገነባል።',
      so: 'Dadka xiriirka ku jira weli waxay xaq u leeyihiin asturnaan. Wadaagista furaha telefoonku waa inay noqotaa doorasho, ee ma aha imtixaan jacayl. Kalsooni caafimaad qabta waxay ku kortaa wada hadal daacad ah iyo ixtiraamka booska qof kasta. Haddii lagugu cadaadiyo ama lagu ilaaliyo, la hadal qof aad ku kalsoon tahay.',
      om: 'Namoonni hidhata keessa jiran mirga iccitii dhuunfaa qabu. Jecha iccitii bilbilaa qooduun filannoo ta’uu qaba malee qorannoo jaalalaa miti. Amanamummaan fayyaalessi marii dhugaa fi bakka dhuunfaa kabajuun guddata. Yoo dhiibbaa ykn hordoffii sitti dhagahame, nama amantu waliin haasa’i.',
    },
    reflectionQuiz: {
      question: {
        en: 'How do you feel about sharing passwords or private messages?',
        am: 'የይለፍ ቃላትን ወይም የግል መልዕክቶችን ስለማጋራት ምን ይሰማዎታል?',
        so: 'Sidee ayaad ka dareentaa wadaagista furaha sirta ama fariimaha gaarka ah?',
        om: 'Jecha iccitii ykn ergaa dhuunfaa qooduun maal sitti dhagahama?',
      },
      options: [
        {
          optionId: 'privacy_choice',
          text: { en: 'It should be my choice, and privacy matters to both of us.', am: 'ምርጫዬ መሆን አለበት፤ ግላዊነት ለሁለታችንም አስፈላጊ ነው።', so: 'Waa inay noqotaa doorashadayda, asturnaantuna labadeenna ayay muhiim u tahay.', om: 'Filannoo koo ta’uu qaba; iccitiin lamaan keenyaaf barbaachisaa dha.' },
          reflection: { en: 'Mutual privacy and freely chosen sharing are compatible with trust.', am: 'የጋራ ግላዊነት እና በነፃ የተመረጠ ማጋራት ከእምነት ጋር አብረው ሊኖሩ ይችላሉ።', so: 'Asturnaanta labada qof iyo wadaagis ikhtiyaari ah waxay la jaanqaadi karaan kalsoonida.', om: 'Iccitiin waliinii fi qooduun fedhii irratti hundaa’e amanamummaa waliin jiraachuu danda’u.' },
        },
        {
          optionId: 'privacy_unsure',
          text: { en: 'I am not sure; we have not talked about it.', am: 'እርግጠኛ አይደለሁም፤ ስለዚህ አልተወያየንም።', so: 'Ma hubo; kama aynaan wada hadlin.', om: 'Hin mirkaneeffadhu; waa’ee kanaa hin mari’annu.' },
          reflection: { en: 'It is okay to take time and decide what feels comfortable for you.', am: 'ጊዜ ወስደው ለእርስዎ ምቹ የሆነውን መወሰን ችግር የለውም።', so: 'Waa caadi inaad waqti qaadato oo aad go’aansato waxa kugu habboon.', om: 'Yeroo fudhattee wanta siif mijatu murteessuun ni danda’ama.' },
        },
        {
          optionId: 'privacy_pressure',
          text: { en: 'I feel pressured to share things I want to keep private.', am: 'የግል ማድረግ የምፈልገውን ነገር እንድጋራ ጫና ይሰማኛል።', so: 'Waxaan dareemaa cadaadis ah inaan wadaago waxyaabo aan gaar u rabay.', om: 'Wanta dhuunfaa kaa’uu barbaadu akka qoodu dhiibbaan natti dhagahama.' },
          reflection: { en: 'Pressure around privacy can feel unsettling. You deserve to set limits and seek support if you want it.', am: 'በግላዊነት ላይ ያለ ጫና ሊያስጨንቅ ይችላል። ወሰን ማስቀመጥ እና ከፈለጉ ድጋፍ መፈለግ ይገባዎታል።', so: 'Cadaadiska asturnaantu wuu dhibi karaa. Waxaad xaq u leedahay inaad xuduud samaysato oo taageero raadsato.', om: 'Dhiibbaan iccitii dhiphina qabaachuu danda’a. Daangaa kaa’uu fi yoo barbaadde deeggarsa barbaaduun siif mala.' },
        },
      ],
    },
    publishedAt: '2026-12-03',
    isSynthetic: true,
  },
  {
    postId: 'blog_006',
    title: {
      en: 'Disagreements Without Fear',
      am: 'ያለ ፍርሃት አለመስማማት',
      so: 'Khilaaf Aan Cabsi Lahayn',
      om: 'Sodaa Malee Wal-dhabuu',
    },
    author: {
      en: 'Rahel D. — Psychologist (Prototype Profile)',
      am: 'ራሄል ዲ. — የሥነ ልቦና ባለሙያ (ናሙና)',
      so: 'Rahel D. — Cilmi-nafsi yaqaan (Muunad)',
      om: 'Rahel D. — Ogeettii Xiinsammuu (Fakkeenya)',
    },
    readTime: { en: '4 min read', am: 'የ4 ደቂቃ ንባብ', so: '4 daqiiqo akhris', om: 'Dubbisa daqiiqaa 4' },
    excerpt: {
      en: 'Different opinions are normal; threats and intimidation are not part of healthy conflict.',
      am: 'የተለያዩ አስተያየቶች የተለመዱ ናቸው፤ ዛቻ እና ማስፈራራት ግን ጤናማ አለመግባባት አይደሉም።',
      so: 'Fikrado kala duwan waa caadi; hanjabaad iyo cabsi gelin kuma jiraan khilaaf caafimaad qaba.',
      om: 'Yaada garaagara ta’uun baramaadha; doorsisii fi sodaachisuun wal-dhabdee fayyaalessa keessatti hin jiru.',
    },
    body: {
      en: 'Every couple can disagree. A respectful disagreement leaves room for each person to explain their view, take a break, and return to the conversation without threats or punishment. If you feel afraid of what may happen when you disagree, trust that feeling and consider speaking with someone safe.',
      am: 'ሁሉም ጥንዶች ላይስማሙ ይችላሉ። አክብሮት ያለው አለመስማማት እያንዳንዱ ሰው ሃሳቡን እንዲያብራራ፣ እረፍት እንዲወስድ እና ያለ ዛቻ ወደ ውይይቱ እንዲመለስ ቦታ ይሰጣል።',
      so: 'Lammaane kastaa way kala aragti duwanaan karaan. Khilaaf ixtiraam leh wuxuu qof walba siinayaa fursad uu fikraddiisa ku sharaxo, uu hakad qaato, dabadeedna wadahadalka ugu soo laabto hanjabaad ama ciqaab la’aan. Haddii aad ka baqayso waxa dhici kara markaad diiddo, dareenkaas aamin oo la hadal qof ammaan ah.',
      om: 'Hiriyoonni hundi yaada garaagara qabaachuu danda’u. Wal-dhabdeen kabajaa qabu namni hundi yaada isaa ibsachuu, boqonnaa fudhachuu fi doorsisa malee mariitti deebi’uuf carraa kenna. Yoo yeroo wal-dhabdan wanta ta’uu danda’u sodaattu, miira sana amaniitii nama nageenya qabu waliin mari’adhu.',
    },
    reflectionQuiz: {
      question: {
        en: 'During disagreements, do you feel safe to share a different opinion?',
        am: 'ባለመስማማት ጊዜ፣ የተለየ ሐሳብ ለማካፈል ደህንነት ይሰማዎታል?',
        so: 'Marka aad is khilaaftaan, ma dareentaa ammaan inaad fikrad ka duwan sheegto?',
        om: 'Yeroo wal-dhabdan yaada garaagaraa nagaan qooduu dandeessaa?',
      },
      options: [
        {
          optionId: 'conflict_safe',
          text: { en: 'Yes, we can talk and take breaks respectfully.', am: 'አዎ፤ በአክብሮት መነጋገርና እረፍት መውሰድ እንችላለን።', so: 'Haa, si ixtiraam leh ayaan u hadli karnaa oo hakad qaadan karnaa.', om: 'Eeyyee, kabajaan haasa’uu fi boqonnaa fudhachuu dandeenya.' },
          reflection: { en: 'Respectful disagreement is a useful relationship skill.', am: 'በአክብሮት አለመስማማት ጠቃሚ የግንኙነት ችሎታ ነው።', so: 'Khilaaf ixtiraam leh waa xirfad xiriir oo muhiim ah.', om: 'Wal-dhabdeen kabajaa dandeettii hidhataa barbaachisaa dha.' },
        },
        {
          optionId: 'conflict_unsure',
          text: { en: 'Sometimes; it depends on the situation.', am: 'አንዳንድ ጊዜ፤ እንደ ሁኔታው ይለያያል።', so: 'Mararka qaar; waxay ku xiran tahay xaaladda.', om: 'Yeroo tokko tokko; haala irratti hundaa’a.' },
          reflection: { en: 'You can notice what helps a conversation feel calmer and safer for you.', am: 'ውይይት ለእርስዎ የበለጠ ሰላማዊና ደህንነት ያለው እንዲሆን የሚረዳውን ማስተዋል ይችላሉ።', so: 'Waxaad ogaan kartaa waxa wada hadalka ka dhiga mid deggan oo ammaan ah.', om: 'Marii akka siif tasgabbaa’aa fi nageenya qabu ta’u maaltu akka gargaaru hubachuu dandeessa.' },
        },
        {
          optionId: 'conflict_unsafe',
          text: { en: 'No, I worry about anger, threats, or punishment.', am: 'አይ፤ ቁጣ፣ ዛቻ ወይም ቅጣት እጨነቃለሁ።', so: 'Maya, waxaan ka walwalaa xanaaq, hanjabaad, ama ciqaab.', om: 'Lakki, aarii, doorsisa ykn adabbii nan sodaadha.' },
          reflection: { en: 'Feeling unsafe matters. You deserve support; consider contacting someone you trust when it feels safe.', am: 'ደህንነት አለመሰማት አስፈላጊ ነው። ድጋፍ ይገባዎታል፤ ደህንነት ሲሰማዎት የሚያምኑትን ሰው ማነጋገር ያስቡ።', so: 'Ammaan la’aantu waa muhiim. Waxaad mudan tahay taageero; la xiriir qof aad ku kalsoon tahay marka ay ammaan tahay.', om: 'Nageenyi dhabuuun barbaachisaa dha. Deeggarsi siif mala; yeroo nageenyi jiru nama amantu qunnami.' },
        },
      ],
    },
    publishedAt: '2026-12-04',
    isSynthetic: true,
  },
];

const shortVideos = [
  {
    videoId: 'vid_001',
    title: { en: 'Know Your Rights ❤️', am: 'መብቶችሽን እወቂ ❤️', so: 'Ogow Xuquuqdaada ❤️', om: 'Mirga Kee Beeki ❤️' },
    duration: '0:43',
    summary: {
      en: 'A quick 43-second animated explainer on personal dignity, legal protection, and support options.',
      am: 'ስለ ሰብአዊ ክብር፣ የህግ ጥበቃ እና የድጋፍ አማራጮች አጭር ማብራሪያ።',
      so: 'Sharaxaad kooban oo ku saabsan sharafta, ilaalinta sharciga, iyo taageerada.',
      om: 'Ibsa gabaabaa kabaja namaa, eegumsa seeraa fi filannoo deeggarsaa irratti.',
    },
    isSynthetic: true,
  },
  {
    videoId: 'vid_002',
    title: { en: 'Recognizing Red Flags 🚩', am: 'የማስጠንቀቂያ ምልክቶች 🚩', so: 'Aqoonsiga Calaamadaha Digniinta 🚩', om: 'Mallattoolee Akeekkachiisaa 🚩' },
    duration: '0:42',
    summary: {
      en: 'How to spot subtle emotional and digital control early — before it escalates.',
      am: 'ስሜታዊ እና ዲጂታል ቁጥጥርን ቀድሞ እንዴት ማወቅ እንደሚቻል።',
      so: 'Sida goor hore loo ogaado xakamaynta shucuureed iyo tan taleefanka.',
      om: 'To’annaa miiraa fi bilbilaa dursanii akkamitti akka hubatan.',
    },
    isSynthetic: true,
  },
  {
    videoId: 'vid_003',
    title: { en: 'You Are Not Alone 💜', am: 'ብቻሽን አይደለሽም 💜', so: 'Keli Ma Tihid 💜', om: 'Kophaa Miti 💜' },
    duration: '0:49',
    summary: {
      en: 'Encouragement for women and girls taking their first quiet step toward support.',
      am: 'ወደ ድጋፍ የመጀመሪያውን እርምጃ ለሚወስዱ ሴቶች እና ልጃገረዶች ማበረታቻ።',
      so: 'Dhiirrigelin dumarka iyo gabdhaha qaada tallaabada koowaad ee taageerada.',
      om: 'Jajjabina dubartootaa fi shamarran tarkaanfii jalqabaa gara deeggarsaa fudhataniif.',
    },
    isSynthetic: true,
  },
];

const reflectionQuestions = [
  {
    questionId: 'rq_001',
    text: {
      en: 'Do you feel you can say no to your partner without fear of their reaction?',
      am: 'የአጋርሽን ቁጣ ወይም ምላሽ ሳትፈሪ "አይ" ማለት የምትችዪ ይመስልሻል?',
      so: 'Ma dareemaysaa inaad lammaanahaaga maya ku oran karto adigoon ka baqayn falcelintiisa?',
      om: 'Deebii hiriyaa keetii osoo hin sodaatin "lakkii" jechuu kan dandeessu sitti fakkaataa?',
    },
    category: 'safety',
    order: 1,
    options: [
      { optionId: 'rq_001_a', text: { en: 'Yes, always', am: 'አዎ፣ ሁልጊዜ', so: 'Haa, had iyo jeer', om: 'Eeyyee, yeroo hunda' }, weight: 0 },
      { optionId: 'rq_001_b', text: { en: 'Sometimes', am: 'አንዳንድ ጊዜ', so: 'Mararka qaarkood', om: 'Yeroo tokko tokko' }, weight: 1 },
      { optionId: 'rq_001_c', text: { en: 'Rarely or never', am: 'በጣም አልፎ አልፎ ወይም በፍጹም', so: 'Dhif ah ama weligaa', om: 'Darbee darbee ykn gonkumaa' }, weight: 2 },
    ],
  },
  {
    questionId: 'rq_002',
    text: {
      en: 'Does your partner respect your decisions about your own body, money, and time?',
      am: 'አጋርሽ ስለ ራስሽ አካል፣ ገንዘብ እና ጊዜ የምትወስኚውን ውሳኔ ያከብራል?',
      so: 'Lammaanahaagu ma ixtiraamaa go’aannadaada ku saabsan jidhkaaga, lacagtaada, iyo waqtigaaga?',
      om: 'Hiriyaan kee murtoo waa’ee qaama keetii, maallaqa keetii fi yeroo keetii gootu ni kabajaa?',
    },
    category: 'control',
    order: 2,
    options: [
      { optionId: 'rq_002_a', text: { en: 'Yes, always', am: 'አዎ፣ ሁልጊዜ', so: 'Haa, had iyo jeer', om: 'Eeyyee, yeroo hunda' }, weight: 0 },
      { optionId: 'rq_002_b', text: { en: 'Sometimes', am: 'አንዳንድ ጊዜ', so: 'Mararka qaarkood', om: 'Yeroo tokko tokko' }, weight: 1 },
      { optionId: 'rq_002_c', text: { en: 'Rarely or never', am: 'በጣም አልፎ አልፎ ወይም በፍጹም', so: 'Dhif ah ama weligaa', om: 'Darbee darbee ykn gonkumaa' }, weight: 2 },
    ],
  },
  {
    questionId: 'rq_003',
    text: {
      en: 'Have you ever felt afraid of your partner\'s anger or sudden mood changes?',
      am: 'የአጋርሽን ቁጣ ወይም ድንገተኛ የስሜት መለዋወጥ ፈርተሽ ታውቂያለሽ?',
      so: 'Weligaa ma ka baqday cadhada lammaanahaaga ama isbeddelka degdegga ah ee niyaddiisa?',
      om: 'Aarii hiriyaa keetii ykn jijjiirama miiraa tasaa sodaattee beektaa?',
    },
    category: 'safety',
    order: 3,
    options: [
      { optionId: 'rq_003_a', text: { en: 'No', am: 'አይ', so: 'Maya', om: 'Lakki' }, weight: 0 },
      { optionId: 'rq_003_b', text: { en: 'Once or twice', am: 'አንድ ወይም ሁለት ጊዜ', so: 'Hal mar ama laba', om: 'Si’a tokko ykn lama' }, weight: 1 },
      { optionId: 'rq_003_c', text: { en: 'Often', am: 'ብዙ ጊዜ', so: 'Inta badan', om: 'Yeroo baay’ee' }, weight: 2 },
    ],
  },
  {
    questionId: 'rq_004',
    text: {
      en: 'Has your partner ever put you down, criticised you in public, or made you feel worthless?',
      am: 'አጋርሽ አሳንሶሽ፣ በሰው ፊት ነቅፎሽ ወይም ዋጋ እንደሌለሽ እንዲሰማሽ አድርጎ ያውቃል?',
      so: 'Lammaanahaagu weligii ma ku bahdilay, dadka hortooda ma kugu dhaleeceeyay, ama ma kaa dhigay mid aan qiimo lahayn?',
      om: 'Hiriyaan kee si xiqqeessee, namoota duratti si qeequee ykn gatii akka hin qabne sitti dhagahamuu godhee beekaa?',
    },
    category: 'emotional',
    order: 4,
    options: [
      { optionId: 'rq_004_a', text: { en: 'No', am: 'አይ', so: 'Maya', om: 'Lakki' }, weight: 0 },
      { optionId: 'rq_004_b', text: { en: 'Occasionally', am: 'አልፎ አልፎ', so: 'Mararka qaarkood', om: 'Darbee darbee' }, weight: 1 },
      { optionId: 'rq_004_c', text: { en: 'Frequently', am: 'በተደጋጋሚ', so: 'Inta badan', om: 'Yeroo baay’ee' }, weight: 2 },
    ],
  },
  {
    questionId: 'rq_005',
    text: {
      en: 'Do you feel supported, respected, and safe to keep your friendships and family ties?',
      am: 'ድጋፍና ክብር ይሰማሻል? ከቤተሰብሽና ከጓደኞችሽ ጋር ያለሽን ግንኙነት ለመጠበቅ ነፃ ነሽ?',
      so: 'Ma dareemaysaa taageero, ixtiraam, iyo xorriyad aad ku ilaaliso xiriirka qoyska iyo saaxiibada?',
      om: 'Deeggarsa, kabajaa fi bilisummaa maatii fi hiriyoota kee waliin walqunnamuu ni argattaa?',
    },
    category: 'support',
    order: 5,
    options: [
      { optionId: 'rq_005_a', text: { en: 'Yes, mostly', am: 'አዎ፣ በአብዛኛው', so: 'Haa, inta badan', om: 'Eeyyee, irra caalaa' }, weight: 0 },
      { optionId: 'rq_005_b', text: { en: 'Sometimes', am: 'አንዳንድ ጊዜ', so: 'Mararka qaarkood', om: 'Yeroo tokko tokko' }, weight: 1 },
      { optionId: 'rq_005_c', text: { en: 'Rarely', am: 'በጣም አልፎ አልፎ', so: 'Dhif ah', om: 'Darbee darbee' }, weight: 2 },
    ],
  },
];

const stories = [
  {
    storyId: 'story_001',
    title: {
      en: 'Finding My Voice After Years of Silence',
      am: 'ከዓመታት ዝምታ በኋላ ድምፄን ማግኘት',
      so: 'Helitaanka Codkayga Kadib Sanooyin Aamusnaan ah',
      om: 'Waggoota Callisaa Booda Sagalee Koo Argachuu',
    },
    category: 'Mental Health',
    excerpt: {
      en: 'I woke up before everyone, cared for everyone, and kept quiet about my pain. Today, for the first time, I spoke without fear…',
      am: 'ከሁሉም በፊት እነሳ ነበር፣ ለሁሉም እጨነቅ ነበር፣ ስለ ሕመሜ ግን ዝም እል ነበር። ዛሬ ለመጀመሪያ ጊዜ ያለ ፍርሃት ተናገርኩ…',
      so: 'Waxaan toosi jiray qof walba ka hor, qof walba waan daryeeli jiray, xanuunkaygana waan qarin jiray. Maanta, markii ugu horreysay, cabsi la’aan ayaan u hadlay…',
      om: 'Nama hundaa dura ka’een nama hundaaf yaadaa, dhukkubbii koo garuu callisaan baadha ture. Har’a yeroo jalqabaatiif sodaa malee dubbadhe…',
    },
    body: {
      en: 'For a long time, I believed it was my fault. I woke before everyone, cared for everyone, and at home I was afraid. I was told this was normal and that silence keeps peace. It took me years to understand that what was hurting me had a name — and that I deserved better. The day I shared anonymously here and someone answered "I believe you", something inside me softened. You are not broken. You are not alone.',
      am: 'ለረጅም ጊዜ ጥፋቱ የኔ እንደሆነ አምን ነበር። ከሁሉም በፊት እነሳ ነበር፣ ለሁሉም እጨነቅ ነበር፣ በቤት ውስጥ ግን እፈራ ነበር። ይህ የተለመደ እንደሆነ እና ዝምታ ሰላምን እንደሚጠብቅ ይነገረኝ ነበር። የሚጎዳኝ ነገር ስም እንዳለው እና የተሻለ ነገር እንደሚገባኝ ለመረዳት ዓመታት ፈጀብኝ። እዚህ ስሜን ሳልጠቅስ ባካፈልኩበት ቀን አንድ ሰው "አምንሻለሁ" ብሎ ሲመልስልኝ ውስጤ ተረጋጋ። አልተሰበርሽም። ብቻሽንም አይደለሽም።',
      so: 'Muddo dheer waxaan aaminsanaa inaan anigu khaladka leeyahay. Waxaa la ii sheegay in aamusnaantu ilaaliso nabadda. Waxay igu qaadatay sannado inaan fahmo in waxa i dhaawacaya uu leeyahay magac. Maalintii aan si qarsoodi ah halkan ugu wadaagay ee qof iigu jawaabay "Waan ku rumaysanahay", wax baa gudaha iga degay. Keli ma tihid.',
      om: 'Yeroo dheeraaf balleessaa koo natti fakkaata ture. Callisuun nagaa eega naan jedhanii turan. Wanti na miidhu maqaa akka qabuu fi wanti gaariin akka naaf malu hubachuuf waggoota natti fudhate. Guyyaan iccitiin asitti qoodee namni "Si amana" jedhee naaf deebise, keessi koo tasgabbaa’e. Kophaa miti.',
    },
    authorDisplay: { en: 'Anonymous', am: 'ያለ ስም', so: 'Qarsoodi', om: 'Dhokataa' },
    commentsEnabled: true,
    likes: 142,
    likedBy: [],
    isSynthetic: true,
    publishedAt: new Date(Date.now() - 2 * 3600000).toISOString(),
  },
  {
    storyId: 'story_002',
    title: {
      en: 'It Is Okay to Say "No"',
      am: '"አይ" ማለት ትክክል ነው',
      so: 'Waa Caadi Inaad Tiraahdo "Maya"',
      om: '"Lakki" Jechuun Sirrii Dha',
    },
    category: 'Relationships',
    excerpt: {
      en: 'After years of emotional control, I learned that boundaries are not selfish — they are how we protect our peace.',
      am: 'ከዓመታት ስሜታዊ ቁጥጥር በኋላ፣ ወሰኖች ራስ ወዳድነት ሳይሆኑ ሰላማችንን የምንጠብቅበት መንገድ መሆናቸውን ተማርኩ።',
      so: 'Kadib sanooyin xakamayn shucuureed ah, waxaan bartay in xuduuduhu aanay ahayn danaysi — waa sida aan u ilaalino nabadeena.',
      om: 'Waggoota to’annaa miiraa booda, daangaan ofittummaa osoo hin taane karaa nagaa keenya ittiin eegnu akka ta’e baradhe.',
    },
    body: {
      en: 'Emotional abuse is invisible. There are no bruises anyone can see, yet the damage goes deep. For years I questioned my own memory and felt guilty whenever I said no. Slowly, through learning about boundaries and speaking with supportive people, I began trusting myself again. If you are in that fog right now, your feelings are valid and healing is possible.',
      am: 'ስሜታዊ ጥቃት በዓይን አይታይም። ማንም የሚያየው ቁስል ባይኖርም ጉዳቱ ግን ጥልቅ ነው። ለዓመታት "አይ" ባልኩ ቁጥር ጥፋተኝነት ይሰማኝ ነበር። ቀስ በቀስ ስለ ወሰኖች በመማር እና ከደጋፊ ሰዎች ጋር በመነጋገር ራሴን እንደገና ማመን ጀመርኩ። አሁን በዚያ ሁኔታ ውስጥ ካለሽ፣ ስሜትሽ ትክክል ነው፤ መፈወስም ይቻላል።',
      so: 'Xadgudubka shucuureed ma muuqdo, haddana dhaawacu waa qoto dheer yahay. Sannado badan ayaan dembi dareemayay mar kasta oo aan maya iraahdo. Si tartiib ah ayaan naftayda dib ugu kalsoonaaday. Bogsashadu way suurtogal tahay.',
      om: 'Miidhaan miiraa ijaan hin mul’atu, garuu miidhaan isaa gadi fagoo dha. Waggoota hedduuf yeroon lakki jedhu balleessaa natti dhagahama ture. Suuta suutaan waa’ee daangaa barachuun ofitti amanuu jalqabe. Fayyinni ni danda’ama.',
    },
    authorDisplay: 'Sara_Official (Demo)',
    commentsEnabled: true,
    likes: 178,
    likedBy: [],
    isSynthetic: true,
    publishedAt: new Date(Date.now() - 4 * 3600000).toISOString(),
  },
  {
    storyId: 'story_003',
    title: {
      en: 'How Do I Talk to My Parents About Safety?',
      am: 'ለወላጆቼ ስለ ደህንነት እንዴት መናገር እችላለሁ?',
      so: 'Sideen Waalidkay Ugala Hadlaa Ammaanka?',
      om: 'Waa’ee Nageenyaa Maatii Kootti Akkamittiin Hima?',
    },
    category: 'Life & School',
    excerpt: {
      en: 'How can I tell my parents about something that worries me without feeling ashamed or blamed?',
      am: 'ሳላፍር ወይም ሳልወቀስ የሚያሳስበኝን ነገር ለወላጆቼ እንዴት መንገር እችላለሁ?',
      so: 'Sideen waalidkay ugu sheegi karaa wax i welwelinaya anigoon xishoon ama la i eedayn?',
      om: 'Osoo hin qaana’in ykn hin komatamin wanta na yaaddessu maatii kootti akkamittiin himuu danda’a?',
    },
    body: {
      en: 'Sometimes young girls stay silent because they think adults will blame them or say it is normal. Reading Parent & Child guides helped me realise that trusted adults want to keep us safe. I practiced what to say first, and when I spoke to my aunt, she listened calmly and believed me.',
      am: 'አንዳንድ ጊዜ ወጣት ልጃገረዶች አዋቂዎች ይወቅሱናል ብለው ስለሚያስቡ ዝም ይላሉ። የወላጅ እና ልጅ መመሪያዎችን ማንበቤ ታማኝ አዋቂዎች ደህንነታችንን መጠበቅ እንደሚፈልጉ እንድረዳ ረዳኝ። መጀመሪያ የምለውን ተለማመድኩ፤ ለአክስቴ ስነግራትም በእርጋታ አዳምጣ አመነችኝ።',
      so: 'Mararka qaarkood gabdhuhu way aamusaan iyagoo u malaynaya in dadka waaweyni eedayn doonaan. Akhrinta hagaha Waalidka & Ilmaha ayaa i caawisay. Markii aan eeddaday la hadlay, si degan ayay ii dhegaysatay wayna i rumaysatay.',
      om: 'Yeroo tokko tokko shamarran gurguddoon nu komatu jedhanii callisu. Qajeelfama Maatii fi Daa’imaa dubbisuun namoonni gurguddoon amanamoon nageenya keenya eeguu akka barbaadan na hubachiise. Adaadaa kootti yeroon himu tasgabbiin na dhaggeeffatte.',
    },
    authorDisplay: 'Mimi_Dream (Demo)',
    commentsEnabled: true,
    likes: 122,
    likedBy: [],
    isSynthetic: true,
    publishedAt: new Date(Date.now() - 6 * 3600000).toISOString(),
  },
  {
    storyId: 'story_004',
    title: {
      en: "A Mother's Journey for Her Daughter",
      am: 'የአንዲት እናት ለልጇ ያደረገችው ጉዞ',
      so: 'Safarka Hooyo ee Gabadheeda',
      om: 'Imala Haadhaa Intala Isheetiif',
    },
    category: 'Safety',
    excerpt: {
      en: 'I saw my daughter watching me suffer in silence, and I knew I had to show her that violence is never normal.',
      am: 'ሴት ልጄ በዝምታ ስሰቃይ ስታየኝ አየሁ፤ ጥቃት በፍጹም የተለመደ እንዳልሆነ ማሳየት እንዳለብኝ ተገነዘብኩ።',
      so: 'Waxaan arkay gabadhayda oo i daawanaysa anigoo aamusnaan ku xanuunsanaya, waxaana ogaaday inaan tuso in rabshaddu aanay weligeed caadi ahayn.',
      om: 'Intalli koo callisaan yeroon dhiphadhu na ilaaluu ishee argeen, miidhaan gonkumaa baramaa akka hin taane ishee agarsiisuu akkan qabu bare.',
    },
    body: {
      en: 'For years I stayed quiet, thinking it protected my family. The day I realised my daughter was learning to stay silent too changed everything. Together, we read Slanchi\'s Parent & Child lesson. I told her: "What you saw is not normal. Your body is yours, and you can always tell me." That morning, we both breathed easier.',
      am: 'ለዓመታት ቤተሰቤን የሚጠብቅ መስሎኝ ዝም አልኩ። ልጄም ዝም ማለትን እየተማረች መሆኑን የተገነዘብኩበት ቀን ሁሉንም ቀየረው። አብረን የSlanchiን የወላጅ እና ልጅ ትምህርት አነበብን። "ያየሽው ነገር የተለመደ አይደለም። አካልሽ የአንቺ ነው፣ ሁልጊዜም ልትነግሪኝ ትችያለሽ" አልኳት። በዚያን ጠዋት ሁለታችንም እፎይታ አገኘን።',
      so: 'Sannado badan ayaan aamusnaa. Maalintii aan ogaaday in gabadhaydu ay sidoo kale baranayso aamusnaanta ayaa wax walba beddeshay. Waxaan u sheegay: "Waxa aad aragtay caadi ma aha. Jidhkaagu adiga ayaa leh, mar walbana waad ii sheegi kartaa."',
      om: 'Waggoota hedduuf maatii koo eega jedhee callise. Guyyaan intalli koos callisuu barachaa akka jirtu bare wanta hunda jijjiire. "Wanti argite baramaa miti. Qaamni kee kan keeti, yeroo hunda natti himuu dandeessa" jedheen itti hime.',
    },
    authorDisplay: { en: 'Anonymous', am: 'ያለ ስም', so: 'Qarsoodi', om: 'Dhokataa' },
    commentsEnabled: false,
    likes: 199,
    likedBy: [],
    isSynthetic: true,
    publishedAt: new Date(Date.now() - 24 * 3600000).toISOString(),
  },
];

const comments = [
  {
    commentId: 'cmt_001',
    storyId: 'story_001',
    body: {
      en: 'I believe you. Thank you for speaking up — you are not alone, and it was never your fault.',
      am: 'አምንሻለሁ። ስለተናገርሽ አመሰግናለሁ — ብቻሽን አይደለሽም፣ በፍጹምም ጥፋትሽ አልነበረም።',
      so: 'Waan ku rumaysanahay. Waad ku mahadsan tahay inaad hadashay — keli ma tihid, weligaana khaladkaaga ma ahayn.',
      om: 'Si amana. Dubbachuu keetiif galatoomi — kophaa miti, gonkumaas balleessaa kee hin turre.',
    },
    authorDisplay: 'HopeForward (Demo)',
    status: 'approved',
    moderationReason: {
      en: 'Verified supportive and empathetic message.',
      am: 'የተረጋገጠ ደጋፊ እና ርኅሩኅ መልዕክት።',
      so: 'Fariin taageero iyo naxariis leh oo la xaqiijiyay.',
      om: 'Ergaa deeggarsaa fi gara-laafinaa mirkanoofe.',
    },
    createdAt: new Date(Date.now() - 90 * 60000).toISOString(),
  },
  {
    commentId: 'cmt_002',
    storyId: 'story_001',
    body: {
      en: 'This resonates so deeply. Sending you so much warmth and strength today 💜',
      am: 'ይህ በጥልቀት ይሰማኛል። ዛሬ ብዙ ፍቅርና ጥንካሬ እልክልሻለሁ 💜',
      so: 'Tani si qoto dheer bay ii taabatay. Waxaan kuu soo dirayaa diirimaad iyo xoog maanta 💜',
      om: 'Kun gadi fageenyaan natti dhagahame. Har’a jaalalaa fi jabina guddaa siif erga 💜',
    },
    authorDisplay: { en: 'Anonymous', am: 'ያለ ስም', so: 'Qarsoodi', om: 'Dhokataa' },
    status: 'approved',
    moderationReason: {
      en: 'Passed safety check — respectful community comment.',
      am: 'የደህንነት ፍተሻውን አልፏል — አክባሪ የማህበረሰብ አስተያየት።',
      so: 'Gudbay hubinta ammaanka — faallo ixtiraam leh.',
      om: 'Sakatta’iinsa nageenyaa darbe — yaada kabajaa.',
    },
    createdAt: new Date(Date.now() - 45 * 60000).toISOString(),
  },
  {
    commentId: 'cmt_003',
    storyId: 'story_002',
    body: {
      en: 'Emotional abuse is so hard to explain to others. Thank you for putting it into words.',
      am: 'ስሜታዊ ጥቃትን ለሌሎች ማስረዳት በጣም ከባድ ነው። በቃላት ስላስቀመጥሽው አመሰግናለሁ።',
      so: 'Xadgudubka shucuureed way adag tahay in dadka kale loo sharaxo. Waad ku mahadsan tahay.',
      om: 'Miidhaa miiraa warra biroof ibsuun baay’ee ulfaataa dha. Jechootaan ibsuu keetiif galatoomi.',
    },
    authorDisplay: 'StillStanding (Demo)',
    status: 'approved',
    moderationReason: {
      en: 'Passed safety check — respectful community comment.',
      am: 'የደህንነት ፍተሻውን አልፏል — አክባሪ የማህበረሰብ አስተያየት።',
      so: 'Gudbay hubinta ammaanka — faallo ixtiraam leh.',
      om: 'Sakatta’iinsa nageenyaa darbe — yaada kabajaa.',
    },
    createdAt: new Date(Date.now() - 120 * 60000).toISOString(),
  },
  {
    commentId: 'cmt_demo_blocked',
    storyId: 'story_001',
    body: {
      en: '[Sample blocked comment: victim-blaming / harassing language hidden to protect community]',
      am: '[የታገደ የናሙና አስተያየት፡ ማህበረሰቡን ለመጠበቅ ተደብቋል]',
      so: '[Muunad la joojiyay: hadal dhibaato ah oo la qariyay]',
      om: '[Fakkeenya dhorkame: jechi miidhaa hawaasa eeguuf dhokfame]',
    },
    originalSampleLabel: 'Sample Harassing Comment (Blocked by AI)',
    authorDisplay: { en: 'Moderation Demo', am: 'የማጣሪያ ማሳያ', so: 'Muunadda Dhexdhexaadinta', om: 'Agarsiisa To’annoo' },
    status: 'blocked',
    moderationReason: {
      en: 'Flagged by Slanchi AI Safety Shield: detected potential harassment or victim-blaming ("fault / deserved").',
      am: 'በSlanchi AI Safety Shield ተለይቷል፡ ትንኮሳ ወይም ተጎጂን የመውቀስ ንግግር ተገኝቷል።',
      so: 'Waxaa calaamadeeyay AI Safety Shield: waxaa la ogaaday dhibaato ama eedayn.',
      om: 'Slanchi AI Safety Shield’n qabame: miidhaan ykn komiin argameera.',
    },
    createdAt: new Date(Date.now() - 30 * 60000).toISOString(),
  },
  {
    commentId: 'cmt_demo_review',
    storyId: 'story_001',
    body: { en: 'Hmm?', am: 'እም?', so: 'Hmm?', om: 'Hmm?' },
    authorDisplay: { en: 'Moderation Demo', am: 'የማጣሪያ ማሳያ', so: 'Muunadda Dhexdhexaadinta', om: 'Agarsiisa To’annoo' },
    status: 'pending_review',
    moderationReason: {
      en: 'Comment is very brief or ambiguous and has been held for moderator review.',
      am: 'አስተያየቱ በጣም አጭር ወይም ግልጽ ያልሆነ ስለሆነ ለግምገማ ተይዟል።',
      so: 'Faalladu aad bay u gaaban tahay waxaana loo hayaa dib-u-eegis.',
      om: 'Yaadni baay’ee gabaabaa ykn ifa miti, ilaalchaaf qabameera.',
    },
    createdAt: new Date(Date.now() - 20 * 60000).toISOString(),
  },
];

const moderationLog = [
  {
    id: 'log_001',
    storyId: 'story_001',
    preview: {
      en: 'I believe you. Thank you for speaking up — you are not alone.',
      am: 'አምንሻለሁ። ስለተናገርሽ አመሰግናለሁ — ብቻሽን አይደለሽም።',
      so: 'Waan ku rumaysanahay. Waad ku mahadsan tahay inaad hadashay — keli ma tihid.',
      om: 'Si amana. Dubbachuu keetiif galatoomi — kophaa miti.',
    },
    status: 'approved',
    category: { en: 'Supportive', am: 'ደጋፊ', so: 'Taageero', om: 'Deeggarsa' },
    reason: {
      en: 'Verified supportive and empathetic message.',
      am: 'የተረጋገጠ ደጋፊ እና ርኅሩኅ መልዕክት።',
      so: 'Fariin taageero leh oo la xaqiijiyay.',
      om: 'Ergaa deeggarsaa mirkanoofe.',
    },
    timestamp: new Date(Date.now() - 90 * 60000).toISOString(),
  },
  {
    id: 'log_002',
    storyId: 'story_001',
    preview: {
      en: 'Why are you lying? You probably deserved it, delete this.',
      am: 'ለምን ትዋሻለሽ? ይገባሻል፣ ይህን አጥፊው።',
      so: 'Maxaad been u sheegaysaa? Waad mudan tahay, tirtir tan.',
      om: 'Maaliif sobda? Siif mala, kana haqi.',
    },
    status: 'blocked',
    category: { en: 'Harassment / Victim-Blaming', am: 'ትንኮሳ / ተጎጂን መውቀስ', so: 'Dhibaato / Eedayn', om: 'Miidhaa / Komii' },
    reason: {
      en: 'Flagged by Slanchi AI Safety Shield: detected harassment & victim-blaming.',
      am: 'በSlanchi AI Safety Shield ተለይቷል፡ ትንኮሳ እና ተጎጂን መውቀስ ተገኝቷል።',
      so: 'Waxaa calaamadeeyay AI Safety Shield: waxaa la ogaaday dhibaato iyo eedayn.',
      om: 'Slanchi AI Safety Shield’n qabame: miidhaa fi komiin argameera.',
    },
    timestamp: new Date(Date.now() - 30 * 60000).toISOString(),
  },
  {
    id: 'log_003',
    storyId: 'story_001',
    preview: { en: 'Hmm?', am: 'እም?', so: 'Hmm?', om: 'Hmm?' },
    status: 'pending_review',
    category: { en: 'Uncertain — Held for Review', am: 'ግልጽ ያልሆነ — ለግምገማ ተይዟል', so: 'Aan caddeyn — Dib-u-eegis', om: 'Hin mirkanoofne — Ilaalchaaf' },
    reason: {
      en: 'Comment is brief/ambiguous and held for human review.',
      am: 'አስተያየቱ አጭር/ግልጽ ያልሆነ ስለሆነ ለግምገማ ተይዟል።',
      so: 'Faalladu way gaaban tahay waxaana loo hayaa dib-u-eegis.',
      om: 'Yaadni gabaabaa/ifa waan hin taaneef ilaalchaaf qabame.',
    },
    timestamp: new Date(Date.now() - 20 * 60000).toISOString(),
  },
];

const parentChildArticles = [
  {
    articleId: 'pc_001',
    topicId: 'pc_topic_child',
    audience: 'child',
    ageGroup: { en: '3–8 years', am: '3–8 ዓመት', so: '3–8 sano', om: 'waggaa 3–8' },
    order: 1,
    title: {
      en: 'Your Body Belongs to You',
      am: 'አካልሽ የአንቺ ነው',
      so: 'Jidhkaagu Adiga Ayaa Leh',
      om: 'Qaamni Kee Kan Keeti',
    },
    body: {
      en: 'Every part of your body belongs to you — including your private body parts (the parts covered by your underwear or swimsuit). Consent means someone asks first and respects your "no". No one should touch your private parts or touch you in a way that feels scared, uncomfortable, or confused, except when a parent or doctor needs to keep you healthy with a parent nearby. If someone touches you in a way that feels wrong, it is never your fault. Tell a trusted adult right away.',
      am: 'እያንዳንዱ የአካልሽ ክፍል የአንቺ ነው — የግል የአካል ክፍሎችሽን ጨምሮ (በውስጥ ልብስ ወይም በመዋኛ ልብስ የሚሸፈኑ ክፍሎች)። ፈቃድ ማለት ሰው አስቀድሞ ሲጠይቅሽ እና "አይ" ማለትሽን ሲያከብር ነው። ማንም ሰው እንድትፈሪ ወይም ምቾት እንዳይሰማሽ በሚያደርግ መልኩ ሊነካሽ አይገባም። አንድ ሰው መጥፎ በሚሰማሽ መልኩ ከነካሽ፣ በፍጹም ጥፋትሽ አይደለም። ወዲያውኑ ለምታምኚው አዋቂ ሰው ንገሪ።',
      so: 'Qayb kasta oo jidhkaaga ka mid ah adiga ayaa leh — oo ay ku jiraan qaybaha gaarka ah ee jidhkaaga (meelaha dharka hoose daboolo). Ogolaansho waxay ka dhigan tahay in qofku ku weydiiyo oo uu ixtiraamo "maya" daada. Qofna kuma taaban karo si cabsi ama raaxo-darro ku gelisa. Weligaa khaladkaaga ma aha. Isla markiiba u sheeg qof weyn oo aad ku kalsoon tahay.',
      om: 'Kutaan qaama keetii hundi kan keeti — kutaalee qaama dhuunfaa (kutaalee uffata jalaatiin haguugaman) dabalatee. Hayyamni jechuun namni tokko dursa si gaafatee "lakkii" kee kabajuu dha. Namni kamiyyuu haala sodaachisaa ykn hin tolleen si tuquu hin qabu. Gonkumaa balleessaa kee miti. Yeroodhuma nama guddaa amantuutti himi.',
    },
    keyMessages: {
      en: [
        'Your body belongs to you.',
        'No one has the right to touch you in a way that feels wrong.',
        'You can always say no.',
        'Tell a trusted adult if something feels wrong.',
      ],
      am: [
        'አካልሽ የአንቺ ነው።',
        'ማንም መጥፎ በሚሰማሽ መልኩ ሊነካሽ መብት የለውም።',
        'ሁልጊዜ "አይ" ማለት ትችያለሽ።',
        'የተሳሳተ ነገር ከተሰማሽ ለምታምኚው አዋቂ ሰው ንገሪ።',
      ],
      so: [
        'Jidhkaagu adiga ayaa leh.',
        'Qofna xaq uma leh inuu si xun kuu taabto.',
        'Had iyo jeer waad oran kartaa maya.',
        'U sheeg qof weyn oo aad ku kalsoon tahay.',
      ],
      om: [
        'Qaamni kee kan keeti.',
        'Namni kamiyyuu haala hin tolleen si tuquuf mirga hin qabu.',
        'Yeroo hunda lakkii jechuu dandeessa.',
        'Wanti sirrii hin taane yoo sitti dhagahame nama guddaa amantuutti himi.',
      ],
    },
  },
  {
    articleId: 'pc_002',
    topicId: 'pc_topic_child',
    audience: 'child',
    ageGroup: { en: '9–12 years', am: '9–12 ዓመት', so: '9–12 sano', om: 'waggaa 9–12' },
    order: 2,
    title: {
      en: 'Safe Secrets and Unsafe Secrets',
      am: 'ደህንነቱ የተጠበቀ እና አደገኛ ምስጢር',
      so: 'Sirta Ammaanka ah & Sirta Khatarta ah',
      om: 'Iccitii Nageenyaa fi Iccitii Balaa Qabu',
    },
    body: {
      en: 'There are two kinds of secrets. Safe secrets make you feel happy and excited — like a birthday surprise. Unsafe secrets make you feel scared, worried, or confused. If a grown-up asks you to keep an unsafe secret, especially about touching or hurting, you should tell a trusted adult right away.',
      am: 'ሁለት ዓይነት ምስጢሮች አሉ። ደህንነታቸው የተጠበቁ ምስጢሮች ያስደስቱሻል — እንደ የልደት ሰርፕራይዝ። አደገኛ ምስጢሮች ግን ያስፈሩሻል ወይም ያስጨንቁሻል። ማንም አዋቂ ስለ መንካት ወይም ስለ መጉዳት ምስጢር እንድትይዢ ከጠየቀሽ፣ ወዲያውኑ ለምታምኚው አዋቂ ሰው ንገሪ።',
      so: 'Waxaa jira laba nooc oo sir ah. Sirta ammaanka ah waxay ku dareensiisaa farxad. Sirta khatarta ah waxay keentaa cabsi. Weligaa ha qarin sir ku saabsan dhaawac ama taabasho xun.',
      om: 'Iccitiin gosa lama qaba. Iccitiin nageenyaa gammachuu sitti uuma. Iccitiin balaa qabu immoo sodaa fi yaaddoo sitti fida. Iccitii waa’ee miidhaa ykn tuqaatii gadhee gonkumaa hin dhoksin.',
    },
    keyMessages: {
      en: [
        'Safe secrets feel happy; unsafe secrets feel scary.',
        'Never keep a secret about being touched or hurt.',
        'Telling an adult about an unsafe secret is the right thing to do.',
      ],
      am: [
        'ደህንነቱ የተጠበቀ ምስጢር ያስደስታል፤ አደገኛው ያስፈራል።',
        'ስለ መነካት ወይም መጎዳት ምስጢር በፍጹም አትያዢ።',
        'አደገኛ ምስጢርን ለታማኝ አዋቂ መናገር ትክክለኛ ነገር ነው።',
      ],
      so: [
        'Sirta wanaagsan waa farxad; tan xun waa cabsi.',
        'Weligaa ha qarin sir ku saabsan dhaawac.',
        'U sheegidda qof weyn waa tallaabada saxda ah.',
      ],
      om: [
        'Iccitiin gaariin gammachuu qaba; inni gadheen sodaachisaa dha.',
        'Waa’ee tuqamuu ykn miidhamuu gonkumaa hin dhoksin.',
        'Nama guddaa amantutti himuun tarkaanfii sirrii dha.',
      ],
    },
  },
  {
    articleId: 'pc_003',
    topicId: 'pc_topic_child',
    audience: 'child',
    ageGroup: { en: '3–18 years', am: '3–18 ዓመት', so: '3–18 sano', om: 'waggaa 3–18' },
    order: 3,
    title: {
      en: 'Who Are Your Trusted Adults?',
      am: 'ታማኝ አዋቂዎችሽ እነማን ናቸው?',
      so: 'Yaa ah Dadka Waaweyn ee Aad Ku Kalsoon Tahay?',
      om: 'Namoonni Gurguddoon Amantu Eenyufa’i?',
    },
    body: {
      en: 'A trusted adult is a grown-up you feel safe with and who listens calmly to you. It could be a parent, grandparent, aunt, uncle, teacher, or school counsellor. If the first person you tell does not help, keep telling another trusted adult until you are heard.',
      am: 'ታማኝ አዋቂ ማለት አብረሽው ደህንነት የሚሰማሽ እና በእርጋታ የሚያዳምጥሽ አዋቂ ሰው ነው። ወላጅ፣ አያት፣ አክስት፣ አጎት ወይም መምህር ሊሆን ይችላል። የመጀመሪያው ሰው ካልረዳሽ ለሌላ ታማኝ አዋቂ ንገሪ።',
      so: 'Qof weyn oo la aamini karo waa qof aad ammaan ku dareento oo si degan kuu dhegaysta. Haddii qofka koowaad ku caawin waayo, u sheeg qof kale.',
      om: 'Namni guddaan amanamaan nama biratti nageenyi sitti dhagahamuu fi tasgabbiin si dhaggeeffatu dha. Yoo namni jalqabaa si hin gargaarre nama biraatti himi.',
    },
    keyMessages: {
      en: [
        'A trusted adult listens calmly and helps keep you safe.',
        'You can have more than one trusted adult.',
        'If one person does not help, tell another.',
      ],
      am: [
        'ታማኝ አዋቂ በእርጋታ ያዳምጥሻል እና ደህንነትሽን ይጠብቃል።',
        'ከአንድ በላይ ታማኝ አዋቂዎች ሊኖሩሽ ይችላሉ።',
        'አንድ ሰው ካልረዳሽ ለሌላ ንገሪ።',
      ],
      so: [
        'Qofka la aamini karo wuu ku dhegaystaa.',
        'Waxaad yeelan kartaa in ka badan hal qof.',
        'Haddii mid ku caawin waayo, mid kale u sheeg.',
      ],
      om: [
        'Namni amanamaan tasgabbiin si dhaggeeffata.',
        'Nama amanamaa tokkoo ol qabaachuu dandeessa.',
        'Yoo tokko si hin gargaarre kan biraatti himi.',
      ],
    },
  },
  {
    articleId: 'pc_004',
    topicId: 'pc_topic_caregiver',
    audience: 'caregiver',
    ageGroup: { en: 'Parents & Caregivers', am: 'ለወላጆች እና አሳዳጊዎች', so: 'Waalidiinta & Daryeelayaasha', om: 'Maatii fi Kunuunsitoota' },
    order: 1,
    title: {
      en: 'How to Talk to Your Child About Feelings & Body Safety',
      am: 'ከልጅዎ ጋር ስለ ስሜት እና የአካል ደህንነት እንዴት ማውራት እንደሚቻል',
      so: 'Sida Ilmahaaga Loogala Hadlo Dareenka & Ammaanka Jidhka',
      om: 'Daa’ima Kee Waliin Waa’ee Miiraa fi Nageenya Qaamaa Akkamitti Haasa’ama',
    },
    body: {
      en: 'Starting open conversations early builds trust and confidence. Use clear, respectful names for body parts and practise saying "no" in everyday play. Reassure your child regularly that they will never be blamed or punished for telling you something that scared or hurt them.',
      am: 'ቀደም ብለው ግልጽ ውይይቶችን መጀመር እምነትን እና በራስ መተማመንን ይገነባል። ልጅዎ የሚያስፈራውን ወይም የሚጎዳውን ነገር ስለነገረዎት በፍጹም እንደማይወቀስ ወይም እንደማይቀጣ ሁልጊዜ ያረጋግጡለት።',
      so: 'Bilowga wadahadalka furan goor hore wuxuu dhisaa kalsooni. U xaqiiji ilmahaaga inaan weligood la eedayn doonin haddii ay kuu sheegaan wax cabsi geliyay.',
      om: 'Dafanii marii ifaa jalqabuun amanamummaa ijaara. Daa’imni kee waan ishee sodaachise ykn miidhe sitti himuun gonkumaa akka hin adabamne yeroo hunda mirkaneessi.',
    },
    keyMessages: {
      en: [
        'Open conversations build trust and confidence.',
        'Practise saying no in everyday, low-stakes moments.',
        'Reassure your child they will never be in trouble for telling you.',
      ],
      am: [
        'ግልጽ ውይይቶች እምነትን እና በራስ መተማመንን ይገነባሉ።',
        'በዕለት ተዕለት ሁኔታዎች "አይ" ማለትን ይለማመዱ።',
        'ልጅዎ ስለነገረዎት በፍጹም እንደማይቀጣ ያረጋግጡለት።',
      ],
      so: [
        'Wadahadalka furan wuxuu dhisaa kalsoonida.',
        'Ku celceli maya-dha maalinlaha ah.',
        'U xaqiiji inaan la ciqaabi doonin.',
      ],
      om: [
        'Mariin ifaa amanamummaa ijaara.',
        'Yeroo hundaa lakkii jechuu shaakalaa.',
        'Sitti himuu isaaniif akka hin adabamne mirkaneessi.',
      ],
    },
  },
  {
    articleId: 'pc_005',
    topicId: 'pc_topic_caregiver',
    audience: 'caregiver',
    ageGroup: { en: 'Parents & Caregivers', am: 'ለወላጆች እና አሳዳጊዎች', so: 'Waalidiinta & Daryeelayaasha', om: 'Maatii fi Kunuunsitoota' },
    order: 2,
    title: {
      en: 'If Your Child Tells You Something Happened',
      am: 'ልጅዎ አንድ ነገር እንደተፈጸመ ቢነግርዎት ምን ማድረግ አለብዎት',
      so: 'Haddii Ilmahaagu Kuu Sheego Wax Dhacay',
      om: 'Yoo Daa’imni Kee Waan Uumame Sitti Hime',
    },
    body: {
      en: 'If your child shares a safety concern, stay calm and listen with love. Thank them for telling you, reassure them that it is not their fault, and tell them you believe them. Avoid pressuring or repeatedly questioning them for details. Prioritise their safety and seek trauma-informed professional support.',
      am: 'ልጅዎ የደህንነት ስጋትን ቢያካፍልዎት፣ ተረጋግተው በፍቅር ያዳምጡ። ስለነገሩዎት ያመስግኑ፣ ጥፋታቸው እንዳልሆነ ያረጋግጡ እና እንደሚያምኗቸው ይንገሯቸው። ዝርዝሮችን በተደጋጋሚ አይጠይቁ፤ ደህንነታቸውን በማስቀደም የባለሙያ ድጋፍ ይፈልጉ።',
      so: 'Haddii ilmahaagu kuu sheego welwel ammaan, is deji oo si naxariis leh u dhegayso. U sheeg inaad rumaysan tahay oo aanay khaladka lahayn. Ha ku celcelin su’aalo cadaadis ah.',
      om: 'Yoo daa’imni kee yaaddoo nageenyaa sitti hime, tasgabbaa’iitii jaalalaan dhaggeeffadhu. Akka amantuufi balleessaa isaanii akka hin taane itti himi. Gaaffii irra deddeebitee hin dhiibin.',
    },
    keyMessages: {
      en: [
        'Stay calm — your reaction helps your child feel safe.',
        'Believe your child and say: "It is not your fault."',
        'Do not pressure or repeatedly question for details.',
        'Seek trauma-informed professional support.',
      ],
      am: [
        'ተረጋጉ — የእርስዎ ምላሽ ልጅዎ ደህንነት እንዲሰማው ያደርጋል።',
        'ልጅዎን ይመኑ እና "ጥፋትሽ አይደለም" ይበሉ።',
        'ዝርዝሮችን ደጋግመው በጫና አይጠይቁ።',
        'የባለሙያ ድጋፍ ይፈልጉ።',
      ],
      so: [
        'Is deji — falcelintaadu waxay ilmaha siinaysaa ammaan.',
        'Rumayso ilmahaaga una sheeg inaanay khalad lahayn.',
        'Ha ku cadaadin su’aalo badan.',
        'Raadi taageero xirfad leh.',
      ],
      om: [
        'Tasgabbaa’i — deebiin kee daa’imaaf nageenya kenna.',
        'Daa’ima kee amaniitii "balleessaa kee miti" jedhi.',
        'Odeeffannoof dhiibbaa irra deddeebii hin godhin.',
        'Deeggarsa ogeessaa barbaadi.',
      ],
    },
  },
  {
    articleId: 'pc_006',
    topicId: 'pc_topic_caregiver',
    audience: 'caregiver',
    ageGroup: { en: 'Mother & Daughter', am: 'እናት እና ሴት ልጅ', so: 'Hooyo & Gabadh', om: 'Haadha & Intala' },
    order: 3,
    title: {
      en: 'Breaking the Silence: Talking With Your Daughter',
      am: 'ዝምታውን መስበር፡ ከሴት ልጅሽ ጋር መነጋገር',
      so: 'Jebinta Aamusnaanta: La Hadalka Gabadhaada',
      om: 'Callisa Cabsuu: Intala Kee Waliin Haasa’uu',
    },
    body: {
      en: 'Sometimes daughters watch their mothers suffer in silence and learn to think pain is normal. Sitting together and saying gently: "What you saw is not normal. Your body is yours, and you can always tell me anything" opens the door so your daughter knows she does not have to stay silent.',
      am: 'አንዳንድ ጊዜ ሴት ልጆች እናታቸው በዝምታ ስትሰቃይ አይተው ይህ የተለመደ ነው ብለው ያስባሉ። አብራችሁ ተቀምጣችሁ "ያየሽው ነገር የተለመደ አይደለም። አካልሽ የአንቺ ነው፣ ሁልጊዜም ማንኛውንም ነገር ልትነግሪኝ ትችያለሽ" ማለት ልጅሽ ዝም እንዳትል በር ይከፍታል።',
      so: 'Mararka qaarkood gabdhuhu waxay arkaan hooyadood oo aamusnaan ku xanuunsanaysa. Inaad u sheegto: "Waxa aad aragtay caadi ma aha. Jidhkaagu adiga ayaa leh, mar walbana waad ii sheegi kartaa" waxay furaysaa wadahadal badbaado leh.',
      om: 'Yeroo tokko tokko shamarran haati isaanii callisaan yoo dhiphattu arganii waan baramaa itti fakkaata. Waliin taa’anii "Wanti argite baramaa miti. Qaamni kee kan keeti, yeroo hunda waan barbaadde natti himuu dandeessa" jechuun callisa cabsa.',
    },
    keyMessages: {
      en: [
        'What you saw is not normal.',
        'Your body is yours, and you can always tell me.',
        'We heal and break the cycle of silence together.',
      ],
      am: [
        'ያየሽው ነገር የተለመደ አይደለም።',
        'አካልሽ የአንቺ ነው፣ ሁልጊዜም ልትነግሪኝ ትችያለሽ።',
        'የዝምታውን ሰንሰለት አብረን እንሰብራለን።',
      ],
      so: [
        'Waxa aad aragtay caadi ma aha.',
        'Jidhkaagu adiga ayaa leh, mar walbana waad ii sheegi kartaa.',
        'Si wada jir ah ayaan u jabinaynaa aamusnaanta.',
      ],
      om: [
        'Wanti argite baramaa miti.',
        'Qaamni kee kan keeti, yeroo hunda natti himuu dandeessa.',
        'Marsaa callisaa waliin cabsina.',
      ],
    },
  },
];

const safetyToolkitSections = [
  {
    sectionId: 'pst_001',
    order: 1,
    icon: '👁️',
    title: { en: 'Stay Aware', am: 'ንቁ ይሁኑ', so: 'Foojignow', om: 'Dammaqoo Ta’i' },
    summary: {
      en: 'Ways to notice situations or patterns that may signal increasing risk.',
      am: 'እየጨመረ የመጣ ስጋትን ሊያሳዩ የሚችሉ ሁኔታዎችን የመለየት መንገዶች።',
      so: 'Hababka lagu ogaado xaaladaha muujinaya khatar sii kordheysa.',
      om: 'Karaalee haalawwan balaa dabalaa jiran itti hubatan.',
    },
    body: {
      en: 'Being aware of your surroundings and patterns in relationships helps you make informed choices. Notice escalating anger, isolation, or moments when you feel unsafe. Awareness is never about blaming you — it is about giving you information and options.',
      am: 'አካባቢሽን እና በግንኙነት ውስጥ ያሉ ሁኔታዎችን ማስተዋል መረጃ ላይ የተመሰረተ ምርጫ እንድታደርጊ ይረዳሻል። ንቁ መሆን በፍጹም ጥፋተኛ ስለመሆን አይደለም።',
      so: 'La socoshada agagaarkaaga iyo hab-dhaqanka xiriirka waxay kaa caawisaa inaad gaarto go’aamo xog ogaal ah. Weligaa khaladkaaga ma aha.',
      om: 'Naannoo kee fi haala hidhata keetii hubachuun murtoo beekumsa irratti hundaa’e gochuuf si gargaara. Kun gonkumaa si komachuu miti.',
    },
    disclaimer: {
      en: 'Abuse is never the fault of the person experiencing it. No strategy guarantees safety. These tips support your choices without placing responsibility on you.',
      am: 'ጥቃት በፍጹም የደረሰበት ሰው ጥፋት አይደለም። የትኛውም ስልት 100% ደህንነትን ዋስትና አይሰጥም።',
      so: 'Xadgudubku weligii khaladka qofka la kulma ma aha. Xeeladna dammaanad kama qaaddo badbaadada.',
      om: 'Miidhaan gonkumaa balleessaa nama irra gahuu miti. Tooftaan kamiyyuu nageenya guutuu hin mirkaneessu.',
    },
  },
  {
    sectionId: 'pst_002',
    order: 2,
    icon: '🥋',
    title: { en: 'Self-Defence Basics', am: 'መሰረታዊ ራስን መከላከያ', so: 'Aasaaska Is-Difaaca', om: 'Bu’uura Of-Ittisaa' },
    summary: {
      en: 'Guidance on qualified, age-appropriate self-defence training and situational awareness.',
      am: 'ስለ ብቁ እና ከዕድሜ ጋር የሚስማማ ራስን የመከላከል ስልጠና መረጃ።',
      so: 'Hagitaan ku saabsan tababarka is-difaaca ee tayada leh.',
      om: 'Qajeelfama leenjii of-ittisaa gahumsa qabuu fi dammaqina haalaa.',
    },
    body: {
      en: 'Working with a qualified self-defence instructor builds confidence, posture, voice projection, and practical boundary-setting skills. Look for community courses designed specifically for women and girls rather than relying on unverified online tricks.',
      am: 'ብቁ ከሆነ ራስን የመከላከል አሰልጣኝ ጋር መስራት በራስ መተማመንን፣ የድምጽ ጥንካሬን እና ወሰን የማስከበር ክህሎትን ይገነባል።',
      so: 'La shaqaynta macallin is-difaac oo aqoon leh waxay dhisaysaa kalsoonida iyo xirfadaha xuduud-dejinta.',
      om: 'Leenjisaa of-ittisaa gahumsa qabu waliin hojjechuun ofitti amanamummaa fi dandeettii daangaa kabachiisuu ijaara.',
    },
    disclaimer: {
      en: 'Self-defence training does not guarantee safety and is never a substitute for support. Violence is never the fault of the person experiencing it.',
      am: 'ራስን የመከላከል ስልጠና ዋስትና አይሰጥም፤ ጥቃትም በፍጹም የጥቃቱ ሰለባ ጥፋት አይደለም።',
      so: 'Tababarka is-difaaca dammaanad kama qaado badbaadada. Rabshaddu weligeed khaladkaaga ma aha.',
      om: 'Leenjiin of-ittisaa nageenya guutuu hin mirkaneessu. Jeequmsi gonkumaa balleessaa kee miti.',
    },
  },
  {
    sectionId: 'pst_003',
    order: 3,
    icon: '📋',
    title: { en: 'Personal Safety Planning', am: 'የግል ደህንነት እቅድ', so: 'Qorsheynta Ammaanka Shakhsiga', om: 'Karoora Nageenya Dhuunfaa' },
    summary: {
      en: 'Practical steps for preparing a safe place, trusted contact, and essential items.',
      am: 'ደህንነቱ የተጠበቀ ቦታ፣ ታማኝ ሰው እና አስፈላጊ ነገሮችን የማዘጋጀት እርምጃዎች።',
      so: 'Tallaabooyin wax ku ool ah oo loogu diyaargaroobo meel ammaan ah iyo qof la aamini karo.',
      om: 'Tarkaanfilee qabatamaa bakka nageenyaa, nama amanamaa fi meeshaalee barbaachisoo qopheessuu.',
    },
    body: {
      en: 'A personal safety plan is a private set of steps tailored to your life: identifying a safe place you can go, memorising one trusted phone number, keeping important IDs or documents accessible, and choosing a code word with a friend or family member.',
      am: 'የግል የደህንነት እቅድ ለህይወትሽ የተበጀ የግል እርምጃ ነው፡ መሄድ የምትችዪበትን ደህንነቱ የተጠበቀ ቦታ መለየት፣ የአንድ ታማኝ ሰው ስልክ መያዝ እና አስፈላጊ ሰነዶችን ማዘጋጀትን ያካትታል።',
      so: 'Qorshaha ammaanka shakhsiga ahi waa tallaabooyin kuu gaar ah: ogaanshaha meel ammaan ah, xafididda hal lambar oo la aamini karo, iyo diyaarinta dukumentiyada muhiimka ah.',
      om: 'Karoorri nageenya dhuunfaa tarkaanfilee jireenya keetiif qophaa’anii dha: bakka nageenyaa adda baasuu, lakkoofsa bilbilaa nama amanamaa yaadachuu fi waraqaa eenyummaa qopheessuu.',
    },
    disclaimer: {
      en: 'Only you understand your situation fully. A safety plan supports your choices — abuse is never your fault, whatever your reaction.',
      am: 'ሁኔታሽን ሙሉ በሙሉ የምትረጂው አንቺ ብቻ ነሽ። ጥቃት በፍጹም ጥፋትሽ አይደለም።',
      so: 'Adiga uun baa si buuxda u fahmaya xaaladdaada. Xadgudubku weligii khaladkaaga ma aha.',
      om: 'Haala kee guutummaatti kan hubatu si qofa. Miidhaan gonkumaa balleessaa kee miti.',
    },
  },
];

const helpServices = [
  {
    serviceId: 'svc_001',
    name: {
      en: 'Example: Women\'s Support Helpline',
      am: 'የሴቶች ድጋፍ የስልክ መስመር (ናሙና)',
      so: 'Khadka Caawimaadda Dumarka (Muunad)',
      om: 'Sarara Gargaarsa Dubartootaa (Fakkeenya)',
    },
    type: 'hotline',
    description: {
      en: 'Example description: a confidential phone line for women and girls experiencing or at risk of violence. Availability has not been confirmed.',
      am: 'የምሳሌ መግለጫ፡ ጥቃት ለደረሰባቸው ወይም ስጋት ላይ ላሉ ሴቶች እና ልጃገረዶች ሚስጥራዊ የስልክ ድጋፍ። አገልግሎቱ መኖሩ አልተረጋገጠም።',
      so: 'Sharaxaad tusaale ah: khad telefoon oo qarsoodi ah oo loogu talagalay dumarka iyo gabdhaha. Helitaankiisa lama xaqiijin.',
      om: 'Ibsa fakkeenyaa: sarara bilbilaa iccitii dubartootaa fi shamarraniif. Argamuun isaa hin mirkanoofne.',
    },
    contactMethod: {
      en: 'Phone support (no live number supplied)',
      am: 'ስልክ (ትክክለኛ ቁጥር አልተሰጠም)',
      so: 'Taageero telefoon (lambar dhab ah lama hayo)',
      om: 'Deeggarsa bilbilaa (lakkoofsi dhugaa hin jiru)',
    },
    coverage: { en: 'National', am: 'ሀገር አቀፍ', so: 'Qaran', om: 'Biyyaalessa' },
    cost: { en: 'Free', am: 'ነፃ', so: 'Bilaash', om: 'Bilisa' },
    operatingHours: { en: '24 hours, 7 days', am: 'በሳምንት 7 ቀን፣ 24 ሰዓት', so: '24 saac, 7 maalmood', om: 'Sa’aatii 24, guyyaa 7' },
    verificationStatus: 'sample',
    lastChecked: null,
    isSample: true,
  },
  {
    serviceId: 'svc_002',
    name: {
      en: 'Example: Safe House & Shelter Network',
      am: 'ደህንነቱ የተጠበቀ መጠለያ እና የአንድ-ማቆሚያ ማዕከል (ናሙና)',
      so: 'Shabakadda Hoyga Ammaanka ah (Muunad)',
      om: 'Networkii Mana Nageenyaa fi Wiirtuu Tokkicha (Fakkeenya)',
    },
    type: 'shelter',
    description: {
      en: 'Example description: emergency or transitional shelter and support for women and children. Availability has not been confirmed.',
      am: 'የምሳሌ መግለጫ፡ ለሴቶች እና ለህጻናት አስቸኳይ ወይም ጊዜያዊ መጠለያና ድጋፍ። አገልግሎቱ መኖሩ አልተረጋገጠም።',
      so: 'Sharaxaad tusaale ah: hoy degdeg ah ama ku meel gaar ah iyo taageero. Helitaankiisa lama xaqiijin.',
      om: 'Ibsa fakkeenyaa: bakka qubannaa ariifataa ykn yeroo muraasaa fi deeggarsa. Argamuun isaa hin mirkanoofne.',
    },
    contactMethod: {
      en: 'Referral through a local service (no live number supplied)',
      am: 'በአካባቢው አገልግሎት ማጣቀሻ (ትክክለኛ ቁጥር አልተሰጠም)',
      so: 'Gudbin adeeg maxalli ah (lambar dhab ah lama hayo)',
      om: 'Karaa tajaajila naannoo (lakkoofsi dhugaa hin jiru)',
    },
    coverage: { en: 'Multiple cities', am: 'በተለያዩ ከተሞች', so: 'Magaalooyin badan', om: 'Magaalota hedduu' },
    cost: { en: 'Free', am: 'ነፃ', so: 'Bilaash', om: 'Bilisa' },
    operatingHours: { en: '24 hours', am: '24 ሰዓት', so: '24 saacadood', om: 'Sa’aatii 24' },
    verificationStatus: 'sample',
    lastChecked: null,
    isSample: true,
  },
  {
    serviceId: 'svc_003',
    name: {
      en: 'Example: Legal Aid Clinic',
      am: 'የህግ እርዳታ ክሊኒክ (ናሙና)',
      so: 'Rugta Gargaarka Sharciga (Muunad)',
      om: 'Kilinika Gargaarsa Seeraa (Fakkeenya)',
    },
    type: 'legal',
    description: {
      en: 'Example description: legal information about rights, protection orders, and possible options. No provider or fee has been confirmed.',
      am: 'የምሳሌ መግለጫ፡ ስለ መብቶች፣ የጥበቃ ትእዛዞች እና የህግ አማራጮች መረጃ። አገልግሎት ሰጪውም ሆነ ክፍያው አልተረጋገጡም።',
      so: 'Sharaxaad tusaale ah: macluumaad ku saabsan xuquuqda iyo ikhtiyaarrada sharciga. Adeeg-bixiyaha iyo khidmadda lama xaqiijin.',
      om: 'Ibsa fakkeenyaa: mirga fi filannoo seeraa irratti odeeffannoo. Tajaajila kennituun fi kaffaltiin hin mirkanoofne.',
    },
    contactMethod: {
      en: 'Email enquiry (no live address supplied)',
      am: 'ኢሜይል (ትክክለኛ አድራሻ አልተሰጠም)',
      so: 'Iimayl (cinwaan dhab ah lama hayo)',
      om: 'Imeelii (teessoon dhugaa hin jiru)',
    },
    coverage: { en: 'Addis Ababa & Regional', am: 'አዲስ አበባ እና ክልሎች', so: 'Addis Ababa & Gobollada', om: 'Finfinnee fi Naannolee' },
    cost: { en: 'Free', am: 'ነፃ', so: 'Bilaash', om: 'Bilisa' },
    operatingHours: { en: 'Mon–Fri, 8:30am–5:00pm', am: 'ሰኞ–አርብ፣ 8:30–5:00', so: 'Isniin–Jimce, 8:30am–5:00pm', om: 'Wiixata–Jimaata, 8:30–5:00' },
    verificationStatus: 'sample',
    lastChecked: null,
    isSample: true,
  },
  {
    serviceId: 'svc_005',
    name: {
      en: 'Example: Community Counselling Desk',
      am: 'የወጣቶች እና ቤተሰብ የምክር አገልግሎት (ያልተረጋገጠ)',
      so: 'Xafiiska La-talinta Dhalinyarada & Qoyska (Aan La Xaqiijin)',
      om: 'Waajjira Gorsa Dargaggootaa fi Maatii (Hin Mirkanoofne)',
    },
    type: 'counselling',
    description: {
      en: 'Example description: community counselling with example hours and fees. No provider details have been confirmed.',
      am: 'የምሳሌ መግለጫ፡ የማህበረሰብ የምክር አገልግሎት፤ ሰዓታትና ክፍያዎች ምሳሌዎች ናቸው። የአገልግሎት ሰጪው አልተረጋገጠም።',
      so: 'Sharaxaad tusaale ah: la-talin bulsho oo leh saacado iyo kharash tusaale ah. Adeeg-bixiyaha lama xaqiijin.',
      om: 'Ibsa fakkeenyaa: gorsa hawaasaa kan sa’aatii fi kaffaltiin fakkeenya ta’an. Tajaajila kennituun hin mirkanoofne.',
    },
    contactMethod: {
      en: 'In-person enquiry (no verified contact supplied)',
      am: 'በአካል መጠየቅ (የተረጋገጠ መገናኛ የለም)',
      so: 'Booqasho qofeed (xiriir la xaqiijiyay lama hayo)',
      om: 'Qaamaan gaafachuu (walqunnamtiin mirkanaa’e hin jiru)',
    },
    coverage: { en: 'Regional towns', am: 'የክልል ከተሞች', so: 'Magaalooyinka gobollada', om: 'Magaalota naannoo' },
    cost: { en: 'Low-cost (approx. 100–250 ETB)', am: 'ዝቅተኛ ክፍያ (100–250 ብር ገደማ)', so: 'Qiimo jaban (100–250 ETB)', om: 'Kaffaltii xiqqaa (ETB 100–250)' },
    operatingHours: { en: 'Mon–Sat (unconfirmed)', am: 'ሰኞ–ቅዳሜ (ያልተረጋገጠ)', so: 'Isniin–Sabti (aan la xaqiijin)', om: 'Wiixata–Sanbata (hin mirkanoofne)' },
    verificationStatus: 'unverified',
    lastChecked: null,
    isSample: true,
  },
  {
    serviceId: 'svc_006',
    name: {
      en: 'Example: Private Trauma-Informed Therapy',
      am: 'የግል የአዕምሮ ጤና ሕክምና ክሊኒክ (ክፍያ ያለው ናሙና)',
      so: 'Rugta Gaarka ah ee Caafimaadka Maskaxda (Lacag leh - Muunad)',
      om: 'Kilinika Dhuunfaa Fayyaa Sammuu (Kaffaltii Qabu - Fakkeenya)',
    },
    type: 'counselling',
    description: {
      en: 'Example description: private therapy sessions focused on trauma recovery. Provider qualifications have not been checked.',
      am: 'የምሳሌ መግለጫ፡ በአደጋ ልምድ ማገገም ላይ ያተኮረ የግል ምክር። የባለሙያው ብቃት አልተረጋገጠም።',
      so: 'Sharaxaad tusaale ah: la-talin gaar ah oo diiradda saarta ka soo kabashada dhaawaca. Aqoonsiga adeeg-bixiyaha lama hubin.',
      om: 'Ibsa fakkeenyaa: gorsa dhuunfaa fayyina miidhaa irratti xiyyeeffatu. Gahumsi tajaajila kennituu hin mirkanoofne.',
    },
    contactMethod: {
      en: 'Online enquiry (no live website supplied)',
      am: 'ኦንላይን (ትክክለኛ ድረ-ገጽ አልተሰጠም)',
      so: 'Internetka (mareeg dhab ah lama hayo)',
      om: 'Onlaayinii (marsariitii dhugaa hin jiru)',
    },
    coverage: { en: 'Addis Ababa & Online', am: 'አዲስ አበባ እና ኦንላይን', so: 'Addis Ababa & Online', om: 'Finfinnee fi Onlaayinii' },
    cost: { en: 'Paid (Standard clinic fee)', am: 'በክፍያ (መደበኛ የክሊኒክ ክፍያ)', so: 'Lacag leh (Khidmad rug caadi ah)', om: 'Kaffaltiin (Kaffaltii kilinikaa idilee)' },
    operatingHours: { en: 'Mon–Fri, 9:00am–6:00pm', am: 'ሰኞ–አርብ፣ 9:00–6:00', so: 'Isniin–Jimce, 9:00am–6:00pm', om: 'Wiixata–Jimaata, 9:00–6:00' },
    verificationStatus: 'sample',
    lastChecked: null,
    isSample: true,
  },
  {
    serviceId: 'svc_004',
    name: {
      en: 'Example: Healing Minds Therapy Service',
      am: 'የአዕምሮ ጤና እና የምክር ማዕከል (ናሙና)',
      so: 'Xarunta Caafimaadka Maskaxda & La-talinta (Muunad)',
      om: 'Wiirtuu Fayyaa Sammuu fi Gorsaa (Fakkeenya)',
    },
    type: 'counselling',
    description: {
      en: 'Example description: counselling and emotional support. No provider qualifications or services have been checked.',
      am: 'የምሳሌ መግለጫ፡ የምክር እና ስሜታዊ ድጋፍ። የአገልግሎት ሰጪው ብቃት እና አገልግሎቶቹ አልተረጋገጡም።',
      so: 'Sharaxaad tusaale ah: la-talin iyo taageero shucuureed. Adeegyada iyo aqoonta bixiyaha lama xaqiijin.',
      om: 'Ibsa fakkeenyaa: gorsa fi deeggarsa miiraa. Gahumsi fi tajaajilli kennituu hin mirkanoofne.',
    },
    contactMethod: {
      en: 'Online enquiry (no live website supplied)',
      am: 'ኦንላይን (ትክክለኛ ድረ-ገጽ አልተሰጠም)',
      so: 'Internetka (mareeg dhab ah lama hayo)',
      om: 'Onlaayinii (marsariitii dhugaa hin jiru)',
    },
    coverage: { en: 'Online & In-person', am: 'ኦንላይን እና በአካል', so: 'Online & Goobta', om: 'Onlaayinii fi Qaamaan' },
    cost: { en: 'Free / Sliding scale', am: 'ነፃ / በአቅም መሰረት', so: 'Bilaash / Qiimo dabacsan', om: 'Bilisa / Akka dandeettiitti' },
    operatingHours: { en: 'By appointment', am: 'በቀጠሮ', so: 'Ballan qabsi', om: 'Beellamaan' },
    verificationStatus: 'sample',
    lastChecked: null,
    isSample: true,
  },
];

let reflections = [];
let parentQuestions = [];
let abuseReports = [];
let contactMessages = [];
let safetyPlans = {};
let nextCommentId = 100;

// Content reports log — SRS FR-3.5
// Each entry: { reportId, type ('story'|'comment'), targetId, reportedBy, reason, createdAt }
const contentReports = [];

module.exports = {
  users,
  learnTopics,
  lessons,
  blogPosts,
  shortVideos,
  reflectionQuestions,
  stories,
  comments,
  moderationLog,
  contentReports,
  parentChildArticles,
  safetyToolkitSections,
  helpServices,
  reflections,
  parentQuestions,
  abuseReports,
  contactMessages,
  safetyPlans,
  pickLang,
  get nextCommentId() { return nextCommentId; },
  incrementCommentId() { nextCommentId++; },
};
