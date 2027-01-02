import type { LessonCard, ModuleData } from '../types/academy';

const video = (id: string, name: string) => ({
  name: `Video: ${name}`, url: `https://www.youtube-nocookie.com/embed/${id}`,
  fallback: `https://www.youtube.com/watch?v=${id}`, video: true,
});

type Row = [t: string, body: string, videoId: string, videoName: string, tip?: string];

const cards = (moduleIndex: number, kind: string, rows: Row[]): LessonCard[] =>
  rows.map(([t, body, id, name, tip], i) => ({ id: `m${moduleIndex}-c${i}`, t, kind, body, tip, media: [video(id, name)] }));

export const DUTY_MODULES: ModuleData[] = [
  {
    id: 'vakit-gorevi', index: 20, shortTitle: 'Beş Vakit', title: 'Beş vakit: müezzinlik ve imamlık',
    intro: 'Her vaktin müezzinlik akışı, sesli ve gizli kıraat, yolculuk ve hastalık halleri.', accent: 'emerald', flow: [], refs: ['ilmihal'],
    cards: cards(20, 'Vakit namazları', [
      ['Müezzinlik akışı: beş vakit', 'Genel sıra: ezan, ilk sünnet (varsa), kamet, farz, son sünnet (varsa), tesbihat ve dua.\nSabahta farzdan sonra, ikindide farzdan sonra sünnet yoktur; tesbihata hemen geçilir. Akşamda ilk sünnet yoktur.\nSalavat ve tesbihatta caminin yerleşik uygulamasını görevli hocadan öğren.', 'eIRQpJ7nV5M', 'Beş vakit müezzinlik, uygulamalı'],
      ['Sabah namazı', '2 rekât sünnet, 2 rekât farz. İmam farzın iki rekâtında da sesli okur ve kıraati diğer vakitlere göre uzunca tutar; cemaatin durumunu gözetir.\nFarzdan sonra sünnet olmadığı için imam tesbihatta cemaate dönebilir.', '1Ush66toJxQ', 'Sabah namazı, uygulamalı'],
      ['Öğle namazı', '4 sünnet, 4 farz, 2 son sünnet. Farzda kıraat gizlidir. Üçüncü ve dördüncü rekâtta Fâtiha okunur.', 'sy1vcbfhNb8', 'Öğle namazı müezzinliği (İlhan Tok)'],
      ['İkindi namazı', '4 sünnet (gayr-i müekked), 4 farz. Farzda kıraat gizlidir.\nSünnetin ilk oturuşunda Ettehiyyâtü ile Salli-Bârik de okunur; üçüncü rekâta Sübhâneke ile başlanır.', 'fqh05ZhSje0', 'İkindi namazı müezzinliği (İlhan Tok)'],
      ['Akşam namazı', '3 farz, 2 sünnet. İmam ilk iki rekâtta sesli okur, üçüncü rekâtta Fâtiha’yı gizli okur. Vakit dar olduğu için farz geciktirilmez.', 'n6vH3_lk4HQ', 'Akşam namazı müezzinliği (İlhan Tok)'],
      ['Yatsı namazı', '4 sünnet, 4 farz, 2 son sünnet; ardından vitir. İmam farzın ilk iki rekâtında sesli okur.', '4-Q2YdVybJI', 'Yatsı ezanı, Uşşak (İlhan Tok)'],
      ['Yolcu (seferî) imam ve cemaat', 'Dinen yolcu sayılan kimse dört rekâtlık farzları iki kılar.\nSeferî imam mukim cemaate namaz kıldırırsa iki rekâtta selam verir; mukimler kalkıp kalan iki rekâtı kıraat okumadan tamamlar. İmamın yolcu olduğunu bildirmesi uygundur.\nSeferî, mukim imama uyarsa dört kılar.', 'CuMT2qMotE0', 'Seferî cemaatle namazı nasıl kılar (Mustafa Karataş)'],
      ['Hasta ve oturarak namaz', 'Ayakta duramayan oturarak kılar. Secdeye gücü yetmeyen ima ile kılar; secde için rükûdakinden daha fazla eğilir.\nDuruma göre ayrıntı sorulursa müftülüğe danışılmasını söyle.', 'z1812KGnsvk', 'Namaz oturarak nasıl kılınır (Fatih Kalender)'],
    ]),
  },
  {
    id: 'bayram-ozel', index: 21, shortTitle: 'Bayram ve Özel', title: 'Bayram ve özel zamanlar',
    intro: 'Bayram namazını kıldırma, teşrik tekbirleri, tutulma ve yağmur namazları, mübarek geceler.', accent: 'brass', flow: [], refs: ['ilmihal'],
    cards: cards(21, 'Bayram ve özel görevler', [
      ['Bayram namazını kıldırma', 'Ezan ve kamet yoktur. Birinci rekât: iftitah tekbiri, Sübhâneke, üç zâid tekbir, sonra gizli eûzü-besmele, sesli Fâtiha ve sûre.\nİkinci rekât: Fâtiha ve sûre, üç zâid tekbir, dördüncü tekbirle rükû.\nHutbe namazdan sonra okunur. Başlamadan önce cemaate tekbirlerin yerini kısaca anlat.', 'vmvLQikdqwU', 'Bayram namazı, uygulamalı'],
      ['Bayram müezzinliği', 'Namaz öncesinde caminin uygulamasına göre tekbir ve salavat okunur; namaz için ezan ve kamet okunmaz. Hutbe ve sonrasındaki akışı imamla önceden konuş.', 'lBDtkNFRoUg', 'Bayram namazı müezzinliği (İlhan Tok)'],
      ['Teşrik tekbirleri', 'Arefe günü sabah namazından bayramın dördüncü günü ikindi namazına kadar, yirmi üç vakitte farzın selamından hemen sonra okunur.\nAllâhü ekber, Allâhü ekber, lâ ilâhe illallâhü vallâhü ekber, Allâhü ekber ve lillâhil-hamd.', 'm8AmfYzL7KA', 'Teşrik tekbirleri nasıl okunur'],
      ['Güneş–ay tutulması ve yağmur duası', 'Güneş tutulmasında (küsûf) ezansız, kametsiz iki rekât cemaatle kılınabilir; Ebû Hanîfe’ye göre kıraat gizlidir. Ay tutulmasında (husûf) herkes tek başına kılar.\nYağmur için dua ve istiğfar edilir; İmâmeyn’e göre iki rekât namaz da cemaatle kılınır.', 'SGIu09pZPPs', 'Yağmur duası ve namazı (Rasim Haner)'],
      ['Mübarek geceler programı', 'Tipik akış: açılış, Kur’an tilaveti, ilahi veya mevlid, konuşma, dua. Bu gecelere özgü zorunlu bir namaz yoktur.\nSüreyi, okuyacakları ve sırayı önceden yazılı olarak paylaş.', 'ujxrPW3HX1I', 'Ayasofya 2024 Mevlid Kandili programı'],
      ['Yeni doğana isim koyma', 'Aile istediğinde çocuğun sağ kulağına ezan, sol kulağına kamet okunur, ismi söylenir ve hayır duası edilir. Güzel anlamlı isim tavsiye edilir.', 'xfDtDiyYOhw', 'İsim koyma ve kulağa ezan okuma'],
    ]),
  },
  {
    id: 'cami-gorevlisi', index: 22, shortTitle: 'Görevli Hayatı', title: 'Cami görevlisinin meslek hayatı',
    intro: 'Resmî görevler, cemaatle iletişim, camide acil durum ve yeterlik hazırlığı.', accent: 'burgundy', flow: [], refs: ['ilmihal'],
    cards: cards(22, 'Mesleki yeterlik', [
      ['Görev tanımı', 'İmam-hatip: namaz kıldırmak, hutbe okumak, camiyi yönetmek, cemaati bilgilendirmek; müezzin yoksa onun görevlerini de yapmak.\nMüezzin-kayyım: müezzinlik yapmak, salâ vermek, camiyi açık ve temiz tutmak, imama yardım etmek.\nGüncel metin için Diyanet Görev ve Çalışma Yönetmeliği’ni (imam-hatip md. 40, müezzin-kayyım md. 43) oku.', 'zT2w1zkzUko', 'Din hizmetleri ve görevlinin nitelikleri'],
      ['Cemaatle iletişim ve sorular', 'Dinle, kısa ve anlaşılır cevap ver, kimseyi topluluk önünde düzeltme. Emin olmadığın fıkhî soruda tahmin yürütme; müftülüğe veya Alo 190 Fetva hattına yönlendir. Kaynağını doğrulamadığın rivayeti aktarma.', 'ppsIq-xyH9c', 'Din hizmetlerinde iletişim ve rehberlik'],
      ['Camide acil durum', 'Biri yığılıp kalırsa: ortamın güvenliğine bak, seslen ve omzuna dokun. Yanıt yoksa ve normal solumuyorsa hemen 112’yi arat, varsa otomatik şok cihazını getirt.\nGöğsün ortasına dakikada 100–120 hızla, 5–6 cm derinlikte bası yap; 112’nin yönlendirmesini izle.\nBu ders eğitimin yerini tutmaz; sertifikalı ilk yardım kursu al.', 'IVJkCAVRQTE', 'Temel yaşam desteği'],
      ['Yeterlik ve mülakat hazırlığı', 'Hazırlık başlıkları: Kur’an’ı yüzünden ve ezberden okuma, tecvid, ibadet bilgisi, akaid, siyer, hitabet.\nBaşvuru şartları ve sınav konuları değişebilir; güncel ilanı Diyanet’in sitesinden kontrol et.', 'jAoeb6cRxRI', 'Diyanet mülakatında sorulan sorular'],
    ]),
  },
];
