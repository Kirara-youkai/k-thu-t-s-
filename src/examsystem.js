// Hệ thống ngân hàng câu hỏi và logic chấm điểm (dùng chung cho cả 3 khối lớp)
//
// Câu hỏi trắc nghiệm nằm ở 3 file riêng, mỗi file là kiến thức của một lớp:
//   examsystem10.js  -> kiến thức lớp 10
//   examsystem11.js  -> kiến thức lớp 11
//   examsystem12.js  -> kiến thức lớp 12
// Người chơi chọn lớp ở menu, hệ thống chỉ random đề từ ngân hàng của lớp đó.
import { QUIZ_BANK as QUIZ_BANK_10 } from './examsystem10.js';
import { QUIZ_BANK as QUIZ_BANK_11 } from './examsystem11.js';
import { QUIZ_BANK as QUIZ_BANK_12 } from './examsystem12.js';

// ==========================================
// 1. NGÂN HÀNG TRẮC NGHIỆM THEO LỚP (mỗi môn 40 câu + 1 câu fixed, lấy ngẫu nhiên 20 câu, luôn có câu fixed)
// ==========================================
export const GRADES = [10, 11, 12];
export const DEFAULT_GRADE = 10;

export const QUIZ_BANKS = {
  10: QUIZ_BANK_10,
  11: QUIZ_BANK_11,
  12: QUIZ_BANK_12
};

export const normalizeGrade = (grade) => (GRADES.includes(Number(grade)) ? Number(grade) : DEFAULT_GRADE);
export const getQuizBank = (grade) => QUIZ_BANKS[normalizeGrade(grade)];

// Mỗi môn cần đủ 40 câu hợp lệ trở lên (không tính câu fixed khi đếm 40 câu thường).
export const QUIZ_BANK_TARGET = 40;
export const QUIZ_EXAM_SIZE = 20;

export function validateQuizBank(grade, bankKey) {
  const subject = getQuizBank(grade)[bankKey];
  if (!subject) return { valid: false, count: 0, error: 'Không tìm thấy ngân hàng câu hỏi.' };

  const questions = subject.questions;
  const ids = new Set();
  const invalid= questions.some((q) => {
    if (!q || typeof q.id!== 'string' || !q.id.trim() || ids.has(q.id) ||
        typeof q.q !== 'string' || !q.q.trim() || !Array.isArray(q.options) ||
        q.options.length !== 4 || q.options.some((o) => typeof o !== 'string' || !o.trim()) ||
        !Number.isInteger(q.answer) || q.answer < 0 || q.answer > 3) return true;
    ids.add(q.id);
    return false;
  });
  const fixedCount = questions.filter((q) => q.fixed === true).length;
  if (invalid) return { valid: false, count: questions.length, error: 'Có câu hỏi thiếu dữ liệu, trùng id: hoặc đáp án không hợp lệ.' };
  if (fixedCount !== 1) return { valid: false, count: questions.length, error: 'Cần đúng 1 câu có fixed: true trong mỗi môn.' };
  if (questions.length < QUIZ_BANK_TARGET) {
    return { valid: false, count: questions.length, error: `Ngân hàng lớp ${normalizeGrade(grade)} hiện có ${questions.length}/${QUIZ_BANK_TARGET} câu. Hãy bổ sung đủ 40 câu hợp lệ trước khi mở bài thi.` };
  }
  return { valid: true, count: questions.length, error: '' };
}

export function isValidQuizExam(grade, bankKey, exam) {
  if (!validateQuizBank(grade, bankKey).valid) return false;
  if (!exam || !Array.isArray(exam.questions) || exam.questions.length !== QUIZ_EXAM_SIZE) return false;
  const bank = getQuizBank(grade)[bankKey];
  if (!bank) return false;
  const ids = new Set(bank.questions.map((q) => q.id));
  return exam.questions.every((q) => ids.has(q.id)) && exam.questions.filter((q) => q.fixed === true).length === 1;
}

// Cách thêm câu: mở file examsystem10.js / examsystem11.js / examsystem12.js và thêm
// { id: 'm_41', q: 'Nội dung?', options: ['A','B','C','D'], answer: 0 }
// Với câu bắt buộc, thêm fixed: true. Mỗi môn chỉ được có đúng 1 câu như vậy.

