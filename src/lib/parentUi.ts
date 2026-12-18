import type { LangId } from '../content';
import { grownKorean } from './grownUi';

/** Parent-screen headings in the family's language. Korean is always shown next to them. Drafts for native review. */
type Key =
  | 'title' | 'week' | 'books' | 'words' | 'written' | 'sentences'
  | 'hard' | 'hardTip' | 'noHard' | 'learnedList' | 'done' | 'reading' | 'notYet'
  | 'children' | 'privacy' | 'account' | 'accountWhy' | 'privacySync';

export const KO: Record<Key, string> = {
  title: '우리 아이 기록',
  week: '최근 7일 동안 공부한 날',
  books: '읽은 책',
  words: '익힌 낱말',
  written: '받아쓴 낱말',
  sentences: '받아쓴 문장',
  hard: '자주 틀리는 낱말',
  hardTip: '집에서 모국어로 뜻을 말해 주고, 한국어로 함께 말해 보세요. 다음에 한 번에 맞히면 목록에서 줄어들어요.',
  noHard: '아직 틀린 낱말이 없어요.',
  learnedList: '익힌 낱말 모두 보기',
  done: '다 읽음',
  reading: '읽는 중',
  notYet: '아직',
  children: '아이 관리',
  privacy: '기록은 이 기기에만 저장되고, 어디에도 보내지 않아요.',
  account: '보호자 계정',
  accountWhy: '휴대폰을 바꾸거나 여러 기기에서 써도 아이들 기록이 이어져요.',
  privacySync: "로그인하면 별명을 포함한 아이의 프로필과 학습 기록이 보호자 계정에 저장돼요. 실명이나 연락처는 입력하지 마세요.",
};

