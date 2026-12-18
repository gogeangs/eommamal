// Story, vocabulary and culture content. Text in every supported language lives here.
/* eslint-disable */
import {steppe,gerIn,ger,horse,arrow,brokenArrow,bundle,sons,tiger,sun,rope,tteok,cottage,field,turnip,grandpa,mouse,fullMoon,songpyeon,persimmon,persimmonTree,dad,classroom,ari,teacher,mom,door,toilet,shoes,blocks,mountain,axe,pond,woodcutter,spirit,neighbor,star,twinkles,night,hill,cat,glow,owl,rainBg,umbrella,girl,puppy,frog,bird,rainbow,tree,room,hanbokGirl,grandma,pouch,bowl,yut,yard,globe} from './art.js';

export const LANGS=[
 {id:'ru',name:'Русский',ko:'러시아어',tts:'ru-RU'},
 {id:'mn',name:'Монгол',ko:'몽골어',tts:'mn-MN'},
 {id:'vi',name:'Tiếng Việt',ko:'베트남어',tts:'vi-VN'},
 {id:'uz',name:"O'zbek",ko:'우즈베크어',tts:'uz-UZ'},
 {id:'zh',name:'中文',ko:'중국어',tts:'zh-CN'},
 {id:'en',name:'English',ko:'영어',tts:'en-US'},
];
export const UI={
 ru:{read:'Читать',listen:'Слушать',stop:'Стоп'},mn:{read:'Унших',listen:'Сонсох',stop:'Зогсоох'},
 vi:{read:'Đọc',listen:'Nghe',stop:'Dừng'},uz:{read:"O'qish",listen:'Tinglash',stop:"To'xtatish"},
 zh:{read:'阅读',listen:'听一听',stop:'停止'},en:{read:'Read',listen:'Listen',stop:'Stop'}
};

Object.assign(UI.ru,{sph:'Выбери слово',lp:'Послушай и выбери картинку',sp:'Выбери слово по-корейски',ok:'Молодец!'});
Object.assign(UI.mn,{sph:'Үгийг сонго',lp:'Сонсоод зургийг сонго',sp:'Солонгос үгийг сонго',ok:'Сайн байна!'});
Object.assign(UI.vi,{sph:'Chọn từ đúng',lp:'Nghe và chọn hình',sp:'Chọn từ tiếng Hàn',ok:'Giỏi lắm!'});
Object.assign(UI.uz,{sph:"So'zni tanla",lp:'Tinglab, rasmni tanla',sp:"Koreyscha so'zni tanla",ok:'Barakalla!'});
Object.assign(UI.zh,{sph:'选出正确的词',lp:'听一听，选图片',sp:'选出韩语单词',ok:'真棒！'});
Object.assign(UI.en,{sph:'Pick the word',lp:'Listen and pick the picture',sp:'Pick the Korean word',ok:'Great job!'});

export const STORIES=[
{id:'star',
 title:{ko:'작은 별',ru:'Маленькая звёздочка',mn:'Бяцхан од',vi:'Ngôi sao nhỏ',uz:'Kichkina yulduz',zh:'小星星',en:'The Little Star'},
 sub:'길 잃은 별을 집에 데려다준 고양이',
 pages:[
 {art:()=>night(`<circle cx="262" cy="40" r="20" fill="#F7E7B0"/><path d="M60 30 L150 104" stroke="#FFD866" stroke-width="3" opacity=".5" stroke-linecap="round"/>${glow(156,108,10)}`)+hill('#2F4A3E'),
  ko:'밤하늘에서 작은 별 하나가 떨어졌어요.',ru:'С ночного неба упала маленькая звёздочка.',mn:'Шөнийн тэнгэрээс нэгэн бяцхан од унажээ.',vi:'Một ngôi sao nhỏ rơi xuống từ bầu trời đêm.',uz:'Tungi osmondan kichkina yulduz tushib ketdi.',zh:'一颗小星星从夜空中掉了下来。',en:'A little star fell from the night sky.'},
 {art:()=>night()+hill('#2F4A3E')+glow(196,160,9)+cat(140,166,1.1),
  ko:'고양이 나비가 반짝이는 별을 발견했어요.',ru:'Кошка Наби нашла сверкающую звёздочку.',mn:'Наби гэдэг муур гялалзсан одыг олжээ.',vi:'Mèo Nabi tìm thấy ngôi sao lấp lánh.',uz:'Nabi ismli mushuk yaltiroq yulduzni topib oldi.',zh:'小猫娜比发现了闪闪发光的星星。',en:'Nabi the cat found the shining star.'},
 {art:()=>night()+hill('#2F4A3E')+cat(150,160,1.5)+glow(196,118,12)+`<path d="M214 96 q24 -20 48 -6" stroke="#FFF6D6" stroke-width="2" fill="none" stroke-dasharray="4 5"/>${star(272,84,6,'#FFF6D6')}`,
  ko:'"집에 가고 싶어." 별이 작게 말했어요.',ru:'«Я хочу домой», — тихо сказала звёздочка.',mn:'«Би гэртээ харимаар байна» гэж од аяархан хэлэв.',vi:'"Tớ muốn về nhà," ngôi sao nói khẽ.',uz:'"Uyimga qaytgim keladi", dedi yulduz sekingina.',zh:'"我想回家。"星星小声地说。',en:'"I want to go home," the star said softly.'},
 {art:()=>night()+hill('#2F4A3E')+tree()+cat(206,92,.8)+glow(186,70,7),
  ko:'나비는 높은 나무에 올라갔어요. 하지만 하늘은 너무 멀었어요.',ru:'Наби забралась на высокое дерево. Но небо было слишком далеко.',mn:'Наби өндөр модонд авирав. Гэвч тэнгэр хэтэрхий хол байлаа.',vi:'Nabi trèo lên cây cao. Nhưng bầu trời còn xa quá.',uz:'Nabi baland daraxtga chiqdi. Lekin osmon juda uzoq edi.',zh:'娜比爬上了高高的树。可是天空太远了。',en:'Nabi climbed a tall tree. But the sky was too far away.'},
 {art:()=>night()+hill('#2F4A3E')+owl(160,90)+glow(160,58,8)+cat(80,170,.9),
  ko:'그때 부엉이가 날아왔어요. "내 등에 타렴!"',ru:'Тут прилетела сова. «Садись мне на спину!»',mn:'Тэр үед шар шувуу нисэн ирэв. «Миний нуруун дээр суу!»',vi:'Lúc ấy, bác cú mèo bay tới. "Lên lưng ta nào!"',uz:'Shu payt boyqush uchib keldi. "Orqamga chiq!"',zh:'这时，猫头鹰飞来了。"坐到我背上来吧！"',en:'Just then, an owl flew down. "Climb on my back!"'},
 {art:()=>night(`<circle cx="60" cy="44" r="18" fill="#F7E7B0"/>${glow(230,40,13)}`)+hill('#2F4A3E')+cat(170,166,1.1),
  ko:'별은 하늘로 돌아갔어요. 오늘 밤, 별이 나비에게 반짝 인사해요.',ru:'Звёздочка вернулась на небо. Сегодня ночью она подмигивает Наби, словно говорит ей: «Привет!»',mn:'Од тэнгэртээ буцжээ. Өнөө шөнө од Набид гялалзан мэндэлнэ.',vi:'Ngôi sao đã trở về bầu trời. Đêm nay, sao lấp lánh chào Nabi.',uz:'Yulduz osmonga qaytdi. Bu kecha u Nabiga jimirlab salom beradi.',zh:'星星回到了天上。今晚，它对娜比一闪一闪地打招呼。',en:'The star went back to the sky. Tonight, it twinkles hello to Nabi.'},
 ]},
{id:'umbrella',
 title:{ko:'노란 우산',ru:'Жёлтый зонтик',mn:'Шар шүхэр',vi:'Chiếc ô vàng',uz:'Sariq soyabon',zh:'黄色的雨伞',en:'The Yellow Umbrella'},
 sub:'작은 우산 아래 모인 친구들',
 pages:[
 {art:()=>rainBg()+girl(150,120)+umbrella(150,64,46),
  ko:'비가 와요. 미니는 노란 우산을 펼쳤어요.',ru:'Идёт дождь. Мини раскрыла жёлтый зонтик.',mn:'Бороо орж байна. Мини шар шүхрээ дэлгэв.',vi:'Trời mưa. Mini mở chiếc ô màu vàng.',uz:"Yomg'ir yog'yapti. Mini sariq soyabonini ochdi.",zh:'下雨了。米妮撑开了黄色的雨伞。',en:'It was raining. Mini opened her yellow umbrella.'},
 {art:()=>rainBg()+girl(110,120)+umbrella(110,64,46)+puppy(230,168,true),
  ko:'길에서 비에 젖은 강아지를 만났어요.',ru:'На дороге она встретила мокрого щенка.',mn:'Замдаа бороонд норсон гөлөгтэй таарав.',vi:'Trên đường, Mini gặp một chú cún ướt sũng.',uz:"Yo'lda yomg'irda ho'l bo'lgan kuchukchani uchratdi.",zh:'路上，她遇到了一只淋湿的小狗。',en:'On the way, she met a wet little puppy.'},
 {art:()=>rainBg()+girl(130,120)+puppy(196,168)+umbrella(160,62,58,14),
  ko:'"같이 쓰자!" 미니가 우산을 기울였어요.',ru:'«Давай вместе!» — Мини наклонила зонтик.',mn:'«Хамтдаа нөмөрье!» гэж Мини шүхрээ хазайлгав.',vi:'"Mình che chung nhé!" Mini nghiêng chiếc ô.',uz:'"Keling, birga panalaylik!" Mini soyabonni egdi.',zh:'"我们一起打伞吧！"米妮把伞斜了过去。',en:'"Let\'s share!" Mini tilted her umbrella.'},
 {art:()=>rainBg()+girl(130,120)+puppy(190,168)+frog(244,180)+bird(260,120)+umbrella(170,62,62,8),
  ko:'개구리도, 참새도 우산 아래로 들어왔어요.',ru:'Под зонтик забрались и лягушонок, и воробей.',mn:'Мэлхий ч, бор шувуу ч шүхэр дор оров.',vi:'Cả ếch con và chim sẻ cũng chui vào dưới ô.',uz:'Qurbaqa ham, chumchuq ham soyabon ostiga kirdi.',zh:'小青蛙和小麻雀也躲到了伞下。',en:'A frog and a sparrow joined them under the umbrella.'},
 {art:()=>rainBg(30)+girl(140,120)+puppy(196,170)+frog(108,182)+bird(170,104)+umbrella(150,60,70,0),
  ko:'우산은 작았지만, 모두 함께 들어갈 수 있었어요.',ru:'Зонтик был маленький, но места хватило всем.',mn:'Шүхэр жижиг байсан ч бүгд багтжээ.',vi:'Chiếc ô nhỏ thôi, nhưng ai cũng có chỗ.',uz:"Soyabon kichkina edi, ammo hammaga joy yetdi.",zh:'雨伞虽然很小，大家却都挤得下。',en:'The umbrella was small, but there was room for everyone.'},
 {art:()=>`<rect width="320" height="220" fill="#CFE6F2"/><circle cx="276" cy="40" r="20" fill="#F7DC6F"/>${rainbow()}<rect y="180" width="320" height="40" fill="#9CCB8E"/>`+girl(140,124)+puppy(196,172)+frog(96,186)+bird(240,150),
  ko:'비가 그치자 하늘에 무지개가 떴어요.',ru:'Дождь закончился, и в небе появилась радуга.',mn:'Бороо зогсож, тэнгэрт солонго татлаа.',vi:'Mưa tạnh, cầu vồng hiện lên trên trời.',uz:"Yomg'ir to'xtadi va osmonda kamalak paydo bo'ldi.",zh:'雨停了，天上出现了彩虹。',en:'The rain stopped, and a rainbow appeared in the sky.'},
 ]}
];