// ==========================================
// 2. NGÂN HÀNG ĐỀ VĂN & TỪ KHÓA CHẤM
// ==========================================
// Thêm đề văn bằng cách thêm object gồm id, title, keywords (mảng từ khóa),
// pointPerKeyword và maxScore. Mỗi từ khóa khớp được tính 1 ý/1 điểm.
export const ESSAY_BANK = [
  {
    id: 'essay_mother',
    title: 'Em hãy viết một bài văn ngắn tả về người mẹ kính yêu của em.',
    keywords: ['dịu dàng', 'chăm lo', 'ân cần', 'hy sinh', 'vất vả', 'nụ cười', 'bàn tay', 'yêu thương', 'tần tảo', 'biết ơn'],
    pointPerKeyword: 1, // 1 ý đúng = 1 điểm (tối đa 10 điểm)
    maxScore: 10
  },
  {
    id: 'essay_school',
    title: 'Em hãy tả lại ngôi trường thân yêu đã gắn bó với em suốt những năm tháng học trò.',
    keywords: ['mái trường', 'thầy cô', 'bạn bè', 'sân trường', 'hàng cây', 'tiếng trống', 'phòng học', 'kỷ niệm', 'gắn bó', 'biết ơn'],
    pointPerKeyword: 1,
    maxScore: 10
  },
  {
    id: 'essay_teacher',
    title: 'Em hãy viết một đoạn văn bày tỏ lòng biết ơn đối với thầy cô giáo cũ.',
    keywords: ['thầy cô', 'dạy dỗ', 'tận tụy', 'tri thức', 'biết ơn', 'kính trọng', 'tương lai', 'chăm sóc', 'nhớ ơn', 'tấm lòng'],
    pointPerKeyword: 1,
    maxScore: 10
  }
];

// ==========================================
// 3. CÁC HÀM XỬ LÝ ĐỀ & CHẤM ĐIỂM
// ==========================================

// Tạo đề trắc nghiệm ngẫu nhiên theo lớp (lấy 20 câu, luôn có câu fixed)
export function generateQuizExam(grade, subjectKey) {
  const subject = getQuizBank(grade)[subjectKey];
  const validation = validateQuizBank(grade, subjectKey);
  if (!subject) return null;
  if (!validation.valid) {
    return { subjectName: subject.subjectName, pointPerQuestion: 0.5, questions: [], error: validation.error };
  }

  const fixedQ = subject.questions.find((q) => q.fixed === true);
  const poolQ = subject.questions.filter((q) => q.fixed !== true);
  const shuffled = [...poolQ];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  // Luôn lấy câu bắt buộc + 19 câu ngẫu nhiên, tổng cộng đúng 20 câu.
  const finalQuestions = [fixedQ, ...shuffled.slice(0, QUIZ_EXAM_SIZE - 1)];
  for (let i = finalQuestions.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [finalQuestions[i], finalQuestions[j]] = [finalQuestions[j], finalQuestions[i]];
  }

  return {
    subjectName: subject.subjectName,
    pointPerQuestion: 0.5,
    questions: finalQuestions,
    bankCount: subject.questions.length
  };
}

// Chấm điểm trắc nghiệm
export function gradeQuizExam(questions, userAnswers, pointPerQuestion = 0.5) {
  let correctCount = 0;
  (Array.isArray(questions) ? questions : []).forEach((q, idx) => {
    if (userAnswers && userAnswers[idx] === q.answer) {
      correctCount++;
    }
  });
  const score = Math.min(10, correctCount * 0.5);
  return { correctCount, total: questions.length, score };
}

// Random đề văn
export function generateEssayExam() {
  const idx = Math.floor(Math.random() * ESSAY_BANK.length);
  return ESSAY_BANK[idx];
}

// Chấm điểm bài văn dựa trên từ khóa
export function gradeEssayExam(essayTopic, userText) {
  if (!userText || typeof userText !== 'string') {
    return { score: 0, matchedKeywords: [], missedKeywords: essayTopic.keywords };
  }
  const textLower = userText.toLocaleLowerCase('vi-VN').normalize('NFC').replace(/\s+/g, ' ').trim();
  const matchedKeywords = [];
  const missedKeywords = [];

  essayTopic.keywords.forEach(kw => {
    const normalizedKeyword = String(kw).toLocaleLowerCase('vi-VN').normalize('NFC').replace(/\s+/g, ' ').trim();
    if (normalizedKeyword && textLower.includes(normalizedKeyword)) {
      matchedKeywords.push(kw);
    } else {
      missedKeywords.push(kw);
    }
  });

  const rawScore = matchedKeywords.length * (essayTopic.pointPerKeyword || 1);
  const score = Math.min(essayTopic.maxScore || 10, rawScore);
  return { score, matchedKeywords, missedKeywords };
}

