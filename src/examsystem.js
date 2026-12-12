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
// 4. BÀI THI GIỮA KÌ (làm trên giấy ở lớp): 40 câu Toán + 40 câu Tiếng Anh = 80 câu
// ==========================================
export const MIDTERM_PER_SUBJECT = 40;

// Chọn đề: mỗi môn lấy câu bắt buộc (fixed) + 39 câu ngẫu nhiên từ ngân hàng của lớp.
// Trả về danh sách { s: 'math' | 'english', id } (chỉ lưu id để lưu tiến trình nhẹ).
export function generateMidtermItems(grade) {
  const items = [];
  ['math', 'english'].forEach((s) => {
    const subject = getQuizBank(grade)[s];
    const fixedQ = subject.questions.filter((q) => q.fixed === true);
    const pool = subject.questions.filter((q) => q.fixed !== true);
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    const picked = [...fixedQ, ...pool.slice(0, MIDTERM_PER_SUBJECT - fixedQ.length)];
    for (let i = picked.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [picked[i], picked[j]] = [picked[j], picked[i]];
    }
    picked.forEach((q) => items.push({ s, id: q.id }));
  });
  return items;
}

// Dựng lại danh sách câu hỏi đầy đủ từ id đã lưu
export function buildMidtermQuestions(grade, items) {
  const bank = getQuizBank(grade);
  return items
    .map(({ s, id }) => {
      const q = (bank[s] ? bank[s].questions : []).find((x) => x.id === id);
      return q ? { ...q, subject: s } : null;
    })
    .filter(Boolean);
}

// Chấm bài giữa kì: answers = { chỉ số câu: chỉ số đáp án }; mỗi câu đúng 0,125 điểm
export function gradeMidterm(questions, answers, pointPerQuestion = 0.125) {
  let correct = 0;
  questions.forEach((q, i) => { if (answers && answers[i] === q.answer) correct++; });
  return { correct, total: questions.length, score: Math.min(10, Math.round(correct * pointPerQuestion * 1000) / 1000) };
}