STORIES.push({id:'seollal',culture:true,
 title:{ko:'설날 아침',ru:'Утро Соллаля',mn:'Сөллалын өглөө',vi:'Sáng Tết Seollal',uz:'Sollal tongi',zh:'韩国农历新年的早晨',en:'Seollal Morning'},
 sub:'한국의 새해, 그리고 우리 나라의 새해',
 pages:[
 {art:()=>room()+hanbokGirl(180,104),
  ko:'설날 아침이에요. 미니는 고운 한복을 입었어요.',ru:'Утро Соллаля. Мини надела красивый ханбок.',mn:'Сөллалын өглөө боллоо. Мини гоё ханбок өмслөө.',vi:'Sáng Tết Seollal. Mini mặc bộ hanbok thật đẹp.',uz:'Sollal tongi. Mini chiroyli hanbok kiydi.',zh:'今天是韩国农历新年的第一天。早上，米妮穿上了漂亮的韩服。',en:'It is Seollal morning. Mini put on a pretty hanbok.'},
 {art:()=>room()+grandma(230,112)+hanbokGirl(140,112,24),
  ko:'미니는 할머니께 세배를 했어요. "새해 복 많이 받으세요!"',ru:'Мини низко поклонилась бабушке. «С Новым годом, счастья вам!»',mn:'Мини эмээдээ ёслон мэндэллээ. «Шинэ оны мэнд хүргэе!»',vi:'Mini cúi lạy chúc Tết bà. "Chúc bà năm mới nhiều phúc lành ạ!"',uz:'Mini buvisiga ta\'zim qildi. "Yangi yilingiz muborak bo\'lsin!"',zh:'米妮给奶奶拜年。"新年快乐，福气多多！"',en:'Mini bowed deeply to Grandma. "Happy New Year! Many blessings!"'},
 {art:()=>room()+grandma(222,112)+hanbokGirl(118,104)+`<circle cx="170" cy="118" r="22" fill="#F7DC6F" opacity=".35"/>`+pouch(170,118,1.1),
  ko:'할머니가 웃으며 복주머니를 주셨어요.',ru:'Бабушка с улыбкой подарила ей мешочек на удачу.',mn:'Эмээ инээмсэглэн аз жаргалын уут бэлэглэв.',vi:'Bà mỉm cười tặng Mini một chiếc túi phúc.',uz:'Buvisi jilmayib, unga baxt xaltachasini berdi.',zh:'奶奶笑着送给她一个福袋。',en:'Grandma smiled and gave her a lucky pouch.'},
 {art:()=>room()+grandma(222,100)+hanbokGirl(110,94)+`<rect x="40" y="150" width="240" height="18" rx="4" fill="#8C5F33"/><rect x="56" y="168" width="10" height="26" fill="#6E4826"/><rect x="254" y="168" width="10" height="26" fill="#6E4826"/>`+bowl(110,138)+bowl(170,138)+bowl(222,138),
  ko:'모두 함께 떡국을 먹었어요. 떡국을 먹으면 한 살 더 먹는대요.',ru:'Все вместе ели суп ттоккук. Говорят, после него становишься на год старше.',mn:'Бүгдээрээ ттоггүг шөл идлээ. Үүнийг идвэл нэг нас нэмнэ гэдэг.',vi:'Cả nhà cùng ăn canh bánh gạo tteokguk. Người ta nói ăn xong sẽ lớn thêm một tuổi.',uz:'Hamma birga ttokguk sho\'rvasini ichdi. Uni ichsang, bir yoshga kattalashasan, deyishadi.',zh:'大家一起喝年糕汤。听说喝了年糕汤，就长大一岁了。',en:'Everyone ate tteokguk together. They say eating it makes you one year older.'},
 {art:()=>yard(`<rect x="70" y="168" width="180" height="40" rx="6" fill="#D9B676"/>`)+hanbokGirl(96,118)+grandma(250,128)+yut(170,66,1.1,1.6),
  ko:'마당에서 윷놀이를 했어요. 윷가락이 높이 날아올랐어요.',ru:'Во дворе играли в юннори. Палочки взлетели высоко-высоко.',mn:'Хашаандаа ютнори тоглов. Дөрвөн модон савх өндөрт хөөрөв.',vi:'Ngoài sân, cả nhà chơi yutnori. Những que gỗ bay lên thật cao.',uz:'Hovlida yutnori o\'ynashdi. Tayoqchalar baland uchib ketdi.',zh:'大家在院子里玩掷柶游戏。木棍高高地飞了起来。',en:'In the yard, they played yunnori. The sticks flew high into the air.'},
 {art:()=>`<rect width="320" height="220" fill="#1E2A4A"/>${twinkles(30,7)}`+globe(200,104)+hanbokGirl(96,120)+`<path d="M120 80 q20 -24 40 -10" stroke="#F7DC6F" stroke-width="2" fill="none" stroke-dasharray="4 5"/>`,
  ko:'미니가 물었어요. "친구네 나라에서는 새해를 어떻게 보낼까?"',ru:'Мини спросила: «А как встречают Новый год в стране моего друга?»',mn:'Мини асуув: «Найзынхаа оронд шинэ жилийг яаж тэмдэглэдэг бол?»',vi:'Mini hỏi: "Ở đất nước của bạn mình, mọi người đón năm mới thế nào nhỉ?"',uz:'Mini so\'radi: "Do\'stimning yurtida Yangi yilni qanday kutib olishar ekan?"',zh:'米妮问："朋友的国家是怎么过新年的呢？"',en:'Mini asked, "How do people celebrate New Year in my friend\'s country?"'},
 ]});

export const V={
 star:{ko:'별',ru:'звезда',mn:'од',vi:'ngôi sao',uz:'yulduz',zh:'星星',en:'star',bg:'#1E2A4A'},
 night:{ko:'밤',ru:'ночь',mn:'шөнө',vi:'đêm',uz:'tun',zh:'夜晚',en:'night',bg:'#1E2A4A'},
 cat:{ko:'고양이',ru:'кошка',mn:'муур',vi:'con mèo',uz:'mushuk',zh:'猫',en:'cat',bg:'#2F4A3E'},
 tree:{ko:'나무',ru:'дерево',mn:'мод',vi:'cái cây',uz:'daraxt',zh:'树',en:'tree',bg:'#24345A'},
 sky:{ko:'하늘',ru:'небо',mn:'тэнгэр',vi:'bầu trời',uz:'osmon',zh:'天空',en:'sky',bg:'#7FB3DA'},
 owl:{ko:'부엉이',ru:'сова',mn:'шар шувуу',vi:'cú mèo',uz:'boyqush',zh:'猫头鹰',en:'owl',bg:'#24345A'},
 umbrella:{ko:'우산',ru:'зонтик',mn:'шүхэр',vi:'cái ô',uz:'soyabon',zh:'雨伞',en:'umbrella',bg:'#B9CBD8'},
 rain:{ko:'비',ru:'дождь',mn:'бороо',vi:'mưa',uz:"yomg'ir",zh:'雨',en:'rain',bg:'#8FA9BB'},
 puppy:{ko:'강아지',ru:'щенок',mn:'гөлөг',vi:'cún con',uz:'kuchukcha',zh:'小狗',en:'puppy',bg:'#B9CBD8'},
 frog:{ko:'개구리',ru:'лягушка',mn:'мэлхий',vi:'con ếch',uz:'qurbaqa',zh:'青蛙',en:'frog',bg:'#CFE6F2'},
 sparrow:{ko:'참새',ru:'воробей',mn:'бор шувуу',vi:'chim sẻ',uz:'chumchuq',zh:'麻雀',en:'sparrow',bg:'#CFE6F2'},
 rainbow:{ko:'무지개',ru:'радуга',mn:'солонго',vi:'cầu vồng',uz:'kamalak',zh:'彩虹',en:'rainbow',bg:'#CFE6F2'},
};
Object.assign(V,{
 seollal:{ko:'설날',ru:'Соллаль (Новый год)',mn:'Сөллал (шинэ жил)',vi:'Tết Hàn Quốc',uz:'Sollal (Yangi yil)',zh:'韩国春节',en:'Korean New Year',bg:'#F6EBD9'},
 hanbok:{ko:'한복',ru:'ханбок',mn:'ханбок',vi:'hanbok',uz:'hanbok',zh:'韩服',en:'hanbok',bg:'#F6EBD9'},
 grandma:{ko:'할머니',ru:'бабушка',mn:'эмээ',vi:'bà',uz:'buvi',zh:'奶奶',en:'grandma',bg:'#E9E2F2'},
 pouch:{ko:'복주머니',ru:'мешочек на удачу',mn:'аз жаргалын уут',vi:'túi phúc',uz:'baxt xaltachasi',zh:'福袋',en:'lucky pouch',bg:'#FBE7C2'},
 tteokguk:{ko:'떡국',ru:'суп ттоккук',mn:'ттоггүг шөл',vi:'canh bánh gạo',uz:'ttokguk sho\'rvasi',zh:'年糕汤',en:'rice cake soup',bg:'#E3C79C'},
 yut:{ko:'윷놀이',ru:'юннори',mn:'ютнори',vi:'yutnori',uz:'yutnori',zh:'掷柶游戏',en:'yunnori',bg:'#CFE6F2'},
});

export const ICON={
 star:[()=>star(0,0,22),'-30 -30 60 60'],
 night:[()=>`<circle r="18" fill="#F7E7B0"/><circle cx="9" cy="-6" r="16" fill="#1E2A4A"/>${star(18,14,4,'#FFF6D6')}${star(-18,-17,3,'#FFF6D6')}`,'-30 -30 60 60'],
 cat:[()=>cat(0,0),'-46 -44 92 72'],
 tree:[()=>tree(),'176 26 120 176'],
 sky:[()=>`<circle cx="16" cy="-12" r="9" fill="#F7DC6F"/><path d="M-20 12 a9 9 0 0 1 6 -14 a12 12 0 0 1 22 0 a9 9 0 0 1 8 14Z" fill="#FFFFFF"/>`,'-30 -30 60 60'],
 owl:[()=>owl(0,0),'-54 -36 108 70'],
 umbrella:[()=>umbrella(0,-8,36),'-44 -44 88 88'],
 rain:[()=>`<path d="M0 -20 C10 -6 14 2 14 8 a14 14 0 0 1 -28 0 C-14 2 -10 -6 0 -20Z" fill="#E8F2F8"/><line x1="-22" y1="-18" x2="-25" y2="-10" stroke="#fff" stroke-width="2"/><line x1="22" y1="-4" x2="19" y2="4" stroke="#fff" stroke-width="2"/>`,'-30 -30 60 60'],
 puppy:[()=>puppy(0,0),'-38 -26 68 54'],
 frog:[()=>frog(0,0),'-21 -15 42 34'],
 sparrow:[()=>bird(0,0),'-23 -17 40 30'],
 rainbow:[()=>rainbow(),'22 52 276 160'],
};
Object.assign(ICON,{
 seollal:[()=>`<path d="M-30 14 Q0 -4 30 14 V30 H-30Z" fill="#9CCB8E"/><circle cx="0" cy="4" r="12" fill="#E8603C"/><path d="M-30 14 Q0 -4 30 14 V30 H-30Z" fill="#9CCB8E"/>${pouch(16,-14,.5)}`,'-30 -30 60 60'],
 hanbok:[()=>hanbokGirl(0,0),'-30 -26 60 88'],
 grandma:[()=>grandma(0,0),'-36 -32 72 88'],
 pouch:[()=>pouch(0,0),'-26 -26 52 50'],
 tteokguk:[()=>bowl(0,0),'-26 -20 52 42'],
 yut:[()=>yut(0,0),'-32 -32 64 60'],
});