const MO: Record<LangId, Record<Key, string>> = {
  ru: {
    title: 'Успехи ребёнка', week: 'Дни занятий за последние 7 дней', books: 'Прочитанные книги', words: 'Выученные слова',
    written: 'Слова, верно написанные под диктовку', sentences: 'Фразы, верно написанные под диктовку', hard: 'Трудные слова',
    hardTip: 'Дома объясните значение слова на родном языке, а затем вместе произнесите его по-корейски. Если в следующий раз ребёнок ответит правильно с первой попытки, число ошибок для этого слова уменьшится на одну.',
    noHard: 'Пока ошибок нет.', learnedList: 'Все выученные слова', done: 'Прочитано', reading: 'Читает', notYet: 'Ещё нет',
    children: 'Дети', privacy: 'Записи хранятся только на этом устройстве и никуда не отправляются.',
    account: 'Аккаунт родителя', accountWhy: 'Записи детей сохранятся при смене телефона и на других устройствах.', privacySync: "После входа в аккаунте родителя сохраняются профиль ребёнка, включая псевдоним, и история обучения. Не указывайте настоящее имя и контактные данные.",
  },
  mn: {
    title: 'Хүүхдийн ахиц', week: 'Сүүлийн 7 хоногт хичээллэсэн өдөр', books: 'Уншсан ном', words: 'Сурсан үг',
    written: 'Сонсож зөв бичсэн үгс', sentences: 'Сонсож зөв бичсэн өгүүлбэрүүд', hard: 'Байнга алддаг үг',
    hardTip: 'Гэртээ үгийн утгыг эх хэлээрээ тайлбарлаад, дараа нь солонгосоор хамт хэлээрэй. Дараагийн удаа хүүхэд эхний оролдлогоороо зөв хариулбал тухайн үгийн алдааны тоо нэгээр буурна.',
    noHard: 'Одоогоор алдсан үг алга.', learnedList: 'Сурсан бүх үг', done: 'Уншсан', reading: 'Уншиж байна', notYet: 'Хараахан',
    children: 'Хүүхдүүд', privacy: 'Тэмдэглэл зөвхөн энэ төхөөрөмжид хадгалагдана, хаашаа ч илгээгдэхгүй.',
    account: 'Эцэг эхийн бүртгэл', accountWhy: 'Утсаа солиход ч, өөр төхөөрөмж дээр ч хүүхдийн тэмдэглэл хадгалагдана.', privacySync: "Нэвтрэхэд хүүхдийн хоч бүхий профайл болон сургалтын түүх эцэг эхийн бүртгэлд хадгалагдана. Жинхэнэ нэр, холбоо барих мэдээлэл бүү оруулаарай.",
  },
  vi: {
    title: 'Kết quả học của con', week: 'Số ngày học trong 7 ngày qua', books: 'Truyện đã đọc', words: 'Từ đã học',
    written: 'Từ nghe viết đúng', sentences: 'Câu nghe viết đúng', hard: 'Từ con hay nhầm',
    hardTip: 'Ở nhà, hãy giải thích nghĩa của từ bằng tiếng mẹ đẻ rồi cùng con nói từ đó bằng tiếng Hàn. Lần sau, nếu con trả lời đúng ngay lần đầu, số lỗi của từ đó sẽ giảm đi một.',
    noHard: 'Chưa có từ nào sai.', learnedList: 'Xem tất cả từ đã học', done: 'Đã đọc xong', reading: 'Đang đọc', notYet: 'Chưa đọc',
    children: 'Các con', privacy: 'Dữ liệu chỉ lưu trên máy này và không gửi đi đâu.',
    account: 'Tài khoản phụ huynh', accountWhy: 'Đổi điện thoại hay dùng nhiều máy, kết quả học của con vẫn được giữ.', privacySync: "Khi đăng nhập, hồ sơ của con (bao gồm biệt danh) và lịch sử học tập được lưu trong tài khoản phụ huynh. Đừng nhập tên thật hay thông tin liên hệ.",
  },
  uz: {
    title: 'Farzandimning o\'qish natijalari', week: "So'nggi 7 kunda o'qigan kunlar", books: "O'qilgan ertaklar", words: "O'rganilgan so'zlar",
    written: "Diktantda to'g'ri yozilgan so'zlar", sentences: 'Diktantda to\'g\'ri yozilgan gaplar', hard: "Ko'p adashadigan so'zlar",
    hardTip: "Uyda so'zning ma'nosini ona tilingizda tushuntiring, keyin uni birga koreys tilida ayting. Keyingi safar birinchi urinishdayoq to'g'ri javob bersangiz, bu so'z uchun xatolar soni bittaga kamayadi.",
    noHard: "Hozircha xato so'z yo'q.", learnedList: "Barcha o'rganilgan so'zlar", done: "O'qildi", reading: "O'qiyapti", notYet: 'Hali emas',
    children: 'Farzandlar', privacy: "Ma'lumotlar faqat shu qurilmada saqlanadi va hech qayerga yuborilmaydi.",
    account: 'Ota-ona hisobi', accountWhy: 'Telefon almashtirsangiz yoki bir nechta qurilmada ishlatsangiz ham, farzand natijalari saqlanadi.', privacySync: "Hisobga kirganingizda bolaning profili, jumladan taxallusi va o'quv tarixi ota-ona hisobida saqlanadi. Haqiqiy ism yoki aloqa ma'lumotlarini yozmang.",
  },
  zh: {
    title: '孩子的学习记录', week: '最近7天的学习天数', books: '读过的故事', words: '学会的词语',
    written: '听写正确的词语', sentences: '听写正确的句子', hard: '常错的词语',
    hardTip: '在家先用母语解释词义，再和孩子一起用韩语说这个词。下次孩子第一次就答对时，这个词的错误次数会减少一次。',
    noHard: '还没有答错的词语。', learnedList: '查看全部学会的词语', done: '读完了', reading: '在读', notYet: '还没读',
    children: '孩子', privacy: '记录只保存在这台设备上，不会发送到任何地方。',
    account: '家长账号', accountWhy: '换手机或在多台设备上使用，孩子的记录都会保留。', privacySync: "登录后，孩子的档案（包括昵称）和学习记录会保存在家长账号中。请勿填写真实姓名或联系方式。",
  },
  en: {
    title: "Your child's progress", week: 'Days practiced in the last 7 days', books: 'Stories read', words: 'Words learned',
    written: 'Words correct in dictation', sentences: 'Phrases correct in dictation', hard: 'Tricky words',
    hardTip: 'At home, explain what the word means in your language, then say it together in Korean. If your child gets it right on the first try next time, the mistake count for that word will go down by one.',
    noHard: 'No tricky words yet.', learnedList: 'See all learned words', done: 'Finished', reading: 'Reading', notYet: 'Not yet',
    children: 'Children', privacy: 'Records stay on this device and are never sent anywhere.',
    account: 'Parent account', accountWhy: "Keep your children's progress when you change phones or use several devices.", privacySync: "When signed in, the parent account stores the child's profile, including the nickname, and learning history. Please leave out real names and contact details.",
  },
};

export const pt = (lang: LangId | 'ko', key: Key) => (lang === 'ko' || grownKorean() ? KO[key] : MO[lang][key]);

/** For the translation review screen (read and patched there). */
export const PARENT_TABLES = { MO, KO };
