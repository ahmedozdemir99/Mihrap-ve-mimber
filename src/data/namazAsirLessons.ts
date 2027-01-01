// Kur'an metni: quran-json (Hafs); satırlar durak işaretlerinden bölünür.
export const NAMAZ_ASIR_LESSONS = [
  {
    "id": "subhaneke",
    "group": 'namaz' as const,
    "title": "Sübhâneke",
    "source": "Namaz duası (Ebû Dâvûd, 775-776)",
    "url": "https://sunnah.com/abudawud:776",
    "lines": [
      "سُبْحَانَكَ اللَّهُمَّ وَبِحَمْدِكَ",
      "وَتَبَارَكَ اسْمُكَ",
      "وَتَعَالَى جَدُّكَ",
      "وَلَا إِلٰهَ غَيْرُكَ"
    ],
    "meaning": "Allah’ım, seni hamdinle tesbih ederim. Adın mübarektir, şanın yücedir. Senden başka ilâh yoktur."
  },
  {
    "id": "tahiyyat",
    "group": 'namaz' as const,
    "title": "Ettehiyyâtü",
    "source": "Buhârî, 831",
    "url": "https://sunnah.com/bukhari:831",
    "lines": [
      "التَّحِيَّاتُ لِلَّهِ، وَالصَّلَوَاتُ وَالطَّيِّبَاتُ،",
      "السَّلاَمُ عَلَيْكَ أَيُّهَا النَّبِيُّ وَرَحْمَةُ اللَّهِ وَبَرَكَاتُهُ،",
      "السَّلاَمُ عَلَيْنَا وَعَلَى عِبَادِ اللَّهِ الصَّالِحِينَ.",
      "أَشْهَدُ أَنْ لاَ إِلَهَ إِلاَّ اللَّهُ،",
      "وَأَشْهَدُ أَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُولُهُ"
    ],
    "meaning": "Bütün tazimler, dualar ve güzel sözler Allah içindir. Ey Peygamber, selâm, Allah’ın rahmeti ve bereketi sana olsun. Selâm bize ve Allah’ın salih kullarına olsun. Allah’tan başka ilâh olmadığına, Muhammed’in O’nun kulu ve elçisi olduğuna şahitlik ederim."
  },
  {
    "id": "kunut-1",
    "group": 'namaz' as const,
    "title": "Kunut duası 1",
    "source": "Vitir namazı kunutu (Hanefî)",
    "url": "https://islamansiklopedisi.org.tr/namaz",
    "lines": [
      "اللَّهُمَّ إِنَّا نَسْتَعِينُكَ",
      "وَنَسْتَغْفِرُكَ وَنَسْتَهْدِيكَ",
      "وَنُؤْمِنُ بِكَ وَنَتُوبُ إِلَيْكَ",
      "وَنَتَوَكَّلُ عَلَيْكَ وَنُثْنِي عَلَيْكَ الْخَيْرَ كُلَّهُ",
      "نَشْكُرُكَ وَلَا نَكْفُرُكَ",
      "وَنَخْلَعُ وَنَتْرُكُ مَنْ يَفْجُرُكَ"
    ],
    "meaning": "Allah’ım, senden yardım, bağış ve hidayet isteriz. Sana inanır, tövbe eder, güvenir ve seni hayırla överiz. Sana şükreder, nankörlük etmeyiz; sana karşı gelenleri terk ederiz."
  },
  {
    "id": "kunut-2",
    "group": 'namaz' as const,
    "title": "Kunut duası 2",
    "source": "Vitir namazı kunutu (Hanefî)",
    "url": "https://islamansiklopedisi.org.tr/namaz",
    "lines": [
      "اللَّهُمَّ إِيَّاكَ نَعْبُدُ",
      "وَلَكَ نُصَلِّي وَنَسْجُدُ",
      "وَإِلَيْكَ نَسْعَى وَنَحْفِدُ",
      "نَرْجُو رَحْمَتَكَ وَنَخْشَى عَذَابَكَ",
      "إِنَّ عَذَابَكَ بِالْكُفَّارِ مُلْحِقٌ"
    ],
    "meaning": "Allah’ım, yalnız sana kulluk eder, senin için namaz kılıp secde ederiz. Sana koşarız, rahmetini umar, azabından korkarız. Şüphesiz azabın inkârcılara ulaşacaktır."
  },
  {
    "id": "ayetel-kursi",
    "group": 'asir' as const,
    "title": "Âyetü’l-Kürsî",
    "source": "Bakara 2/255",
    "url": "https://quran.com/2/255",
    "lines": [
      "ٱللَّهُ لَآ إِلَٰهَ إِلَّا هُوَ ٱلۡحَيُّ ٱلۡقَيُّومُۚ",
      "لَا تَأۡخُذُهُۥ سِنَةٞ وَلَا نَوۡمٞۚ",
      "لَّهُۥ مَا فِي ٱلسَّمَٰوَٰتِ وَمَا فِي ٱلۡأَرۡضِۗ",
      "مَن ذَا ٱلَّذِي يَشۡفَعُ عِندَهُۥٓ إِلَّا بِإِذۡنِهِۦۚ",
      "يَعۡلَمُ مَا بَيۡنَ أَيۡدِيهِمۡ وَمَا خَلۡفَهُمۡۖ",
      "وَلَا يُحِيطُونَ بِشَيۡءٖ مِّنۡ عِلۡمِهِۦٓ إِلَّا بِمَا شَآءَۚ",
      "وَسِعَ كُرۡسِيُّهُ ٱلسَّمَٰوَٰتِ وَٱلۡأَرۡضَۖ",
      "وَلَا يَـُٔودُهُۥ حِفۡظُهُمَاۚ",
      "وَهُوَ ٱلۡعَلِيُّ ٱلۡعَظِيمُ"
    ],
    "meaning": "Allah’tan başka ilâh yoktur; O diridir, her şeyi ayakta tutandır. Göklerde ve yerde olan her şey O’nundur; ilmi ve hükümranlığı her şeyi kuşatır."
  },
  {
    "id": "amenerrasulu",
    "group": 'asir' as const,
    "title": "Âmenerrasûlü",
    "source": "Bakara 2/285-286",
    "url": "https://quran.com/2/285-286",
    "lines": [
      "ءَامَنَ ٱلرَّسُولُ بِمَآ أُنزِلَ إِلَيۡهِ مِن رَّبِّهِۦ وَٱلۡمُؤۡمِنُونَۚ",
      "كُلٌّ ءَامَنَ بِٱللَّهِ وَمَلَـٰٓئِكَتِهِۦ وَكُتُبِهِۦ وَرُسُلِهِۦ لَا نُفَرِّقُ بَيۡنَ أَحَدٖ مِّن رُّسُلِهِۦۚ",
      "وَقَالُواْ سَمِعۡنَا وَأَطَعۡنَاۖ",
      "غُفۡرَانَكَ رَبَّنَا وَإِلَيۡكَ ٱلۡمَصِيرُ",
      "لَا يُكَلِّفُ ٱللَّهُ نَفۡسًا إِلَّا وُسۡعَهَاۚ",
      "لَهَا مَا كَسَبَتۡ وَعَلَيۡهَا مَا ٱكۡتَسَبَتۡۗ",
      "رَبَّنَا لَا تُؤَاخِذۡنَآ إِن نَّسِينَآ أَوۡ أَخۡطَأۡنَاۚ",
      "رَبَّنَا وَلَا تَحۡمِلۡ عَلَيۡنَآ إِصۡرٗا كَمَا حَمَلۡتَهُۥ عَلَى ٱلَّذِينَ مِن قَبۡلِنَاۚ",
      "رَبَّنَا وَلَا تُحَمِّلۡنَا مَا لَا طَاقَةَ لَنَا بِهِۦۖ",
      "وَٱعۡفُ عَنَّا وَٱغۡفِرۡ لَنَا وَٱرۡحَمۡنَآۚ",
      "أَنتَ مَوۡلَىٰنَا فَٱنصُرۡنَا عَلَى ٱلۡقَوۡمِ ٱلۡكَٰفِرِينَ"
    ],
    "meaning": "Peygamber ve müminler Allah’a, meleklerine, kitaplarına ve peygamberlerine iman ettiler. Allah kimseye gücünün üstünde yük yüklemez. Rabbimiz, bizi bağışla ve bize yardım et."
  },
  {
    "id": "hasr-sonu",
    "group": 'asir' as const,
    "title": "Haşr sûresi sonu (Hüvellâhüllezî)",
    "source": "Haşr 59/22-24",
    "url": "https://quran.com/59/22-24",
    "lines": [
      "هُوَ ٱللَّهُ ٱلَّذِي لَآ إِلَٰهَ إِلَّا هُوَۖ",
      "عَٰلِمُ ٱلۡغَيۡبِ وَٱلشَّهَٰدَةِۖ",
      "هُوَ ٱلرَّحۡمَٰنُ ٱلرَّحِيمُ",
      "هُوَ ٱللَّهُ ٱلَّذِي لَآ إِلَٰهَ إِلَّا هُوَ ٱلۡمَلِكُ ٱلۡقُدُّوسُ ٱلسَّلَٰمُ ٱلۡمُؤۡمِنُ ٱلۡمُهَيۡمِنُ ٱلۡعَزِيزُ ٱلۡجَبَّارُ ٱلۡمُتَكَبِّرُۚ",
      "سُبۡحَٰنَ ٱللَّهِ عَمَّا يُشۡرِكُونَ",
      "هُوَ ٱللَّهُ ٱلۡخَٰلِقُ ٱلۡبَارِئُ ٱلۡمُصَوِّرُۖ",
      "لَهُ ٱلۡأَسۡمَآءُ ٱلۡحُسۡنَىٰۚ",
      "يُسَبِّحُ لَهُۥ مَا فِي ٱلسَّمَٰوَٰتِ وَٱلۡأَرۡضِۖ",
      "وَهُوَ ٱلۡعَزِيزُ ٱلۡحَكِيمُ"
    ],
    "meaning": "Kendisinden başka ilâh olmayan Allah, görüleni ve görülmeyeni bilendir. En güzel isimler O’nundur; göklerde ve yerde olanlar O’nu tesbih eder."
  }
];