const PW={star:[['star','night'],['cat'],['star'],['tree','sky'],['owl'],['sky','star']],umbrella:[['rain','umbrella'],['puppy'],['umbrella'],['frog','sparrow'],['umbrella'],['rainbow']]};
PW.seollal=[['seollal','hanbok'],['grandma'],['pouch'],['tteokguk'],['yut'],['seollal']];
/* ---------- Korean folktale: 금도끼 은도끼 (public domain). Translations are drafts for native review. ---------- */
STORIES.push({id:'axe',folk:true,
 title:{ko:'금도끼 은도끼',ru:'Золотой топор, серебряный топор',mn:'Алтан сүх, мөнгөн сүх',vi:'Rìu vàng, rìu bạc',uz:'Oltin bolta, kumush bolta',zh:'金斧头银斧头',en:'The Golden Axe and the Silver Axe'},
 sub:'정직한 나무꾼 이야기 · 한국 전래 동화',
 pages:[
 {art:()=>mountain(woodcutter(140,120)+axe(176,140,'#9AA3AD',1,20)+tree()),
  ko:"옛날 옛날, 깊은 산골에 마음 착한 나무꾼이 살았어요. 나무꾼은 날마다 산에 올라 나무를 했어요.",ru:"Давным-давно в глухой горной деревне жил добрый дровосек. Каждый день он ходил в горы рубить дрова.",mn:"Эрт урьд цагт уулын гүнд сайхан сэтгэлтэй модчин амьдардаг байжээ. Тэр өдөр бүр ууланд гарч мод бэлтгэдэг байв.",vi:"Ngày xửa ngày xưa, trong núi sâu có một bác tiều phu tốt bụng. Ngày nào bác cũng lên núi đốn củi.",uz:"Qadim zamonda tog' qishlog'ida mehribon bir o'tinchi yashardi. U har kuni tog'ga chiqib o'tin yorardi.",zh:"很久很久以前，深山里住着一个善良的樵夫。他每天都上山砍柴。",en:"Long, long ago, a kind woodcutter lived deep in the mountains. Every day he went up the mountain to chop wood."},
 {art:()=>mountain(pond(170,170)+woodcutter(80,112)+axe(170,150,'#9AA3AD',1,140)),
  ko:"어느 날, 연못가에서 나무를 하다가 손이 미끄러졌어요. 도끼가 연못에 퐁당 빠지고 말았어요.",ru:"Однажды он рубил дерево у пруда, и рука соскользнула. Топор — плюх! — упал в пруд.",mn:"Нэг өдөр цөөрмийн дэргэд мод хагалж байтал гар нь хальтарчээ. Сүх нь цөөрөм рүү пал хийтэл унав.",vi:"Một hôm, bác đốn củi bên bờ ao thì trượt tay. Chiếc rìu rơi tõm xuống ao.",uz:"Bir kuni hovuz bo'yida o'tin yorayotganda qo'li sirpanib ketdi. Bolta hovuzga shalop etib tushdi.",zh:"有一天，他在池塘边砍柴时手一滑，斧头“扑通”一声掉进了池塘。",en:"One day, while the woodcutter was chopping wood by a pond, his hand slipped. The axe fell — splash! — into the pond."},
 {art:()=>mountain(pond(200,176)+woodcutter(110,112)),
  ko:"\"아이고, 내 도끼! 도끼가 없으면 나무를 할 수 없는데…\" 나무꾼은 연못가에 앉아 엉엉 울었어요.",ru:"«Ой, мой топор! Без топора я не смогу рубить дрова…» Дровосек сел у пруда и горько заплакал.",mn:"«Хөөх, миний сүх! Сүхгүй бол би мод хагалж чадахгүй…» Модчин цөөрмийн эрэгт суугаад уйлав.",vi:"\"Ôi, cái rìu của tôi! Không có rìu thì làm sao đốn củi được…\" Bác tiều phu ngồi bên ao khóc hu hu.",uz:"\"Voy, boltam! Boltasiz o'tin yorolmayman…\" O'tinchi hovuz bo'yida o'tirib yig'lab yubordi.",zh:"“哎呀，我的斧头！没有斧头就砍不了柴了……”樵夫坐在池塘边呜呜地哭了。",en:"\"Oh no, my axe! Without it I can't chop wood…\" The woodcutter sat by the pond and cried."},
 {art:()=>mountain(pond(170,176)+spirit(170,96)+woodcutter(70,112)),
  ko:"그때 연못이 반짝반짝 빛나더니, 하얀 수염의 산신령이 나타났어요. \"왜 그리 슬피 우느냐?\"",ru:"Вдруг пруд засверкал, и появился горный дух с белой бородой. «Почему ты так горько плачешь?»",mn:"Тэр үед цөөрөм гялалзаж, цагаан сахалтай уулын сүнс гарч ирэв. «Чи яагаад ингэж гашуудан уйлна вэ?»",vi:"Bỗng mặt ao lấp lánh, một ông tiên núi râu trắng hiện ra. \"Sao con khóc buồn thế?\"",uz:"Shu payt hovuz yaltirab, oq soqolli tog' ruhi paydo bo'ldi. \"Nega bunchalik qayg'urib yig'layapsan?\"",zh:"这时池塘闪闪发光，一位白胡子山神出现了。“你为什么哭得这么伤心？”",en:"Then the pond sparkled, and a mountain spirit with a white beard appeared. \"Why are you crying so?\""},
 {art:()=>mountain(pond(170,176)+spirit(190,96)+axe(150,92,'#F2B533',1.2,-20)+woodcutter(70,112)),
  ko:"산신령이 번쩍이는 금도끼를 들어 보였어요. \"이 금도끼가 네 도끼냐?\" \"아니요, 제 도끼가 아니에요.\"",ru:"Дух поднял сверкающий золотой топор. «Это твой золотой топор?» — «Нет, это не мой топор».",mn:"Уулын сүнс гялалзсан алтан сүх өргөж үзүүлэв. «Энэ алтан сүх чинийх үү?» «Үгүй ээ, энэ миний сүх биш».",vi:"Ông tiên giơ lên một chiếc rìu vàng sáng lấp lánh. \"Rìu vàng này có phải của con không?\" \"Thưa không, không phải rìu của con ạ.\"",uz:"Tog' ruhi yaltiroq oltin boltani ko'tarib ko'rsatdi. \"Bu oltin bolta senikimi?\" \"Yo'q, bu mening boltam emas.\"",zh:"山神举起一把闪闪发光的金斧头。“这把金斧头是你的吗？”“不是，这不是我的斧头。”",en:"The spirit held up a shining golden axe. \"Is this golden axe yours?\" \"No, that is not my axe.\""},
 {art:()=>mountain(pond(170,176)+spirit(190,96)+axe(150,92,'#D9DEE4',1.2,-20)+woodcutter(70,112)),
  ko:"이번에는 은도끼를 들어 보였어요. \"그럼 이 은도끼가 네 도끼냐?\" \"아니요, 그것도 제 도끼가 아니에요.\"",ru:"Теперь он поднял серебряный топор. «Тогда, может, этот серебряный топор твой?» — «Нет, и это не мой».",mn:"Энэ удаа мөнгөн сүх өргөв. «Тэгвэл энэ мөнгөн сүх чинийх үү?» «Үгүй ээ, энэ ч миний сүх биш».",vi:"Lần này ông giơ lên chiếc rìu bạc. \"Vậy rìu bạc này có phải của con không?\" \"Thưa không, cái đó cũng không phải của con ạ.\"",uz:"Bu safar kumush boltani ko'rsatdi. \"Unda bu kumush bolta senikimi?\" \"Yo'q, bu ham mening boltam emas.\"",zh:"这次他举起一把银斧头。“那这把银斧头是你的吗？”“不是，这也不是我的斧头。”",en:"Next he held up a silver axe. \"Then is this silver axe yours?\" \"No, that is not mine either.\""},
 {art:()=>mountain(pond(170,176)+spirit(190,96)+axe(150,92,'#9AA3AD',1.2,-20)+woodcutter(70,112)),
  ko:"마지막으로 낡은 쇠도끼를 들어 보였어요. \"그럼 이 쇠도끼가 네 도끼냐?\" \"네, 그게 바로 제 도끼예요!\"",ru:"Наконец он поднял старый железный топор. «А этот железный топор твой?» — «Да, это мой топор!»",mn:"Эцэст нь хуучин төмөр сүх өргөв. «Тэгвэл энэ төмөр сүх чинийх үү?» «Тийм ээ, яг миний сүх!»",vi:"Cuối cùng ông giơ lên chiếc rìu sắt cũ. \"Thế rìu sắt này có phải của con không?\" \"Dạ phải, đúng là rìu của con!\"",uz:"Oxirida eski temir boltani ko'rsatdi. \"Bu temir bolta senikimi?\" \"Ha, aynan mening boltam!\"",zh:"最后他举起一把旧铁斧头。“那这把铁斧头是你的吗？”“是的，这正是我的斧头！”",en:"At last he held up an old iron axe. \"Is this iron axe yours?\" \"Yes, that is my axe!\""},
 {art:()=>mountain(spirit(220,100)+woodcutter(110,112)+axe(70,140,'#F2B533',1,-15)+axe(150,150,'#D9DEE4',1,10)+axe(185,150,'#9AA3AD',1,20)),
  ko:"\"허허, 참으로 정직하구나! 상으로 금도끼와 은도끼도 주마.\" 나무꾼은 도끼 세 자루를 받았어요.",ru:"«Ха-ха, какой ты честный! В награду возьми и золотой, и серебряный топор». Дровосек получил три топора.",mn:"«Хэхэ, үнэхээр үнэнч юм аа! Шагнал болгож алтан, мөнгөн сүхийг ч өгье». Модчин гурван сүх авчээ.",vi:"\"Ha ha, con thật thà quá! Ta thưởng cho con cả rìu vàng và rìu bạc.\" Bác tiều phu nhận được ba chiếc rìu.",uz:"\"Ha-ha, naqadar rostgo'ysan! Mukofotga oltin va kumush boltani ham beraman.\" O'tinchi uchta bolta oldi.",zh:"“呵呵，你真诚实！就把金斧头和银斧头也赏给你吧。”樵夫得到了三把斧头。",en:"\"Ho ho, how honest you are! Take the golden and silver axes too, as a reward.\" The woodcutter got three axes."},
 {art:()=>mountain(pond(200,176)+neighbor(110,112)+axe(170,120,'#9AA3AD',1,60)),
  ko:"이 이야기를 들은 욕심쟁이 이웃이 연못으로 달려갔어요. 그리고 일부러 도끼를 퐁당 던졌어요.",ru:"Об этом услышал жадный сосед и побежал к пруду. Он нарочно бросил свой топор в воду — плюх!",mn:"Үүнийг сонссон шуналтай хөрш цөөрөм рүү гүйв. Тэгээд сүхээ зориуд пал хийтэл шидэв.",vi:"Người hàng xóm tham lam nghe chuyện liền chạy ra ao. Rồi ông cố tình ném tõm chiếc rìu xuống nước.",uz:"Buni eshitgan ochko'z qo'shni hovuzga yugurdi. Va boltasini ataylab shalop etib suvga otdi.",zh:"贪心的邻居听说了这件事，就跑到池塘边，故意把斧头“扑通”一声扔了进去。",en:"A greedy neighbor heard the story and ran to the pond. He threw his axe in — splash! — on purpose."},
 {art:()=>mountain(pond(170,176)+spirit(190,96)+axe(150,92,'#F2B533',1.2,-20)+neighbor(70,112)),
  ko:"산신령이 금도끼를 들고 나타나자 욕심쟁이가 소리쳤어요. \"네! 그 금도끼가 제 도끼예요!\"",ru:"Когда дух появился с золотым топором, жадина закричал: «Да! Этот золотой топор мой!»",mn:"Уулын сүнс алтан сүхтэй гарч ирэхэд шуналтай хөрш хашгирав. «Тийм! Тэр алтан сүх минийх!»",vi:"Ông tiên vừa hiện ra với chiếc rìu vàng, người tham lam đã kêu lên: \"Vâng! Rìu vàng đó là của tôi!\"",uz:"Tog' ruhi oltin boltani ko'tarib ko'rinishi bilan ochko'z qo'shni qichqirdi: \"Ha! O'sha oltin bolta meniki!\"",zh:"山神拿着金斧头一出现，贪心的邻居就大喊：“是的！那把金斧头是我的！”",en:"When the spirit appeared with a golden axe, the greedy man shouted, \"Yes! That golden axe is mine!\""},
 {art:()=>mountain(pond(170,176)+neighbor(90,112)),
  ko:"\"거짓말을 하는구나!\" 산신령은 금도끼도, 욕심쟁이의 쇠도끼도 돌려주지 않고 사라졌어요.",ru:"«Ты лжёшь!» Дух исчез и не отдал ни золотого топора, ни железного топора жадины.",mn:"«Чи худлаа ярьж байна!» Уулын сүнс алтан сүхийг ч, шуналтай хүний төмөр сүхийг ч өгөлгүй алга болов.",vi:"\"Con nói dối!\" Ông tiên biến mất, không trả rìu vàng mà cũng chẳng trả lại rìu sắt của người tham lam.",uz:"\"Yolg'on gapiryapsan!\" Tog' ruhi oltin boltani ham, ochko'zning temir boltasini ham bermay g'oyib bo'ldi.",zh:"“你在说谎！”山神既没有给金斧头，也没有还他的铁斧头，就消失了。",en:"\"You are lying!\" The spirit vanished, giving back neither the golden axe nor the greedy man's own iron axe."},
 {art:()=>mountain(woodcutter(110,112)+axe(150,140,'#F2B533',1,10)+'<circle cx="250" cy="50" r="22" fill="#F7DC6F"/>'),
  ko:"착한 나무꾼은 오래오래 행복하게 살았어요. 정직한 마음이 가장 소중하답니다.",ru:"А добрый дровосек жил долго и счастливо. Честное сердце дороже всего.",mn:"Сайхан сэтгэлтэй модчин урт удаан аз жаргалтай амьдарчээ. Үнэнч сэтгэл хамгаас эрхэм.",vi:"Bác tiều phu tốt bụng sống hạnh phúc mãi mãi. Tấm lòng thật thà là điều quý nhất.",uz:"Mehribon o'tinchi uzoq va baxtli yashadi. Rostgo'y qalb hammadan qimmat.",zh:"善良的樵夫从此过上了幸福的生活。诚实的心是最珍贵的。",en:"The kind woodcutter lived happily ever after. An honest heart matters most."},
 ]});
