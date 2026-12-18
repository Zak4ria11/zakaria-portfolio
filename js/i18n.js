/* Bilingual EN / AR (RTL) runtime & studio-grade Arabic + preserved English terminology */
(() => {
  const DATA = window.PORTFOLIO_DATA;
  if (!DATA) return;

  const clone = v => JSON.parse(JSON.stringify(v));
  const EN_DATA = clone(DATA);
  const STORAGE_KEY = 'zs_lang';

  const AR_CATEGORIES = {
    all: 'الكل',
    events: 'فعاليات',
    commercials: 'إعلانات',
    showreel: 'SHOWREEL',
    motion: 'Motion Graphics',
    documentary: 'وثائقي',
    music: 'موسيقى',
    realestate: 'عقارات',
    'SHORT-FORM ADS': 'إعلانات قصيرة',
  };

  /* Keep role titles crisp in standard post-production Arabic/English studio usage */
  const AR_ROLES = {
    'AI Video Director · Editor · Sound Design': 'AI Video Director · مونتاج · Sound Design',
    'COLORIST & VFX': 'Colorist & VFX',
    'Compositing Artist': 'VFX Compositing Artist',
    'Director · Lead Editor · VFX · Colorist': 'إخراج · Lead Editor · VFX · Colorist',
    'Director · Lead Video Editor · Motion · VFX · Colorist': 'إخراج · Lead Editor · Motion · VFX · Colorist',
    'Event Editor · VFX & Motion Artist · Colorist': 'مونتاج فعاليات · VFX & Motion · Colorist',
    'Graphic Designer · AI Visual Artist': 'Graphic Designer · AI Visual Artist',
    'LEAD EDITOR & VFX': 'Lead Editor & VFX',
    'Lead Editor · Colorist · Sound Design': 'Lead Editor · Colorist · Sound Design',
    'Lead Editor · Motion Graphics · Colorist': 'Lead Editor · Motion Graphics · Colorist',
    'Lead Editor · Motion Graphics · Sound Design': 'Lead Editor · Motion Graphics · Sound Design',
    'Lead Editor · Sound Design · Colorist': 'Lead Editor · Sound Design · Colorist',
    'Lead Editor · Sound Sync · Colorist': 'Lead Editor · Sound Sync · Colorist',
    'Lead Editor · VFX · Colorist': 'Lead Editor · VFX · Colorist',
    'Lead Editor · VFX · Motion Graphics · AI Artist · Colorist': 'Lead Editor · VFX · Motion Graphics · AI Artist · Colorist',
    'MOTION DESIGNER': 'Motion Designer',
    'Motion Designer · Brand Animator': 'Motion Designer · تحريك شعارات',
    'Motion Designer · Broadcast Editor': 'Motion Designer · مونتاج بث تلفزيوني',
    'Motion Designer · Compositor': 'Motion Designer · VFX Compositing',
    'Motion Designer · Editor': 'Motion Designer · مونتاج',
    'Motion Designer · Illustrator': 'Motion Designer · Illustrator',
    'Motion Designer · Infographic Artist': 'Motion Designer · Infographic',
    'Motion Graphics Artist': 'Motion Graphics Artist',
    'REMOTE VIDEO EDITOR': 'Remote Video Editor',
    'VFX & Motion Artist': 'VFX & Motion Artist',
    'VIDEO EDITOR': 'Video Editor',
    'Video Editor · AI VFX Artist': 'مونتاج · AI VFX Artist',
    'Video Editor · Colorist': 'مونتاج · Colorist',
    'Video Editor · Colorist · Motion Graphics': 'مونتاج · Colorist · Motion Graphics',
    'Video Editor · Colorist · Sound Design': 'مونتاج · Colorist · Sound Design',
    'Video Editor · Motion Designer': 'مونتاج · Motion Designer',
    'Video Editor · Motion Designer · Colorist': 'مونتاج · Motion Designer · Colorist',
    'Video Editor · Motion Graphics · Colorist': 'مونتاج · Motion Graphics · Colorist',
    'Video Editor · Motion Graphics · Colorist · AI Visuals': 'مونتاج · Motion Graphics · Colorist · AI Visuals',
    'Video Editor · VFX & Motion · Colorist': 'مونتاج · VFX & Motion · Colorist',
    'Videographer · Event Editor · Colorist': 'Videographer · مونتاج فعاليات · Colorist',
    'Videographer · Event Editor · VFX Artist · AI · Colorist': 'Videographer · مونتاج فعاليات · VFX · AI · Colorist',
    'Videographer · Lead Editor · Motion Graphics · VFX & AI Artist · Colorist': 'Videographer · Lead Editor · Motion · VFX & AI · Colorist',
    'Videographer · Video Editor · Motion Designer': 'Videographer · مونتاج · Motion Designer',
  };

  /* Keep NLE reel seed tags & aspect badges clean in English */
  const AR_SEEDS = {};
  const AR_BADGES = {};
  const AR_SOFTWARE = {};

  const AR_PROJECTS = {
    '1255240132': {
      title: 'Showreel 2026 — مونتاج وإخراج',
      description: 'مجموعة مختارة من أبرز أعمال Zakaria Sirin في المونتاج السينمائي، Motion Graphics، المؤثرات البصرية (VFX)، والمشاهد المدعومة بالذكاء الاصطناعي.',
    },
    '1255760571': {
      title: 'Showreel 2026 العمودي (9:16)',
      description: 'Showreel عمودي 9:16 مصمم لحملات السوشيال ميديا وسرد العلامات التجارية بإيقاع سريع ومخصص لشاشات الجوال.',
    },
    '1255771743': {
      title: 'برومو اليوم الثاني — منتدى الأوقاف',
      description: 'تغطية ترويجية سريعة في نفس اليوم توثق أبرز اللحظات والمتحدثين وأجواء اليوم الثاني في منتدى الأوقاف.',
    },
    '1255789868': {
      title: 'برومو اليوم الأول — منتدى الأوقاف',
      description: 'فيلم ترويجي ليوم الافتتاح يوثق الكلمات الرئيسية والضيوف وزخم اليوم الأول من منتدى الأوقاف.',
    },
    '1255771869': {
      title: 'تغطية اليوم العلمي للطلاب الدوليين',
      description: 'فيلم تغطية نابض بالحيوية يوثق العروض الثقافية وأجواء الحرم الجامعي في اليوم العلمي للطلاب الدوليين.',
    },
    '1255771850': {
      title: 'برومو معرض الصناعة السعودية',
      description: 'برومو ديناميكي لمعرض الصناعة السعودية يستعرض أبرز الأجنحة الصناعية والكلمات الرئيسية وأجواء الفعالية.',
    },
    '1255766262': {
      title: 'الدورة العلمية',
      description: 'تغطية إعلامية توثق الدروس والمحاضرات والأجواء العلمية وأبرز محطات الدورة العلمية.',
    },
    '1255766263': {
      title: 'تغطية فعالية نور الرياض',
      description: 'تغطية سينمائية توثق الأعمال الضوئية والعروض الحية ضمن فعاليات نور الرياض.',
    },
    '1255783238': {
      title: 'تغطية فعالية FITT',
      description: 'تغطية سريعة الإيقاع تبرز التفعيلات الرئيسية والضيوف وأجواء الحدث في FITT.',
    },
    '1255796516': {
      title: 'الفيلم الافتتاحي لفعالية مستعدون',
      description: 'فيلم افتتاحي عريض للفعالية يجمع بين الإيقاع السينمائي والسرد البصري وMotion Graphics والتلوين الدرامي.',
    },
    '1255802484': {
      title: 'أبرز لقطات فعالية منهاج',
      description: 'فيلم فعالية يلتقط اللحظات الرئيسية ومرئيات المسرح والأجواء الحية لفعالية منهاج.',
    },
    '1255849464': {
      title: 'فيلم نادي الإبل بتقنية AI',
      description: 'فيلم فعالية مُنتج بالكامل بتقنيات AI Video لصالح نادي الإبل، يمزج التصوير التوليدي والإيقاع المتصل وSound Design والتلوين الجوي.',
    },
    '1256087125': {
      title: 'فيلم فعالية مكاتب شؤون الحجاج',
      description: 'أعمال VFX Compositing وMotion Graphics لفيلم فعالية مكاتب شؤون الحجاج، لإبراز الوفود الرسمية وجلسات التنسيق وأجواء المنصة.',
    },
    '1255785156': {
      title: 'إعلان عقاري - مسكن فاخر (9:16)',
      description: 'فيديو إعلان عقاري طولي (9:16) يستعرض التصاميم الداخلية الحديثة والانتقالات السلسة والإضاءة الطبيعية.',
    },
    '1255785155': {
      title: 'إعلان عقاري - فيلا عصرية (9:16)',
      description: 'إعلان عقاري طولي (9:16) يبرز التصميم المعماري وتفاصيل الديكور الداخلي مع تلوين سينمائي متوازن.',
    },
    '1255785157': {
      title: 'إعلان عقاري - برج ثريا',
      description: 'إعلان عقاري سينمائي يدمج التصور المعماري ولقطات الدرون ومؤثرات الـ AI والموشن جرافيك وتلوين الساعة الذهبية لبرج ثريا.',
    },
    '1255786062': {
      title: 'إعلان عقاري - Taab 7 (9:16)',
      description: 'إعلان عقاري طولي (9:16) لمشروع Taab 7 بإيقاع مونتاج متقن وعناوين تحريك تعريفية وتلوين سينمائي.',
    },
    '1255785233': {
      title: 'إعلان عقاري - فيلا الغانمية (9:16)',
      description: 'إعلان عقاري طولي (9:16) لفيلا الغانمية يبرز المساحات الداخلية والتفاصيل المعمارية مع تلوين سينمائي متقن.',
    },
    '1255797558': {
      title: 'تحريك كولاج الوسائط المختلطة',
      description: 'تحريك كولاج ملموس يمزج قصاصات الورق والـ Kinetic Typography والانتقالات الإيقاعية المتزامنة مع الصوت.',
    },
    '1255797612': {
      title: 'فيديو تعريفي لتطبيق نسك',
      description: 'فيديو Motion Graphics تعريفي بواجهات تطبيق نسك بوضوح بصري وحركة سلسة، تم تنفيذه وتحريره بأكثر من 11 لغة لصالح وزارة الحج والعمرة.',
    },
    '1255797613': {
      title: 'تشويقة منصة الحرمين مباشر',
      description: 'تصميم موشن جرافيك وبث مرئي يسلط الضوء على تلاوات الحرمين والبث المباشر، تم تحريره بأكثر من 11 لغة لصالح وزارة الحج والعمرة.',
    },
    '1255799386': {
      title: 'إنفوجرافيك دليل الطواف والسعي متعدد الأدوار',
      description: 'دليل معماري بالـ Motion Graphics يشرح مسارات الطواف والسعي وتدفق الحشود، تم تكييفه وتحريره بأكثر من 11 لغة لوزارة الحج والعمرة.',
    },
    '1255797882': {
      title: 'إنفوجرافيك مركز المراقبة والتحكم',
      description: 'واجهات HUD وإنفوجرافيك حركي يوضح العمليات الفورية في مركز المراقبة والتحكم، تم تحريره بأكثر من 11 لغة لوزارة الحج والعمرة.',
    },
    '1255816876': {
      title: 'فيديو تعريفي لدليل التأشيرة الإلكترونية',
      description: 'رسوم متحركة تعريفية خطوة بخطوة تشرح إجراءات التأشيرة الإلكترونية بأيقونات واضحة، تم تحريرها بأكثر من 11 لغة لوزارة الحج والعمرة.',
    },
    '1255896594': {
      title: 'تحريك شعار HajjConfex ومقطع الختام',
      description: 'تحريك الشعار الرسمي ومقطع الختام (Outro) لـ HajjConfex، بدقة الفيكتور والعمق الجوي وتوقيت الإظهار المتقن.',
    },
    '1255896590': {
      title: 'تحريك شعار وزارة الحج والعمرة ومقطع الختام',
      description: 'تحريك الشعار الرسمي ومقطع الختام لوزارة الحج والعمرة بحركة هندسية نظيفة وإضاءة متزامنة مع مكساج الصوت.',
    },
    '1255800236': {
      title: 'عرض موشن للمفروشات الداخلية 01 (9:16)',
      description: 'مقطع Motion Graphics عمودي 9:16 يبرز قطع الأثاث والديكور الداخلي بانتقالات حركية أنيقة.',
    },
    '1255801118': {
      title: 'عرض موشن للأثاث العصري 02 (9:16)',
      description: 'مقطع Motion Graphics عمودي 9:16 يستعرض الأثاث العصري وتجهيزات المنزل بانتقالات بصرية إيقاعية.',
    },
    '1255801388': {
      title: 'إعلان موشن لأثاث المنزل 03 (9:16)',
      description: 'إعلان Motion عمودي 9:16 يعرض الأثاث المنزلي الحديث بتايبوغرافي أنيق وانتقالات سلسة.',
    },
    '1255802141': {
      title: 'برومو الديكور والمعيشة 04 (9:16)',
      description: 'مقطع Motion Graphics عمودي 9:16 يبرز لمسات الديكور الداخلي بإيقاع عرض متقن وانتقالات رشيقة.',
    },
    '1255802175': {
      title: 'إعلان موشن للتصميم الداخلي 05 (9:16)',
      description: 'فيديو Motion Graphics عمودي 9:16 يجمع التايبوغرافي المتحرك وعرض المنتجات وإيقاع التحرير النظيف.',
    },
    '1255802191': {
      title: 'موشن هوية بصرية للسوشيال 01 (4:5)',
      description: 'قطعة Motion Graphics عمودية 4:5 بتحريك متقن للشبكات والـ Kinetic Typography وإيقاع مخصص لمنصات التواصل.',
    },
    '1255816875': {
      title: 'إعلان كولاج موشن جرافيك 01 (9:16)',
      description: 'إعلان Collage عمودي 9:16 يمزج خامات الورق والـ Kinetic Typography مع قطعات متزامنة مع الصوت.',
    },
    '1255816874': {
      title: 'عرض موشن لعالم السينما (9:16)',
      description: 'مونتاج Motion Graphics عمودي 9:16 يحتفي بالأفلام عبر تحريك البوسترات السينمائية وانتقالات بصرية حيوية.',
    },
    '1255818066': {
      title: 'إعلان ترويجي لقطاع Esports',
      description: 'إعلان تجاري عالي الطاقة لقطاع Esports يتميز بإيقاع قطع سريع ومؤثرات VFX وSound Design ديناميكي.',
    },
    '1255855076': {
      title: 'إعلان منتج لدواجن الوادي 01 (3:4)',
      description: 'إعلان عمودي 3:4 لشركة دواجن الوادي بسرد بصري شهي وعناصر Motion واضحة وColor Grading دافئ.',
    },
    '1255855203': {
      title: 'إعلان سوشيال لدواجن الوادي 02 (9:16)',
      description: 'إعلان سوشيال عمودي 9:16 لدواجن الوادي بإيقاع مونتاج حيوي ولقطات طهي شهية وتلوين دافئ.',
    },
    '1255855075': {
      title: 'إعلان Instagram لدواجن الوادي 03 (3:4)',
      description: 'إعلان Instagram إيقاعي 3:4 لدواجن الوادي بقطعات متزامنة مع الموسيقى وتقديم بصري جذاب وتلوين دافئ.',
    },
    '1255855206': {
      title: 'حملة سوشيال لدواجن الوادي 04 (9:16)',
      description: 'إعلان حملة سوشيال عمودي 9:16 لدواجن الوادي يجمع بين لقطات الطهي الشهية وعناوين Motion وتلوين مشرق.',
    },
    '1255855310': {
      title: 'فيديو ترويجي لدواجن الوادي 05 (9:16)',
      description: 'فيديو ترويجي عمودي 9:16 لدواجن الوادي يستعرض لقطات طهي جذابة ولمسات Motion جريئة ومونتاج متوازن.',
    },
    '1255855207': {
      title: 'فيلم حملة دواجن الوادي 06 (9:16)',
      description: 'فيديو حملة عمودي 9:16 لدواجن الوادي يمزج لقطات المنتج الواضحة بالـ Motion Graphics والتلوين الدافئ.',
    },
    '1255855621': {
      title: 'إعلان شاي بتال بلمسات VFX (9:16)',
      description: 'إعلان عمودي 9:16 لشاي بتال يتميز بالـ VFX Compositing المتقن وتكامل المشاهد بأجواء بصرية مؤثرة.',
    },
    '1255855388': {
      title: 'إعلان شوكو سنجاب التجاري (9:16)',
      description: 'إعلان عمودي 9:16 لعلامة شوكو سنجاب يجمع بين المونتاج السريع ومرئيات AI والموشن والتلوين الغني.',
    },
    '1255855361': {
      title: 'إعلان Sour Sweet رحلة النكهات (9:16)',
      description: 'إعلان عمودي 9:16 لعلامة Sour Sweet يمزج الفكرة المرحة بالقطعات الرشيقة والموشن والتلوين المبهج.',
    },
    '1255855364': {
      title: 'إعلان شوكو سنجاب بدون سكر مضاف (9:16)',
      description: 'إعلان عمودي 9:16 لمنتج شوكو سنجاب الخالي من السكر بإيقاع مونتاج رشيق وSFX متقن وتلوين سينمائي غني.',
    },
    '1255884414': {
      title: 'إعلان الربيع للثياب 03 (9:16)',
      description: 'إعلان أزياء رجالية عمودي 9:16 للربيع للثياب بإيقاع مونتاج راقٍ وطبقات SFX وتلوين سينمائي فاخر.',
    },
    '1255884415': {
      title: 'إعلان الربيع للثياب 02 (9:16)',
      description: 'إعلان عمودي 9:16 للربيع للثياب يبرز دقة تفصيل الثوب عبر إيقاع مونتاج سلس ومؤثرات صوتية وتلوين غني.',
    },
    '1255884419': {
      title: 'إعلان الربيع للثياب 04 (9:16)',
      description: 'إعلان أزياء عمودي 9:16 للربيع للثياب يبرز تفاصيل التصميم وخامة القماش مع مؤثرات SFX دقيقة وتلوين أنيق.',
    },
    '1255817507': {
      title: 'فيلم تقديم لاعب Esports',
      description: 'فيلم وثائقي يسلط الضوء على رحلة لاعب Esports وعقليته التنافسية ولحظة صعوده على المسرح.',
    },
    '1255817789': {
      title: 'الفيلم الوثائقي القصة 02',
      description: 'فيلم وثائقي سردي صيغ بإيقاع مونتاج متأنٍ ومزج صوتي جوي وColor Grading سينمائي.',
    },
    '1255827378': {
      title: 'مقطع الاستجواب الكوميدي — Esports',
      description: 'لقاء بأسلوب استجواب ساخر لقطاع Esports بإيقاع كوميدي حاد ومؤثرات SFX وتلوين مخصص.',
    },
    '1255827379': {
      title: 'لقاء مع معلق Esports',
      description: 'لقاء وثائقي مع معلق Esports بمونتاج حاد وعناوين Lower Thirds مخصصة وتلوين سينمائي متوازن.',
    },
    '1255827380': {
      title: 'حوار مع لاعب Esports',
      description: 'حوار وثائقي قريب مع منافس Esports يوثق الاستعداد للمباريات والعقلية التنافسية مع جرافيكس بث أنيق.',
    },
    '1255827377': {
      title: 'اللقاء الرئيسي لبطولة Esports',
      description: 'حوار وثائقي متعمق ينقل كواليس البطولة وزخم المنافسة بإيقاع سردي متقن.',
    },
    '1255829599': {
      title: 'تشويقة وثائقي Esports 01',
      description: 'تشويقة وثائقية حماسية تجمع لقطات البطولة السريعة وإيقاع مكساج الصوت وعناوين التحريك.',
    },
    '1255830450': {
      title: 'تشويقة وثائقي Esports 02',
      description: 'تشويقة وثائقية ثانية عالية التأثير تعتمد على القطع المحكم وتصاعد الصوت والموشن جرافيك الجريء.',
    },
    '0OCZsTs9DvQ': {
      title: 'يسأل عن حالي — أداء عيد سعود',
      description: 'تصميم جرافيك وعناصر بصرية مدعومة بالـ AI للكليب الرسمي «يسأل عن حالي» أداء عيد سعود.',
    },
  };

  const AR_REELS = {
    '1255902281': {
      title: 'إعلان منتج لنظارات Lens (9:16)',
      description: 'إعلان منتج قصير عمودي 9:16 تم تصويره ومونتاجه وتحريكه لصالح Lens بكادرات حيوية وإيقاع خاطف وMotion Graphics أنيق.',
    },
    '1255902280': {
      title: 'إعلان نظارات Lens 01 (9:16)',
      description: 'إعلان نظارات عمودي 9:16 لصالح Lens يبرز تفاصيل الإطار وانتقالاته السلسة مع عناصر Motion توضيحية.',
    },
    '1255902282': {
      title: 'إعلان نظارات Lens 03 (9:16)',
      description: 'إعلان نظارات عمودي 9:16 لصالح Lens يجمع لقطات Lifestyle مع مونتاج سريع الإيقاع وMotion Graphics دقيق.',
    },
    '1255902279': {
      title: 'إعلان ستوري لنظارات Lens 02 (9:16)',
      description: 'إعلان Stories عمودي 9:16 لنظارات Lens مصمم لجذب الانتباه السريع على الجوال مع موشن أنيق وقطعات ديناميكية.',
    },
    '1255902419': {
      title: 'أساسيات اللقطات الإعلانية — فيلم ريك (9:16)',
      description: 'فيديو موشن جرافيك طولي (9:16) لصالح فيلم ريك يشرح أبرز أنواع اللقطات الإعلانية عبر تايبوغرافي وعناوين حركية.',
    },
    '1255903351': {
      title: 'حملة ريتش — فيلم ريك 03 (9:16)',
      description: 'إعلان طولي (9:16) ضمن حملة ريتش لصالح فيلم ريك، يدمج مؤثرات AI VFX مع مونتاج حاد وبداية سريعة تخطف الانتباه.',
    },
    '1255903352': {
      title: 'حملة ريتش — فيلم ريك 02 (9:16)',
      description: 'إعلان طولي (9:16) ضمن حملة ريتش لصالح فيلم ريك بإيقاع مشوّق يحافظ على تفاعل المشاهد مع عناوين حركية وانتقالات رشيقة.',
    },
    '1255907860': {
      title: 'الحملة الترويجية الرئيسية لفيلم رنت (9:16)',
      description: 'فيديو حملة طولي (9:16) لصالح فيلم رنت يبرز معدات التصوير السينمائي بإيقاع حيوي وعناوين تحريك أنيقة.',
    },
    '1255907921': {
      title: 'عرض كاميرات السينما — فيلم رنت (9:16)',
      description: 'فيديو منتجات طولي (9:16) لصالح فيلم رنت يسلط الضوء على باقات كاميرات السينما الاحترافية بإيقاع سريع وتحريك نظيف.',
    },
    '1255907868': {
      title: 'عرض عدسات السينما — فيلم رنت (9:16)',
      description: 'فيديو عرض معدات طولي (9:16) لصالح فيلم رنت يبرز عدسات السينما الدقيقة بتوقيت مونتاج رشيق وموشن جرافيك عصري.',
    },
    '1255907690': {
      title: 'إعلان شوكو سنجاب الدعائي 04 (9:16)',
      description: 'إعلان سوشيال عمودي 9:16 لشوكو سنجاب بإيقاع مونتاج سريع وموشن جرافيك أنيق وتلوين سينمائي حيوي.',
    },
    '1255907696': {
      title: 'إعلان شوكو سنجاب الدعائي 05 (9:16)',
      description: 'إعلان قصير عمودي 9:16 لشوكو سنجاب يمزج القطعات الإيقاعية الرشيقة مع عناوين موشن مرحة وتلوين مشرق.',
    },
    '1255907578': {
      title: 'إعلان شوكو سنجاب الدعائي 06 (9:16)',
      description: 'إعلان عمودي 9:16 لشوكو سنجاب يجمع بين توقيت المونتاج الجذاب والموشن الديناميكي والتلوين السينمائي الغني.',
    },
    '1255907280': {
      title: 'إعلان إطلاق شوكو سنجاب 01 (9:16)',
      description: 'إعلان الإطلاق العمودي 9:16 لشوكو سنجاب بإيقاع مونتاج نشط وموشن واضح وتلوين سينمائي حيوي.',
    },
    '1255907497': {
      title: 'إعلان شوكو سنجاب الدعائي 02 (9:16)',
      description: 'إعلان سوشيال عمودي 9:16 لشوكو سنجاب يجمع القطعات المحكمة ولمسات الموشن التعبيرية مع تلوين دافئ.',
    },
    '1255907357': {
      title: 'إعلان شوكو سنجاب الدعائي 03 (9:16)',
      description: 'إعلان سوشيال عمودي 9:16 لشوكو سنجاب بانسيابية سريعة وعناوين منتجات متحركة وتلوين سينمائي مبهج.',
    },
    '1255903627': {
      title: 'إعلان ضيافة البوفيه من الجدي (9:16)',
      description: 'إعلان ضيافة عمودي 9:16 لصالح الجدي يبرز تقديم البوفيه وأجواء الضيافة بإيقاع متقن وألوان دافئة.',
    },
    '1255904066': {
      title: 'الحلقة 01 من سلسلة خلاصة (9:16)',
      description: 'حلقة TikTok عمودية 9:16 لصالح خلاصة، صُممت لشد المشاهد من الثواني الأولى بقطعات سريعة وموشن أنيق وتلوين مصقول.',
    },
    '1255904835': {
      title: 'الحلقة 08 من سلسلة خلاصة (9:16)',
      description: 'حلقة TikTok عمودية 9:16 لصالح خلاصة بإيقاع سردي متماسك وعناصر Motion توضيحية وتلوين متميز.',
    },
    '1255905132': {
      title: 'الحلقة 05 من سلسلة خلاصة (9:16)',
      description: 'حلقة TikTok عمودية 9:16 لصالح خلاصة بإيقاع اجتماعي رشيق وعناوين جرافيكية متوازنة الألوان.',
    },
    '1255906231': {
      title: 'إعلان ترويجي قصير لكتان (9:16)',
      description: 'إعلان طولي (9:16) لصالح كتان بإيقاع مونتاج رشيق وموشن جرافيك أنيق وتلوين سينمائي متقن.',
    },
    '1255906282': {
      title: 'إعلان ترويجي لكتان 02 (9:16)',
      description: 'إعلان طولي (9:16) لمنتجات كتان يبرز التفاصيل عبر مونتاج متوازن ولمسات تحريك خفيفة وتلوين دافئ.',
    },
    '1255906385': {
      title: 'إعلان ترويجي لكتان 03 (9:16)',
      description: 'إعلان طولي (9:16) لعلامة كتان بقطعات نشطة وتحريك واضح وتلوين سينمائي أنيق.',
    },
    '1255906933': {
      title: 'تشكيلة أقمشة محاك 01 (9:16)',
      description: 'إعلان أقمشة رجالية عمودي 9:16 لمحاك يبرز دقة النسيج وأناقة التفصيل مع Color Grading سينمائي راقٍ.',
    },
    '1255906932': {
      title: 'تشكيلة أقمشة محاك 02 (9:16)',
      description: 'إعلان أقمشة عمودي 9:16 لمحاك يركز على انسيابية القماش وتفاصيل الصناعة الدقيقة وتلوين أنيق.',
    },
    '1255907034': {
      title: 'تشكيلة أقمشة محاك 03 (9:16)',
      description: 'إعلان أقمشة رجالية عمودي 9:16 لمحاك يسلط الضوء على جودة الحياكة بإيقاع سلس وتلوين دافئ.',
    },
    '1255907257': {
      title: 'تشكيلة أقمشة محاك 04 (9:16)',
      description: 'فيديو استعراض أقمشة عمودي 9:16 لمحاك يجمع اللقطات القريبة للنسيج مع عناوين موشن حركية وتلوين متقن.',
    },
    '1255907258': {
      title: 'تشكيلة أقمشة محاك 05 (9:16)',
      description: 'إعلان سوشيال عمودي 9:16 لمحاك يبرز تفاصيل النسيج الفاخر بإيقاع مونتاج رشيق وألوان دافئة.',
    },
    '1255855210': {
      title: 'حملة تيك توك لدواجن الوادي 03 (9:16)',
      description: 'فيديو حملة TikTok عمودي 9:16 لدواجن الوادي بلقطات طهي شهية وإيقاع سريع وموشن جرافيك واضح وتلوين دافئ.',
    },
    '1255905298': {
      title: 'إعلان إنستغرام لدواجن الوادي (3:4)',
      description: 'إعلان Instagram عمودي 3:4 لدواجن الوادي يجمع عرض المنتج المباشر مع مونتاج رشيق وتلوين سينمائي دافئ.',
    },
    '1255905983': {
      title: 'إعلان تطبيق عقار 01 (9:16)',
      description: 'إعلان سوشيال عمودي 9:16 لتطبيق عقار يجمع استعراض واجهة التطبيق بإيقاع سريع وMotion Graphics واضح.',
    },
    '1255906597': {
      title: 'فيديو تيك توك لكتّان 01 (9:16)',
      description: 'فيديو تيك توك طولي (9:16) لكتّان بأسلوب تقديم مباشر بقطعات تحافظ على الانتباه وعناوين تحريك وتلوين طبيعي.',
    },
    '1255906596': {
      title: 'فيديو تيك توك لكتّان 02 (9:16)',
      description: 'فيديو تيك توك طولي (9:16) لكتّان بأسلوب تقديم مباشر يمزج السلاسة الحوارية مع قطعات محكمة وعناوين تحريك وتلوين نظيف.',
    },
    '1255906719': {
      title: 'فيديو تيك توك لكتّان 03 (9:16)',
      description: 'فيديو تيك توك طولي (9:16) لكتّان بأسلوب تقديم مباشر بإيقاع سردي واضح ونصوص حركية وتلوين مصقول.',
    },
    '1255906718': {
      title: 'فيديو تيك توك لكتّان 04 (9:16)',
      description: 'فيديو تيك توك طولي (9:16) لكتّان بأسلوب تقديم مباشر بافتتاحية جذابة ونصوص متحركة نظيفة وتلوين سينمائي طبيعي.',
    },
    '1255906741': {
      title: 'فيديو تيك توك لكتّان 05 (9:16)',
      description: 'فيديو تيك توك طولي (9:16) لكتّان بأسلوب تقديم مباشر بإيقاع سردي متدفق وعناوين تحريك ديناميكية وتلوين متقن.',
    },
    '1255906757': {
      title: 'فيديو تيك توك لكتّان 06 (9:16)',
      description: 'فيديو تيك توك طولي (9:16) لكتّان بأسلوب تقديم مباشر بافتتاحية سريعة وإشارات جرافيكية حركية وتلوين سينمائي متوازن.',
    },
    '1255920286': {
      title: 'إعلان تطبيق بيت التحميص (9:16)',
      description: 'إعلان عمودي 9:16 لتطبيق بيت التحميص يمزج لقطات القهوة المختصة مع إبراز واجهة التطبيق بإيقاع رشيق وتلوين دافئ.',
    },
    '1255905655': {
      title: 'مقطع اللامنطقية لشوكو سنجاب (9:16)',
      description: 'مقطع TikTok عمودي 9:16 لشوكو سنجاب يعتمد على فكرة كوميدية غير متوقعة وتوقيت قطع سريع وموشن مرح وتلوين مبهج.',
    },
    '1255905656': {
      title: 'خدعة اليد المتحركة لشوكو سنجاب (9:16)',
      description: 'مقطع TikTok عمودي 9:16 لشوكو سنجاب يتميز بخدعة يد متحركة بالـ VFX وتوقيت مونتاج حاد وتلوين سينمائي حيوي.',
    },
    '1255905657': {
      title: 'مشهد الكرتون لشوكو سنجاب (9:16)',
      description: 'مقطع TikTok كوميدي 9:16 لشوكو سنجاب بمشهد صندوق الكرتون وقطعات سريعة وإيقاع لطيف وتلوين مشرق.',
    },
    '1255905660': {
      title: 'عرض منتجات شوكو سنجاب 01 (9:16)',
      description: 'مقطع عرض TikTok عمودي 9:16 لشوكو سنجاب بانسيابية سريعة ولمسات موشن جريئة وتلوين سينمائي حيوي.',
    },
    '1255905977': {
      title: 'عرض منتجات شوكو سنجاب 02 (9:16)',
      description: 'مقطع عرض TikTok عمودي 9:16 لشوكو سنجاب بإيقاع طاقي نشط ولمسات موشن أنيقة وتلوين سينمائي حيوي.',
    },
    '1255905976': {
      title: 'مقطع القهوة والشوكولاتة لشوكو سنجاب (9:16)',
      description: 'مقطع TikTok عمودي 9:16 لشوكو سنجاب يسلط الضوء على القهوة والشوكولاتة بلقطات ماكرو وانتقالات SFX ناعمة وتلوين دافئ.',
    },
  };

  const AR_SHOTS = {
    'af-01': {
      craft: 'AI VFX · COMPOSITING · ENVIRONMENT REPLACEMENT',
      name: 'الرحلة · THE JOURNEY',
      lead: 'موقع واحد، وعوالم متعددة. بهو نهاري يتحول إلى عالم سريالي من الظلال والبرق والتايبوغرافي العائم، قبل أن ينتقل المسافر إلى داخل طائرة وقت الغروب.',
      does: [
        'استبدال كامل للبيئة المحيطة',
        'إعادة إضاءة الشخصية رقمياً',
        'إضاءة حجمية وضباب جوي',
        'تأثيرات البرق والجسيمات',
        'تايبوغرافي عربي عائم',
        'ظلال وانعكاسات رقمية',
        'بناء مقصورة الطائرة رقمياً',
        'Color Grading سينمائي',
      ],
    },
    'af-02': {
      craft: 'AI VFX · ARCHITECTURAL VISUALIZATION · MOTION GRAPHICS',
      name: 'برج ثريا · THURAYYA',
      lead: 'لا يزال قيد الإنشاء في الواقع، لكنه مكتمل بالكامل في مرحلة الـ Post-Production. حوّلت مؤثرات AI VFX لقطات الدرون الحقيقية إلى رؤية مكتملة للبرج أمام أفق الرياض الذهبي.',
      does: [
        'إكمال المبنى بالـ AI',
        'إزالة واستبدال موقع الإنشاء',
        'إعادة إضاءة البيئة بالـ AI',
        'تحويل النهار إلى الساعة الذهبية',
        'استبدال السماء وإضافة العمق الجوي',
        'نقاط تعريف المواقع والمسافات',
        'تايبوغرافي عربي حركي',
        'Color Grading سينمائي',
      ],
    },
    'af-03': {
      craft: '3D · COMPOSITING · MOTION GRAPHICS',
      name: 'الاستوديو الافتراضي · THE VIRTUAL STAGE',
      lead: 'مقدّم، وكرسي، وGreen Screen فقط. كل ما تراه بُني في مرحلة ما بعد الإنتاج، من الاستوديو الافتراضي ثلاثي الأبعاد إلى الرسوم البيانية المتحركة والتايبوغرافي العربي البارز.',
      does: [
        'عزل Chroma Key وإزالة الانعكاس الأخضر',
        'تصميم الاستوديو الافتراضي 3D',
        'إضاءة رقمية وظلال تلامس واقعية',
        'رسوم بيانية متحركة للبيانات',
        'تايبوغرافي عربي حركي',
        'دمج الخلفية الديناميكية',
        'توظيف الهوية البصرية',
        'Color Grading نهائي',
      ],
      steps: [
        { title: 'RAW CAMERA', desc: 'ما التقطته الكاميرا في موقع التصوير' },
        { title: 'DEPTH MAP & CHROMA KEY', desc: 'تمريرة العمق وعزل الشاشة الخضراء' },
        { title: '3D STUDIO · MOTION · FINISH', desc: 'الاستوديو الافتراضي 3D والجرافيك والـ Finish النهائي' },
      ],
    },
  };

  /* Keep personal/studio brand names & NLE timeline technical metadata in English */
  const AR_DATA = {
    brandFirst: 'ZAKARIA',
    brandLast: 'SIRIN',
    footerBig: 'ZACK',
    fullName: 'Zakaria Sirin',
    roleBadge: 'إندونيسيا · متاح للعمل عالمياً',
    cityLabel: 'JAKARTA, ID',
    timezoneShort: 'WIB',
    heroLine1: 'عين مخرج. وحس مونتير.',
    heroLine2: 'ZAKARIA SIRIN',
    heroSub: 'Editing · Motion · VFX · Color Grading · AI Video',
    stats: [
      { num: '10+', label: 'سنوات خبرة' },
      { num: '5+', label: 'خبرة في الشرق الأوسط' },
      { num: '200+', label: 'مشروع منجز' },
      { num: '40+', label: 'عميل وعلامة تجارية' },
    ],
    showreel: {
      title: 'Showreel 2026 — مونتاج وإخراج',
      role: 'إخراج · Lead Editor · Motion · VFX · Colorist',
      description: 'مجموعة مختارة من أبرز أعمال Zakaria Sirin في المونتاج السينمائي، Motion Graphics، المؤثرات البصرية (VFX)، والـ AI Video.',
    },
    about: {
      tag: 'أنا <b>زكريا سيرين</b>:<br /><bdi dir="ltr">POST-PRODUCTION ARTIST · COMMERCIALS · VFX · MOTION GRAPHICS</bdi>',
      bio: 'مونتاج سينمائي، وموشن جرافيك، ومؤثرات بصرية متكاملة. متخصص في <strong>الأفلام التجارية</strong>، و<strong>سرد قصص العلامات التجارية</strong>، و<strong>المحتوى البصري عالي التأثير</strong> لتحويل الأفكار الإبداعية إلى قصص بصرية واضحة.<br /><br />أتعاون مع فرق الإنتاج لتنفيذ الرؤى الإبداعية وخطط الـ Storyboard المعتمدة، مع دمج تقنيات AI VFX والتحريك في خط العمل. مقيم في إندونيسيا · متاح للعمل عن بُعد حول العالم.',
      quote: 'لا يقتصر عملي على <em>قص اللقطات</em>: بل أصنع <em class="l">قصصاً تجذب الجمهور وتبقى في الذاكرة</em>.',
      educationTitle: 'درجة الماجستير · جامعة الملك سعود (KSU)',
      educationSub: 'التعليم · 2025',
      expYears: '10+',
      expTitle: 'سنوات في المونتاج والموشن',
      expSince: 'منذ 2016 · العمل مستمر',
      subjectCode: 'SUBJECT: ZAKARIA · FRAME 01',
      timelineYears: ['2016', '2018', '2020', '2022', '2024', 'NOW'],
      timelineRoles: [
        { role: 'MOTION DESIGNER', range: '2016–2018' },
        { role: 'VIDEO EDITOR', range: '2018–2020' },
        { role: 'COLORIST & VFX', range: '2020–2022' },
        { role: 'LEAD EDITOR & VFX', range: '2022–2024' },
        { role: 'REMOTE VIDEO EDITOR', range: '2024–PRESENT' },
      ],
    },
    aiPrompts: [
      '9:16: جذب بصري في 1.5 ثانية -> لقطة المنتج الرئيسية -> مؤثر صوتي · 24 FPS',
      'حملة سوشيال: عناوين عربية وإنجليزية حركية وتلوين مخصص لشاشات الجوال',
      'فيديو طولي: انتقالات متزامنة مع الإيقاع، Foley ومكساج صوت متقن',
      'تيك توك وReels: سرد سريع يحقق مشاهدة كاملة للحملات الإعلانية والمحتوى',
    ],
    contact: {
      whatsappAutoMessage: 'مرحباً Zakaria Sirin! أرغب في مناقشة مشروع إنتاج فيديو / Post-Production معك.',
    },
  };

  const UI_AR = {
    metaTitleIndex: 'زكريا سيرين — مونتير فيديو وموشن جرافيك وVFX',
    metaDescIndex: 'معرض أعمال ما بعد الإنتاج السينمائي: Video Editing، Motion Graphics، VFX، Color Grading، وAI Video.',
    skip: 'تخطي إلى المحتوى',
    npPrefix: 'يُعرض الآن:',
    getInTouch: 'تواصل معي',
    nav: {
      '#philosophy': 'نبذة عني',
      '#shots': 'VFX',
      '#work': 'الأعمال',
      '#ai': 'إعلانات قصيرة',
      '#services': 'الخدمات',
      '#pipeline': 'خط العمل',
      '#contact': 'تواصل',
    },
    dock: {
      hero: 'الرئيسية',
      philosophy: 'نبذة',
      shots: 'VFX',
      work: 'الأعمال',
      services: 'الخدمات',
      contact: 'تواصل',
    },
    heroCtaWork: 'استعرض أبرز الأعمال',
    heroCtaReel: '&#9654; &nbsp;مشاهدة Showreel',
    scrollHint: 'مرر',
    preloaderStages: ['READING TIMELINE', 'LOADING LUTS', 'BUILDING GRID', 'READY'],
    ticker: [
      'VIDEO EDITING', 'MOTION GRAPHICS', 'VISUAL EFFECTS', 'COLOR GRADING',
      'SOUND DESIGN', 'AI WORKFLOWS', 'CREATIVE DIRECTION', 'POST-PRODUCTION',
      'EVENT COVERAGE', 'BRANDED CONTENT',
    ],
    sectionsNp: {
      hero: 'المشهد الافتتاحي',
      philosophy: 'نبذة عن صانع الأفلام',
      shots: 'قبل وبعد: VFX',
      work: 'أعمال مختارة',
      ai: 'إعلانات قصيرة: Vertical Reels',
      services: 'الخدمات والقدرات',
      pipeline: 'CREATIVE PIPELINE',
      clients: 'شركاء النجاح والعملاء',
      contact: 'لنتعاون في مشروعك القادم',
    },
    aboutPre: '// 02: نبذة عني',
    shotsPre: '// 03: BEFORE / AFTER',
    shotsTitle: 'قبل <b>وبعد</b>',
    shotsTag: 'اسحب للمقارنة · لقطة الكاميرا الخام مقابل النتيجة النهائية وVFX',
    beforeLab: 'BEFORE',
    afterLab: 'AFTER',
    watchStages: 'شاهد المراحل',
    exitStages: 'إغلاق المراحل',
    stepsSuffix: 'مراحل',
    pauseComp: 'إيقاف المقارنة مؤقتاً',
    playComp: 'تشغيل المقارنة',
    workPre: '// 04: أعمال مختارة',
    workTitle: 'أبرز <b>المشاريع</b>',
    workSelectedLabel: 'أعمال مختارة',
    workArchivedLabel: 'أعمال مؤرشفة',
    playPrefix: 'تشغيل ',
    aiPre: '// 05: إعلانات قصيرة',
    aiTitle: 'إعلانات <b>قصيرة</b>',
    aiTag: 'HOOK / CONVERT · <b>حملات عمودية 9:16</b>',
    aiLede: '<b>إعلانات عمودية ومحتوى سوشيال:</b> مصممة لـ TikTok وInstagram Reels وYouTube Shorts بخطافات بصرية سريعة، ومونتاج خاطف، وMotion Graphics وSound Design وColor Grading.',
    aiChip: '9:16 <b>VERTICAL CUTS</b>',
    aiCountLabel: 'حملة عمودية',
    svcPre: '// 06: القدرات والخدمات',
    svcTitle: 'مجالات <b>العمل</b>',
    svcLede: 'خدمات متكاملة في <b>ما بعد الإنتاج والتوجيه البصري (Post-Production):</b> بدءاً من المونتاج، وMotion Graphics، وVFX Compositing، وColor Grading، وSound Design، وصولاً إلى تقنيات AI Video.',
    servicesCards: {
      'services/video-editing/': { name: 'VIDEO EDITING', desc: 'الأفلام التجارية، الإعلانات، الوثائقيات، وعروض Showreel المصاغة بدقة وإيقاع متقن.' },
      'services/motion-graphics/': { name: 'MOTION GRAPHICS', desc: 'Kinetic Typography، شارات البداية، الإنفوجرافيك ثنائي وثلاثي الأبعاد، ورسوم البث HUDs.' },
      'services/visual-effects/': { name: 'VISUAL EFFECTS (VFX)', desc: 'تنظيف اللقطات، إزالة العناصر، استبدال السماء، توسيع المشاهد، وCompositing احترافي.' },
      'services/color-grading/': { name: 'COLOR GRADING', desc: 'توحيد ألوان اللقطات، بناء الطابع السينمائي في DaVinci Resolve، وتسليم ماستر HDR.' },
      'services/sound-design/': { name: 'SOUND DESIGN', desc: 'مؤثرات Foley، الطبقات الصوتية، والمكساج النهائي المتوافق مع معايير البث.' },
      'services/creative-direction/': { name: 'CREATIVE DIRECTION', desc: 'صياغة المفاهيم البصرية للحملات والإعلانات من الـ Treatment حتى النسخة النهائية.' },
      'services/event-coverage/': { name: 'EVENT COVERAGE', desc: 'المؤتمرات والمهرجانات ومونتاج التغطيات السريعة (Same-day edits) أثناء الحدث.' },
      'services/ai-workflows/': { name: 'AI WORKFLOWS', desc: 'توليد اللقطات بالـ AI، ورفع الدقة، وترميم الأرشيف ضمن خط إنتاج احترافي متكامل.' },
    },
    pipePre: '// 07: مراحل العمل',
    pipeTitle: 'الخط <b>الزمني</b>',
    pipeProgress: 'التقدم',
    clientsPre: '// 08: شركاء النجاح',
    clientsTitle: 'عملاء <b>نخبة</b>',
    contactPre: '// 09: تواصل معي',
    contactH2: '<span class="l1">لنصنع معاً</span><span class="l2">عملاً بصرياً</span><span class="l4">يستحق المشاهدة.</span>',
    contactCity: 'جاكرتا، إندونيسيا',
    contactRoleMeta: 'مخرج ومنفّذ <bdi dir="ltr">Post-Production</bdi> · <b id="c-brand" dir="ltr">ZAKARIA SIRIN</b>',
    reachHd: 'تواصل مباشرة',
    reachTz: 'متاح · GMT+7',
    findHd: 'تابعني على',
    socialsBadge: 'SOCIALS',
    briefHd: 'ملخص مشروع سريع: تجهيز رسالة WhatsApp',
    bfNameLbl: 'الاسم / العلامة التجارية',
    bfNamePh: 'مثال: اسم الاستوديو أو البراند',
    bfTypeLbl: 'نوع المشروع',
    bfOptions: {
      'Commercial / TVC': 'إعلان تجاري / TVC',
      'Brand Film / Documentary': 'فيلم علامة تجارية / Documentary',
      'Reels / Social Campaign': 'Reels / حملة سوشيال ميديا',
      'Motion Graphics & VFX': 'Motion Graphics & VFX',
      'Color Grading': 'Color Grading',
      'AI Video Production': 'AI Video Production',
    },
    bfMsgLbl: 'ملخص المشروع وموعد التسليم',
    bfMsgPh: 'أخبرنا عن فكرة الفيديو، المدة التقريبية، وموعد التسليم المستهدف...',
    bfSubmit: 'تجهيز وإرسال الملخص',
    bfErrName: 'يرجى كتابة الاسم أو اسم العلامة التجارية قبل تجهيز الملخص.',
    bfErrMsg: 'يرجى كتابة تفاصيل سريعة عن نطاق المشروع قبل المتابعة.',
    bfWaOpened: (name, type) => `تم فتح محادثة WhatsApp لـ ${name} (${type}).`,
    bfWaCopied: (name, type) => `تم تنسيق الملخص لـ ${name} (${type}) ونسخه للحافظة.`,
    bfWaPrompt: (fullName, name, type, msg) => `مرحباً ${fullName}! أنا *${name}* وأرغب في مناقشة مشروع *${type}*.\n\nالتفاصيل:\n${msg}`,
    reachWhatsapp: 'واتساب',
    reachCall: 'اتصال مباشر',
    reachEmail: 'البريد الإلكتروني',
    reachInstagram: 'INSTAGRAM',
    reachViaBrief: 'عبر نموذج الملخص',
    svcBackServices: 'العودة إلى الخدمات',
    svcBackPrev: 'العودة للخدمة السابقة',
    footerTag: 'كل إطار له هدف · CUT · COLOR · MOTION · DELIVER',
    modalCloseAria: 'إغلاق الفيديو',
    modalRoleLbl: 'الدور:',
    modalSoftLbl: 'البرامج والأدوات:',
    modalToolsLbl: 'TOOLS:',
    modalTcFmt: dur => `24 FPS · ${dur} · MASTER`,
    defaultProject: 'مشروع',
    svcPage: {
      home: 'الرئيسية',
      services: 'الخدمات',
      location: '// إندونيسيا · متاح للعمل عالمياً',
      theWork: '// طبيعة العمل',
      whatCovers: '// ما تشمله الخدمة',
      selectedWork: '// أعمال مختارة',
      seeAllWork: 'عرض كل الأعمال',
      faq: '// أسئلة شائعة',
      otherServices: '// خدمات أخرى',
      discuss: 'ناقش مشروعك',
      viewPortfolio: 'استعرض الأعمال',
      contact: 'تواصل معي',
      dlLabels: {
        Service: 'الخدمة',
        Based: 'المقر',
        'Editing & motion': 'الخبرة منذ',
        Availability: 'التوفر',
        Artist: 'الفنان',
      },
      dlValues: {
        Indonesia: 'إندونيسيا',
        'Since 2016': 'منذ 2016',
        'Remote · Worldwide': 'عن بُعد · متاح عالمياً',
        'Zakaria Sirin': 'Zakaria Sirin',
      },
      pages: {
        'video-editing': {
          title: 'Video Editing',
          metaTitle: 'Video Editing | Zakaria Sirin',
          p1: 'اختيار اللقطات وبناء السرد وإيقاع القطع هي العناصر التي تحدد كيف يعيش المشاهد قصة فيلمك منذ الإطار الأول.',
          p2: 'أفلام العلامات التجارية، الإعلانات، الوثائقيات، وعروض Showreel المصاغة بدقة وتأثير.',
          prepH3: 'التجهيز لمشروع Video Editing',
          prepP: 'اللقطات الخام، الـ Brief الإبداعي، المراجع البصرية للمونتاج، والمدة المستهدفة.',
          covers: [
            'انتقاء اللقطات وبناء الـ Rough Cut للسرد القصصي',
            'مزامنة الحوار والموسيقى وإيقاع المشاهد',
            'القطع النهائي وتجهيز المقاسات لكل المنصات',
          ],
          faq: [
            { q: 'ماذا أحتاج لتجهيز مشروع Video Editing؟', a: 'اللقطات الخام، الـ Brief الإبداعي، المراجع البصرية للمونتاج، والمدة المستهدفة.' },
            { q: 'كيف تتم إدارة المسودات ومقاسات العرض للمنصات؟', a: 'يبدأ بناء الإيقاع بمسودة أولية (Rough Cut) قبل الضبط النهائي وإخراج مقاسات 16:9 الرئيسية و9:16 للمنصات الاجتماعية.' },
          ],
        },
        'motion-graphics': {
          title: 'Motion Graphics',
          metaTitle: 'Motion Graphics | Zakaria Sirin',
          p1: 'الحركة المدروسة تساعد الجمهور على استيعاب الأفكار المعقدة بسرعة، من تعريفات المتحدثين إلى استعراض المنتجات.',
          p2: 'الـ Kinetic Typography، شارات العناوين، الإنفوجرافيك 2D/3D، ورسوم البث التلفزيوني.',
          prepH3: 'التجهيز لمشروع Motion Graphics',
          prepP: 'الشعارات بصيغة Vector، دليل الهوية البصرية (Brand Guidelines)، النصوص المعتمدة، ومراجع الأسلوب الحركي.',
          covers: [
            'Kinetic Typography وتحريك العناوين',
            'الشرائط التعريفية والرسوم البيانية والإنفوجرافيك',
            'Motion Design متوافق مع الهوية البصرية للعلامة',
          ],
          faq: [
            { q: 'ماذا أحتاج لتجهيز مشروع Motion Graphics؟', a: 'الشعارات، دليل الهوية البصرية، النصوص، ومراجع الأسلوب الحركي.' },
            { q: 'ما الملفات المطلوبة قبل بدء التحريك؟', a: 'مشاركة الشعارات بصيغة Vector ومواصفات الخطوط والنصوص المعتمدة ودليل الهوية يضمن توافق التحريك بدقة.' },
          ],
        },
        'visual-effects': {
          title: 'Visual Effects (VFX)',
          metaTitle: 'Visual Effects | Zakaria Sirin',
          p1: 'كل عنصر بصري مضاف يجب أن يطابق إضاءة المشهد الأصلي ومنظوره وحركة الكاميرا بشكل طبيعي.',
          p2: 'تنظيف اللقطات (Clean-up)، إزالة العناصر، استبدال السماء، توسيع مواقع التصوير، والـ Compositing المتقن.',
          prepH3: 'التجهيز لمشروع VFX',
          prepP: 'لقطات الكاميرا الأصلية، أكواد الزمن للمشاهد المطلوبة، والمراجع البصرية للشكل النهائي.',
          covers: [
            'التتبع ثلاثي الأبعاد (3D Tracking) للكاميرا والعناصر',
            'تنظيف اللقطات وإزالة المعدات واستبدال السماء والمواقع',
            'Compositing نظيف ومطابقة تحبيب الفيلم',
          ],
          faq: [
            { q: 'ماذا أحتاج لتجهيز مشروع Visual Effects؟', a: 'لقطات الكاميرا الأصلية، التايم كود، ومراجع الشكل النهائي.' },
            { q: 'ما الصيغ الأفضل للـ VFX Compositing؟', a: 'لقطات الكاميرا بالدقة الكاملة أو تسلسلات الصور غير المضغوطة تمنح تتبعاً وعزلاً وتطابقاً أدق بدون آثار ضغط.' },
          ],
        },
        'color-grading': {
          title: 'Color Grading',
          metaTitle: 'Color Grading | Zakaria Sirin',
          p1: 'تناسق الألوان من لقطة لأخرى يحافظ على المزاج البصري للقصة حتى عند التصوير بأوقات أو كاميرات مختلفة.',
          p2: 'مطابقة اللقطات (Shot Matching)، بناء الطابع السينمائي في DaVinci Resolve، وتسليم نسخ HDR.',
          prepH3: 'التجهيز لمشروع Color Grading',
          prepP: 'اعتماد القطع النهائي (Picture Lock)، تفاصيل ملف الألوان/الكاميرا، والمراجع اللونية.',
          covers: [
            'تصحيح التعريض وتوازن اللون الأبيض',
            'مطابقة الألوان بين الكاميرات المتعددة',
            'بناء الطابع السينمائي وتصدير النسخة النهائية',
          ],
          faq: [
            { q: 'ماذا أحتاج لتجهيز مشروع Color Grading؟', a: 'اعتماد القطع النهائي، بيانات ملف ألوان الكاميرا، والمراجع اللونية.' },
            { q: 'متى يبدأ الـ Color Grading في خط الإنتاج؟', a: 'يبدأ أفضل ما يكون بعد اعتماد المونتاج النهائي باستخدام XML/EDL مع ملفات الكاميرا الخام أو عالية الجودة.' },
          ],
        },
        'sound-design': {
          title: 'Sound Design',
          metaTitle: 'Sound Design | Zakaria Sirin',
          p1: 'أجواء المكان والحركة الملموسة والصمت المتعمد تصنع الثقل العاطفي لكل مشهد بما يتجاوز الصورة.',
          p2: 'مؤثرات Foley، الانتقالات الصوتية، بناء الطبقات، والمكساج النهائي وفق معايير البث.',
          prepH3: 'التجهيز لمشروع Sound Design',
          prepP: 'اعتماد المونتاج النهائي (Picture Lock)، المسارات الصوتية المنفصلة، ومراجع الطابع الصوتي.',
          covers: [
            'تنقية الحوارات وبناء الفضاء الصوتي للمشهد',
            'مؤثرات Foley والانتقالات الصوتية السينمائية',
            'مكساج الموسيقى وتوازنها بوضوح مع الصوت والحوار',
          ],
          faq: [
            { q: 'ماذا أحتاج لتجهيز مشروع Sound Design؟', a: 'اعتماد المونتاج النهائي، مسارات الصوت المنفصلة، ومراجع الطابع العام.' },
            { q: 'ما ملفات الصوت التي تسرّع المكساج النهائي؟', a: 'فصل مسارات الحوار والصوت الخام أو تصدير OMF/AAF يسهّل تنقية الضوضاء وتوزيع Foley وموازنة الموسيقى.' },
          ],
        },
        'creative-direction': {
          title: 'Creative Direction',
          metaTitle: 'Creative Direction | Zakaria Sirin',
          p1: 'تُترجم رسائل الحملة إلى كادرات مدروسة وألوان وإيقاع متناغم يمكن لفريق الإنتاج تنفيذه بسلاسة.',
          p2: 'أفكار بصرية للحملات والإعلانات، يتم توجيهها من المعالجة الفنية (Treatment) حتى التسليم النهائي.',
          prepH3: 'التجهيز لمشروع Creative Direction',
          prepP: 'أهداف الحملة، الجمهور المستهدف، الرسالة الجوهرية، ودليل الهوية البصرية للعلامة.',
          covers: [
            'تطوير الفكرة الإبداعية ومعالجات الإخراج (Treatments)',
            'لوحات الإلهام والـ Storyboard والتوجيه البصري',
            'الإشراف البصري من الفكرة حتى القطع النهائي',
          ],
          faq: [
            { q: 'ماذا أحتاج لتجهيز مشروع Creative Direction؟', a: 'أهداف الحملة، الجمهور المستهدف، الرسالة الأساسية، ودليل العلامة التجارية.' },
            { q: 'متى يُفضّل إشراك الـ Creative Direction في الحملة؟', a: 'الانضمام منذ مرحلة ما قبل الإنتاج يوحّد المعالجات البصرية وملاحظات التصوير ومسار Post-Production من اليوم الأول.' },
          ],
        },
        'event-coverage': {
          title: 'Event Coverage',
          metaTitle: 'Event Coverage | Zakaria Sirin',
          p1: 'تُبنى التغطية حول جدول الفعالية لتجتمع الكلمات الرئيسية وتفاعل الجمهور وأجواء المكان في مونتاج مترابط.',
          p2: 'تغطية المؤتمرات والمهرجانات ومونتاج التغطيات السريعة (Same-day edits) أثناء استمرار الزخم.',
          prepH3: 'التجهيز لمشروع Event Coverage',
          prepP: 'تفاصيل الموقع، جدول الفعالية الزمني، تصاريح التصوير، ومواعيد التسليم المطلوبة.',
          covers: [
            'تخطيط اللقطات بما يتوافق مع جدول الفعالية',
            'توثيق الجلسات والكلمات الرئيسية وأجواء الحدث',
            'أفلام ملخص الفعاليات والـ Same-day edits السريعة',
          ],
          faq: [
            { q: 'ماذا أحتاج لتجهيز مشروع Event Coverage؟', a: 'تفاصيل الموقع، جدول الفعالية، تصاريح التصوير، ومواعيد التسليم.' },
            { q: 'هل يمكن تسليم ملخصات الفيديو أثناء استمرار الفعالية؟', a: 'نعم؛ يتم سحب بطاقات الكاميرا في الموقع وفق الجدول الزمني لإصدار ملخصات فورية قبل المونتاج الكامل للفعالية.' },
          ],
        },
        'ai-workflows': {
          title: 'AI Workflows',
          metaTitle: 'AI Workflows | Zakaria Sirin',
          p1: 'تبدأ مسارات الذكاء الاصطناعي من مراجع بصرية مدروسة، ثم تُنتقى اللقطات المولّدة وتُصقل وتُدمج مباشرة في المونتاج.',
          p2: 'توليد اللقطات بالـ AI، ورفع الدقة (Upscaling)، وترميم الأرشيف ضمن خط إنتاج جاهز للبث.',
          prepH3: 'التجهيز لمشروع AI Workflows',
          prepP: 'الـ Storyboard، المراجع البصرية، الملفات المصدرية، ومواصفات الإخراج المطلوبة.',
          covers: [
            'استكشاف الأسلوب البصري وأصول التصور المبدئي',
            'توليد اللقطات الإبداعية وتنقيحها بدقة',
            'رفع جودة اللقطات وترميم المواد الأرشيفية',
          ],
          faq: [
            { q: 'ماذا أحتاج لتجهيز مشروع AI Workflows؟', a: 'الـ Storyboard، المراجع البصرية، المواد المصدرية، ومواصفات المخرجات.' },
            { q: 'كيف تندمج اللقطات المولّدة بالـ AI داخل المونتاج الحقيقي؟', a: 'تُوجّه اللقطات المولّدة وفق مراجع أسلوب ثابتة وتُرفع دقتها وتُطابق ألوانها لتندمج بسلاسة مع لقطات الكاميرا الحقيقية.' },
          ],
        },
      },
    },
  };

  /* Snapshot clean English defaults once for reversible toggling */
  const EN_TEXT = new WeakMap();
  const EN_HTML = new WeakMap();
  const EN_ATTRS = new WeakMap();

  const saveText = (el, val) => {
    if (!el) return;
    if (!EN_TEXT.has(el)) EN_TEXT.set(el, el.textContent);
    el.textContent = val;
  };
  const restoreText = el => {
    if (el && EN_TEXT.has(el)) el.textContent = EN_TEXT.get(el);
  };
  const saveHtml = (el, val) => {
    if (!el) return;
    if (!EN_HTML.has(el)) EN_HTML.set(el, el.innerHTML);
    el.innerHTML = val;
  };
  const restoreHtml = el => {
    if (el && EN_HTML.has(el)) el.innerHTML = EN_HTML.get(el);
  };
  const saveAttr = (el, attr, val) => {
    if (!el) return;
    let map = EN_ATTRS.get(el);
    if (!map) { map = {}; EN_ATTRS.set(el, map); }
    if (!(attr in map)) map[attr] = el.getAttribute(attr);
    el.setAttribute(attr, val);
  };
  const restoreAttr = (el, attr) => {
    const map = el && EN_ATTRS.get(el);
    if (map && attr in map) el.setAttribute(attr, map[attr]);
  };

  const isServicePage = !!document.querySelector('.columns article');

  let currentLang = (() => {
    if (document.documentElement.dataset.entryLang === 'ar') {
      try {
        const q = new URLSearchParams(location.search).get('lang');
        if (q !== 'en') {
          localStorage.setItem(STORAGE_KEY, 'ar');
          return 'ar';
        }
      } catch {}
      return 'ar';
    }
    try {
      const q = new URLSearchParams(location.search).get('lang');
      if (q === 'ar' || q === 'en') {
        localStorage.setItem(STORAGE_KEY, q);
        return q;
      }
      if (isServicePage) {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved === 'ar' || saved === 'en') return saved;
      } else {
        localStorage.setItem(STORAGE_KEY, 'en');
      }
    } catch {}
    return 'en';
  })();

  const applyData = (lang = currentLang) => {
    const en = clone(EN_DATA);
    Object.keys(DATA).forEach(k => { DATA[k] = en[k]; });
    if (lang !== 'ar') return DATA;

    Object.assign(DATA, {
      brandFirst: AR_DATA.brandFirst,
      brandLast: AR_DATA.brandLast,
      footerBig: AR_DATA.footerBig,
      fullName: AR_DATA.fullName,
      roleBadge: AR_DATA.roleBadge,
      cityLabel: AR_DATA.cityLabel,
      timezoneShort: AR_DATA.timezoneShort,
      heroLine1: AR_DATA.heroLine1,
      heroLine2: AR_DATA.heroLine2,
      heroSub: AR_DATA.heroSub,
      stats: clone(AR_DATA.stats),
    });

    Object.assign(DATA.showreel, AR_DATA.showreel);
    if (Array.isArray(DATA.showreel.software)) {
      DATA.showreel.software = DATA.showreel.software.map(s => AR_SOFTWARE[s] || s);
    }

    if (DATA.about) {
      Object.assign(DATA.about, {
        tag: AR_DATA.about.tag,
        bio: AR_DATA.about.bio,
        quote: AR_DATA.about.quote,
        educationTitle: AR_DATA.about.educationTitle,
        educationSub: AR_DATA.about.educationSub,
        expYears: AR_DATA.about.expYears,
        expTitle: AR_DATA.about.expTitle,
        expSince: AR_DATA.about.expSince,
        subjectCode: AR_DATA.about.subjectCode,
        timelineYears: [...AR_DATA.about.timelineYears],
      });
      DATA.about.timelineRoles?.forEach((r, idx) => {
        const arRole = AR_DATA.about.timelineRoles[idx];
        if (arRole) { r.role = arRole.role; r.range = arRole.range; }
      });
    }

    DATA.shots?.forEach(shot => {
      const arShot = AR_SHOTS[shot.id];
      if (!arShot) return;
      shot.craft = arShot.craft;
      shot.name = arShot.name;
      shot.lead = arShot.lead;
      shot.does = [...arShot.does];
      if (shot.steps && arShot.steps) {
        shot.steps.forEach((st, i) => {
          if (arShot.steps[i]) {
            st.title = arShot.steps[i].title;
            st.desc = arShot.steps[i].desc;
          }
        });
      }
    });

    if (DATA.categories) {
      Object.keys(DATA.categories).forEach(k => {
        if (AR_CATEGORIES[k]) DATA.categories[k] = AR_CATEGORIES[k];
      });
    }

    DATA.projects?.forEach(p => {
      const key = p.vimeoId || p.youtubeId;
      const ar = AR_PROJECTS[key];
      if (ar) {
        p.title = ar.title;
        p.description = ar.description;
      }
      if (p.role && AR_ROLES[p.role]) p.role = AR_ROLES[p.role];
      if (Array.isArray(p.software)) {
        p.software = p.software.map(s => AR_SOFTWARE[s] || s);
      }
    });

    DATA.aiPrompts = [...AR_DATA.aiPrompts];
    DATA.aiReels?.forEach(r => {
      const ar = AR_REELS[r.vimeoId];
      if (ar) {
        r.title = ar.title;
        r.description = ar.description;
      }
      if (r.role && AR_ROLES[r.role]) r.role = AR_ROLES[r.role];
      if (r.seed && AR_SEEDS[r.seed]) r.seed = AR_SEEDS[r.seed];
      if (r.badge && AR_BADGES[r.badge]) r.badge = AR_BADGES[r.badge];
      if (Array.isArray(r.software)) {
        r.software = r.software.map(s => AR_SOFTWARE[s] || s);
      }
    });

    if (DATA.contact) {
      DATA.contact.whatsappAutoMessage = AR_DATA.contact.whatsappAutoMessage;
    }

    return DATA;
  };

  const applyStaticServicePage = (lang) => {
    const slugMatch = location.pathname.match(/\/services\/([^/]+)\//i);
    if (!slugMatch) return false;
    const slug = slugMatch[1];
    const pageAr = UI_AR.svcPage.pages[slug];
    if (!pageAr) return true;

    document.querySelectorAll('header nav a').forEach(a => {
      const href = a.getAttribute('href') || '';
      const hash = href.includes('#') ? '#' + href.split('#')[1] : '';
      if (lang === 'ar' && UI_AR.nav[hash]) saveText(a, UI_AR.nav[hash]);
      else restoreText(a);
    });

    const hdrCta = document.querySelector('header .tools a.button');
    if (lang === 'ar') saveText(hdrCta, UI_AR.getInTouch);
    else restoreText(hdrCta);

    const crumb = document.querySelector('.crumb');
    if (crumb) {
      if (lang === 'ar') {
        saveHtml(crumb, `<a href="../../index.html">${UI_AR.svcPage.home}</a> / <a href="../../index.html#services">${UI_AR.svcPage.services}</a> / ${pageAr.title}`);
      } else {
        restoreHtml(crumb);
      }
    }

    const loc = document.querySelector('.hero .location');
    const h1 = document.querySelector('.hero h1');
    if (!document.documentElement.dataset.enTitle) document.documentElement.dataset.enTitle = document.title;
    if (lang === 'ar') {
      saveText(loc, UI_AR.svcPage.location);
      saveText(h1, pageAr.title);
      document.title = pageAr.metaTitle;
    } else {
      restoreText(loc);
      restoreText(h1);
      if (document.documentElement.dataset.enTitle) {
        document.title = document.documentElement.dataset.enTitle;
      }
    }

    const art = document.querySelector('.columns article');
    if (art) {
      const h2 = art.querySelector('h2');
      const ps = art.querySelectorAll('p');
      const h3 = art.querySelector('h3');
      const btn = art.querySelector('a.button');
      const out = art.querySelector('a.outline');
      if (lang === 'ar') {
        saveText(h2, UI_AR.svcPage.theWork);
        saveText(ps[0], pageAr.p1);
        saveText(ps[1], pageAr.p2);
        saveText(h3, pageAr.prepH3);
        saveText(ps[2], pageAr.prepP);
        saveText(btn, UI_AR.svcPage.discuss);
        saveText(out, UI_AR.svcPage.viewPortfolio);
      } else {
        [h2, ps[0], ps[1], h3, ps[2], btn, out].forEach(restoreText);
      }
    }

    const dts = document.querySelectorAll('.columns dl dt');
    const dds = document.querySelectorAll('.columns dl dd');
    dts.forEach(dt => {
      const key = dt.dataset.enKey || dt.textContent.trim();
      dt.dataset.enKey = key;
      if (lang === 'ar' && UI_AR.svcPage.dlLabels[key]) saveText(dt, UI_AR.svcPage.dlLabels[key]);
      else restoreText(dt);
    });
    dds.forEach((dd, idx) => {
      const key = dd.dataset.enVal || dd.textContent.trim();
      dd.dataset.enVal = key;
      if (lang === 'ar') {
        if (idx === 0) saveText(dd, pageAr.title);
        else if (UI_AR.svcPage.dlValues[key]) saveText(dd, UI_AR.svcPage.dlValues[key]);
      } else {
        restoreText(dd);
      }
    });

    const sections = document.querySelectorAll('main > section');
    if (sections[0]) {
      const h2 = sections[0].querySelector('h2');
      const lis = sections[0].querySelectorAll('li');
      if (lang === 'ar') {
        saveText(h2, UI_AR.svcPage.whatCovers);
        lis.forEach((li, i) => { if (pageAr.covers[i]) saveText(li, pageAr.covers[i]); });
      } else {
        restoreText(h2);
        lis.forEach(restoreText);
      }
    }
    if (sections[1]) {
      const h2 = sections[1].querySelector('h2');
      const allLink = sections[1].querySelector('a.all');
      if (lang === 'ar') {
        saveText(h2, UI_AR.svcPage.selectedWork);
        saveText(allLink, UI_AR.svcPage.seeAllWork);
      } else {
        restoreText(h2);
        restoreText(allLink);
      }
    }
    if (sections[2]) {
      const h2 = sections[2].querySelector('h2');
      const h3s = sections[2].querySelectorAll('h3');
      const ps = sections[2].querySelectorAll('p');
      if (lang === 'ar') {
        saveText(h2, UI_AR.svcPage.faq);
        pageAr.faq.forEach((item, i) => {
          saveText(h3s[i], item.q);
          saveText(ps[i], item.a);
        });
      } else {
        restoreText(h2);
        h3s.forEach(restoreText);
        ps.forEach(restoreText);
      }
    }
    if (sections[3]) {
      const h2 = sections[3].querySelector('h2');
      if (lang === 'ar') saveText(h2, UI_AR.svcPage.otherServices);
      else restoreText(h2);
      sections[3].querySelectorAll('.other a').forEach(a => {
        const href = a.getAttribute('href') || '';
        const otherSlug = href.replace(/\.\.\//g, '').replace(/\//g, '');
        const otherTitle = UI_AR.svcPage.pages[otherSlug]?.title;
        if (lang === 'ar' && otherTitle) saveText(a, otherTitle);
        else restoreText(a);
      });
    }

    const ftContact = document.querySelector('footer > a:last-child');
    if (lang === 'ar') saveText(ftContact, UI_AR.svcPage.contact);
    else restoreText(ftContact);
    return true;
  };

  const applyStaticIndexDom = (lang) => {
    const ar = lang === 'ar';

    if (ar) document.title = UI_AR.metaTitleIndex;
    else {
      if (!document.documentElement.dataset.enTitle) document.documentElement.dataset.enTitle = document.title;
      document.title = document.documentElement.dataset.enTitle;
    }

    const skip = document.querySelector('.skip');
    if (ar) saveText(skip, UI_AR.skip); else restoreText(skip);

    const np = document.getElementById('np');
    if (np && np.firstChild && np.firstChild.nodeType === 3) {
      if (!np.dataset.enPrefix) np.dataset.enPrefix = np.firstChild.textContent;
      np.firstChild.textContent = ar ? UI_AR.npPrefix + ' ' : np.dataset.enPrefix;
    }

    document.querySelectorAll('.n-links a').forEach(a => {
      const href = a.getAttribute('href');
      if (ar && UI_AR.nav[href]) saveText(a, UI_AR.nav[href]);
      else restoreText(a);
    });

    const nCta = document.querySelector('.n-cta');
    if (ar) saveText(nCta, UI_AR.getInTouch); else restoreText(nCta);

    document.querySelectorAll('#dock a').forEach(a => {
      const sec = a.dataset.sec;
      const tn = [...a.childNodes].find(n => n.nodeType === 3 && n.textContent.trim());
      if (tn) {
        if (!a.dataset.enTxt) a.dataset.enTxt = tn.textContent;
        tn.textContent = (ar && UI_AR.dock[sec]) ? UI_AR.dock[sec] : a.dataset.enTxt;
      }
    });

    document.querySelectorAll('[data-np]').forEach(sec => {
      if (!sec.dataset.enNp) sec.dataset.enNp = sec.getAttribute('data-np');
      if (ar && UI_AR.sectionsNp[sec.id]) sec.setAttribute('data-np', UI_AR.sectionsNp[sec.id]);
      else sec.setAttribute('data-np', sec.dataset.enNp);
    });

    if (ar) {
      saveText(document.querySelector('#hero .btn-y'), UI_AR.heroCtaWork);
      saveHtml(document.getElementById('sr-open'), UI_AR.heroCtaReel);
      saveText(document.querySelector('.m-sh-t'), UI_AR.scrollHint);
    } else {
      restoreText(document.querySelector('#hero .btn-y'));
      restoreHtml(document.getElementById('sr-open'));
      restoreText(document.querySelector('.m-sh-t'));
    }

    const mapText = [
      ['#philosophy .s-pre', UI_AR.aboutPre, false],
      ['#shots .s-pre', UI_AR.shotsPre, false],
      ['#shots .s-title', UI_AR.shotsTitle, true],
      ['#shots .sh-tag', UI_AR.shotsTag, false],
      ['#work .s-pre', UI_AR.workPre, false],
      ['#work .s-title', UI_AR.workTitle, true],
      ['#ai .s-pre', UI_AR.aiPre, false],
      ['#ai .s-title', UI_AR.aiTitle, true],
      ['#ai .ai-tag', UI_AR.aiTag, true],
      ['#ai .s-lede', UI_AR.aiLede, true],
      ['#ai .ai-chip', UI_AR.aiChip, true],
      ['#services .s-pre', UI_AR.svcPre, false],
      ['#services .s-title', UI_AR.svcTitle, true],
      ['#services .s-lede', UI_AR.svcLede, true],
      ['#pipeline .s-pre', UI_AR.pipePre, false],
      ['#pipeline .s-title', UI_AR.pipeTitle, true],
      ['#clients .s-pre', UI_AR.clientsPre, false],
      ['#clients .s-title', UI_AR.clientsTitle, true],
      ['#contact .c-pre', UI_AR.contactPre, false],
      ['#contact .c-h2', UI_AR.contactH2, true],
      ['#c-city', UI_AR.contactCity, false],
      ['#contact .c-meta > span:last-of-type', UI_AR.contactRoleMeta, true],
      ['#c-left .cf-hd span:first-child', UI_AR.reachHd, false],
      ['#c-online-tz', UI_AR.reachTz, false],
      ['#c-right .cf-hd span:first-child', UI_AR.findHd, false],
      ['#c-right .cf-hd span:last-child', UI_AR.socialsBadge, false],
      ['#contact .cf-wrap .cf-hd span:first-child', UI_AR.briefHd, false],
      ['label[for="bf-name"]', UI_AR.bfNameLbl, false],
      ['label[for="bf-type"]', UI_AR.bfTypeLbl, false],
      ['label[for="bf-msg"]', UI_AR.bfMsgLbl, false],
      ['#brief-form .cf-sub', UI_AR.bfSubmit, true],
      ['.ft-tag', UI_AR.footerTag, false],
    ];
    mapText.forEach(([sel, val, isHtml]) => {
      const el = document.querySelector(sel);
      if (!el) return;
      if (ar) { if (isHtml) saveHtml(el, val); else saveText(el, val); }
      else { if (isHtml) restoreHtml(el); else restoreText(el); }
    });

    const bfName = document.getElementById('bf-name');
    const bfMsg = document.getElementById('bf-msg');
    if (ar) {
      saveAttr(bfName, 'placeholder', UI_AR.bfNamePh);
      saveAttr(bfMsg, 'placeholder', UI_AR.bfMsgPh);
    } else {
      restoreAttr(bfName, 'placeholder');
      restoreAttr(bfMsg, 'placeholder');
    }
    document.querySelectorAll('#bf-type option').forEach(opt => {
      if (ar && UI_AR.bfOptions[opt.value]) saveText(opt, UI_AR.bfOptions[opt.value]);
      else restoreText(opt);
    });

    document.querySelectorAll('#services .sc-card').forEach(card => {
      const href = (card.getAttribute('href') || '').replace(/^\.\.\//, '');
      const cardData = UI_AR.servicesCards[href];
      if (!cardData) return;
      const nm = card.querySelector('.sc-name');
      const ds = card.querySelector('.sc-desc');
      if (ar) { saveText(nm, cardData.name); saveText(ds, cardData.desc); }
      else { restoreText(nm); restoreText(ds); }
    });

    const pipeProgLbl = document.querySelector('.pipe-prog > span:first-child');
    if (ar) saveText(pipeProgLbl, UI_AR.pipeProgress); else restoreText(pipeProgLbl);

    document.querySelectorAll('.ft-links a').forEach(a => {
      const href = a.getAttribute('href');
      if (ar && UI_AR.nav[href]) saveText(a, UI_AR.nav[href]);
      else restoreText(a);
    });

    const mClose = document.getElementById('m-close');
    const mRoleLbl = document.querySelector('#m-role .m-lbl');
    const mSoftLbl = document.querySelector('#m-software .m-lbl');
    if (ar) {
      saveAttr(mClose, 'aria-label', UI_AR.modalCloseAria);
      saveText(mRoleLbl, UI_AR.modalRoleLbl);
      saveText(mSoftLbl, UI_AR.modalSoftLbl);
    } else {
      restoreAttr(mClose, 'aria-label');
      restoreText(mRoleLbl);
      restoreText(mSoftLbl);
    }
  };

  const syncToggleButtons = (lang) => {
    const ar = lang === 'ar';
    document.querySelectorAll('#lang-toggle').forEach(btn => {
      btn.classList.toggle('is-ar', ar);
      btn.setAttribute('aria-pressed', String(ar));
      btn.setAttribute('aria-label', ar ? 'Switch language to English' : 'تبديل اللغة إلى العربية');
    });
  };

  const applyAll = (lang = currentLang, emitEvent = false) => {
    currentLang = lang === 'ar' ? 'ar' : 'en';
    try { localStorage.setItem(STORAGE_KEY, currentLang); } catch {}
    document.documentElement.lang = currentLang;
    document.documentElement.dir = currentLang === 'ar' ? 'rtl' : 'ltr';
    applyData(currentLang);
    if (!applyStaticServicePage(currentLang)) applyStaticIndexDom(currentLang);
    syncToggleButtons(currentLang);
    if (emitEvent) {
      dispatchEvent(new CustomEvent('portfolio:langchange', { detail: { lang: currentLang } }));
    }
  };

  const PIPE_STAGES = ['CONCEPT', 'PRE-PROD', 'SHOOT', 'EDIT', 'MOTION', 'VFX', 'COLOR', 'SOUND', 'DELIVER'];

  const t = (key, ...args) => {
    const isAr = currentLang === 'ar';
    const enMap = {
      on: 'ON',
      off: 'OFF',
      preloaderStages: UI_AR.preloaderStages,
      ticker: UI_AR.ticker,
      before: 'BEFORE',
      after: 'AFTER',
      watchStages: 'Watch the stages',
      exitStages: 'Exit stages',
      stepsCount: n => `${n} steps`,
      pauseComp: 'Pause comparison',
      playComp: 'Play comparison',
      workCount: (n, arch) => `${n} ${arch ? 'ARCHIVED' : 'SELECTED'} FILMS`,
      playAria: title => `Play ${title}`,
      aiCount: n => `${n} VERTICAL CAMPAIGNS`,
      pipeStages: PIPE_STAGES,
      reachWhatsapp: 'WHATSAPP',
      reachCall: 'CALL',
      reachEmail: 'EMAIL',
      reachInstagram: 'INSTAGRAM',
      reachViaBrief: 'Via Project Brief',
      contactCity: DATA.cityLabel || 'JAKARTA, ID',
      backServices: 'BACK TO SERVICES',
      backPrev: 'BACK TO PREVIOUS SERVICE',
      bfErrName: 'Please enter your name or brand before preparing your brief.',
      bfErrMsg: 'Please describe your project scope before preparing your brief.',
      bfWaOpened: (n, tp) => `WhatsApp brief opened for ${n} (${tp}).`,
      bfWaCopied: (n, tp) => `Brief formatted for ${n} (${tp}) and copied to your clipboard.`,
      bfWaPrompt: (fn, n, tp, m) => `Hi ${fn}! I'm *${n}* and I'd like to discuss a *${tp}* project.\n\nBrief:\n${m}`,
      modalTcFmt: dur => `24 FPS · ${dur} · MASTER`,
      modalRoleLbl: 'ROLE:',
      modalToolsLbl: 'TOOLS:',
      modalCloseAria: 'Close video',
      defaultProject: 'PROJECT',
      zoneLabel: DATA.timezoneShort || 'WIB',
      badge916: '9:16 AD',
    };
    const arMap = {
      on: 'ON',
      off: 'OFF',
      preloaderStages: UI_AR.preloaderStages,
      ticker: UI_AR.ticker,
      before: UI_AR.beforeLab,
      after: UI_AR.afterLab,
      watchStages: UI_AR.watchStages,
      exitStages: UI_AR.exitStages,
      stepsCount: n => `${n} ${UI_AR.stepsSuffix}`,
      pauseComp: UI_AR.pauseComp,
      playComp: UI_AR.playComp,
      workCount: (n, arch) => `${n} ${arch ? UI_AR.workArchivedLabel : UI_AR.workSelectedLabel}`,
      playAria: title => `${UI_AR.playPrefix}${title}`,
      aiCount: n => `${n} ${UI_AR.aiCountLabel}`,
      pipeStages: PIPE_STAGES,
      reachWhatsapp: UI_AR.reachWhatsapp,
      reachCall: UI_AR.reachCall,
      reachEmail: UI_AR.reachEmail,
      reachInstagram: UI_AR.reachInstagram,
      reachViaBrief: UI_AR.reachViaBrief,
      contactCity: UI_AR.contactCity,
      backServices: UI_AR.svcBackServices,
      backPrev: UI_AR.svcBackPrev,
      bfErrName: UI_AR.bfErrName,
      bfErrMsg: UI_AR.bfErrMsg,
      bfWaOpened: UI_AR.bfWaOpened,
      bfWaCopied: UI_AR.bfWaCopied,
      bfWaPrompt: UI_AR.bfWaPrompt,
      modalTcFmt: UI_AR.modalTcFmt,
      modalRoleLbl: UI_AR.modalRoleLbl,
      modalToolsLbl: UI_AR.modalToolsLbl,
      modalCloseAria: UI_AR.modalCloseAria,
      defaultProject: UI_AR.defaultProject,
      zoneLabel: DATA.timezoneShort || 'WIB',
      badge916: '9:16 AD',
    };
    const val = (isAr ? arMap : enMap)[key];
    return typeof val === 'function' ? val(...args) : val;
  };

  /* Capture 3-layer attribution (query/UTM + external referrer) once per session and notify Telegram / GA4 */
  const NOTIFY_EVENTS = new Set(['visit', 'play_showreel', 'open_project', 'whatsapp_click', 'contact_click']);
  const ATTR_KEY = 'zc_attr';
  const TRACK_PARAMS = ['src', 'from', 'ref', 'utm_source', 'utm_medium', 'utm_campaign'];

  const readAttribution = () => {
    let saved = {};
    try { saved = JSON.parse(sessionStorage.getItem(ATTR_KEY) || '{}') || {}; } catch {}
    try {
      const url = new URL(location.href);
      const q = url.searchParams;
      const src = q.get('src') || q.get('from') || q.get('ref') || '';
      const utmSource = q.get('utm_source') || '';
      const utmMedium = q.get('utm_medium') || '';
      const utmCampaign = q.get('utm_campaign') || '';
      const docRef = document.referrer || '';
      let isExtRef = false;
      if (docRef) {
        try {
          const rh = new URL(docRef).hostname.toLowerCase();
          isExtRef = rh !== location.hostname.toLowerCase() && !rh.endsWith('.zakariacuts.com') && rh !== 'zakariacuts.com';
        } catch {}
      }
      const next = {
        src: src || saved.src || '',
        utmSource: utmSource || saved.utmSource || '',
        utmMedium: utmMedium || saved.utmMedium || '',
        utmCampaign: utmCampaign || saved.utmCampaign || '',
        ref: isExtRef ? docRef : (saved.ref || ''),
      };
      sessionStorage.setItem(ATTR_KEY, JSON.stringify(next));

      let cleaned = false;
      TRACK_PARAMS.forEach(k => {
        if (q.has(k)) { q.delete(k); cleaned = true; }
      });
      if (cleaned && history.replaceState) {
        const cleanSearch = q.toString();
        const cleanPath = url.pathname + (cleanSearch ? '?' + cleanSearch : '') + url.hash;
        history.replaceState(null, '', cleanPath);
      }
      return next;
    } catch {
      return saved;
    }
  };

  const sessionAttr = readAttribution();

  const sendNotify = (event, params) => {
    try {
      if (location.protocol !== 'https:' || /^(localhost|127\.0\.0\.1)$/i.test(location.hostname)) return;
      if (!NOTIFY_EVENTS.has(event)) return;
      const body = JSON.stringify({
        event,
        path: location.pathname || '/',
        lang: currentLang || document.documentElement.lang || 'en',
        ref: sessionAttr.ref || document.referrer || '',
        attr: {
          src: sessionAttr.src || '',
          utmSource: sessionAttr.utmSource || '',
          utmMedium: sessionAttr.utmMedium || '',
          utmCampaign: sessionAttr.utmCampaign || '',
        },
        params: params || {},
      });
      if (navigator.sendBeacon) {
        navigator.sendBeacon('/api/notify', new Blob([body], { type: 'application/json' }));
      } else {
        fetch('/api/notify', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body, keepalive: true }).catch(() => {});
      }
    } catch {}
  };

  const trackEvent = (name, params) => {
    try { if (typeof window.gtag === 'function') window.gtag('event', name, params || {}); } catch {}
    sendNotify(name, params);
  };

  try {
    if (!sessionStorage.getItem('zc_notified_visit')) {
      sessionStorage.setItem('zc_notified_visit', '1');
      setTimeout(() => sendNotify('visit'), 1500);
    }
  } catch {}

  window.PORTFOLIO_I18N = {
    getLang: () => currentLang,
    setLang: (lang) => applyAll(lang, true),
    toggleLang: () => {
      const hash = location.hash || '';
      if (document.documentElement.dataset.entryLang === 'ar' && currentLang === 'ar') {
        try { localStorage.setItem(STORAGE_KEY, 'en'); } catch {}
        location.href = '../' + hash;
        return;
      }
      if (!isServicePage && document.documentElement.dataset.entryLang !== 'ar' && currentLang === 'en') {
        try { localStorage.setItem(STORAGE_KEY, 'ar'); } catch {}
        location.href = 'ar/' + hash;
        return;
      }
      applyAll(currentLang === 'ar' ? 'en' : 'ar', true);
    },
    applyData,
    t,
    trackEvent,
  };

  applyAll(currentLang, false);

  document.addEventListener('click', e => {
    const btn = e.target.closest('#lang-toggle');
    if (btn) window.PORTFOLIO_I18N.toggleLang();
  });

  addEventListener('pageshow', e => {
    if (!e.persisted || !isServicePage) return;
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      const next = (saved === 'ar' || saved === 'en') ? saved : 'en';
      if (next !== currentLang) applyAll(next, true);
    } catch {}
  });
})();
