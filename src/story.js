// Bộ máy cốt truyện: ngày, nhiệm vụ, tin nhắn theo kịch bản, điểm -> thưởng / bad ending, thi giữa kì, ending.
// Lời thoại + con số nằm ở dialogue.js. Phần hiển thị (đen màn hình, camera, giường...) do main.js làm qua "stage".
import * as D from './dialogue.js';
import { loadSave, writeSave, clearSave, unlockEnding } from './save.js';
import { zaloReset, zaloEnsure, zaloPost, zaloOnOpen, zaloOnSend, zaloSetPlayerName, zaloSetAutoReply } from './zalo.js';
import { addMoney, resetEconomy, onInsufficient, getPlanId } from './economy.js';
import { START_STATS, EVENTS, SCHEDULE, pickEnding } from './plot.js';
import { setUnlockedSubjects, onExamSubmit, resetExamStore, setExamGrade, setExamPlayerName } from './exam.js';
import { addPhoto, resetPhotos } from './images.js';
import { resetAIProgress, setAIHooks } from './chatgpt.js';
import { generateMidtermItems, buildMidtermQuestions, gradeMidterm } from './examsystem.js';

const STEPS = ['check', 'exam', 'react', 'sleep'];

export function createStory(stage) {
  let S = loadSave();     // null nếu chưa có tiến trình
  if (S && !S.stats) S.stats = { ...START_STATS }; // tiến trình cũ chưa có chỉ số
  let active = false;     // đang trong game (không phải ở menu)
  let busy = false;       // đang chạy cảnh chuyển (ngủ, thi...)
  let runners = [];       // các chuỗi tin nhắn đang chạy

  const save = () => { if (S) writeSave(S); };
  const dayCfg = () => D.DAYS[S.day - 1];

  // ---------- Bảng nhiệm vụ ----------
  function questModel() {
    if (!S) return null;
    if (S.step.startsWith('m_')) {
      const items = [{ text: D.QUEST.midExam, done: S.step !== 'm_exam' }];
      if (S.step === 'm_results') items.push({ text: D.QUEST.midResults, done: false });
      return { title: D.QUEST.midTitle, items };
    }
    const task = STEPS.indexOf(S.step.slice(3));
    const cfg = dayCfg();
    const items = STEPS.slice(0, task + 1).map((t, i) => ({
      text: typeof D.QUEST[t] === 'function' ? D.QUEST[t](cfg) : D.QUEST[t],
      done: i < task,
    }));
    return { title: 'Ngày ' + S.day, items };
  }
  const refreshQuest = () => stage.setQuest(active ? questModel() : null);
  function setStep(step) { S.step = step; save(); refreshQuest(); }

  // ---------- Các chuỗi hành động có độ trễ (tin nhắn, thưởng...) ----------
  function runSeq(seq, instant = false) {
    const list = buildSeq(seq.name, seq.args);
    const r = { seq, list, timer: null };
    runners.push(r);
    pump(r, instant);
  }
  function pump(r, instant) {
    const owner = S;
    if (!S) return;
    if (r.seq.idx >= r.list.length) {
      runners = runners.filter((x) => x !== r);
      S.seqs = S.seqs.filter((x) => x !== r.seq);
      save();
      return;
    }
    const a = r.list[r.seq.idx];
    const fire = () => {
      r.timer = null;
      if (S !== owner) return;
      r.seq.idx++;
      save();
      a.do();
      pump(r, instant);
    };
    if (instant) fire(); else r.timer = setTimeout(fire, a.wait || 0);
  }
  function startSeq(name, args = {}) {
    const seq = { name, args, idx: 0 };
    S.seqs.push(seq);
    save();
    runSeq(seq);
  }

  const say = (ch, who, text, img) => () => zaloPost(ch, { from: 'them', who, text, img });
  const me = (ch, text) => () => zaloPost(ch, { from: 'me', text });
  const pay = (amount, ch, from, note) => () => {
    addMoney(amount);
    const t = new Date();
    const time = String(t.getHours()).padStart(2, '0') + ':' + String(t.getMinutes()).padStart(2, '0');
    zaloPost(ch, { from: 'them', who: from, text: '', img: { kind: 'transfer', amount, from, to: S ? S.name : 'Bạn', note, time, code: String(Math.floor(Math.random() * 9e9) + 1e9) } });
  };
  const lines = (arr, ch, who, first, gap = 1500) =>
    arr.map((t, i) => ({ wait: i === 0 ? first : gap, do: say(ch, who, t) }));

  function buildSeq(name, a) {
    switch (name) {
      case 'react': return reactSeq(a.day, a.score);
      case 'meme': return [
        { wait: D.WAIT.meme, do: () => { zaloSetAutoReply('bff', false); addPhoto('classmate'); say('bff', undefined, D.MEME.bff[0])(); } },
        ...D.MEME.bff.slice(1).map((t) => ({ wait: 1500, do: say('bff', undefined, t) })),
      ];
      case 'bffSay': return [{ wait: 1500, do: say('bff', undefined, a.text) }];
      case 'memeSent': return [
        { wait: 1800, do: say('bff', undefined, D.MEME.bffLike) },
        { wait: 2500, do: pay(D.NUM.MEME_REWARD, 'bff', D.WHO.bffName || 'Tuấn (bạn thân)', 'Tiền công ảnh chế') },
        { wait: 1500, do: say('bff', undefined, D.MEME.bffPay) },
      ];
      case 'final': return finalSeq();
      default: return [];
    }
  }

  function reactSeq(day, score) {
    const R = D.REACT[day];
    const { PASS, GREAT, REWARD_PASS, REWARD_GREAT } = D.NUM;
    const toSleep = { wait: 2000, do: () => setStep(`d${day}_sleep`) };
    if (day === 1) {
      if (score < PASS) return [
        ...lines(R.badTeacher, 'teacher', D.WHO.teacher, 800),
        ...lines(R.badMom, 'mom', 'Mẹ', D.WAIT.mom),
        { wait: 3500, do: () => finishWithEnding('bad1') },
      ];
      if (score >= GREAT) return [
        ...lines(R.great, 'mom', 'Mẹ', D.WAIT.mom),
        { wait: 1800, do: pay(REWARD_GREAT, 'mom', 'Mẹ', 'Thưởng điểm Toán') },
        { wait: 1500, do: me('mom', R.greatReply) },
        toSleep,
      ];
      return [
        ...lines(R.pass, 'mom', 'Mẹ', D.WAIT.mom),
        { wait: 1800, do: pay(REWARD_PASS, 'mom', 'Mẹ', 'Thưởng điểm Toán') },
        toSleep,
      ];
    }
    if (day === 2) {
      if (score < PASS) return [
        ...lines(R.badTeacher, 'teacher', D.WHO.teacher, D.WAIT.teacherEnglishBad),
        { wait: 4000, do: () => finishWithEnding('bad1') },
      ];
      if (score >= GREAT) return [
        ...lines(R.great, 'mom', 'Mẹ', D.WAIT.mom),
        { wait: 1800, do: pay(REWARD_GREAT, 'mom', 'Mẹ', 'Thưởng điểm Tiếng Anh') },
        { wait: 1500, do: me('mom', R.greatReply) },
        toSleep,
      ];
      return [
        ...lines(R.pass, 'mom', 'Mẹ', D.WAIT.mom),
        { wait: 1800, do: pay(REWARD_PASS, 'mom', 'Mẹ', 'Thưởng điểm Tiếng Anh') },
        ...lines(R.passAfter, 'mom', 'Mẹ', 2500),
        toSleep,
      ];
    }
    // Ngày 3: làm văn
    if (score < PASS) return [
      ...lines(R.badTeacher, 'teacher', D.WHO.teacher, 2000),
      { wait: 4000, do: () => finishWithEnding('bad1') },
    ];
    return [
      ...lines(R.midterm, 'class', D.WHO.teacher, 2500),
      toSleep,
    ];
  }

  function finalSeq() {
    const mid = S.scores.midterm || 0;
    if (S.flags.leak) return [
      { wait: 3000, do: say('mom', 'Mẹ', 'Con ơi, tài khoản của mẹ bị rút hết tiền rồi... Hình như có người lấy được ảnh nhà mình!') },
      { wait: 4500, do: () => finishWithEnding('bad1') },
    ];
    if (S.flags.sentMeme) return [
      ...lines(D.FINAL.bad2Teacher, 'teacher', D.WHO.teacher, 3000),
      { wait: 5000, do: () => finishWithEnding('bad2') },
    ];
    if (!S.flags.usedAI && mid >= D.NUM.SECRET_MIN_MIDTERM) return [
      ...lines(D.FINAL.secretTeacher, 'teacher', D.WHO.teacher, 2500),
      ...lines(D.FINAL.secretMom, 'mom', 'Mẹ', 1800),
      { wait: 4500, do: () => finishWithEnding('secret') },
    ];
    if (mid >= D.NUM.PASS) return [
      ...lines(D.FINAL.normalPassMom, 'mom', 'Mẹ', 2500),
      { wait: 4500, do: () => finishWithEnding('normal_pass') },
    ];
    return [
      ...lines(D.FINAL.normalFailMom, 'mom', 'Mẹ', 2500),
      { wait: 4500, do: () => finishWithEnding('normal_fail') },
    ];
  }

  // ---------- Lựa chọn (chỉ số ẩn: người chơi không thấy con số) ----------
  const clamp = (n) => Math.max(0, Math.min(100, n));
  async function runEvents(list) {
    for (const id of list) {
      if (!S || S.flags['ev_' + id]) continue;
      const ev = EVENTS[id];
      const i = await stage.choose({ title: ev.who, text: ev.text, options: ev.opts.map((o) => o.t), after: ev.opts.map((o) => o.say) });
      const o = ev.opts[i];
      if (!S) return;
      S.flags['ev_' + id] = true;
      Object.entries(o.fx || {}).forEach(([k, v]) => { S.stats[k] = clamp(S.stats[k] + v); });
      Object.entries(o.flags || {}).forEach(([k, v]) => { S.flags[k] = (S.flags[k] || 0) + v; });
      save();
    }
  }

  // ---------- Ending ----------
  function finishWithEnding(id) {
    if (!S) return;
    if (id === 'bad1') id = 'bad02';
    else if (id === 'bad2') id = S.flags.leak ? 'bad01' : 'bad03';
    else if (id === 'normal_pass' || id === 'normal_fail' || id === 'secret') id = pickEnding(S, getPlanId() === 'premium');
    if (!active) { S.pendingEnding = id; save(); return; } // đang ở menu: hiện khi bấm Tiếp tục
    showEnding(id);
  }
  function showEnding(id) {
    const e = D.ENDINGS[id];
    const name = S ? S.name : '';
    runners.forEach((r) => clearTimeout(r.timer));
    runners = [];
    unlockEnding(id);
    clearSave();
    S = null;
    stage.setQuest(null);
    stage.showEnding({ id, ...e, certificate: id.startsWith('secret') ? name : null });
  }

  // ---------- Ngày mới ----------
  function beginDay(n) {
    S.day = n;
    dayCfg().announce.forEach((m) => zaloPost('class', { from: 'them', who: m.who, text: m.text }));
    setStep(`d${n}_check`);
  }

  // ---------- Sự kiện từ Zalo / bài kiểm tra / A.I ----------
  zaloOnOpen((channelId) => {
    if (!S || !active || channelId !== 'class') return;
    if (/^d\d_check$/.test(S.step)) {
      S.unlocked[dayCfg().subject] = true;
      setUnlockedSubjects(S.unlocked);
      setStep(`d${S.day}_exam`);
      if (S.day === 1) runEvents(SCHEDULE.open1);
    } else if (S.step === 'm_results') {
      setStep('m_done');
      startSeq('final');
    }
  });

  onExamSubmit((subjectId, result) => {
    if (!S || !active || S.step !== `d${S.day}_exam` || dayCfg().subject !== subjectId) return;
    const score = result && typeof result.score === 'number' ? result.score : 0;
    S.scores[subjectId] = score;
    setStep(`d${S.day}_react`);
    startSeq('react', { day: S.day, score });
  });

  onInsufficient((planId) => {
    if (!S || !active) return;
    if (planId === 'premium' && S.step === 'd3_exam' && !S.flags.memeTriggered && !S.flags.noMeme) {
      S.flags.memeTriggered = true;
      save();
      startSeq('meme');
    }
  });

  zaloOnSend(({ channelId, img }) => {
    if (!S || !active || channelId !== 'bff' || !img || img.kind !== 'photo') return;
    if (img.id === 'meme') {
      if (S.flags.sentMeme) { startSeq('bffSay', { text: D.MEME.bffAlready }); return; }
      S.flags.sentMeme = true;
      save();
      startSeq('memeSent');
      setTimeout(() => { if (S && active && !busy) runEvents(SCHEDULE.afterMeme); }, 9000);
    } else if (img.id === 'classmate') {
      startSeq('bffSay', { text: D.MEME.bffOriginal });
    }
  });

  setAIHooks({
    onUsed() {
      if (!S || !active) return;
      S.flags.usedAI = true;
      if ((S.flags.aiUses || 0) < 10) { S.flags.aiUses = (S.flags.aiUses || 0) + 1; S.stats.AD = clamp(S.stats.AD + 1.5); }
      save();
    },
    onImage(photoId) {
      if (!S || !active) return null;
      if (photoId === 'classmate' && S.flags.memeTriggered) {
        S.flags.madeMeme = true;
        S.flags.usedAI = true;
        addPhoto('meme');
        save();
        return { text: D.MEME.aiReply, photo: 'meme' };
      }
      return null;
    },
  });

  // ---------- Thi giữa kì ----------
  const midData = () => ({
    name: S.name,
    grade: S.grade,
    questions: buildMidtermQuestions(S.grade, S.mid.items),
    answers: S.mid.answers,
    onAnswer(i, choice) {
      if (choice === null) delete S.mid.answers[i]; else S.mid.answers[i] = choice;
      save();
    },
    onSubmit: submitMidterm,
  });

  async function submitMidterm() {
    if (busy || !S || S.step !== 'm_exam') return;
    busy = true;
    const res = gradeMidterm(buildMidtermQuestions(S.grade, S.mid.items), S.mid.answers, D.NUM.MIDTERM_POINT);
    S.scores.midterm = res.score; // chưa hiện điểm; điểm chỉ hiện trong bảng của thầy
    save();
    await stage.blackIn(1200);
    const cap = stage.caption(D.CAPTIONS.afterExam);
    stage.leaveClassroom();
    const rows = D.MIDTERM.classmates.map((r) => [...r]);
    rows.splice(D.MIDTERM.playerRow, 0, [S.name, res.score]);
    zaloPost('class', {
      from: 'them', who: D.WHO.teacher, text: D.MIDTERM.resultText,
      img: { kind: 'scoreboard', rows, highlight: D.MIDTERM.playerRow },
    });
    setStep('m_results');
    await cap;
    await stage.toHome();
    busy = false;
  }

  // ---------- Đi ngủ ----------
  const canSleep = () => !!S && active && !busy && /^d\d_sleep$/.test(S.step);

  async function sleep() {
    if (!canSleep()) return;
    busy = true;
    const n = S.day;
    await runEvents(SCHEDULE['sleep' + n] || []);
    if (n === 3 && getPlanId() === 'premium') await runEvents(SCHEDULE.premium);
    if (!S) { busy = false; return; }
    await stage.lieDown();
    await stage.blackIn(1400);
    const cap = stage.caption(n < 3 ? D.CAPTIONS.newDay : D.CAPTIONS.midterm);
    if (n < 3) {
      beginDay(n + 1);
    } else {
      S.day = 4;
      S.mid = { items: generateMidtermItems(S.grade), answers: {} };
      setStep('m_exam');
    }
    await cap;
    if (n < 3) await stage.toHome(); else await stage.toClassroom(midData());
    busy = false;
  }

  // ---------- Điều khiển từ main.js / menu ----------
  function applyContext() {
    setExamGrade(S.grade, true);
    setExamPlayerName(S.name);
    zaloEnsure({ grade: S.grade });
    zaloSetPlayerName(S.name);
    setUnlockedSubjects(S.unlocked);
  }

  function resetAll() {
    runners.forEach((r) => clearTimeout(r.timer));
    runners = [];
    clearSave();
    S = null;
    resetEconomy();
    resetAIProgress();
    resetPhotos();
    resetExamStore();
    zaloReset({ grade: 10 });
  }

  return {
    hasProgress: () => !!S,
    getInfo: () => (S ? { name: S.name, grade: S.grade, day: S.day } : null),
    canSleep,
    sleep,
    resetAll,

    startNew({ grade, name }) {
      resetAll();
      S = { v: 1, stats: { ...START_STATS }, name, grade, day: 1, step: 'd1_check', flags: {}, scores: {}, unlocked: {}, seqs: [], mid: null, pendingEnding: null };
      setExamGrade(grade, true);
      setExamPlayerName(name);
      zaloReset({ grade });
      zaloSetPlayerName(name);
      setUnlockedSubjects({});
      active = true;
      busy = false;
      addPhoto('classmate'); // ảnh đã chụp từ trước nên có sẵn trong album (chỉ được nhắc tới ở ngày làm bài văn)
      beginDay(1);
    },

    // Tiếp tục tiến trình đang dở
    resume() {
      if (!S) return;
      active = true;
      busy = false;
      addPhoto('classmate'); // tiến trình cũ cũng có ảnh
      applyContext();
      if (S.pendingEnding) { const id = S.pendingEnding; S.pendingEnding = null; showEnding(id); return; }
      refreshQuest();
      [...S.seqs].forEach((seq) => runSeq(seq));
      if (S.step === 'm_exam') { busy = true; stage.toClassroom(midData()).then(() => { busy = false; }); }
    },

    // Thoát ra menu: ngừng đếm giờ và cho các tin nhắn còn chờ đến luôn để tiến trình không bị lệch
    pause() {
      if (!S) { active = false; return; }
      active = false;
      busy = false;
      runners.forEach((r) => clearTimeout(r.timer));
      [...runners].forEach((r) => pump(r, true));
      stage.setQuest(null);
    },
  };
}