Object.assign(V,{
 woodcutter:{ko:'나무꾼',ru:'дровосек',mn:'модчин',vi:'tiều phu',uz:"o'tinchi",zh:'樵夫',en:'woodcutter',bg:'#DCEBDD'},
 mountain:{ko:'산',ru:'гора',mn:'уул',vi:'núi',uz:"tog'",zh:'山',en:'mountain',bg:'#DCEBDD'},
 axe:{ko:'도끼',ru:'топор',mn:'сүх',vi:'cái rìu',uz:'bolta',zh:'斧头',en:'axe',bg:'#F3E9DC'},
 pond:{ko:'연못',ru:'пруд',mn:'цөөрөм',vi:'cái ao',uz:'hovuz',zh:'池塘',en:'pond',bg:'#EAF2F7'},
 spirit:{ko:'산신령',ru:'горный дух',mn:'уулын сүнс',vi:'ông tiên núi',uz:"tog' ruhi",zh:'山神',en:'mountain spirit',bg:'#F4F1E8'},
 gold:{ko:'금',ru:'золото',mn:'алт',vi:'vàng',uz:'oltin',zh:'金子',en:'gold',bg:'#FFF1C7'},
});
Object.assign(ICON,{
 woodcutter:[()=>woodcutter(0,0),'-26 -24 52 84'],
 mountain:[()=>'<path d="M-30 20 L-8 -18 L4 0 L14 -12 L30 20Z" fill="#6E9F6A"/><path d="M-8 -18 L-2 -8 L-14 -8Z" fill="#FFFFFF"/>','-32 -30 64 56'],
 axe:[()=>axe(0,0,'#9AA3AD',1,15),'-32 -34 64 66'],
 pond:[()=>pond(0,0,26),'-30 -14 60 28'],
 spirit:[()=>spirit(0,0),'-30 -26 66 90'],
 gold:[()=>'<path d="M-22 10 L-14 -8 L14 -8 L22 10Z" fill="#F2B533"/><path d="M-10 -8 L-6 -16 L6 -16 L10 -8Z" fill="#F7D046"/>','-26 -22 52 38'],
});
PW.axe=[['woodcutter','mountain'],['axe','pond'],['woodcutter'],['spirit','pond'],['gold','axe'],['axe'],['axe'],['gold'],['axe','pond'],['gold'],['spirit'],['woodcutter']];

/* ---------- 첫날, 안녕! — first day at kindergarten. Translations are drafts for native review. ---------- */
STORIES.splice(2,0,{id:'firstday',life:true,
 title:{ko:'첫날, 안녕!',ru:'Первый день, привет!',mn:'Анхны өдөр, сайн уу!',vi:'Ngày đầu tiên, xin chào!',uz:'Birinchi kun, salom!',zh:'第一天，你好！',en:'Hello, First Day!'},
 sub:'유치원에 처음 간 날, 꼭 필요한 말',
 pages:[
 {art:()=>classroom(door(250,64))+mom(120,96)+ari(170,116),
  ko:"오늘은 민호가 유치원에 가는 첫날이에요. 민호는 엄마 손을 꼭 잡았어요.",ru:"Сегодня Минхо первый день идёт в детский сад. Он крепко держит маму за руку.",mn:"Өнөөдөр Минхо анх удаа цэцэрлэгт явах өдөр. Минхо ээжийнхээ гарыг чанга атгав.",vi:"Hôm nay là ngày đầu tiên Min-ho đi mẫu giáo. Min-ho nắm chặt tay mẹ.",uz:"Bugun Minho birinchi marta bog'chaga boradigan kun. Minho onasining qo'lini mahkam ushladi.",zh:"今天是敏浩第一天上幼儿园。敏浩紧紧地牵着妈妈的手。",en:"Today is Min-ho's first day at kindergarten. Min-ho holds Mom's hand tight."},
 {art:()=>classroom()+teacher(200,96)+ari(110,116),
  ko:"선생님이 웃으며 말했어요. \"안녕! 만나서 반가워.\" 민호는 작은 목소리로 인사했어요. \"안녕하세요.\"",ru:"Учительница улыбнулась: «Привет! Рада с тобой познакомиться». Минхо тихо поздоровался: «Здравствуйте».",mn:"Багш инээмсэглэн хэлэв: «Сайн уу! Танилцсандаа баяртай байна». Минхо аяархан мэндлэв: «Сайн байна уу».",vi:"Cô giáo mỉm cười nói: \"Chào con! Cô rất vui được gặp con.\" Min-ho khẽ chào: \"Con chào cô ạ.\"",uz:"O'qituvchi jilmayib dedi: \"Salom! Tanishganimdan xursandman.\" Minho sekingina salomlashdi: \"Assalomu alaykum.\"",zh:"老师笑着说：\"你好！很高兴见到你。\"敏浩小声地问好：\"老师好。\"",en:"The teacher smiled. \"Hello! Nice to meet you.\" Min-ho said softly, \"Hello.\""},
 {art:()=>classroom()+ari(160,112)+'<g opacity=".85">'+girl(70,130)+girl(250,130)+'</g>',
  ko:"\"제 이름은 민호예요.\" 민호가 말하자 친구들이 손뼉을 쳤어요.",ru:"«Меня зовут Минхо», — сказал он, и друзья захлопали в ладоши.",mn:"«Миний нэрийг Минхо гэдэг» гэж хэлэхэд найзууд нь алга ташив.",vi:"\"Mình tên là Min-ho.\" Min-ho vừa nói xong, các bạn liền vỗ tay.",uz:"\"Mening ismim Minho.\" Minho shunday deyishi bilan do'stlari qarsak chalishdi.",zh:"\"我叫敏浩。\"敏浩一说完，小朋友们就拍起了手。",en:"\"My name is Min-ho.\" When Min-ho said it, his new friends clapped."},
 {art:()=>classroom(blocks(250,170))+ari(90,116)+girl(180,120),
  ko:"놀이 시간에 민호는 혼자 서 있었어요. 그때 미니가 다가왔어요. \"같이 놀자!\"",ru:"Во время игр Минхо стоял один. Тут к нему подошла Мини: «Давай играть вместе!»",mn:"Тоглоомын цагаар Минхо ганцаараа зогсож байв. Тэр үед Мини ойртож ирэв. «Хамт тоглоё!»",vi:"Giờ chơi, Min-ho đứng một mình. Lúc ấy, Mini đi tới. \"Mình chơi cùng nhau nhé!\"",uz:"O'yin vaqtida Minho yolg'iz turardi. Shu payt Mini yaqinlashdi: \"Kel, birga o'ynaymiz!\"",zh:"游戏时间，敏浩一个人站着。这时，米妮走了过来：\"我们一起玩吧！\"",en:"At playtime, Min-ho stood all alone. Then Mini came over. \"Let's play together!\""},
 {art:()=>classroom(toilet(270,150,1.1))+teacher(190,96)+ari(110,116),
  ko:"민호는 화장실에 가고 싶었어요. 민호는 용기를 내어 말했어요. \"선생님, 화장실 가고 싶어요.\"",ru:"Минхо захотел в туалет. Он набрался смелости и спросил у учителя: «Можно мне в туалет, пожалуйста?»",mn:"Минхо бие засах газар орохыг хүсэв. Тэр зориг гарган хэлэв: «Багш аа, би бие засах газар орж болох уу?»",vi:"Min-ho muốn đi vệ sinh. Min-ho lấy hết can đảm nói: \"Thưa cô, con muốn đi vệ sinh ạ.\"",uz:"Minhoning hojatxonaga borgisi keldi. U jur'at qilib dedi: \"Ustoz, hojatxonaga borsam maylimi?\"",zh:"敏浩想上厕所。他鼓起勇气说：\"老师，我想上厕所。\"",en:"Min-ho needed the bathroom. He was brave and said, \"Teacher, I need to go to the bathroom.\""},
 {art:()=>classroom('<rect x="40" y="150" width="240" height="16" rx="4" fill="#C8935A"/>'+bowl(120,140)+bowl(200,140))+ari(120,96)+girl(200,100),
  ko:"점심시간이에요. 따끈한 밥과 국이 나왔어요. \"잘 먹겠습니다!\"",ru:"Время обеда. Подали горячий рис и суп. «Спасибо, приятного аппетита!»",mn:"Үдийн хоолны цаг боллоо. Халуун будаа, шөл гарч ирэв. «Баярлалаа, хоолоо идье!»",vi:"Đến giờ ăn trưa. Cơm và canh nóng hổi được dọn ra. \"Con mời cô, mời các bạn ăn cơm!\"",uz:"Tushlik vaqti bo'ldi. Issiq pishirilgan guruch va sho'rva keltirildi. \"Rahmat, yoqimli ishtaha!\"",zh:"午饭时间到了。热乎乎的米饭和汤端上来了。\"谢谢，我要开始吃饭啦！\"",en:"It is lunchtime. Warm rice and soup are served. \"Thank you for the food!\""},
 {art:()=>classroom(door(270,64))+teacher(190,96)+ari(110,126,.9)+shoes(130,196,.8),
  ko:"집에 갈 시간, 민호는 혼자 신발을 신기가 어려웠어요. \"도와주세요.\" 선생님이 웃으며 도와주셨어요.",ru:"Пора домой, но Минхо никак не мог сам надеть ботинки. «Помогите, пожалуйста». Учительница с улыбкой помогла.",mn:"Гэртээ харих цаг болов. Минхо гутлаа ганцаараа өмсөж чадсангүй. «Туслаарай». Багш инээмсэглэн тусалжээ.",vi:"Đến giờ về, Min-ho không tự đi giày được. \"Cô giúp con với ạ.\" Cô giáo mỉm cười giúp Min-ho.",uz:"Uyga qaytish vaqti bo'ldi, ammo Minho oyoq kiyimini o'zi kiya olmadi. \"Yordam bering.\" O'qituvchi jilmayib yordam berdi.",zh:"该回家了，敏浩自己穿不好鞋子。\"请帮帮我。\"老师笑着帮了他。",en:"Time to go home, but Min-ho could not put on his shoes by himself. \"Please help me.\" The teacher smiled and helped."},
 {art:()=>yard()+mom(250,110)+ari(190,128)+girl(80,130),
  ko:"엄마가 데리러 왔어요. 민호는 친구들에게 손을 흔들었어요. \"안녕, 내일 또 만나!\"",ru:"Мама пришла за Минхо. Он помахал друзьям: «Пока, увидимся завтра!»",mn:"Ээж нь Минхог авахаар ирэв. Минхо найзууддаа гар даллав. «Баяртай, маргааш уулзъя!»",vi:"Mẹ đến đón Min-ho. Min-ho vẫy tay chào các bạn. \"Tạm biệt, mai gặp lại nhé!\"",uz:"Onasi Minhoni olib ketgani keldi. Minho do'stlariga qo'l silkitdi: \"Xayr, ertaga ko'rishamiz!\"",zh:"妈妈来接敏浩了。敏浩向朋友们挥挥手：\"再见，明天见！\"",en:"Mom came to pick Min-ho up. Min-ho waved to his friends. \"Bye, see you tomorrow!\""},
 ]});
Object.assign(V,{
 teacher:{ko:'선생님',ru:'учитель',mn:'багш',vi:'cô giáo',uz:"o'qituvchi",zh:'老师',en:'teacher',bg:'#E6F0DF'},
 friend:{ko:'친구',ru:'друг',mn:'найз',vi:'bạn',uz:"do'st",zh:'朋友',en:'friend',bg:'#FCE8D4'},
 toilet:{ko:'화장실',ru:'туалет',mn:'бие засах газар',vi:'nhà vệ sinh',uz:'hojatxona',zh:'厕所',en:'bathroom',bg:'#EAF2F7'},
 rice:{ko:'밥',ru:'рис',mn:'будаа',vi:'cơm',uz:'pishirilgan guruch',zh:'米饭',en:'rice',bg:'#FFF6DA'},
});
Object.assign(ICON,{
 teacher:[()=>teacher(0,0),'-28 -28 56 96'],
 friend:[()=>ari(-14,0,.9)+girl(16,2),'-34 -26 68 88'],
 toilet:[()=>toilet(0,0,1.2),'-30 -36 60 64'],
 rice:[()=>bowl(0,0,1.2),'-28 -24 56 48'],
});
PW.firstday=[['teacher'],['teacher'],['friend'],['friend'],['toilet','teacher'],['rice'],['teacher'],['friend']];

