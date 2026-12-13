// Bộ máy cốt truyện KINETIC MIND:
// Prologue (Nhà -> Sân trường -> Lớp 10Ax) + Chương 1..4, tương tác nhân vật riêng,
// hệ thống ngày/đêm, sự kiện đi học trễ, website & cuộc thi AI là triệu phú, 12 Ending.
import * as D from './dialogue.js';
import { loadSave, writeSave, clearSave, unlockEnding } from './save.js';
import { zaloReset, zaloEnsure, zaloPost, zaloOnOpen, zaloOnSend, zaloSetPlayerName, zaloSetAutoReply } from './zalo.js';
import { addMoney, resetEconomy, onInsufficient, getPlanId } from './economy.js';
import { START_STATS, EVENTS, SCHEDULE, getTeacherCheckEventId, avgScore, pickEnding, buildJourneySummary } from './plot.js';
import { setUnlockedSubjects, onExamSubmit, resetExamStore, setExamGrade, setExamPlayerName, getExamState } from './exam.js';
import { addPhoto, resetPhotos } from './images.js';
import { resetAIProgress, setAIHooks } from './chatgpt.js';
import { setWebsiteHooks } from './desktop.js';
import { generateMidtermItems, buildMidtermQuestions, gradeMidterm, getEssayById, pickMidtermEssay } from './examsystem.js';

const STEPS = ['check', 'exam', 'react', 'sleep'];
const TIME_LABEL = { morning: '☀️ Sáng', evening: '🌇 Chiều tối', night: '🌙 Ban đêm' };

