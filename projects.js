/* YOUR WORK LIVES HERE. This is the only file to edit when adding a design.

   1. Put the images in the "work" folder.
   2. Fill in one block below. Example:

      {
        title: "Name of the project",
        text: { ar: "سطر واحد: ما هو ولمن.", en: "One line: what it is and who it is for." },
        cover: "work/name-cover.jpg",                      // the picture on the main page
        images: ["work/name-1.jpg", "work/name-2.jpg"],    // full screens, shown when it is opened
        screens: ["work/name-a.png"],                      // phone screens: the phone beside the cover plays them
        shape: "wide",                                     // optional: for a 16:10 cover; without it the cover is 4:3
        idea: { ar: "…", en: "…" },                        // optional: the question that opens the idea-to-final animation
        about: { ar: "…", en: "Optional longer paragraph for the opened project." },
        link: "https://…"                                  // optional: live site, Figma or Behance
      },

   Every project is laid out the same way, in the order below. A block without a cover stays hidden. */

window.PROJECTS = [
  {
    title: "Yawmi",
    text: {
      ar: "تطبيق تغذية عربي يلخّص وجبات اليوم في مؤشر صحي واحد.",
      en: "A nutrition app in Arabic that sums up the day’s meals in one health score."
    },
    about: {
      ar: "تطبيق لتتبّع التغذية، مصمَّم بالعربية من اليمين إلى اليسار. تضع الشاشة الرئيسية مستوى الصحة في المنتصف، وتحته أيام الأسبوع ووجبات اليوم. وتُضاف الوجبة بصورة أو بنص أو من وجبات سابقة، ثم توضّح تفاصيلها أثرها في مستوى الصحة.",
      en: "Yawmi (يومي, “my day”) is a nutrition tracker designed in Arabic, right to left. The home screen puts one health score at the centre, with the week and the day’s meals beneath it. A meal can be added from a photo, by text or from earlier meals, and its details show what it did for the score."
    },
    idea: { ar: "كيف كان غذائي اليوم؟ رقم واحد يكفي للإجابة.", en: "How did I eat today? One number should answer it." },
    making: "yawmi",
    cover: "work/yawmi/cover.webp",
    images: ["work/yawmi/cover.webp", "work/yawmi/board-1.webp", "work/yawmi/board-2.webp"],
    screens: [
      { src: "work/yawmi/1-welcome.webp", alt: { ar: "شاشة الترحيب بعنوان «لنجعل أيامك أكثر صحة»", en: "Welcome screen with the headline “Let’s make your days healthier”" } },
      { src: "work/yawmi/2-home-empty.webp", alt: { ar: "الشاشة الرئيسية في بداية اليوم، مستوى الصحة 0", en: "Home screen at the start of the day, health score 0" } },
      { src: "work/yawmi/3-select-method.webp", alt: { ar: "اختيار طريقة إضافة الوجبة: صورة أو استيراد أو نص أو وجبات سابقة", en: "Choosing how to add a meal: photo, import, text or earlier meals" } },
      { src: "work/yawmi/4-details.webp", alt: { ar: "تفاصيل الفطور، بزيادة 2 في مستوى الصحة", en: "Breakfast details, adding 2 to the health score" } },
      { src: "work/yawmi/5-details-scrolled.webp", alt: { ar: "بقية تفاصيل الفطور: ألوان الطعام والمغذّيات الكبرى", en: "Breakfast details further down: food colours and macronutrients" } },
      { src: "work/yawmi/6-home-progress.webp", alt: { ar: "الشاشة الرئيسية بعد الفطور، مستوى الصحة 83", en: "Home screen after breakfast, health score 83" } },
      { src: "work/yawmi/7-goal.webp", alt: { ar: "شاشة الهدف مع منحنى لسبعة أسابيع", en: "Goal screen with a seven-week chart" } }
    ]
  },
  {
    title: "Furniture market",
    text: {
      ar: "تطبيق لتسوّق الأثاث يضع القطعة نفسها في الواجهة.",
      en: "A furniture shopping app that puts the piece itself up front."
    },
    about: {
      ar: "تطبيق لتسوّق الأثاث، مصمَّم بالعربية من اليمين إلى اليسار. تعرض الشاشة الأولى كرسيًا واحدًا بسعره، ويرتّب الكتالوج القطع حسب الاستخدام: استرخاء ومكتب وطعام. وفي صفحة المنتج تظهر الألوان والكمية والسعر وزر الشراء في شاشة واحدة.",
      en: "A furniture shopping app designed in Arabic, right to left. The first screen shows a single chair with its price, and the catalogue sorts pieces by use: lounge, office and dining. The product page keeps colours, quantity, price and the buy button on one screen."
    },
    idea: { ar: "ماذا لو كان الكرسي هو الواجهة؟", en: "What if the chair was the interface?" },
    making: "furniture-4",
    cover: "work/furniture-4/cover.webp",
    images: ["work/furniture-4/cover.webp"],
    screens: [
      { src: "work/furniture-4/1-offer.webp", alt: { ar: "العرض الحصري: كرسي أوريس بسعر 320 دولارًا", en: "Exclusive offer: the Orris chair at $320" } },
      { src: "work/furniture-4/2-catalog.webp", alt: { ar: "الكتالوج مع التصنيفات وأربعة كراسٍ", en: "Catalogue with categories and four chairs" } },
      { src: "work/furniture-4/3-product.webp", alt: { ar: "صفحة كرسي سيينا مع الألوان والكمية وزر الشراء", en: "Sienna chair page with colours, quantity and the buy button" } }
    ]
  },
  {
    title: "Recipes & calories",
    text: {
      ar: "تطبيق يقترح الوجبة ويعرض سعراتها في مكان واحد.",
      en: "One app that suggests the meal and shows its calories."
    },
    about: {
      ar: "تطبيق للطبخ والتغذية، مصمَّم بالعربية من اليمين إلى اليسار. تبدأ التجربة بصور فاكهة طازجة ودعوة واحدة إلى التتبّع. وتقترح الشاشة الرئيسية وجبات للفطور والغداء والعشاء، أما شاشة المسح فتعرض إجمالي سعرات الطعام ومقاديره بالجرام.",
      en: "A cooking and nutrition app designed in Arabic, right to left. It opens with fresh fruit and a single invitation to start tracking. The home screen suggests meals for breakfast, lunch and dinner, and the scan screen shows the food’s total calories and its amounts in grams."
    },
    idea: { ar: "ماذا أطبخ اليوم، وكم سعرة فيه؟", en: "What do I cook today, and how many calories is it?" },
    making: "nutrition-3",
    cover: "work/nutrition-3/cover.webp",
    images: ["work/nutrition-3/cover.webp"],
    screens: [
      { src: "work/nutrition-3/1-welcome.webp", alt: { ar: "شاشة البداية: «غذِّ جسمك بالطريقة الصحيحة كل يوم»", en: "Welcome screen: “Feed your body the right way every day”" } },
      { src: "work/nutrition-3/2-home.webp", alt: { ar: "الشاشة الرئيسية مع اقتراح غداء غني بالبروتين", en: "Home screen suggesting a high-protein lunch" } },
      { src: "work/nutrition-3/3-scan.webp", alt: { ar: "مسح الطعام: إجمالي السعرات 410", en: "Scanning food: 410 calories in total" } }
    ]
  },
  {
    title: "Veri",
    text: {
      ar: "تصميم عربي لتطبيق يتابع الجلوكوز.",
      en: "An Arabic design for an app that tracks glucose."
    },
    about: {
      ar: "تصميم عربي لتطبيق يتابع مستوى الجلوكوز. تجمع شاشة الإعداد التذكير وموعده وعدد ساعاته في بطاقة واحدة ملوّنة، ثم ترشد شاشة المستشعر إلى تقريب الكاميرا منه. الأرقام كبيرة، والخطوة التالية زر واحد واضح.",
      en: "An Arabic design for an app that tracks glucose. The setup screen puts the reminder, its time and its hours on one colourful card, then the sensor screen guides the camera towards the sensor. Numbers are large, and the next step is always one clear button."
    },
    idea: { ar: "ماذا لو كان إعداد المستشعر سهلًا كضبط المنبّه؟", en: "What if setting up a sensor felt as easy as setting an alarm?" },
    making: "veri",
    cover: "work/veri/cover.webp",
    images: ["work/veri/cover.webp", "work/veri/board-1.webp", "work/veri/board-2.webp"],
    screens: [
      { src: "work/veri/1-setup.webp", alt: { ar: "إكمال الإعداد: تذكير كل 8 ساعات", en: "Completing setup: an 8-hour reminder" } },
      { src: "work/veri/2-reminder.webp", alt: { ar: "بطاقة التذكير على خلفية داكنة", en: "The reminder card on a dark background" } },
      { src: "work/veri/3-sensor.webp", alt: { ar: "تقريب الكاميرا من المستشعر لبدء التتبّع", en: "Moving the camera near the sensor to start tracking" } }
    ]
  },
  {
    title: "Nutrition tracker",
    text: {
      ar: "صورة واحدة للطبق، والتطبيق يحسب الباقي.",
      en: "Take a photo of your plate and the app counts the rest."
    },
    about: {
      ar: "تطبيق لتتبّع السعرات والتغذية، مصمَّم بالعربية من اليمين إلى اليسار. تتعرّف الكاميرا على الوجبة وتعرض سعراتها. وتجمع الشاشة الرئيسية هدف اليوم والبروتين والكربوهيدرات والدهون في بطاقة واحدة، أما شاشة التقدّم فتعرض المتوسط اليومي والتوازن بينها.",
      en: "A calorie and nutrition app designed in Arabic, right to left. The camera recognises the meal and shows its calories. The home screen keeps the daily goal, protein, carbohydrates and fats in one card, and the progress screen shows the daily average and the balance between them."
    },
    idea: { ar: "ماذا لو كانت صورة الطبق كافية لتسجيل الوجبة؟", en: "What if a photo of the plate was enough to log the meal?" },
    making: "nutrition",
    cover: "work/nutrition/cover.webp",
    images: ["work/nutrition/cover.webp", "work/nutrition/board.webp"],
    screens: [
      { src: "work/nutrition/1-home.webp", alt: { ar: "الشاشة الرئيسية: 1,420 من 2,100 سعرة، مع مغذّيات اليوم ووجباته", en: "Home screen: 1,420 of 2,100 calories, the day’s nutrients and meals" } },
      { src: "work/nutrition/2-scan.webp", alt: { ar: "مسح وجبة: التعرّف على وعاء السلمون المشوي، 620 سعرة", en: "Scanning a meal: grilled salmon bowl recognised, 620 calories" } },
      { src: "work/nutrition/3-progress.webp", alt: { ar: "شاشة التقدّم: متوسط السعرات اليومي وتوازن المغذّيات", en: "Progress screen: average daily calories and nutrient balance" } }
    ]
  }
];