/* ---------- 둥근 달 아래서 — Chuseok, with an autumn culture card. Translations are drafts for native review. ---------- */
STORIES.push({id:'chuseok',culture:true,
 title:{ko:'둥근 달 아래서',ru:'Под круглой луной',mn:'Дугуй сарны дор',vi:'Dưới ánh trăng tròn',uz:'Yumaloq oy ostida',zh:'圆圆的月亮下',en:'Under the Round Moon'},
 sub:'한국의 추석, 그리고 우리 나라의 가을',
 pages:[
 {art:()=>yard(persimmonTree(270,96))+grandma(210,118)+dad(150,100,.9)+mom(110,100,.9)+hanbokGirl(60,120),
  ko:"추석이에요. 미니네 가족은 할머니 댁에 모였어요.",ru:"Наступил Чхусок. Вся семья Мини собралась в доме бабушки.",mn:"Чусок боллоо. Минигийн гэр бүл эмээгийнхээ гэрт цугларав.",vi:"Tết Chuseok đến rồi. Cả gia đình Mini quây quần ở nhà bà.",uz:"Chuseok bayrami keldi. Minining oilasi buvisining uyida yig'ildi.",zh:"秋夕到了。米妮一家人都来到了奶奶家。",en:"It was Chuseok. Mini's family gathered at Grandma's house."},
 {art:()=>room('<rect x="40" y="150" width="240" height="18" rx="4" fill="#8C5F33"/>')+grandma(222,100)+hanbokGirl(110,94)+songpyeon(170,140,1.2),
  ko:"모두 둘러앉아 송편을 빚었어요. 미니가 빚은 송편은 조금 울퉁불퉁해요.",ru:"Все сели в круг и лепили сонпхён — рисовые пирожки. У Мини они получились немного кривенькими.",mn:"Бүгд тойрон суугаад сонпён боов хийв. Минигийн хийсэн боов жаахан овгор товгор болжээ.",vi:"Cả nhà ngồi quây quần nặn bánh songpyeon. Bánh Mini nặn hơi méo một chút.",uz:"Hamma davra qurib o'tirib, songpyon pishiriqlarini yasadi. Mini yasagan songpyon biroz notekis chiqdi.",zh:"大家围坐在一起用米粉做半月形的韩国松饼。米妮做的松饼有点儿歪歪扭扭。",en:"Everyone sat in a circle making songpyeon rice cakes. Mini's songpyeon came out a little lumpy."},
 {art:()=>yard(persimmonTree(170,90))+hanbokGirl(90,124)+grandma(250,128)+persimmon(120,150,8),
  ko:"마당의 감나무에 주황빛 감이 주렁주렁 열렸어요. 미니는 할머니와 함께 감을 땄어요.",ru:"На дереве во дворе висело много оранжевой хурмы. Мини собирала хурму вместе с бабушкой.",mn:"Хашааны модонд улбар шар хурма бөөн бөөнөөрөө ургажээ. Мини эмээтэйгээ хамт хурма түүв.",vi:"Cây hồng trong sân trĩu quả màu cam. Mini cùng bà hái hồng.",uz:"Hovlidagi xurmo daraxtida to'q sariq xurmolar shingil-shingil osilib turardi. Mini buvisi bilan birga xurmo terdi.",zh:"院子里的柿子树上结满了橙色的柿子。米妮和奶奶一起摘柿子。",en:"The persimmon tree in the yard was full of orange persimmons. Mini picked them with Grandma."},
 {art:()=>night(fullMoon(230,60,30))+hill('#2F4A3E')+hanbokGirl(110,120),
  ko:"밤이 되자 커다랗고 둥근 보름달이 떠올랐어요.",ru:"Когда наступила ночь, взошла большая круглая полная луна.",mn:"Шөнө болоход том дугуй тэргэл сар мандлаа.",vi:"Khi đêm xuống, ông trăng tròn thật to mọc lên.",uz:"Kech kirgach, katta va yumaloq to'lin oy chiqdi.",zh:"天黑了，又大又圆的月亮升起来了。",en:"When night came, a big round full moon rose in the sky."},
 {art:()=>night(fullMoon(240,54,26))+hill('#2F4A3E')+grandma(200,128)+hanbokGirl(120,120),
  ko:"미니는 달님에게 소원을 빌었어요. \"우리 가족 모두 건강하게 해 주세요.\"",ru:"Мини загадала желание луне: «Пусть вся наша семья будет здорова».",mn:"Мини саранд хүсэл шивнэв: «Манай гэр бүлийнхэн бүгд эрүүл байгаасай».",vi:"Mini ước một điều với ông trăng: \"Mong cả nhà con luôn khỏe mạnh.\"",uz:"Mini oyga tilak bildirdi: \"Butun oilamiz sog'-salomat bo'lsin.\"",zh:"米妮对着月亮许愿：\"希望我们全家人都健健康康。\"",en:"Mini made a wish to the moon. \"Please keep my whole family healthy.\""},
 {art:()=>`<rect width="320" height="220" fill="#1E2A4A"/>${twinkles(30,7)}`+fullMoon(250,50,22)+globe(190,124)+hanbokGirl(80,120),
  ko:"\"다른 나라 친구들도 이 달을 보고 있을까?\" 둥근 달이 온 세상을 환하게 비춰요.",ru:"«Интересно, друзья в других странах тоже смотрят на эту луну?» Круглая луна ярко освещает весь мир.",mn:"«Бусад орны найзууд ч энэ сарыг харж байгаа болов уу?» Дугуй сар бүх дэлхийг гэрэлтүүлнэ.",vi:"\"Các bạn ở nước khác có đang ngắm ông trăng này không nhỉ?\" Ông trăng tròn soi sáng khắp thế gian.",uz:"\"Boshqa mamlakatlardagi do'stlar ham shu oyga qarab turishganmikan?\" Yumaloq oy butun dunyoni yoritib turibdi.",zh:"\"别的国家的小朋友也在看这个月亮吗？\"圆圆的月亮照亮了整个世界。",en:"\"Are friends in other countries looking at this moon too?\" The round moon lights up the whole world."},
 ]});
Object.assign(V,{
 moon:{ko:'달',ru:'луна',mn:'сар',vi:'mặt trăng',uz:'oy',zh:'月亮',en:'moon',bg:'#1E2A4A'},
 songpyeon:{ko:'송편',ru:'сонпхён',mn:'сонпён боов',vi:'bánh songpyeon',uz:'songpyon',zh:'韩国松饼（半月形米糕）',en:'songpyeon',bg:'#F6EBD9'},
 persimmon:{ko:'감',ru:'хурма',mn:'хурма',vi:'quả hồng',uz:'xurmo',zh:'柿子',en:'persimmon',bg:'#FFF1C7'},
 family:{ko:'가족',ru:'семья',mn:'гэр бүл',vi:'gia đình',uz:'oila',zh:'家人',en:'family',bg:'#FCE8D4'},
});
Object.assign(ICON,{
 moon:[()=>fullMoon(0,0,20),'-38 -38 76 76'],
 songpyeon:[()=>songpyeon(0,0,1.3),'-34 -18 68 34'],
 persimmon:[()=>persimmon(0,0,18),'-22 -26 44 46'],
 family:[()=>dad(-22,0,.8)+mom(22,0,.8)+hanbokGirl(0,14),'-42 -26 84 100'],
});
PW.chuseok=[['family'],['songpyeon'],['persimmon'],['moon'],['moon','family'],['moon']];

/* ---------- 커다란 순무 — a Russian folk tale (Репка, public domain). The first "story from Mom's country". Translations are drafts for native review. ---------- */
STORIES.push({id:'turnip',origin:'ru',
 title:{ko:'커다란 순무',ru:'Репка',mn:'Том манжин',vi:'Củ cải khổng lồ',uz:"Katta sholg'om",zh:'拔萝卜',en:'The Giant Turnip'},
 sub:'러시아 옛이야기 · 힘을 모으면 무엇이든 할 수 있어요',
 pages:[
 {art:()=>field()+grandpa(150,104)+turnip(212,176,.35),
  ko:"할아버지가 밭에 순무 씨앗을 심었어요. \"순무야, 순무야, 달콤하게 크게 자라라.\"",ru:"Посадил дед в огороде семечко репки и говорит: «Расти, расти, репка, сладкая-пресладкая, большая-пребольшая!»",mn:"Өвөө талбайдаа манжингийн үр суулгав. «Манжин минь, манжин минь, амттай, том ургаарай».",vi:"Ông trồng một hạt củ cải ngoài vườn. \"Củ cải ơi, củ cải ơi, lớn thật to, thật ngọt nhé!\"",uz:"Bobo dalaga sholg'om urug'ini ekdi. \"Sholg'omcha, sholg'omcha, shirin bo'lib, katta bo'lib o's!\"",zh:"老爷爷在地里种下了一颗萝卜种子。\"萝卜呀萝卜，长得甜甜的，长得大大的！\"",en:"Grandpa planted a turnip seed in the field. \"Little turnip, little turnip, grow sweet and grow big!\""},
 {art:()=>field()+turnip(170,140,2.1),
  ko:"순무는 쑥쑥 자랐어요. 크게, 크게, 아주아주 크게 자랐어요.",ru:"Выросла репка большая-пребольшая.",mn:"Манжин хурдан ургав. Том, том, бүр их том болов.",vi:"Củ cải lớn nhanh lắm. Lớn, lớn, lớn ơi là lớn!",uz:"Sholg'om tez o'sdi. Katta, katta, juda-juda katta bo'lib o'sdi.",zh:"萝卜长呀长，长得大大的，大得不得了！",en:"The turnip grew and grew. It grew big, big, very, very big!"},
 {art:()=>field()+turnip(220,140,1.6)+grandpa(150,100),
  ko:"할아버지가 순무를 뽑으려고 했어요. 영차, 영차! 그런데 순무가 꿈쩍도 하지 않았어요.",ru:"Пошёл дед репку рвать. Тянет-потянет — вытянуть не может.",mn:"Өвөө манжинг сугалах гэв. Ээ хүүе, ээ хүүе! Гэвч манжин огт хөдөлсөнгүй.",vi:"Ông ra nhổ củ cải. Dô ta, dô ta! Nhưng củ cải chẳng nhúc nhích.",uz:"Bobo sholg'omni sug'urib olmoqchi bo'ldi. Hap-hap! Ammo sholg'om joyidan qimirlamadi.",zh:"老爷爷去拔萝卜。嗨哟，嗨哟！可是萝卜一动也不动。",en:"Grandpa tried to pull up the turnip. Heave-ho, heave-ho! But the turnip did not move."},
 {art:()=>field()+turnip(240,140,1.5)+grandpa(180,100)+grandma(120,112),
  ko:"할아버지가 할머니를 불렀어요. 할머니는 할아버지를 잡고, 할아버지는 순무를 잡고, 영차, 영차! 그래도 순무가 뽑히지 않았어요.",ru:"Позвал дед бабку. Бабка за дедку, дедка за репку — тянут-потянут, вытянуть не могут.",mn:"Өвөө эмээг дуудав. Эмээ өвөөгөөс, өвөө манжингаас бариад, ээ хүүе, ээ хүүе! Гэсэн ч манжин сугарсангүй.",vi:"Ông gọi bà ra giúp. Bà nắm ông, ông nắm củ cải, dô ta, dô ta! Củ cải vẫn không lên.",uz:"Bobo buvini chaqirdi. Buvi boboni, bobo sholg'omni ushladi, hap-hap! Baribir sholg'om chiqmadi.",zh:"老爷爷叫来了老奶奶。老奶奶拉着老爷爷，老爷爷拉着萝卜，嗨哟，嗨哟！萝卜还是拔不出来。",en:"Grandpa called Grandma. Grandma held Grandpa, Grandpa held the turnip, heave-ho, heave-ho! Still the turnip would not come up."},
 {art:()=>field()+turnip(250,140,1.4)+grandpa(196,100,.9)+grandma(146,112)+girl(96,126),
  ko:"할머니가 손녀를 불렀어요. 손녀는 할머니를 잡고, 영차, 영차! 그래도 순무가 뽑히지 않았어요.",ru:"Позвала бабка внучку. Внучка за бабку, бабка за дедку, дедка за репку — тянут-потянут, вытянуть не могут.",mn:"Эмээ ач охиноо дуудав. Ач охин эмээгээс бариад, ээ хүүе, ээ хүүе! Гэсэн ч манжин сугарсангүй.",vi:"Bà gọi cháu gái ra giúp. Cháu nắm bà, dô ta, dô ta! Củ cải vẫn không lên.",uz:"Buvi qiz nevarasini chaqirdi. Nevara buvini ushladi, hap-hap! Baribir sholg'om chiqmadi.",zh:"老奶奶叫来了小孙女。小孙女拉着老奶奶，嗨哟，嗨哟！萝卜还是拔不出来。",en:"Grandma called her granddaughter. The granddaughter held Grandma, heave-ho, heave-ho! Still the turnip would not come up."},
 {art:()=>field()+turnip(262,140,1.3)+grandpa(214,100,.85)+grandma(170,112)+girl(126,126)+puppy(84,176)+cat(36,180,.7),
  ko:"손녀가 강아지를 부르고, 강아지가 고양이를 불렀어요. 모두 함께 영차, 영차! 그래도 순무가 뽑히지 않았어요.",ru:"Позвала внучка щенка Жучку, а Жучка позвала кошку. Тянут-потянут, вытянуть не могут.",mn:"Ач охин гөлгөө, гөлөг муурыг дуудав. Бүгдээрээ ээ хүүе, ээ хүүе! Гэсэн ч манжин сугарсангүй.",vi:"Cháu gọi cún con, cún con gọi mèo. Cả nhà cùng dô ta, dô ta! Củ cải vẫn không lên.",uz:"Nevara kuchukni, kuchuk mushukni chaqirdi. Hammasi birga hap-hap! Baribir sholg'om chiqmadi.",zh:"小孙女叫来了小狗，小狗叫来了小猫。大家一起嗨哟，嗨哟！萝卜还是拔不出来。",en:"The granddaughter called the puppy, and the puppy called the cat. All together, heave-ho, heave-ho! Still the turnip would not come up."},
 {art:()=>field()+turnip(262,110,1.3)+grandpa(214,96,.85)+grandma(170,108)+girl(126,122)+puppy(84,172)+cat(44,176,.7)+mouse(14,196,.8),
  ko:"고양이가 생쥐를 불렀어요. 작은 생쥐까지 모두 함께 영차, 영차… 쑥! 드디어 커다란 순무가 뽑혔어요!",ru:"Позвала кошка мышку. Мышка за кошку, кошка за Жучку, Жучка за внучку, внучка за бабку, бабка за дедку, дедка за репку — тянут-потянут… и вытянули репку!",mn:"Муур хулганыг дуудав. Жаахан хулгана ч хамт татлаа. Ээ хүүе, ээ хүүе… Том манжин суга татагдан гарч ирлээ!",vi:"Mèo gọi chuột nhắt. Cả chuột nhắt nhỏ xíu cũng cùng dô ta, dô ta… Phựt! Cuối cùng củ cải khổng lồ đã được nhổ lên!",uz:"Mushuk sichqonchani chaqirdi. Kichkina sichqoncha ham qo'shilib, hammasi birga hap-hap… Lop! Nihoyat katta sholg'om sug'urildi!",zh:"小猫叫来了小老鼠。连小老鼠也一起，嗨哟，嗨哟……噗！大萝卜终于拔出来啦！",en:"The cat called the little mouse. Even the tiny mouse joined in. Everyone pulled together. Heave-ho, heave-ho… POP! At last the giant turnip came up!"},
 {art:()=>field('<rect x="70" y="150" width="190" height="16" rx="4" fill="#8C5F33"/>')+turnip(165,130,1.1)+grandpa(250,100,.85)+grandma(84,108,.9)+girl(130,124)+puppy(210,180)+cat(110,186,.6)+mouse(160,196,.7),
  ko:"모두 함께 순무를 맛있게 나누어 먹었어요. 힘을 모으면 무엇이든 할 수 있어요.",ru:"Все вместе съели вкусную репку. Когда мы вместе — у нас всё получится!",mn:"Бүгдээрээ манжинг амттай хуваан идэв. Хүч нэгтгэвэл юуг ч хийж чадна.",vi:"Cả nhà cùng chia nhau ăn củ cải thật ngon. Khi cùng chung sức, việc gì cũng làm được.",uz:"Hammasi birga sholg'omni bo'lishib, mazza qilib yeyishdi. Kuchni birlashtirsak, hamma narsani qila olamiz.",zh:"大家一起分着吃了香香的萝卜。只要齐心协力，什么事都能做到。",en:"Everyone shared the tasty turnip together. When we work together, we can do anything."},
 ]});