// ==========================================
// 4. BÀI THI CUỐI KỲ / GIỮA KÌ CHUẨN THPT (3 TRANG: TOÁN · NGỮ VĂN · TIẾNG ANH)
// ==========================================
export const MIDTERM_MATH_COUNT = 20;
export const MIDTERM_ENGLISH_COUNT = 20;

export const MIDTERM_ENGLISH_READING = {
  10: {
    title: 'Read the following passage and mark the letter A, B, C, or D to indicate the correct answer to each of the questions.',
    passage:
      'Artificial intelligence (AI) tools are becoming popular study assistants for high school students. When used wisely, they can explain difficult math concepts, suggest vocabulary, and help learners organize outlines for essays. However, educators warn that relying completely on AI to do homework prevents students from developing independent thinking.\n\n' +
      'Furthermore, AI chatbots sometimes produce fluent sentences that contain inaccurate facts or fake references. Therefore, students should always try solving problems on their own first, use AI only for step-by-step hints, and verify any information against textbooks or teacher notes before submitting their work.',
    questions: [
      { id: 'r10_1', q: 'What is the passage mainly about?', options: ['Why schools should ban all AI chatbots', 'How students can use AI responsibly as a study assistant', 'The history of computer programming in high schools', 'Why textbooks are no longer needed for teenagers'], answer: 1 },
      { id: 'r10_2', q: 'According to the passage, what happens if students rely completely on AI to do homework?', options: ['They finish exams faster without making errors', 'They fail to develop independent thinking', 'Their teachers give them bonus points', 'They automatically remember all math formulas'], answer: 1 },
      { id: 'r10_3', q: 'The word "they" in paragraph 1 refers to ___.', options: ['high school students', 'educators', 'AI tools', 'difficult math concepts'], answer: 2 },
      { id: 'r10_4', q: 'Which of the following is recommended in paragraph 2?', options: ['Copy AI outputs immediately to save time', 'Trust AI responses whenever they sound fluent', 'Avoid checking notes from teachers', 'Verify AI information against textbooks before submitting'], answer: 3 },
    ],
  },
  11: {
    title: 'Read the following passage and mark the letter A, B, C, or D to indicate the correct answer to each of the questions.',
    passage:
      'In recent years, digital technology has played an important role in preserving cultural heritage sites around Vietnam. Using 3D scanning and virtual reality, researchers can record every detail of ancient temples, imperial palaces, and traditional artworks before natural weather damages them.\n\n' +
      'Young people also contribute by sharing verified historical stories on school websites and social media. While digital tours make heritage more accessible to tourists worldwide, experts remind communities that protecting real monuments from pollution and careless behavior remains the top priority.',
    questions: [
      { id: 'r11_1', q: 'What is the main idea of the passage?', options: ['Digital technology helps preserve and promote cultural heritage', 'Virtual reality will soon replace all real historical sites', 'Young people are no longer interested in traditional art', 'Ancient temples cannot survive in modern cities'], answer: 0 },
      { id: 'r11_2', q: 'How do researchers record details of ancient monuments according to paragraph 1?', options: ['By rebuilding temples with plastic materials', 'By using 3D scanning and virtual reality', 'By closing heritage sites to all visitors', 'By moving artworks out of Vietnam'], answer: 1 },
      { id: 'r11_3', q: 'The word "them" in paragraph 1 refers to ___.', options: ['researchers', 'recent years', 'heritage sites and artworks', 'digital tours'], answer: 2 },
      { id: 'r11_4', q: 'According to experts in paragraph 2, what remains the top priority?', options: ['Replacing real monuments with online photos', 'Posting unverified rumors on social media', 'Protecting real monuments from pollution and careless behavior', 'Limiting school websites to local news only'], answer: 2 },
    ],
  },
  12: {
    title: 'Read the following passage and mark the letter A, B, C, or D to indicate the correct answer to each of the questions.',
    passage:
      'As automation and artificial intelligence reshape the modern workplace, lifelong learning has become essential for every young citizen. A university degree or high school diploma is only the starting point rather than the end of education. Workers who regularly update their digital skills and critical thinking are far better prepared for career changes.\n\n' +
      'At the same time, green jobs in renewable energy and environmental protection are growing rapidly. Combining strong subject knowledge with ethical responsibility allows graduates not only to succeed professionally, but also to protect personal data privacy and build a sustainable society.',
    questions: [
      { id: 'r12_1', q: 'Which title best summarizes the passage?', options: ['The End of High School Diplomas', 'Lifelong Learning and Ethical Skills in a Changing World', 'Why Automation Eliminates All Green Jobs', 'How to Avoid Learning New Technologies'], answer: 1 },
      { id: 'r12_2', q: 'According to paragraph 1, who is better prepared for career changes?', options: ['People who stop studying after graduation', 'Workers who regularly update digital skills and critical thinking', 'Employees who refuse to use technology', 'Graduates who rely only on memorized facts'], answer: 1 },
      { id: 'r12_3', q: 'The word "essential" in paragraph 1 is closest in meaning to ___.', options: ['unnecessary', 'temporary', 'vital', 'harmful'], answer: 2 },
      { id: 'r12_4', q: 'What does paragraph 2 suggest about combining knowledge with ethical responsibility?', options: ['It helps graduates succeed and protect data privacy', 'It slows down the growth of renewable energy', 'It makes personal data easier to leak online', 'It is only useful for computer programmers'], answer: 0 },
    ],
  },
};