export function createStory(stage) {
  let S = loadSave();
  if (S && !S.stats) S.stats = { ...START_STATS };
  if (S && !S.timeOfDay) S.timeOfDay = 'morning';
  if (S && !S.flags) S.flags = {};
  let active = false;
  let busy = false;
  let gateBriefing = false;
  let runners = [];

  const save = () => { if (S) writeSave(S); };
  const dayCfg = () => D.DAYS[Math.min(Math.max(1, S.day), D.DAYS.length) - 1];
  const clamp = (n) => Math.max(0, Math.min(100, n));
  const syncActors = () => { if (stage.syncActors) stage.syncActors(S, { gateBriefing }); };

  function setTimeOfDay(period) {
    if (!S) return;
    S.timeOfDay = period || 'morning';
    save();
    stage.setTimeOfDay(S.timeOfDay);
    if (stage.refreshBrowser) stage.refreshBrowser();
    refreshQuest();
    syncActors();
  }

  // ---------- Bảng nhiệm vụ ----------
  function questModel() {
    if (!S) return null;
    const tLabel = TIME_LABEL[S.timeOfDay] || TIME_LABEL.morning;
    const grade = S.grade || 10;

    if (S.step === 'p1_home') {
      return {
        title: `Mở đầu · Lớp ${grade}Ax · ${tLabel}`,
        items: [
          { text: 'Nói chuyện với Mẹ (nhà bếp) & Bố (phòng khách)', done: !!(S.flags.ev_proMom && S.flags.ev_proDad) },
          { text: 'Ra cổng sân nhà đến Trường học', done: false },
        ],
      };
    }
    if (S.step === 'p1_school') {
      return {
        title: `Mở đầu · Trường học · ${tLabel}`,
        items: [
          { text: 'Gặp Tuấn ở sân trường', done: !!S.flags.ev_proTuan },
          { text: `Lên tầng 2 tòa B vào Lớp ${grade}Ax (phòng thứ 2 từ phải qua)`, done: false },
        ],
      };
    }
    if (S.step === 'p1_class') {
      return {
        title: `Mở đầu · Lớp ${grade}Ax · ${tLabel}`,
        items: [{ text: D.QUEST.proClass, done: false }],
      };
    }
    if (S.step === 'd2_class') {
      return {
        title: `Ngày 2 · Lớp ${grade}Ax · ${tLabel}`,
        items: [
          { text: D.QUEST.d2ClassTeacher, done: !!S.flags.ev_c1_teacherDone },
          { text: D.QUEST.d2ClassTuan, done: !!S.flags.ev_bffHelp },
        ],
      };
    }
    if (S.step === 'd3_contest') {
      return {
        title: `Ngày 3 · Lớp ${grade}Ax · ${tLabel}`,
        items: [
          { text: 'Tuyến phụ (không bắt buộc): Mở Trình duyệt Web đăng ký & thi "AI là triệu phú"', done: !!S.flags.milDone },
          { text: 'Hoặc ra cổng sân nhà tới Trường học (gặp Tuấn, Cô H & Bạn N)', done: false },
        ],
      };
    }
    if (S.step === 'd3_campus') {
      return {
        title: `Ngày 3 · Trường học · ${tLabel}`,
        items: [
          { text: D.QUEST.d3Friend, done: !!S.flags.ev_friend },
          { text: D.QUEST.d3Teacher, done: !!S.flags.ev_teacher },
          { text: D.QUEST.d3Mate, done: !!S.flags.ev_mate },
        ],
      };
    }
    if (S.step.startsWith('m_')) {
      const items = [{ text: D.QUEST.midExam, done: S.step !== 'm_exam' }];
      if (S.step === 'm_results') items.push({ text: D.QUEST.midResults, done: false });
      return { title: `${D.QUEST.midTitle} · ${tLabel}`, items };
    }

    const task = Math.max(0, STEPS.indexOf(S.step.slice(3)));
    const cfg = dayCfg();
    const items = STEPS.slice(0, task + 1).map((t, i) => ({
      text: typeof D.QUEST[t] === 'function' ? D.QUEST[t](cfg) : D.QUEST[t],
      done: i < task,
    }));
    if (S.day === 2 && !S.flags.ev_mom && task <= 3) {
      items.push({ text: 'Xuống nhà bếp nói chuyện với Mẹ (nếu rảnh)', done: false });
    }
    if (S.day === 3 && !S.flags.ev_momTalk && task <= 3) {
      items.push({ text: 'Nói chuyện với Mẹ về lịch học và kỳ thi', done: false });
    }
    return { title: `Ngày ${S.day} · Lớp ${grade}Ax · ${tLabel}`, items };
  }

  const refreshQuest = () => stage.setQuest(active ? questModel() : null);

  function setStep(step) {
    S.step = step;
    save();
    refreshQuest();
    if (stage.refreshBrowser) stage.refreshBrowser();
    syncActors();
  }

  // ---------- Chuỗi tin nhắn có độ trễ ----------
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
    zaloPost(ch, {
      from: 'them', who: from, text: '',
      img: { kind: 'transfer', amount, from, to: S ? S.name : 'Bạn', note, time, code: String(Math.floor(Math.random() * 9e9) + 1e9) },
    });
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
        { wait: 2500, do: pay(D.NUM.MEME_REWARD, 'bff', D.WHO.bffName, 'Tiền gửi ảnh chế') },
        { wait: 1500, do: say('bff', undefined, D.MEME.bffPay) },
      ];
      case 'final': return finalSeq();
      default: return [];
    }
  }

  function reactSeq(day, score) {
    const R = D.REACT[day];
    const { PASS, GREAT, REWARD_PASS, REWARD_GREAT } = D.NUM;
    const toSleep = {
      wait: 2000,
      do: () => {
        setTimeOfDay('night');
        setStep(`d${day}_sleep`);
      },
    };
    const sender = day === 1 ? D.WHO.teacher : day === 2 ? D.WHO.english : D.WHO.literature;

    if (day === 1) {
      if (score < PASS) return [
        ...lines(R.badTeacher, 'teacher', D.WHO.teacher, 800),
        ...lines(R.badMom, 'mom', 'Mẹ', D.WAIT.mom),
        toSleep,
      ];
      if (score >= GREAT) return [
        ...lines(R.great, 'mom', 'Mẹ', D.WAIT.mom),
        { wait: 1800, do: pay(REWARD_GREAT, 'mom', 'Mẹ', 'Thưởng điểm Toán đầu năm') },
        { wait: 1500, do: me('mom', R.greatReply) },
        toSleep,
      ];
      return [
        ...lines(R.pass, 'mom', 'Mẹ', D.WAIT.mom),
        { wait: 1800, do: pay(REWARD_PASS, 'mom', 'Mẹ', 'Thưởng điểm Toán đầu năm') },
        toSleep,
      ];
    }
    if (day === 2) {
      if (score < PASS) return [
        ...lines(R.badTeacher, 'teacher', sender, D.WAIT.teacherBad),
        ...lines(R.passAfter, 'mom', 'Mẹ', 2200),
        toSleep,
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
        ...lines(R.passAfter, 'mom', 'Mẹ', 2200),
        toSleep,
      ];
    }
    if (score < PASS) return [
      ...lines(R.badTeacher, 'teacher', sender, 2000),
      ...lines(R.midterm, 'class', D.WHO.teacher, 2400),
      toSleep,
    ];
    return [
      ...lines(R.midterm, 'class', D.WHO.teacher, 2400),
      toSleep,
    ];
  }

  function finalSeq() {
    const premium = getPlanId() === 'premium';
    const hasWebCert = !!(S.flags.webTrusted && S.flags.milDone);
    const endingId = pickEnding(S, premium, hasWebCert);
    const avg = avgScore(S);

    const wrapUp = {
      wait: 3600,
      do: async () => {
        if (!S || !active) { finishWithEnding(endingId); return; }
        await stage.exitLaptopToFloor();
        if (!S || !active) return;
        await stage.say(D.CUTSCENES.chapter4Close({ S, endingId, avg, grade: S.grade || 10 }));
        if (!S || !active) return;
        finishWithEnding(endingId);
      },
    };

    if (endingId === 'bad01') {
      return [
        ...lines(D.FINAL.badLeakMom, 'mom', 'Mẹ', 2200),
        wrapUp,
      ];
    }
    if (endingId === 'bad03' && S.flags.sentMeme) {
      return [
        ...lines(D.FINAL.badTrustTeacher, 'teacher', D.WHO.teacher, 2200),
        wrapUp,
      ];
    }
    if (endingId === 'secret01' || endingId === 'secret02') {
      return [
        ...lines(D.FINAL.secretTeacher, 'teacher', D.WHO.teacher, 2200),
        ...lines(D.FINAL.secretMom, 'mom', 'Mẹ', 1600),
        wrapUp,
      ];
    }
    if (endingId.startsWith('good') || endingId.startsWith('neutral')) {
      return [
        ...lines(D.FINAL.normalPassMom, 'mom', 'Mẹ', 2200),
        wrapUp,
      ];
    }
    return [
      ...lines(D.FINAL.normalFailMom, 'mom', 'Mẹ', 2200),
      wrapUp,
    ];
  }

  // ---------- Lựa chọn theo phong cách hộp thoại ----------
  async function runEvent(id, flagKey = 'ev_' + id) {
    if (!S || !active || S.flags[flagKey]) return false;
    const ev = EVENTS[id];
    if (!ev) return false;
    const i = await stage.choose({
      who: ev.voice,
      speaker: ev.who,
      role: ev.role,
      emotion: ev.emotion,
      text: ev.text,
      options: ev.opts.map((o) => o.t),
      after: ev.opts.map((o) => o.say),
    });
    const o = ev.opts[i];
    if (!S || !active || !o) return false;
    S.flags[flagKey] = true;
    S.flags['ev_' + id] = true;
    Object.entries(o.fx || {}).forEach(([k, v]) => {
      S.stats[k] = clamp((typeof S.stats[k] === 'number' ? S.stats[k] : 50) + v);
    });
    Object.entries(o.flags || {}).forEach(([k, v]) => { S.flags[k] = (S.flags[k] || 0) + v; });
    save();
    refreshQuest();
    syncActors();
    return true;
  }

  async function runEvents(list) {
    for (const id of list) {
      if (!S || !active) return;
      await runEvent(id);
    }
  }

  // ---------- Ending ----------
  function finishWithEnding(id) {
    if (!S) return;
    if (!active) { S.pendingEnding = id; save(); return; }
    showEnding(id);
  }
  function showEnding(id) {
    const e = D.ENDINGS[id] || D.ENDINGS.neutral01;
    const name = S ? S.name : '';
    const summary = buildJourneySummary(S, getPlanId() === 'premium');
    runners.forEach((r) => clearTimeout(r.timer));
    runners = [];
    unlockEnding(id);
    clearSave();
    S = null;
    stage.setQuest(null);
    stage.showEnding({ id, ...e, summary, certificate: id.startsWith('secret') ? name : null });
  }

  // ---------- Ngày mới ----------
  function beginDay(n) {
    S.day = n;
    dayCfg().announce.forEach((m) => zaloPost('class', { from: 'them', who: m.who, text: m.text }));
    setStep(`d${n}_check`);
  }

  // ---------- Tương tác trực tiếp với NPC tại Nhà / Trường / Lớp 10Ax ----------
  async function interactNpc(npc, place) {
    if (!npc) return;
    npc.talking = true;
    npc.human.holding = false;
    npc.human.setTalking(true);
    npc.human.setAction('talk');

    const restore = () => {
      npc.talking = false;
      npc.human.setTalking(false);
      npc.human.setAction(npc.defaultAction || 'idle');
      syncActors();
    };

    try {
      if (!S || !active || busy) {
        const side = D.getSideInteraction(npc.id, S, place);
        npc.human.setAction(side.action || 'talk');
        await stage.say(side.lines);
        return;
      }

      // 1. Prologue tại Nhà (Ngày 1 sáng)
      if (S.step === 'p1_home') {
        if (npc.id === 'mom' && !S.flags.ev_proMom) {
          await runEvent('proMom');
          return;
        }
        if (npc.id === 'dad' && !S.flags.ev_proDad) {
          await runEvent('proDad');
          return;
        }
      }

      // 2. Prologue tại Trường & Lớp 10Ax (Ngày 1)
      if (S.step === 'p1_school' && npc.id === 'tuan' && !S.flags.ev_proTuan) {
        npc.human.setAction('wave');
        await runEvent('proTuan');
        return;
      }
      if (S.step === 'p1_class' && npc.id === 'teacher' && !S.flags.ev_proTeacher) {
        busy = true;
        try {
          await runEvent('proTeacher');
          if (!S || !active) return;
          restore();
          await stage.blackIn(850);
          if (!S || !active) return;
          setTimeOfDay('evening');
          await stage.caption(D.CAPTIONS.day1Evening);
          if (!S || !active) return;
          beginDay(1);
          await stage.toHome();
          return;
        } finally {
          busy = false;
        }
      }

      // 3. Chương 1 · Ngày 2 trên Lớp 10Ax (gặp Thầy T & Tuấn trực tiếp)
      if (S.step === 'd2_class' && place === 'class') {
        let progressed = false;
        if (npc.id === 'teacher' && !S.flags.ev_c1_teacherDone) {
          await runEvent(getTeacherCheckEventId(S.flags), 'ev_c1_teacherDone');
          progressed = true;
        } else if (npc.id === 'tuan' && !S.flags.ev_bffHelp) {
          await runEvent('bffHelp');
          progressed = true;
        }
        if (progressed && S && active && S.flags.ev_c1_teacherDone && S.flags.ev_bffHelp) {
          busy = true;
          try {
            restore();
            await stage.blackIn(850);
            if (!S || !active) return;
            setTimeOfDay('evening');
            await stage.caption(D.CAPTIONS.day2Evening);
            if (!S || !active) return;
            beginDay(2);
            await stage.toHome();
            return;
          } finally {
            busy = false;
          }
        }
        if (progressed) return;
      }

      // 4. Ngày 2 chiều/tối tại Nhà: gặp Mẹ nói chuyện lời hứa 50.000đ
      if (S.day === 2 && /^d2_(check|exam|react|sleep)$/.test(S.step) && npc.id === 'mom' && !S.flags.ev_mom) {
        await runEvent('mom');
        return;
      }

      // 5. Ngày 3 buổi chiều tại Sân trường & Lớp 10Ax
      if (S.step === 'd3_campus') {
        let progressed = false;
        if (place === 'school' && npc.id === 'tuan' && !S.flags.ev_friend) {
          await runEvent('friend');
          progressed = true;
        } else if (place === 'class' && npc.id === 'co_h' && !S.flags.ev_teacher) {
          await runEvent('teacher');
          progressed = true;
        } else if (place === 'class' && npc.id === 'ban_n' && !S.flags.ev_mate) {
          await runEvent('mate');
          progressed = true;
        }
        if (progressed && S && active && S.flags.ev_friend && S.flags.ev_teacher && S.flags.ev_mate) {
          busy = true;
          try {
            restore();
            await stage.blackIn(850);
            if (!S || !active) return;
            setTimeOfDay('evening');
            await stage.caption(D.CAPTIONS.day3Evening);
            if (!S || !active) return;
            beginDay(3);
            await stage.toHome();
            return;
          } finally {
            busy = false;
          }
        }
        if (progressed) return;
      }

      // 6. Ngày 3 tối tại Nhà: Mẹ hỏi thăm về việc dùng máy tính
      if (S.day === 3 && /^d3_(check|exam|react|sleep)$/.test(S.step) && npc.id === 'mom' && !S.flags.ev_momTalk) {
        await runEvent('momTalk');
        return;
      }

      // 7. Tương tác riêng theo bối cảnh, ngày & cảm xúc
      const side = D.getSideInteraction(npc.id, S, place);
      npc.human.setAction(side.action || 'talk');
      await stage.say(side.lines);
    } finally {
      restore();
    }
  }

  function onEnterPlace(place) {
    if (!S || !active) return;
    if (place === 'school' && S.step === 'p1_home') {
      setStep('p1_school');
    } else if (place === 'class' && (S.step === 'p1_home' || S.step === 'p1_school')) {
      setStep('p1_class');
    } else if (place === 'school' && S.step === 'd3_contest') {
      setTimeOfDay('evening');
      setStep('d3_campus');
    } else {
      syncActors();
    }
  }

  // ---------- Website cổng trường & Cuộc thi AI là triệu phú (tuyến phụ) ----------
  async function startWebsiteContest() {
    if (!S || !active || busy || S.flags.milDone) return;
    busy = true;
    try {
      await stage.exitLaptopToFloor();
      if (!S || !active) return;
      await runEvents(['milPrep']);
      if (!S || !active) return;

      const milRes = await stage.runMillionaire();
      if (!S || !active) return;

      const correct = (milRes && milRes.correct) || 0;
      const usedAI = !!(milRes && milRes.usedAI);
      const bonusCash = Math.min(200000, correct * 15000);
      if (bonusCash > 0) addMoney(bonusCash);

      S.flags.milDone = true;
      S.flags.milCorrect = correct;
      S.flags.milUsedAI = usedAI;
      if (usedAI) {
        S.flags.usedAI = true;
        S.stats.AD = clamp(S.stats.AD + 3);
      }
      S.stats.IQ = clamp(S.stats.IQ + Math.floor(correct / 2) + (correct >= 6 && !usedAI ? 2 : 0));
      S.stats.TR = clamp(S.stats.TR + (correct >= 5 ? 4 : 1));
      save();

      if (milRes && milRes.completed) {
        finishWithEnding(milRes.won ? 'mil_win' : 'mil_lose');
        return;
      }

      await stage.blackIn(700);
      if (!S || !active) return;
      setTimeOfDay('evening');
      await stage.caption(D.CAPTIONS.day3Campus);
      if (!S || !active) return;
      setStep('d3_campus');
      await stage.toSchoolPlay();
    } finally {
      busy = false;
    }
  }

  setWebsiteHooks({
    getState: () => ({
      playerName: S ? S.name : 'M',
      grade: S ? String(S.grade) : '10',
      registered: !!(S && S.flags.webRegistered),
      safeInfo: !(S && S.flags.webSafeInfo === false),
      checkedSource: !!(S && S.flags.webTrusted),
      canStart: !!(S && !S.flags.milDone && (S.day === 3 || S.step === 'd3_contest')),
      done: !!(S && S.flags.milDone),
      timeOfDay: S ? S.timeOfDay : 'morning',
    }),
    onTrustCheck() {
      if (!S || S.flags.webTrusted) return;
      S.flags.webTrusted = true;
      S.stats.IQ = clamp(S.stats.IQ + 3);
      S.stats.RISK = clamp(S.stats.RISK - 3);
      save();
    },
    onRegister({ safeInfo, checkedSource }) {
      if (!S || S.flags.webRegistered) return;
      S.flags.webRegistered = true;
      S.flags.webSafeInfo = !!safeInfo;
      if (checkedSource) S.flags.webTrusted = true;
      if (safeInfo) {
        S.stats.IQ = clamp(S.stats.IQ + 2);
        S.stats.RISK = clamp(S.stats.RISK - 2);
        zaloPost('class', {
          from: 'them',
          who: 'Cô H (GV Ngữ văn)',
          text: `Đã xác nhận đăng ký "AI là triệu phú" cho em ${S.name} (${S.grade}Ax). Hẹn gặp em tại vòng thi Ngày 3!`,
        });
      } else {
        S.stats.RISK = clamp(S.stats.RISK + 28);
        S.stats.TR = clamp(S.stats.TR - 4);
        zaloPost('mom', {
          from: 'them',
          who: 'Mẹ',
          text: 'Mẹ thấy trên mạng có tin nhắn lạ hỏi số nhà—khi đăng ký hoạt động trường con đừng điền SĐT gia đình hay mật khẩu nhé!',
        });
      }
      save();
    },
    onStartContest() {
      if (S && active && !busy && !S.flags.milDone && (S.day === 3 || S.step === 'd3_contest')) {
        startWebsiteContest();
      }
    },
  });

  // ---------- Zalo / Kiểm tra / AI ----------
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
    if (score < D.NUM.PASS) S.stats.TR = clamp(S.stats.TR - 4);
    else if (score >= D.NUM.GREAT) S.stats.IQ = clamp(S.stats.IQ + 3);
    save();
    setStep(`d${S.day}_react`);
    startSeq('react', { day: S.day, score });
  });

  onInsufficient((planId) => {
    if (!S || !active) return;
    if (planId === 'premium' && (S.step === 'd2_exam' || S.step === 'd3_exam') && !S.flags.memeTriggered && !S.flags.noMeme) {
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
      S.stats.TR = clamp(S.stats.TR - 15);
      S.stats.RISK = clamp(S.stats.RISK + 22);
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
      if ((S.flags.aiUses || 0) < 10) { S.flags.aiUses = (S.flags.aiUses || 0) + 1; S.stats.AD = clamp(S.stats.AD + 2); }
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

  // ---------- Thi cuối học kỳ (3 trang THPT: Toán · Ngữ văn · Tiếng Anh) ----------
  function ensureMidState() {
    if (!S.mid || !Array.isArray(S.mid.items)) {
      const onlineEssayId = getExamState()?.generatedEssay?.id || null;
      S.mid = {
        items: generateMidtermItems(S.grade),
        essayId: pickMidtermEssay(onlineEssayId).id,
        essay: '',
        answers: {},
        page: 0,
      };
      save();
    } else {
      let dirty = false;
      if (!S.mid.essayId) {
        const onlineEssayId = getExamState()?.generatedEssay?.id || null;
        S.mid.essayId = pickMidtermEssay(onlineEssayId).id;
        dirty = true;
      }
      if (typeof S.mid.essay !== 'string') { S.mid.essay = ''; dirty = true; }
      if (!S.mid.answers || typeof S.mid.answers !== 'object') { S.mid.answers = {}; dirty = true; }
      if (!Number.isInteger(S.mid.page)) { S.mid.page = 0; dirty = true; }
      if (dirty) save();
    }
    return S.mid;
  }

  const midData = () => {
    const m = ensureMidState();
    return {
      name: S.name,
      grade: S.grade,
      questions: buildMidtermQuestions(S.grade, m.items),
      essayTopic: getEssayById(m.essayId),
      essay: m.essay,
      answers: m.answers,
      page: m.page,
      onAnswer(i, choice) {
        if (choice === null) delete m.answers[i]; else m.answers[i] = choice;
        save();
      },
      onEssay(text) {
        m.essay = text;
        save();
      },
      onPage(nextPage) {
        m.page = nextPage;
        save();
      },
      onSubmit: submitMidterm,
    };
  };

  async function enterMidtermWithReflection() {
    await stage.toClassroom(midData(), D.CUTSCENES.day4PreExam(S));
  }

  async function submitMidterm() {
    if (busy || !S || S.step !== 'm_exam') return;
    busy = true;
    const m = ensureMidState();
    const essayTopic = getEssayById(m.essayId);
    const res = gradeMidterm(buildMidtermQuestions(S.grade, m.items), m.answers, essayTopic, m.essay);
    S.scores.midterm = res.score;
    save();
    await stage.blackIn(1200);
    if (!S || !active) { busy = false; return; }
    setTimeOfDay('evening');
    const cap = stage.caption(D.CAPTIONS.afterExam);
    stage.leaveClassroom();
    const rows = D.MIDTERM.classmates.map((r) => [...r]);
    rows.splice(D.MIDTERM.playerRow, 0, [S.name, res.score]);
    const detail = res.essay
      ? `${D.MIDTERM.resultText} (Toán: ${D.fmtScore(res.math.score)} · Ngữ văn: ${D.fmtScore(res.essay.score)} · Tiếng Anh: ${D.fmtScore(res.english.score)} → Trung bình: ${D.fmtScore(res.score)})`
      : D.MIDTERM.resultText;
    zaloPost('class', {
      from: 'them', who: D.WHO.teacher, text: detail,
      img: { kind: 'scoreboard', rows, highlight: D.MIDTERM.playerRow },
    });
    setStep('m_results');
    await cap;
    if (!S || !active) { busy = false; return; }
    await stage.toHome();
    busy = false;
  }

  // ---------- Đi ngủ & chuyển sang sự kiện ngày mới ----------
  const canSleep = () => !!S && active && !busy && /^d\d_sleep$/.test(S.step);

  async function sleep() {
    if (!canSleep()) return;
    busy = true;
    try {
      const n = S.day;
      if (n === 2) {
        await runEvents(SCHEDULE.sleep2);
        if (S && S.flags.acceptedMoney && !S.flags.ev_leak) {
          await runEvents(SCHEDULE.afterMeme);
        }
        if (S && active && getPlanId() !== 'premium' && !S.flags.ev_verifyInfo) {
          await runEvents(SCHEDULE.verify);
        }
      } else if (n === 3) {
        await runEvents(SCHEDULE.sleep3);
        if (S && active) {
          await runEvents(getPlanId() === 'premium' ? SCHEDULE.premium : SCHEDULE.verify);
        }
      }
      if (!S || !active) return;

      await stage.lieDown();
      if (!S || !active) return;
      await stage.blackIn(1300);
      if (!S || !active) return;

      if (n === 1) {
        // Ngày 2: Sự kiện bắt buộc 1 (Đi học trễ) -> Đạp xe -> Thầy T đứng đón ở cổng -> Lên Lớp 10Ax gặp Thầy T & Tuấn
        setTimeOfDay('morning');
        await stage.caption(D.CAPTIONS.newDay);
        if (!S || !active) return;
        await stage.toHome();
        if (!S || !active) return;
        await stage.playAlarm();
        if (!S || !active) return;
        await stage.say(D.CUTSCENES.day2Alarm);
        if (!S || !active) return;
        await runEvents(['lateMorning']);
        if (!S || !active) return;
        if (S.flags.delayedMorning) {
          await stage.say(D.CUTSCENES.day2Panic655);
          if (!S || !active) return;
        }

        const bikeRes = await stage.runBike();
        if (!S || !active) return;
        if (bikeRes && bikeRes.won && !S.flags.delayedMorning) {
          const delta = bikeRes.crashes === 0 ? 5 : Math.max(1, 4 - bikeRes.crashes);
          S.stats.TR = clamp(S.stats.TR + delta);
        } else {
          S.flags.lateDay2 = 1;
          S.stats.TR = clamp(S.stats.TR - 3);
        }
        save();

        gateBriefing = true;
        syncActors();
        await stage.toSchoolSpawn();
        if (!S || !active) return;
        await stage.say(D.CUTSCENES.day2Arrival(bikeRes || { won: false, crashes: 0 }));
        if (!S || !active) return;
        if (!bikeRes || !bikeRes.won || S.flags.delayedMorning || bikeRes.crashes >= 3) {
          await runEvents(['lateGate']);
          if (!S || !active) return;
        }
        gateBriefing = false;
        S.day = 2;
        setStep('d2_class');
        await stage.say(D.CUTSCENES.day2ToSchoolHint);
        if (!S || !active) return;
        if (stage.resumePlay) stage.resumePlay();
        return;
      }

      if (n === 2) {
        // Ngày 3: Mở vòng thi chính thức "AI là triệu phú" qua Website trên máy tính
        setTimeOfDay('morning');
        await stage.caption(D.CAPTIONS.day3Morning);
        if (!S || !active) return;
        S.day = 3;
        setStep('d3_contest');
        await stage.toHome();
        if (!S || !active) return;
        await stage.say(D.CUTSCENES.day3MorningGuide);
        return;
      }

      // Ngày 4: Thi cuối học kỳ tại lớp 10Ax
      setTimeOfDay('morning');
      await stage.caption(D.CAPTIONS.midterm);
      if (!S || !active) return;
      S.day = 4;
      const onlineEssayId = getExamState()?.generatedEssay?.id || null;
      S.mid = {
        items: generateMidtermItems(S.grade),
        essayId: pickMidtermEssay(onlineEssayId).id,
        essay: '',
        answers: {},
        page: 0,
      };
      setStep('m_exam');
      await enterMidtermWithReflection();
    } finally {
      gateBriefing = false;
      busy = false;
    }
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
    gateBriefing = false;
    resetEconomy();
    resetAIProgress();
    resetPhotos();
    resetExamStore();
    zaloReset({ grade: 10 });
  }

  return {
    hasProgress: () => !!S,
    getInfo: () => (S ? { name: S.name, grade: S.grade, day: S.day, timeOfDay: S.timeOfDay } : null),
    getTimeOfDay: () => (S ? S.timeOfDay : 'morning'),
    getState: () => S,
    canSleep,
    sleep,
    interactNpc,
    onEnterPlace,
    syncActors,
    resetAll,

    startNew({ grade, name }) {
      resetAll();
      S = {
        v: 1,
        stats: { ...START_STATS },
        name,
        grade,
        day: 1,
        timeOfDay: 'morning',
        step: 'p1_home',
        flags: {},
        scores: {},
        unlocked: {},
        seqs: [],
        mid: null,
        pendingEnding: null,
      };
      setExamGrade(grade, true);
      setExamPlayerName(name);
      zaloReset({ grade });
      zaloSetPlayerName(name);
      setUnlockedSubjects({});
      active = true;
      busy = false;
      addPhoto('classmate');
      setTimeOfDay('morning');
      refreshQuest();
      syncActors();
      setTimeout(() => { if (S && active) stage.say(D.CUTSCENES.intro); }, 250);
    },

    resume() {
      if (!S) return;
      active = true;
      busy = false;
      addPhoto('classmate');
      applyContext();
      setTimeOfDay(S.timeOfDay || 'morning');
      if (S.pendingEnding) { const id = S.pendingEnding; S.pendingEnding = null; showEnding(id); return; }
      refreshQuest();
      syncActors();
      [...S.seqs].forEach((seq) => runSeq(seq));
      if (S.step === 'm_exam') { busy = true; enterMidtermWithReflection().finally(() => { busy = false; }); }
    },

    pause() {
      if (!S) { active = false; return; }
      active = false;
      busy = false;
      gateBriefing = false;
      runners.forEach((r) => clearTimeout(r.timer));
      [...runners].forEach((r) => pump(r, true));
      stage.setQuest(null);
    },
  };
}