Object.assign(V,{
 turnip:{ko:'순무',ru:'репка',mn:'манжин',vi:'củ cải tròn',uz:"sholg'om",zh:'萝卜',en:'turnip',bg:'#E6F0DF'},
 grandpa:{ko:'할아버지',ru:'дедушка',mn:'өвөө',vi:'ông',uz:'bobo',zh:'爷爷',en:'grandpa',bg:'#FCE8D4'},
 mouse:{ko:'생쥐',ru:'мышка',mn:'хулгана',vi:'chuột nhắt',uz:'sichqoncha',zh:'小老鼠',en:'mouse',bg:'#F3E9DC'},
});
Object.assign(ICON,{
 turnip:[()=>turnip(0,0,1.2),'-40 -76 80 128'],
 grandpa:[()=>grandpa(0,0),'-30 -26 60 94'],
 mouse:[()=>mouse(0,0,1.4),'-34 -28 82 50'],
});
PW.turnip=[['grandpa','turnip'],['turnip'],['grandpa','turnip'],['grandma'],['grandma'],['puppy','cat'],['mouse'],['turnip']];

/* ---------- 해님 달님 — Korean folk tale (public domain), told gently: Mom gets away safely, the tiger only takes a tumble. Translations are drafts for native review. ---------- */
STORIES.push({id:'sunmoon',folk:true,
 title:{ko:'해님 달님',ru:'Солнце и Луна',mn:'Нар, сар хоёр',vi:'Mặt Trời và Mặt Trăng',uz:'Quyosh va Oy',zh:'太阳和月亮',en:'The Sun and the Moon'},
 sub:'하늘로 올라가 해와 달이 된 오누이 · 한국 전래 동화',
 pages:[
 {art:()=>mountain(cottage(80,150))+mom(170,110)+ari(120,128,.8)+hanbokGirl(220,128)+tteok(170,92,.7),
  ko:"옛날 옛날 산골 마을에 엄마와 오누이가 살았어요. 엄마는 떡을 팔러 고개 너머 장에 갔어요. \"문 꼭 잠그고 기다리렴.\"",ru:"Давным-давно в горной деревне жили мама, брат и сестра. Мама пошла через перевал на рынок продавать рисовые пирожки. «Заприте дверь покрепче и ждите меня».",mn:"Эрт урьд цагт уулын тосгонд ээж, ах дүү хоёр амьдардаг байжээ. Ээж нь даваа давж зах руу будааны боов зарахаар явав. «Хаалгаа сайн түгжээд хүлээж байгаарай».",vi:"Ngày xửa ngày xưa, ở một ngôi làng trên núi có mẹ và hai anh em. Mẹ qua đèo ra chợ bán bánh gạo. \"Các con khóa cửa cẩn thận và đợi mẹ nhé.\"",uz:"Qadim zamonda tog' qishlog'ida ona va aka-singil yashardi. Ona dovondan oshib, bozorga guruch pishiriqlarini sotgani ketdi. \"Eshikni yaxshilab qulflab, meni kutinglar.\"",zh:"很久很久以前，山村里住着妈妈和兄妹俩。妈妈翻过山岭，去集市卖年糕。\"把门锁好，等妈妈回来。\"",en:"Long, long ago, a mother lived in a mountain village with her son and daughter. Mom went over the hill to sell rice cakes at the market. \"Lock the door tight and wait for me.\""},
 {art:()=>mountain()+mom(110,110)+tiger(220,150,1.2)+tteok(160,170,.6),
  ko:"고개를 넘는데 커다란 호랑이가 나타났어요. \"떡 하나 주면 안 잡아먹지!\" 엄마는 떡을 하나, 또 하나 주었어요. 호랑이는 떡을 몽땅 먹어 버렸어요.",ru:"На перевале появился огромный тигр. «Дай пирожок — не съем!» Мама дала ему пирожок, потом ещё один. Тигр съел все пирожки до одного.",mn:"Даваан дээр том бар гарч ирэв. «Нэг боов өгвөл чамайг идэхгүй!» Ээж нэг, бас нэг боов өгөв. Бар бүх боовыг идэж дуусгав.",vi:"Vừa lên đèo thì một con hổ to xuất hiện. \"Cho ta một cái bánh thì ta không ăn thịt!\" Mẹ đưa một cái, rồi lại một cái. Con hổ ăn sạch hết bánh.",uz:"Dovonda katta yo'lbars paydo bo'ldi. \"Bitta pishiriq bersang, seni yemayman!\" Ona bitta, yana bitta berdi. Yo'lbars hamma pishiriqni yeb qo'ydi.",zh:"翻山的时候，一只大老虎出现了。\"给我一块年糕，我就不吃你！\"妈妈给了一块，又给了一块。老虎把年糕全吃光了。",en:"On the hill, a huge tiger appeared. \"Give me a rice cake and I won't eat you!\" Mom gave one, and then another. The tiger gobbled up every single rice cake."},
 {art:()=>mountain()+tiger(200,150,1.1)+'<path d="M176 112 q14 -18 30 -2 l-6 10 q-10 -8 -20 0Z" fill="#E86A5A"/>'+mom(60,112,.8),
  ko:"떡이 다 떨어지자 엄마는 걸음아 날 살려라 도망쳤어요. 호랑이는 엄마가 떨어뜨린 머릿수건을 쓰고 오누이네 집으로 갔어요.",ru:"Когда пирожки кончились, мама убежала со всех ног. А тигр надел платок, который она обронила, и пошёл к дому брата и сестры.",mn:"Боов дуусахад ээж хамаг чадлаараа зугтав. Бар ээжийн унагаасан алчуурыг толгойдоо боогоод ах дүү хоёрын гэр рүү явав.",vi:"Hết bánh, mẹ chạy thật nhanh thoát thân. Con hổ đội chiếc khăn mẹ đánh rơi rồi đi đến nhà hai anh em.",uz:"Pishiriqlar tugagach, ona bor kuchi bilan yugurib qochdi. Yo'lbars esa ona tushirib qoldirgan ro'molni boshiga o'rab, aka-singilning uyiga yo'l oldi.",zh:"年糕没有了，妈妈拼命地逃走了。老虎戴上妈妈掉下的头巾，朝兄妹俩的家走去。",en:"When the rice cakes ran out, Mom ran away as fast as she could. The tiger put on the headscarf she dropped and headed for the children's house."},
 {art:()=>night(cottage(160,170))+tiger(250,180,.9)+ari(110,150,.7)+hanbokGirl(70,150),
  ko:"\"얘들아, 엄마 왔다. 문 열어라.\" 오빠가 말했어요. \"손을 먼저 보여 주세요.\" 문틈으로 들어온 손은 털이 북슬북슬했어요. \"호랑이다!\"",ru:"«Дети, мама пришла. Откройте дверь». Брат сказал: «Сначала покажи руку». В щель просунулась лапа, вся в густой шерсти. «Это тигр!»",mn:"«Хүүхдүүд ээ, ээж нь ирлээ. Хаалгаа нээ». Ах нь: «Эхлээд гараа үзүүлээч» гэв. Хаалганы завсраар орж ирсэн гар нь сэвсгэр үстэй байв. «Бар байна!»",vi:"\"Các con ơi, mẹ về rồi. Mở cửa ra.\" Người anh nói: \"Mẹ cho con xem tay trước đã.\" Bàn tay thò qua khe cửa đầy lông xù. \"Là hổ!\"",uz:"“Bolalarim, onangiz keldi. Eshikni ochinglar.” Akasi dedi: “Avval qo'lingizni ko'rsating.” Eshik tirqishidan kirgan qo'l yungdor ekan. “Bu yo'lbars!”",zh:"\"孩子们，妈妈回来了，开门吧。\"哥哥说：\"先把手给我们看看。\"从门缝伸进来的手毛茸茸的。\"是老虎！\"",en:"\"Children, Mom is home. Open the door.\" The brother said, \"Show us your hand first.\" The hand that came through the crack was thick and furry. \"It's the tiger!\""},
 {art:()=>night()+tree()+ari(236,72,.7)+hanbokGirl(206,90)+tiger(150,184),
  ko:"오누이는 뒷문으로 살금살금 나가 우물가의 높은 나무 위로 올라갔어요. 호랑이는 나무를 오르려다 쭈르륵 미끄러졌어요.",ru:"Брат и сестра тихонько вышли через заднюю дверь и забрались на высокое дерево у колодца. Тигр полез за ними, но с-с-скользнул вниз.",mn:"Ах дүү хоёр арын хаалгаар сэм гараад худгийн дэргэдэх өндөр модонд авирав. Бар модонд авирах гээд гулсаад унав.",vi:"Hai anh em rón rén ra cửa sau, trèo lên cây cao bên giếng. Con hổ định trèo lên nhưng trượt tuột xuống.",uz:"Aka-singil orqa eshikdan sekin chiqib, quduq yonidagi baland daraxtga chiqib olishdi. Yo'lbars daraxtga tirmashmoqchi bo'ldi-yu, sirpanib tushdi.",zh:"兄妹俩从后门悄悄溜出去，爬上了井边的大树。老虎想往上爬，却哧溜一下滑了下来。",en:"The children crept out the back door and climbed a tall tree by the well. The tiger tried to climb up, but slid right back down."},
 {art:()=>night()+tree()+rope(236,0,60)+ari(236,72,.7)+hanbokGirl(206,90)+tiger(150,184),
  ko:"오누이는 하늘에 빌었어요. \"저희를 살려 주시려면 튼튼한 동아줄을 내려 주세요.\" 그러자 하늘에서 새 동아줄이 스르르 내려왔어요.",ru:"Брат и сестра попросили небо: «Если хочешь нас спасти, спусти нам крепкую верёвку». И с неба тихо спустилась новая верёвка.",mn:"Ах дүү хоёр тэнгэрт залбирав. «Биднийг аврах гэвэл бат бөх олс буулгаж өгөөч». Тэгтэл тэнгэрээс шинэ олс аяархан буув.",vi:"Hai anh em cầu xin trời: \"Nếu trời muốn cứu chúng con, xin thả xuống một sợi dây thật chắc.\" Thế là từ trên trời, một sợi dây mới từ từ thả xuống.",uz:"Aka-singil osmonga iltijo qilishdi: \"Bizni qutqarmoqchi bo'lsangiz, mustahkam arqon tushiring.\" Shunda osmondan yangi arqon sekin tushib keldi.",zh:"兄妹俩向天空祈求：\"如果要救我们，请放下一根结实的绳子吧。\"于是，天上慢慢垂下了一根新绳子。",en:"The children prayed to the sky. \"If you will save us, please send down a strong rope.\" Then a new rope slowly came down from the sky."},
 {art:()=>night(hill('#3B4A2E'))+rope(150,0,70,true)+tiger(160,170),
  ko:"호랑이도 똑같이 빌었어요. 그런데 호랑이에게 내려온 것은 썩은 동아줄이었어요. 툭! 호랑이는 수수밭에 쿵 엉덩방아를 찧고 멀리 달아났어요.",ru:"Тигр тоже попросил. Но ему спустилась гнилая верёвка. Хрусь! Тигр плюхнулся в поле сорго и убежал далеко-далеко.",mn:"Бар ч бас адилхан залбирав. Гэтэл барт ялзарсан олс буужээ. Тас! Бар соргын талбайд пид унаад хол зугтав.",vi:"Con hổ cũng cầu xin y như thế. Nhưng sợi dây thả xuống cho hổ lại là dây mục. Phựt! Hổ ngã phịch xuống ruộng cao lương rồi bỏ chạy thật xa.",uz:"Yo'lbars ham xuddi shunday iltijo qildi. Ammo unga chirigan arqon tushdi. Tars! Yo'lbars jo'xori dalasiga gup etib tushdi-da, uzoqqa qochib ketdi.",zh:"老虎也照样祈求。可是放给老虎的是一根烂绳子。啪！老虎一屁股摔进了高粱地，远远地逃走了。",en:"The tiger prayed the same way. But the rope that came down for the tiger was rotten. Snap! Thump! The tiger landed on its bottom in a field of sorghum and ran far away."},
 {art:()=>'<rect width="320" height="220" fill="#CFE6F2"/><rect x="160" width="160" height="220" fill="#1E2A4A"/>'+sun(80,60)+fullMoon(240,60,22)+cottage(160,190)+mom(160,150,.7),
  ko:"하늘로 올라간 오누이는 해님과 달님이 되었어요. 밤이 무서운 누이는 해님이, 오빠는 달님이 되었지요. 해님과 달님은 날마다 엄마를 환하게 비춰 주었어요.",ru:"Брат и сестра поднялись на небо и стали Солнцем и Луной. Сестра боялась темноты и стала Солнцем, а брат — Луной. Каждый день и каждую ночь они ласково светят маме.",mn:"Тэнгэрт гарсан ах дүү хоёр нар, сар болжээ. Харанхуйгаас айдаг дүү нь нар, ах нь сар болов. Нар, сар хоёр өдөр бүр ээжийгээ гэрэлтүүлдэг.",vi:"Lên trời, hai anh em trở thành Mặt Trời và Mặt Trăng. Cô em sợ bóng tối nên làm Mặt Trời, còn người anh làm Mặt Trăng. Ngày nào Mặt Trời và Mặt Trăng cũng soi sáng cho mẹ.",uz:"Osmonga chiqqan aka-singil Quyosh va Oyga aylanishdi. Qorong'ulikdan qo'rqadigan singil Quyosh, akasi esa Oy bo'ldi. Quyosh va Oy har kuni onasini yoritib turadi.",zh:"兄妹俩升上天空，变成了太阳和月亮。怕黑的妹妹变成了太阳，哥哥变成了月亮。太阳和月亮每天都把妈妈照得亮亮的。",en:"Up in the sky, the brother and sister became the Sun and the Moon. The sister, who was afraid of the dark, became the Sun, and the brother became the Moon. Every day and every night, they shine brightly on Mom."},
 ]});