function shuffleList(arr) {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

const isPhoneticsQ = (q) => /pronunciation|primary stress/i.test(q.q);
const isWritingStyleQ = (q) => /Arrange the|Find the mistake|Rewrite|Combine the sentences|closest in meaning/i.test(q.q);

export function getEssayById(id) {
  return ESSAY_BANK.find((e) => e.id === id) || ESSAY_BANK[0];
}

export function pickMidtermEssay(excludeId = null) {
  const pool = excludeId && ESSAY_BANK.length > 1
    ? ESSAY_BANK.filter((e) => e.id !== excludeId)
    : ESSAY_BANK;
  return pool[Math.floor(Math.random() * pool.length)] || ESSAY_BANK[0];
}

// Tạo danh sách câu hỏi giữa kì / cuối kỳ chuẩn THPT: 20 Toán (2 phần) + 20 Tiếng Anh (4 phần).
export function generateMidtermItems(grade) {
  const g = normalizeGrade(grade);
  const bank = getQuizBank(g);
  const items = [];

  // --- TRANG 1: MÔN TOÁN (12 câu Nhận biết/Thông hiểu + 8 câu Vận dụng THPT) ---
  const mathAll = bank.math.questions;
  const mathFixed = mathAll.filter((q) => q.fixed === true);
  const mathEasyMed = shuffleList(mathAll.filter((q) => !q.fixed && (q.level === 'easy' || q.level === 'medium' || (!q.level && Number(q.id.split('_')[1]) <= 26))));
  const mathAdv = shuffleList(mathAll.filter((q) => !q.fixed && (q.level === 'advanced' || q.level === 'hard' || (!q.level && Number(q.id.split('_')[1]) > 26))));

  const part1Math = [...mathFixed, ...mathEasyMed.slice(0, 12 - mathFixed.length)];
  const usedMathIds = new Set(part1Math.map((q) => q.id));
  const part2Math = mathAdv.filter((q) => !usedMathIds.has(q.id)).slice(0, 8);
  part2Math.forEach((q) => usedMathIds.add(q.id));
  if (part1Math.length + part2Math.length < MIDTERM_MATH_COUNT) {
    const restMath = shuffleList(mathAll.filter((q) => !usedMathIds.has(q.id)));
    for (const q of restMath) {
      if (part1Math.length < 12) part1Math.push(q);
      else if (part1Math.length + part2Math.length < MIDTERM_MATH_COUNT) part2Math.push(q);
      else break;
    }
  }
  part1Math.forEach((q) => items.push({ s: 'math', id: q.id, part: 'math_1' }));
  part2Math.forEach((q) => items.push({ s: 'math', id: q.id, part: 'math_2' }));

  // --- TRANG 3: MÔN TIẾNG ANH (2 Phát âm/Trọng âm + 10 Ngữ pháp/Từ vựng + 4 Sắp xếp/Viết lại câu + 4 Đọc hiểu) ---
  const enAll = bank.english.questions;
  const enFixed = enAll.filter((q) => q.fixed === true);
  const enPhonetics = shuffleList(enAll.filter((q) => !q.fixed && isPhoneticsQ(q))).slice(0, 2);
  const enWriting = shuffleList(enAll.filter((q) => !q.fixed && isWritingStyleQ(q))).slice(0, 4);
  const usedEnIds = new Set([...enFixed, ...enPhonetics, ...enWriting].map((q) => q.id));
  const enGrammarPool = shuffleList(enAll.filter((q) => !usedEnIds.has(q.id) && !isPhoneticsQ(q) && !isWritingStyleQ(q)));
  const enGrammar = [...enFixed, ...enGrammarPool.slice(0, 10 - enFixed.length)];
  enGrammar.forEach((q) => usedEnIds.add(q.id));

  while (enPhonetics.length + enGrammar.length + enWriting.length < 16) {
    const next = enAll.find((q) => !usedEnIds.has(q.id));
    if (!next) break;
    usedEnIds.add(next.id);
    enGrammar.push(next);
  }

  enPhonetics.forEach((q) => items.push({ s: 'english', id: q.id, part: 'en_phonetics' }));
  enGrammar.forEach((q) => items.push({ s: 'english', id: q.id, part: 'en_grammar' }));
  enWriting.forEach((q) => items.push({ s: 'english', id: q.id, part: 'en_writing' }));

  const reading = MIDTERM_ENGLISH_READING[g] || MIDTERM_ENGLISH_READING[10];
  reading.questions.forEach((q) => items.push({ s: 'english', id: q.id, part: 'en_reading' }));

  return items;
}

// Dựng lại danh sách câu hỏi đầy đủ từ id đã lưu
export function buildMidtermQuestions(grade, items) {
  const g = normalizeGrade(grade);
  const bank = getQuizBank(g);
  const reading = MIDTERM_ENGLISH_READING[g] || MIDTERM_ENGLISH_READING[10];
  const readingMap = new Map(reading.questions.map((q) => [q.id, q]));

  return (Array.isArray(items) ? items : [])
    .map(({ s, id, part }) => {
      if (s === 'english' && readingMap.has(id)) {
        const rq = readingMap.get(id);
        return {
          ...rq,
          subject: 'english',
          part: part || 'en_reading',
          passageTitle: reading.title,
          passage: reading.passage,
        };
      }
      const q = (bank[s] ? bank[s].questions : []).find((x) => x.id === id);
      if (!q) return null;
      return { ...q, subject: s, part: part || (s === 'math' ? 'math_1' : 'en_grammar') };
    })
    .filter(Boolean);
}

// Chấm bài giữa kì / cuối kỳ 3 môn chuẩn THPT: Toán (thang 10), Ngữ văn tự luận (thang 10), Tiếng Anh (thang 10)
export function gradeMidterm(questions, answers, essayTopic = null, essayText = '') {
  const mathItems = [];
  const englishItems = [];
  (Array.isArray(questions) ? questions : []).forEach((q, i) => {
    if (q.subject === 'english') englishItems.push({ q, i });
    else mathItems.push({ q, i });
  });

  const mathCorrect = mathItems.filter(({ q, i }) => answers && answers[i] === q.answer).length;
  const englishCorrect = englishItems.filter(({ q, i }) => answers && answers[i] === q.answer).length;
  const mathScore = mathItems.length ? Math.round(((mathCorrect * 10) / mathItems.length) * 100) / 100 : 0;
  const englishScore = englishItems.length ? Math.round(((englishCorrect * 10) / englishItems.length) * 100) / 100 : 0;

  if (!essayTopic || typeof essayTopic !== 'object') {
    const total = mathItems.length + englishItems.length;
    const correct = mathCorrect + englishCorrect;
    const score = total ? Math.round(((correct * 10) / total) * 100) / 100 : 0;
    return { correct, total, score, math: { correct: mathCorrect, total: mathItems.length, score: mathScore }, english: { correct: englishCorrect, total: englishItems.length, score: englishScore }, essay: null };
  }

  const essayRes = gradeEssayExam(essayTopic, essayText);
  const avg = Math.round(((mathScore + essayRes.score + englishScore) / 3) * 100) / 100;
  return {
    correct: mathCorrect + englishCorrect,
    total: mathItems.length + englishItems.length,
    score: Math.min(10, avg),
    math: { correct: mathCorrect, total: mathItems.length, score: mathScore },
    essay: essayRes,
    english: { correct: englishCorrect, total: englishItems.length, score: englishScore },
  };
}

