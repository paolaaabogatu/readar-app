/**
 * Cele 72 de „anotimpuri mici” (七十二候, kō) ale calendarului japonez, cu numele în kana
 * (fără kanji, ca să nu pară chinezesc) și traducerea în română și engleză. Fiecare ține cam 5 zile.
 * Folosite pe Acasă, sub salut (Figma → Home A — Anotimpul zilei).
 */
export type MicroSeason = {
  /** Ziua de început (lună 1–12, zi), aproximativ; variază cu o zi de la an la an. */
  month: number;
  day: number;
  kana: string;
  ro: string;
  en: string;
};

export const MICRO_SEASONS: MicroSeason[] = [
  { month: 1, day: 5, kana: 'せりすなわちさかう', ro: 'Crește pătrunjelul de apă', en: 'Water dropwort flourishes' },
  {
    month: 1,
    day: 10,
    kana: 'しみずあたたかをふくむ',
    ro: 'Izvoarele înghețate încep să curgă',
    en: 'Frozen springs begin to flow',
  },
  { month: 1, day: 15, kana: 'きじはじめてなく', ro: 'Fazanii încep să cânte', en: 'Pheasants start to call' },
  { month: 1, day: 20, kana: 'ふきのはなさく', ro: 'Înflorește podbalul', en: 'Butterbur flowers bloom' },
  {
    month: 1,
    day: 25,
    kana: 'さわみずこおりつめる',
    ro: 'Apele mlaștinilor îngheață tare',
    en: 'Marsh waters freeze hard',
  },
  { month: 1, day: 30, kana: 'にわとりはじめてとやにつく', ro: 'Găinile încep să ouă', en: 'Hens begin to lay eggs' },
  {
    month: 2,
    day: 4,
    kana: 'はるかぜこおりをとく',
    ro: 'Vântul de primăvară topește gheața',
    en: 'East winds melt the ice',
  },
  { month: 2, day: 9, kana: 'うぐいすなく', ro: 'Cântă privighetoarea de munte', en: 'Bush warblers start singing' },
  { month: 2, day: 14, kana: 'うおこおりをいずる', ro: 'Peștii ies de sub gheață', en: 'Fish rise from under the ice' },
  {
    month: 2,
    day: 19,
    kana: 'つちのしょううるおいおこる',
    ro: 'Ploaia umezește pământul',
    en: 'Rain moistens the soil',
  },
  { month: 2, day: 24, kana: 'かすみはじめてたなびく', ro: 'Ceața începe să plutească', en: 'Mist starts to linger' },
  {
    month: 3,
    day: 1,
    kana: 'そうもくめばえいずる',
    ro: 'Ierburile și copacii înmuguresc',
    en: 'Grasses and trees sprout',
  },
  {
    month: 3,
    day: 6,
    kana: 'すごもりむしとをひらく',
    ro: 'Insectele ies din adăposturi',
    en: 'Hibernating insects come out',
  },
  { month: 3, day: 11, kana: 'ももはじめてさく', ro: 'Înfloresc piersicii', en: 'First peach blossoms' },
  { month: 3, day: 16, kana: 'なむしちょうとなる', ro: 'Omizile devin fluturi', en: 'Caterpillars become butterflies' },
  { month: 3, day: 21, kana: 'すずめはじめてすくう', ro: 'Vrăbiile își fac cuiburi', en: 'Sparrows start to nest' },
  { month: 3, day: 26, kana: 'さくらはじめてひらく', ro: 'Înfloresc cireșii', en: 'First cherry blossoms' },
  {
    month: 3,
    day: 31,
    kana: 'かみなりすなわちこえをはっす',
    ro: 'Se aude tunetul în depărtare',
    en: 'Distant thunder',
  },
  { month: 4, day: 5, kana: 'つばめきたる', ro: 'Se întorc rândunelele', en: 'Swallows return' },
  { month: 4, day: 10, kana: 'こうがんかえる', ro: 'Gâștele sălbatice pleacă spre nord', en: 'Wild geese fly north' },
  { month: 4, day: 15, kana: 'にじはじめてあらわる', ro: 'Apar primele curcubee', en: 'First rainbows' },
  { month: 4, day: 20, kana: 'あしはじめてしょうず', ro: 'Răsare trestia', en: 'First reeds sprout' },
  {
    month: 4,
    day: 25,
    kana: 'しもやんでなえいずる',
    ro: 'Se oprește bruma, răsar răsadurile',
    en: 'Last frost, rice seedlings grow',
  },
  { month: 4, day: 30, kana: 'ぼたんはなさく', ro: 'Înfloresc bujorii', en: 'Peonies bloom' },
  { month: 5, day: 5, kana: 'かわずはじめてなく', ro: 'Încep să cânte broaștele', en: 'Frogs start singing' },
  { month: 5, day: 10, kana: 'みみずいずる', ro: 'Ies râmele la suprafață', en: 'Worms surface' },
  { month: 5, day: 15, kana: 'たけのこしょうず', ro: 'Răsar lăstarii de bambus', en: 'Bamboo shoots sprout' },
  {
    month: 5,
    day: 21,
    kana: 'かいこおきてくわをはむ',
    ro: 'Viermii de mătase mănâncă frunze de dud',
    en: 'Silkworms feast on mulberry leaves',
  },
  { month: 5, day: 26, kana: 'べにばなさかう', ro: 'Înflorește șofrănelul', en: 'Safflowers bloom' },
  { month: 5, day: 31, kana: 'むぎのときいたる', ro: 'Se coace grâul', en: 'Wheat ripens' },
  { month: 6, day: 5, kana: 'かまきりしょうず', ro: 'Se nasc călugărițele', en: 'Praying mantises hatch' },
  {
    month: 6,
    day: 10,
    kana: 'くされたるくさほたるとなる',
    ro: 'Licuricii se ridică din iarbă',
    en: 'Fireflies rise from the grass',
  },
  { month: 6, day: 16, kana: 'うめのみきばむ', ro: 'Prunele se îngălbenesc', en: 'Plums turn yellow' },
  { month: 6, day: 21, kana: 'なつかれくさかるる', ro: 'Se usucă iarba-de-vară', en: 'Self-heal withers' },
  { month: 6, day: 26, kana: 'あやめはなさく', ro: 'Înfloresc irișii', en: 'Irises bloom' },
  { month: 7, day: 1, kana: 'はんげしょうず', ro: 'Răsare crinul-de-vară', en: 'Crow-dipper sprouts' },
  { month: 7, day: 7, kana: 'あつかぜいたる', ro: 'Vin vânturile calde', en: 'Warm winds blow' },
  { month: 7, day: 12, kana: 'はすはじめてひらく', ro: 'Înfloresc lotușii', en: 'First lotus blossoms' },
  {
    month: 7,
    day: 17,
    kana: 'たかすなわちわざをならう',
    ro: 'Puii de șoim învață să zboare',
    en: 'Young hawks learn to fly',
  },
  {
    month: 7,
    day: 23,
    kana: 'きりはじめてはなをむすぶ',
    ro: 'Paulownia face primele fructe',
    en: 'Paulownia trees produce seeds',
  },
  {
    month: 7,
    day: 28,
    kana: 'つちうるおうてむしあつし',
    ro: 'Pământul e umed, aerul e greu',
    en: 'Earth is damp, air is humid',
  },
  { month: 8, day: 2, kana: 'たいうときどきふる', ro: 'Vin ploile mari de vară', en: 'Great rains sometimes fall' },
  { month: 8, day: 7, kana: 'すずかぜいたる', ro: 'Vine vântul răcoros', en: 'Cool winds blow' },
  { month: 8, day: 12, kana: 'ひぐらしなく', ro: 'Cântă greierii de seară', en: 'Evening cicadas sing' },
  { month: 8, day: 17, kana: 'ふかききりまとう', ro: 'Se lasă ceața deasă', en: 'Thick fog descends' },
  { month: 8, day: 23, kana: 'わたのはなしべひらく', ro: 'Se deschid capsulele de bumbac', en: 'Cotton flowers open' },
  { month: 8, day: 28, kana: 'てんちはじめてさむし', ro: 'Căldura începe să scadă', en: 'Heat starts to die down' },
  { month: 9, day: 2, kana: 'こくものすなわちみのる', ro: 'Se coace orezul', en: 'Rice ripens' },
  { month: 9, day: 7, kana: 'くさのつゆしろし', ro: 'Roua albă pe iarbă', en: 'Dew glistens white on grass' },
  { month: 9, day: 12, kana: 'せきれいなく', ro: 'Cântă codobaturile', en: 'Wagtails sing' },
  { month: 9, day: 17, kana: 'つばめさる', ro: 'Pleacă rândunelele', en: 'Swallows leave' },
  { month: 9, day: 23, kana: 'かみなりすなわちこえをおさむ', ro: 'Tunetul tace', en: 'Thunder ceases' },
  {
    month: 9,
    day: 28,
    kana: 'むしかくれてとをふさぐ',
    ro: 'Insectele își închid adăposturile',
    en: 'Insects hole up underground',
  },
  { month: 10, day: 3, kana: 'みずはじめてかるる', ro: 'Câmpurile încep să se usuce', en: 'Farmers drain the fields' },
  { month: 10, day: 8, kana: 'こうがんきたる', ro: 'Se întorc gâștele sălbatice', en: 'Wild geese return' },
  { month: 10, day: 13, kana: 'きくのはなひらく', ro: 'Înfloresc crizantemele', en: 'Chrysanthemums bloom' },
  { month: 10, day: 18, kana: 'きりぎりすとにあり', ro: 'Greierii cântă la ușă', en: 'Crickets chirp at the door' },
  { month: 10, day: 23, kana: 'しもはじめてふる', ro: 'Cade prima brumă', en: 'First frost' },
  {
    month: 10,
    day: 28,
    kana: 'こさめときどきふる',
    ro: 'Plouă mărunt din când în când',
    en: 'Light rains sometimes fall',
  },
  {
    month: 11,
    day: 2,
    kana: 'もみじつたきばむ',
    ro: 'Arțarii și iedera se îngălbenesc',
    en: 'Maple leaves and ivy turn yellow',
  },
  { month: 11, day: 7, kana: 'つばきはじめてひらく', ro: 'Înfloresc cameliile', en: 'Camellias bloom' },
  { month: 11, day: 12, kana: 'ちはじめてこおる', ro: 'Pământul începe să înghețe', en: 'Land starts to freeze' },
  { month: 11, day: 17, kana: 'きんせんかさく', ro: 'Înfloresc narcisele', en: 'Daffodils bloom' },
  { month: 11, day: 22, kana: 'にじかくれてみえず', ro: 'Curcubeele nu se mai văd', en: 'Rainbows hide' },
  {
    month: 11,
    day: 27,
    kana: 'きたかぜこのはをはらう',
    ro: 'Vântul de miazănoapte scutură frunzele',
    en: 'North wind blows the leaves',
  },
  {
    month: 12,
    day: 2,
    kana: 'たちばなはじめてきばむ',
    ro: 'Mandarinele încep să se îngălbenească',
    en: 'Tachibana citrus turns yellow',
  },
  {
    month: 12,
    day: 7,
    kana: 'そらさむくふゆとなる',
    ro: 'Cerul se închide, vine iarna',
    en: 'Cold sets in, winter begins',
  },
  { month: 12, day: 12, kana: 'くまあなにこもる', ro: 'Urșii se retrag în bârlog', en: 'Bears start hibernating' },
  {
    month: 12,
    day: 16,
    kana: 'さけのうおむらがる',
    ro: 'Somonii urcă râurile în bancuri',
    en: 'Salmon gather and swim upstream',
  },
  { month: 12, day: 21, kana: 'なつかれくさしょうず', ro: 'Răsare iarba-de-vară', en: 'Self-heal sprouts' },
  { month: 12, day: 26, kana: 'さわしかのつのおつる', ro: 'Cerbii își leapădă coarnele', en: 'Deer shed antlers' },
  {
    month: 12,
    day: 31,
    kana: 'ゆきわたりてむぎのびる',
    ro: 'Grâul încolțește sub zăpadă',
    en: 'Wheat sprouts under snow',
  },
];

/** Anotimpul mic în care se află data dată (ultimul care a început până la ea). */
export function microSeasonFor(date = new Date()): MicroSeason {
  const key = (date.getMonth() + 1) * 100 + date.getDate();
  let current = MICRO_SEASONS[MICRO_SEASONS.length - 1]; // înainte de 5 ianuarie: cel din 31 decembrie
  for (const s of MICRO_SEASONS) if (s.month * 100 + s.day <= key) current = s;
  return current;
}