Object.assign(V,{
 tiger:{ko:'호랑이',ru:'тигр',mn:'бар',vi:'con hổ',uz:"yo'lbars",zh:'老虎',en:'tiger',bg:'#FFF1C7'},
 tteok:{ko:'떡',ru:'рисовый пирожок',mn:'будааны боов',vi:'bánh gạo',uz:'guruch pishirig\'i',zh:'年糕',en:'rice cake',bg:'#FCE8D4'},
 rope:{ko:'동아줄',ru:'верёвка',mn:'олс',vi:'sợi dây',uz:'arqon',zh:'绳子',en:'rope',bg:'#F3E9DC'},
 sun:{ko:'해',ru:'солнце',mn:'нар',vi:'mặt trời',uz:'quyosh',zh:'太阳',en:'sun',bg:'#EAF2F7'},
});
Object.assign(ICON,{
 tiger:[()=>tiger(0,0),'-48 -38 98 72'],
 tteok:[()=>tteok(0,0,1.3),'-34 -22 68 42'],
 rope:[()=>rope(0,-40,80),'-20 -44 40 90'],
 sun:[()=>sun(0,0),'-38 -38 76 76'],
});
PW.sunmoon=[['tteok'],['tiger','tteok'],['tiger'],['tiger'],['tree','tiger'],['rope','sky'],['tiger','rope'],['sun','moon']];

/** Culture comparison card shown after a culture story, keyed by story id. img = picture prefix under images/culture/. */
export const CULTURE={
seollal:{img:'',lead:'의 새해는 어떨까요?',askKo:'우리 집은 새해를 어떻게 보내요? 엄마 아빠에게 물어봐요!',ask:{ru:'Как встречают Новый год в нашей семье? Спроси у мамы и папы!',mn:'Манай гэр бүл шинэ жилийг яаж угтдаг вэ? Ээж ааваасаа асуугаарай!',vi:'Nhà mình đón năm mới thế nào? Hãy hỏi bố mẹ nhé!',uz:"Bizning oilamiz Yangi yilni qanday kutib oladi? Ota-onangdan so'ra!",zh:'我们家怎么过新年？去问问爸爸妈妈吧！',en:'How does your family celebrate New Year? Ask your mom and dad!'},cards:{
 ru:{place:'러시아',head:'Новый год в России',items:[['В России Новый год встречают 1 января.','러시아에서는 1월 1일에 새해를 맞아요.'],['В каждом доме наряжают ёлку.','집집마다 새해 나무 ‘욜카’를 꾸며요.'],['Дед Мороз приносит детям подарки.','‘마로스 할아버지’가 아이들에게 선물을 가져다줘요.']]},
 mn:{place:'몽골',head:'Монголын Цагаан сар',items:[['Монголын билгийн тооллын шинэ жилийг Цагаан сар гэдэг.','몽골의 설날은 ‘차강사르(하얀 달)’라고 해요.'],['Ахмад хүмүүстэйгээ хоёр гараа сунган золгож мэндэлдэг.','어른께 두 팔을 내밀어 ‘졸고흐’ 인사를 해요.'],['Бүгдээрээ бууз хийж иднэ.','온 가족이 만두 ‘보즈’를 빚어 먹어요.']]},
 vi:{place:'베트남',head:'Tết ở Việt Nam',items:[['Năm mới âm lịch ở Việt Nam gọi là Tết.','베트남의 설날은 ‘뗏(Tết)’이에요.'],['Mọi người gói và ăn bánh chưng hình vuông.','네모난 떡 ‘반쯩’을 만들어 먹어요.'],['Trẻ em được nhận lì xì trong phong bao đỏ.','아이들은 빨간 봉투에 든 세뱃돈 ‘리시’를 받아요.']]},
 uz:{place:'우즈베키스탄',head:"O'zbekistonda Navro'z",items:[["O'zbekistonda bahor kelishini 21-mart kuni Navro'z bilan nishonlashadi.",'우즈베키스탄에서는 봄이 오는 3월 21일에 ‘나브루즈’를 맞아요.'],["Kechasi bilan birga aralashtirib, shirin sumalak pishirishadi.",'밤새 함께 저으며 달콤한 죽 ‘수말락’을 만들어요.'],["Qo'shnilar bilan taom ulashib, bayramni nishonlashadi.",'이웃과 음식을 나누며 함께 축하해요.']]},
 zh:{place:'중국',head:'中国的春节',items:[['中国的新年叫春节。','중국의 설날은 ‘춘절’이에요.'],['家家户户在门上贴红红的春联。','집집마다 문에 빨간 ‘춘련’을 붙여요.'],['孩子们会收到装着压岁钱的红包。','아이들은 세뱃돈이 든 빨간 봉투 ‘훙바오’를 받아요.']]},
 en:{place:'여러 나라',head:'New Year around the world',items:[['In many countries, New Year begins at midnight on January 1.','많은 나라에서 1월 1일 밤 12시에 새해가 시작돼요.'],['People count down together: ten, nine, eight…','다 같이 “십, 구, 팔…” 거꾸로 숫자를 세요.'],['Fireworks light up the night sky.','밤하늘에 불꽃놀이가 펼쳐져요.']]},
}},
chuseok:{img:'chuseok-',lead:'의 가을은 어떨까요?',askKo:'우리 집은 가을에 무엇을 해요? 엄마 아빠에게 물어봐요!',ask:{"ru": "Что делает наша семья осенью? Спроси у мамы и папы!", "mn": "Манай гэр бүл намар юу хийдэг вэ? Ээж ааваасаа асуугаарай!", "vi": "Nhà mình làm gì vào mùa thu? Hãy hỏi bố mẹ nhé!", "uz": "Bizning oilamiz kuzda nima qiladi? Ota-onangdan so'ra!", "zh": "我们家秋天做什么？去问问爸爸妈妈吧！", "en": "What does your family do in autumn? Ask your mom and dad!"},cards:{
 ru:{place:"러시아",head:"Осень в России",items:[["Осенью в России на дачах собирают овощи и фрукты.", "러시아에서는 가을에 텃밭이 있는 별장 ‘다차’에서 채소와 과일을 거둬요."], ["Всей семьёй ходят в лес за грибами.", "온 가족이 숲에 버섯을 따러 가요."], ["Бабушки варят варенье на зиму.", "할머니들은 겨울에 먹을 잼 ‘바레니예’를 만들어요."]]},
 mn:{place:"몽골",head:"Монголын намар",items:[["Намар бол өвөлдөө бэлтгэх улирал.", "몽골의 가을은 겨울을 준비하는 계절이에요."], ["Гэр бүлүүд хамтдаа өвлийн идэш бэлтгэдэг.", "가족이 함께 겨울에 먹을 고기 ‘이데쉬’를 준비해요."], ["Махыг салхинд хатааж борц хийдэг.", "고기를 바람에 말려 ‘보르츠’를 만들어요."]]},
 vi:{place:"베트남",head:"Tết Trung Thu ở Việt Nam",items:[["Tết Trung Thu diễn ra vào ngày rằm tháng Tám âm lịch, cùng ngày với lễ Chuseok của Hàn Quốc.", "‘쭝투’는 음력 8월 15일, 추석과 같은 날이에요."], ["Trẻ em rước đèn ông sao và xem múa lân.", "아이들은 별 모양 등불을 들고 행진하고, 사자춤을 구경해요."], ["Cả nhà cùng ăn bánh trung thu và ngắm trăng.", "가족이 함께 월병을 먹으며 달을 봐요."]]},
 uz:{place:"우즈베키스탄",head:"O'zbekistonda kuz",items:[["Kuzda O'zbekistonda hosil bayrami nishonlanadi.", "가을에 우즈베키스탄에서는 수확 축제를 열어요."], ["Bozorlar shirin qovun, tarvuz va uzumga to'ladi.", "시장은 달콤한 멜론, 수박, 포도로 가득해요."], ["Oila bilan birga osh damlab, dasturxon yozishadi.", "가족이 함께 볶음밥 ‘오쉬’를 만들어 상을 차려요."]]},
 zh:{place:"중국",head:"中国的中秋节",items:[["中秋节在农历八月十五，和韩国的秋夕是同一天。", "중추절은 음력 8월 15일, 추석과 같은 날이에요."], ["家人一起吃圆圆的月饼。", "가족이 함께 동그란 ‘월병’을 먹어요."], ["晚上大家一起赏月，孩子们提着灯笼玩。", "밤에는 다 함께 달을 보고, 아이들은 등불을 들고 놀아요."]]},
 en:{place:"여러 나라",head:"Harvest time around the world",items:[["In autumn, many countries celebrate the harvest.", "가을이 되면 많은 나라에서 수확을 축하해요."], ["In the USA and Canada, families share a big dinner on Thanksgiving.", "미국과 캐나다에서는 ‘추수감사절’에 온 가족이 큰 저녁을 함께 먹어요."], ["The bright full moon in autumn is called the Harvest Moon.", "가을의 밝은 보름달을 ‘하베스트 문(수확의 달)’이라고 불러요."]]},
}},
};


/* ---------- 다섯 개의 화살 — a Mongolian legend (the mother's lesson of the five arrows, public domain). Second "story from Mom's country". Arrows have no sharp heads in the pictures. Translations are drafts for native review. ---------- */
STORIES.push({id:'arrows',origin:'mn',
 title:{ko:'다섯 개의 화살',ru:'Пять стрел',mn:'Таван сум',vi:'Năm mũi tên',uz:"Besh o'q",zh:'五支箭',en:'The Five Arrows'},
 sub:'몽골 옛이야기 · 함께하면 더 강해져요',
 pages:[
 {art:()=>steppe()+ger(210,140,1.2)+horse(70,150,.8)+horse(120,162,.7,'#6B4A33')+mom(160,96,.8),
  ko:"옛날 옛날, 넓고 넓은 초원에 엄마와 다섯 아들이 살았어요. 하얀 게르 옆에서는 말들이 풀을 먹었어요.",ru:"Давным-давно в широкой-широкой степи жили мама и пять сыновей. Возле белой юрты паслись лошади.",mn:"Эрт урьд цагт уудам их талд нэгэн ээж таван хүүтэйгээ амьдардаг байжээ. Цагаан гэрийн дэргэд адуу бэлчиж байв.",vi:"Ngày xửa ngày xưa, trên thảo nguyên rộng mênh mông, có một người mẹ sống cùng năm người con trai. Bên chiếc lều ger trắng, đàn ngựa đang gặm cỏ.",uz:"Qadim zamonda keng-keng dashtda bir ona besh o'g'li bilan yashar ekan. Oppoq o'tov yonida otlar o'tlab yurardi.",zh:"很久很久以前，在辽阔的大草原上，住着一位妈妈和她的五个儿子。白色的蒙古包旁边，马儿正在吃草。",en:"Long, long ago, on a wide, wide grassland, a mother lived with her five sons. Horses grazed beside their white ger."},
 {art:()=>steppe()+horse(260,150,.8)+sons(60,96,40,.85),
  ko:"다섯 형제는 자주 다투었어요. \"내가 말을 제일 잘 타!\" \"아니야, 내가 제일 세!\"",ru:"Пятеро братьев часто ссорились. «Я лучше всех езжу на коне!» — «Нет, я сильнее всех!»",mn:"Таван ах дүү байнга маргалддаг байв. «Би хамгийн сайн морь унана!» «Үгүй ээ, би хамгийн хүчтэй!»",vi:"Năm anh em hay cãi nhau. \"Tớ cưỡi ngựa giỏi nhất!\" \"Không, tớ khỏe nhất!\"",uz:"Besh aka-uka tez-tez urishib qolardi. \"Men otni hammadan yaxshi minaman!\" \"Yo'q, men hammadan kuchliman!\"",zh:"五兄弟常常吵架。\"我骑马骑得最好！\"\"不对，我力气最大！\"",en:"The five brothers often quarreled. \"I ride a horse the best!\" \"No, I'm the strongest!\""},
 {art:()=>gerIn()+mom(70,110,.9)+arrow(110,140,.6,-30)+sons(130,106,36,.8),
  ko:"어느 날, 엄마가 다섯 아들을 게르 안으로 불렀어요. 그리고 화살을 한 개씩 나누어 주었어요.",ru:"Однажды мама позвала пятерых сыновей в юрту и дала каждому по одной стреле.",mn:"Нэг өдөр ээж таван хүүгээ гэртээ дуудаж, хүү бүрт нэг нэг сум өгөв.",vi:"Một hôm, mẹ gọi năm người con vào trong lều ger và đưa cho mỗi người một mũi tên.",uz:"Bir kuni ona besh o'g'lini o'tovga chaqirdi va har biriga bittadan o'q berdi.",zh:"有一天，妈妈把五个儿子叫进蒙古包，给每人一支箭。",en:"One day, Mom called her five sons into the ger and gave each of them one arrow."},
 {art:()=>gerIn()+mom(50,110,.85)+sons(100,106,44,.8)+[0,1,2,3,4].map(i=>brokenArrow(100+i*44,100+i*3,.7)).join(''),
  ko:"\"화살을 부러뜨려 보렴.\" 똑! 똑! 형제들은 화살을 쉽게 부러뜨렸어요.",ru:"«Попробуйте сломать стрелу». Щёлк! Щёлк! Братья легко сломали стрелы.",mn:"«Сумаа хугалаад үз дээ». Тас! Тас! Ах дүүс сумаа амархан хугалжээ.",vi:"\"Các con thử bẻ mũi tên xem.\" Rắc! Rắc! Năm anh em bẻ gãy mũi tên thật dễ dàng.",uz:"\"O'qni sindirib ko'ringlar-chi.\" Qars! Qars! Aka-ukalar o'qlarni oson sindirishdi.",zh:"\"试着把箭折断吧。\"咔！咔！兄弟们很容易就把箭折断了。",en:"\"Try to break your arrow.\" Snap! Snap! The brothers broke their arrows easily."},
 {art:()=>gerIn()+mom(110,110)+bundle(160,128,1.1)+sons(190,112,26,.7),
  ko:"이번에는 엄마가 화살 다섯 개를 끈으로 꽁꽁 묶었어요. \"이것도 부러뜨려 보렴.\"",ru:"Тогда мама крепко связала пять стрел верёвкой. «А теперь попробуйте сломать это».",mn:"Дараа нь ээж таван сумыг олсоор чанга боов. «Энийг бас хугалаад үз дээ».",vi:"Lần này, mẹ lấy dây buộc chặt năm mũi tên lại với nhau. \"Các con thử bẻ bó này xem.\"",uz:"Endi ona besh o'qni arqon bilan mahkam bog'ladi. \"Buni ham sindirib ko'ringlar-chi.\"",zh:"这一次，妈妈用绳子把五支箭紧紧地捆在一起。\"再试试把这个折断吧。\"",en:"This time, Mom tied five arrows tightly together with a string. \"Now try to break this.\""},
 {art:()=>gerIn()+sons(70,106,46,.85)+bundle(160,96,1.2,-8),
  ko:"첫째도, 둘째도, 막내도 힘껏 애썼어요. 끙끙! 그래도 화살 묶음은 부러지지 않았어요.",ru:"И старший брат, и второй, и самый младший старались изо всех сил. Ух! Но связка стрел не сломалась.",mn:"Ууган хүү нь ч, хоёр дахь хүү нь ч, отгон хүү нь ч хамаг хүчээрээ оролдов. Ыхх! Гэвч багц сум хугарсангүй.",vi:"Người con cả, người con thứ hai và cả cậu út đều cố hết sức. Hự hự! Nhưng bó tên vẫn không gãy.",uz:"To'ng'ich o'g'il ham, ikkinchi o'g'il ham, kenja o'g'il ham bor kuchi bilan urindi. Ih-ih! Ammo bog'langan o'qlar sinmadi.",zh:"老大、老二，连最小的弟弟都用尽了力气。嗯——！可是那捆箭怎么也折不断。",en:"The oldest brother, the second oldest, and even the youngest tried with all their might. Ugh! But the bundle of arrows would not break."},
 {art:()=>gerIn()+mom(90,104)+bundle(90,170,.9)+sons(150,108,32,.75),
  ko:"엄마가 웃으며 말했어요. \"화살 하나는 쉽게 부러져. 하지만 함께 묶인 화살은 아무도 꺾을 수 없단다.\"",ru:"Мама улыбнулась и сказала: «Одну стрелу сломать легко. А стрелы, связанные вместе, не сломает никто».",mn:"Ээж инээмсэглэн хэлэв: «Ганц сумыг амархан хугалж болно. Харин хамт боосон сумыг хэн ч хугалж чадахгүй».",vi:"Mẹ mỉm cười nói: \"Một mũi tên thì dễ gãy. Nhưng những mũi tên buộc cùng nhau thì không ai bẻ gãy được.\"",uz:"Ona jilmayib dedi: \"Bitta o'qni sindirish oson. Ammo birga bog'langan o'qlarni hech kim sindira olmaydi.\"",zh:"妈妈笑着说：\"一支箭很容易折断，可是捆在一起的箭，谁也折不断。\"",en:"Mom smiled and said, \"One arrow breaks easily. But arrows tied together, no one can break.\""},
 {art:()=>steppe()+ger(266,140,.9)+mom(40,104,.8)+sons(80,104,36,.8)+horse(150,186,.6),
  ko:"그날부터 다섯 형제는 서로 돕고 사이좋게 지냈어요. 함께하면 우리는 더 강해져요.",ru:"С того дня пятеро братьев помогали друг другу и жили дружно. Вместе мы сильнее!",mn:"Тэр өдрөөс хойш таван ах дүү бие биедээ тусалж, эв найртай амьдарчээ. Хамтдаа бид илүү хүчтэй.",vi:"Từ hôm đó, năm anh em giúp đỡ nhau và sống hòa thuận. Khi ở bên nhau, chúng ta mạnh mẽ hơn.",uz:"O'sha kundan boshlab besh aka-uka bir-biriga yordam berib, ahil yashashdi. Birga bo'lsak, biz kuchliroqmiz.",zh:"从那天起，五兄弟互相帮助，相亲相爱。只要在一起，我们就更强大。",en:"From that day on, the five brothers helped each other and got along well. Together, we are stronger."},
 ]});
Object.assign(V,{
 arrow:{ko:'화살',ru:'стрела',mn:'сум',vi:'mũi tên',uz:"o'q",zh:'箭',en:'arrow',bg:'#FFF1C7'},
 ger:{ko:'게르',ru:'юрта',mn:'гэр',vi:'lều ger',uz:"o'tov",zh:'蒙古包',en:'ger',bg:'#EAF2F7'},
 horse:{ko:'말',ru:'лошадь',mn:'морь',vi:'ngựa',uz:'ot',zh:'马',en:'horse',bg:'#E6F0DF'},
 mom:{ko:'엄마',ru:'мама',mn:'ээж',vi:'mẹ',uz:'ona',zh:'妈妈',en:'mom',bg:'#FCE8D4'},
});
Object.assign(ICON,{
 arrow:[()=>arrow(0,0,1.4,-35),'-48 -40 96 80'],
 ger:[()=>ger(0,0,1),'-50 -54 100 60'],
 horse:[()=>horse(0,0,1),'-40 -36 86 70'],
 mom:[()=>mom(0,0),'-30 -26 60 94'],
});
PW.arrows=[['ger','horse'],['horse'],['mom','ger'],['arrow'],['mom','arrow'],['arrow'],['mom','arrow'],['family']];

// Finished illustrations (public/images/stories). Pages without one fall back to the drawn SVG.
/* Short phrases for sentence dictation (stage 2). w = the picture shown as a hint. */
const PHRASES={
 star:[['작은 별','star'],['별이 떨어졌어요','star'],['고양이 나비','cat'],['높은 나무','tree'],['부엉이가 날아왔어요','owl'],['하늘로 돌아갔어요','sky']],
 umbrella:[['비가 와요','rain'],['노란 우산','umbrella'],['같이 쓰자','umbrella'],['강아지를 만났어요','puppy'],['모두 함께','frog'],['무지개가 떴어요','rainbow']],
 seollal:[['설날 아침','seollal'],['고운 한복','hanbok'],['새해 복 많이 받으세요','grandma'],['복주머니를 주셨어요','pouch'],['떡국을 먹었어요','tteokguk'],['윷놀이를 했어요','yut']],
 firstday:[['안녕하세요','teacher'],['제 이름은 민호예요','friend'],['같이 놀자','friend'],['화장실 가고 싶어요','toilet'],['잘 먹겠습니다','rice'],['도와주세요','teacher']],
 chuseok:[['추석이에요','family'],['송편을 빚었어요','songpyeon'],['감을 땄어요','persimmon'],['둥근 보름달','moon'],['소원을 빌었어요','moon'],['우리 가족','family']],
 turnip:[['커다란 순무','turnip'],['할아버지가 심었어요','grandpa'],['영차 영차','turnip'],['할머니를 불렀어요','grandma'],['작은 생쥐','mouse'],['모두 함께 먹었어요','turnip']],
 sunmoon:[['떡 하나 주면 안 잡아먹지','tteok'],['문 열어라','tiger'],['손을 보여 주세요','tiger'],['튼튼한 동아줄','rope'],['썩은 동아줄','rope'],['해님과 달님','sun']],
 arrows:[['다섯 개의 화살','arrow'],['초원의 게르','ger'],['엄마가 불렀어요','mom'],['화살이 부러졌어요','arrow'],['함께 묶은 화살','arrow'],['사이좋은 형제','family']],
 axe:[['착한 나무꾼','woodcutter'],['도끼가 빠졌어요','axe'],['금도끼 은도끼','gold'],['제 도끼예요','axe'],['욕심쟁이 이웃','axe'],['정직한 마음','woodcutter']],
};
STORIES.forEach(s=>{if(PHRASES[s.id])s.phrases=PHRASES[s.id].map(([ko,w])=>({ko,w}));});
// Finished picture per page: a number = that many pages in order (id-01, id-02, …); a list maps each page to a file (null = still the drawn placeholder).
const IMAGES={arrows:8,sunmoon:8,turnip:8,star:6,umbrella:6,seollal:6,firstday:8,chuseok:6,axe:['axe-01','axe-02','axe-new-03','axe-03','axe-04','axe-new-06','axe-new-07','axe-05','axe-new-09','axe-new-10','axe-new-11','axe-06']};
STORIES.forEach(s=>{const m=IMAGES[s.id];if(!m)return;s.pages.forEach((p,i)=>{const n=Array.isArray(m)?m[i]:`${s.id}-${String(i+1).padStart(2,'0')}`;if(n)p.img=`images/stories/${n}.webp`;});});

STORIES.forEach(s=>{s.pages.forEach((p,i)=>p.w=PW[s.id][i]);s.words=[...new Set(PW[s.id].flat())]});
