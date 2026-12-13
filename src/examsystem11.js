// Ngân hàng câu hỏi trắc nghiệm KIẾN THỨC LỚP 11 (Toán + Tiếng Anh).
// Mỗi môn: 1 câu bắt buộc (fixed) + 50 câu chia theo mức độ (10 dễ, 15 trung bình, 25 nâng cao/khó).
// Mặc định khi làm bài, random 20 câu theo chiều Dễ -> Trung bình -> Nâng cao/Khó (luôn có câu fixed), mỗi câu 0,5 điểm.
// (Có thể đổi totalPick: 50 và pointPerQuestion: 0.2 nếu muốn làm đủ 50 câu/lượt).

export const QUIZ_BANK = {
  math: {
    subjectName: 'Toán',
    icon: '🧮',
    totalPick: 20,
    pointPerQuestion: 0.5, // 20 câu * 0.5 = 10 điểm
    questions: [
      {
        id: 'm_fixed',
        fixed: true, // CÂU BẮT BUỘC LUÔN XUẤT HIỆN
        level: 'fixed',
        q: 'Đạo hàm của hàm số y = x³ + 2x là:',
        options: ['y\' = 3x² + 2', 'y\' = 3x² + 2x', 'y\' = 3x + 2', 'y\' = x² + 2'],
        answer: 0
      },

      // --- MỨC ĐỘ DỄ (10 câu: m_1 đến m_10) ---
      { id: 'm_1', level: 'easy', q: 'Số đo 60° bằng bao nhiêu radian?', options: ['π/3', 'π/2', '2π/3', 'π/6'], answer: 0 },
      { id: 'm_2', level: 'easy', q: 'Tập xác định của hàm số y = tan x là:', options: ['ℝ \\ {π/2 + kπ, k ∈ ℤ}', 'ℝ \\ {k2π, k ∈ ℤ}', 'ℝ \\ {kπ, k ∈ ℤ}', 'ℝ'], answer: 0 },
      { id: 'm_3', level: 'easy', q: 'Chu kì tuần hoàn của hàm số y = sin x là:', options: ['π', '4π', 'π/2', '2π'], answer: 3 },
      { id: 'm_4', level: 'easy', q: 'Cho cấp số cộng (uₙ) có u₁ = 3 và công sai d = 2. Số hạng u₅ bằng:', options: ['15', '11', '13', '10'], answer: 1 },
      { id: 'm_5', level: 'easy', q: 'Cho cấp số nhân (uₙ) có u₁ = 2 và công bội q = 3. Số hạng u₄ bằng:', options: ['54', '162', '24', '18'], answer: 0 },
      { id: 'm_6', level: 'easy', q: 'Giới hạn lim (x → 2) (x² + 1) bằng:', options: ['1', '3', '5', '4'], answer: 2 },
      { id: 'm_7', level: 'easy', q: 'Đạo hàm của hàm số y = sin x là:', options: ['tan x', 'cos x', '-sin x', '-cos x'], answer: 1 },
      { id: 'm_8', level: 'easy', q: 'Đạo hàm của hàm số y = x⁵ là:', options: ['5x⁵', 'x⁴', '5x⁴', '4x⁵'], answer: 2 },
      { id: 'm_9', level: 'easy', q: 'Trong không gian, hai đường thẳng không có điểm chung thì:', options: ['chỉ có thể song song', 'chỉ có thể chéo nhau', 'cắt nhau', 'song song hoặc chéo nhau'], answer: 3 },
      { id: 'm_10', level: 'easy', q: 'Giá trị của log₂ 8 bằng:', options: ['4', '16', '2', '3'], answer: 3 },

      // --- MỨC ĐỘ TRUNG BÌNH (15 câu: m_11 đến m_25) ---
      { id: 'm_11', level: 'medium', q: 'Nghiệm của phương trình sin x = 1 là:', options: ['x = π/2 + kπ', 'x = π/2 + k2π', 'x = k2π', 'x = π + k2π'], answer: 1 },
      { id: 'm_12', level: 'medium', q: 'Nghiệm của phương trình cos x = -1/2 trên đoạn [0; π] là:', options: ['x = 5π/6', 'x = π/3', 'x = π/6', 'x = 2π/3'], answer: 3 },
      { id: 'm_13', level: 'medium', q: 'Nghiệm của phương trình tan x = √3 là:', options: ['x = π/3 + k2π', 'x = π/6 + kπ', 'x = π/4 + kπ', 'x = π/3 + kπ'], answer: 3 },
      { id: 'm_14', level: 'medium', q: 'Cho cấp số cộng (uₙ) có u₁ = 5 và u₅ = 17. Công sai d bằng:', options: ['2', '5', '3', '4'], answer: 2 },
      { id: 'm_15', level: 'medium', q: 'Tổng 10 số hạng đầu của cấp số cộng có u₁ = 1 và công sai d = 2 là:', options: ['110', '100', '90', '120'], answer: 1 },
      { id: 'm_16', level: 'medium', q: 'Tổng 5 số hạng đầu của cấp số nhân có u₁ = 3 và công bội q = 2 là:', options: ['93', '189', '96', '45'], answer: 0 },
      { id: 'm_17', level: 'medium', q: 'Giới hạn lim (2n² + 3n) / (n² + 1) bằng:', options: ['2', '+∞', '0', '3'], answer: 0 },
      { id: 'm_18', level: 'medium', q: 'Giới hạn lim (x → 1) (x² - 1) / (x - 1) bằng:', options: ['+∞', '1', '2', '0'], answer: 2 },
      { id: 'm_19', level: 'medium', q: 'Đạo hàm của hàm số y = (x + 1) / (x - 1) là:', options: ['-2 / (x - 1)²', '2 / (x - 1)²', '-1 / (x - 1)²', '0'], answer: 0 },
      { id: 'm_20', level: 'medium', q: 'Hệ số góc của tiếp tuyến với đồ thị hàm số y = x³ tại điểm có hoành độ x = 1 là:', options: ['6', '1', '3', '2'], answer: 2 },
      { id: 'm_21', level: 'medium', q: 'Cho tứ diện ABCD. Gọi M, N lần lượt là trung điểm của AB và AC. Đường thẳng MN song song với mặt phẳng nào dưới đây?', options: ['(ABC)', '(BCD)', '(ACD)', '(ABD)'], answer: 1 },
      { id: 'm_22', level: 'medium', q: 'Nghiệm của phương trình 2^(x+1) = 8 là:', options: ['x = 1', 'x = 4', 'x = 3', 'x = 2'], answer: 3 },
      { id: 'm_23', level: 'medium', q: 'Nghiệm của phương trình log₃(x - 1) = 2 là:', options: ['x = 9', 'x = 10', 'x = 11', 'x = 7'], answer: 1 },
      { id: 'm_24', level: 'medium', q: 'Cho hai biến cố độc lập A và B với P(A) = 0,5 và P(B) = 0,4. Xác suất P(A ∩ B) bằng:', options: ['0,2', '0,45', '0,1', '0,9'], answer: 0 },
      { id: 'm_25', level: 'medium', q: 'Đạo hàm của hàm số y = cos(2x) là:', options: ['-2sin(2x)', '2sin(2x)', '-sin(2x)', '2cos(2x)'], answer: 0 },

      // --- MỨC ĐỘ NÂNG CAO / KHÓ (25 câu: m_26 đến m_50) ---
      { id: 'm_26', level: 'advanced', q: 'Số nghiệm của phương trình sin 2x = 1/2 trên đoạn [0; π] là:', options: ['3', '2', '1', '4'], answer: 1 },
      { id: 'm_27', level: 'advanced', q: 'Số nghiệm của phương trình 2cos²x - 3cos x + 1 = 0 trên đoạn [0; 2π] là:', options: ['4', '5', '2', '3'], answer: 0 },
      { id: 'm_28', level: 'advanced', q: 'Cho cấp số cộng (uₙ) có u₃ = 7 và u₇ = 19. Số hạng u₁₀ bằng:', options: ['30', '31', '25', '28'], answer: 3 },
      { id: 'm_29', level: 'advanced', q: 'Giới hạn lim (√(n² + n) - n) bằng:', options: ['+∞', '0', '1/2', '1'], answer: 2 },
      { id: 'm_30', level: 'advanced', q: 'Phương trình tiếp tuyến của đồ thị hàm số y = x³ - 3x + 2 tại điểm có hoành độ x = 2 là:', options: ['y = 9x - 14', 'y = 3x - 2', 'y = 9x + 14', 'y = 9x - 18'], answer: 0 },
      { id: 'm_31', level: 'advanced', q: 'Cho hàm số f(x) = (x² - 4)/(x - 2) khi x ≠ 2 và f(2) = m. Hàm số liên tục tại x = 2 khi m bằng:', options: ['2', '0', '4', '1'], answer: 2 },
      { id: 'm_32', level: 'advanced', q: 'Tổng các nghiệm của phương trình 4^x - 5·2^x + 4 = 0 là:', options: ['4', '2', '5', '0'], answer: 1 },
      { id: 'm_33', level: 'advanced', q: 'Gieo hai con xúc xắc cân đối, đồng chất. Xác suất để tổng số chấm xuất hiện bằng 8 là:', options: ['1/6', '7/36', '1/9', '5/36'], answer: 3 },
      { id: 'm_34', level: 'advanced', q: 'Gieo một con xúc xắc cân đối, đồng chất. Xác suất để xuất hiện mặt có số chấm chẵn là:', options: ['1/6', '2/3', '1/2', '1/3'], answer: 2 },
      { id: 'm_35', level: 'advanced', q: 'Cho A là một biến cố và Ā là biến cố đối của A. Khi đó P(A) + P(Ā) bằng:', options: ['2', '1', '1/2', '0'], answer: 1 },
      { id: 'm_36', level: 'advanced', q: 'Số nghiệm của phương trình sin x + cos x = 1 trên đoạn [0; 2π] là:', options: ['2', '3', '1', '4'], answer: 1 },
      { id: 'm_37', level: 'advanced', q: 'Ba số hạng liên tiếp của một cấp số cộng có tổng bằng 15 và tích bằng 80. Số hạng lớn nhất trong ba số đó là:', options: ['10', '7', '8', '9'], answer: 2 },
      { id: 'm_38', level: 'advanced', q: 'Giới hạn lim (x → +∞) (√(x² + 3x) - x) bằng:', options: ['3/2', '1/2', '3', '0'], answer: 0 },
      { id: 'm_39', level: 'advanced', q: 'Có bao nhiêu tiếp tuyến của đồ thị hàm số y = x³ - 3x² + 2 song song với đường thẳng y = 9x + 1?', options: ['1', '2', '3', '0'], answer: 1 },
      { id: 'm_40', level: 'advanced', q: 'Cho hình chóp S.ABCD có đáy ABCD là hình vuông cạnh a, SA ⊥ (ABCD) và SA = a. Khoảng cách từ A đến mặt phẳng (SBC) bằng:', options: ['a√3 / 2', 'a', 'a / 2', 'a√2 / 2'], answer: 3 },
      { id: 'm_41', level: 'advanced', q: 'Gieo một con xúc xắc cân đối, đồng chất 3 lần liên tiếp. Xác suất để tổng số chấm của 3 lần gieo bằng 10 là:', options: ['5/36', '1/8', '1/6', '1/9'], answer: 1 },
      { id: 'm_42', level: 'advanced', q: 'Tìm giá trị nhỏ nhất của hàm số y = x + 4/x với x > 0:', options: ['2', '8', '4', '1'], answer: 2 },
      { id: 'm_43', level: 'advanced', q: 'Nghiệm của phương trình sin x + √3 cos x = 2 là:', options: ['x = π/6 + k2π', 'x = 2π/3 + k2π', 'Vô nghiệm', 'x = π/3 + k2π'], answer: 3 },
      { id: 'm_44', level: 'advanced', q: 'Cho cấp số cộng có u₁ = 1, d = 3. Tìm n để tổng Sₙ = 117:', options: ['n = 8', 'n = 9', 'n = 10', 'n = 12'], answer: 1 },
      { id: 'm_45', level: 'advanced', q: 'Giới hạn lim (x → 1) (√(x + 3) - 2) / (x - 1) bằng:', options: ['1/2', '1', '1/4', '2'], answer: 2 },
      { id: 'm_46', level: 'advanced', q: 'Cho hình chóp S.ABCD có đáy là hình bình hành. Giao tuyến của (SAB) và (SCD) song song với:', options: ['AD và BC', 'AC', 'BD', 'AB và CD'], answer: 3 },
      { id: 'm_47', level: 'advanced', q: 'Đạo hàm của hàm số y = e^(2x + 1) là:', options: ['e^(2x + 1)', '2e^(2x + 1)', '(2x + 1)e^(2x)', '2e^(2x)'], answer: 1 },
      { id: 'm_48', level: 'advanced', q: 'Số nghiệm nguyên của bất phương trình log₂(x - 1) ≤ 3 là:', options: ['9', '7', '8', '6'], answer: 2 },
      { id: 'm_49', level: 'advanced', q: 'Tổng của cấp số nhân lùi vô hạn có u₁ = 4, q = -1/2 là:', options: ['4', '2', '8', '8/3'], answer: 3 },
      { id: 'm_50', level: 'advanced', q: 'Cho hình lập phương ABCD.A\'B\'C\'D\' cạnh a. Góc giữa AC và B\'D\' bằng:', options: ['60°', '90°', '45°', '30°'], answer: 1 }
    ]
  },

  english: {
    subjectName: 'Tiếng Anh',
    icon: '🔤',
    totalPick: 20,
    pointPerQuestion: 0.5, // 20 câu * 0.5 = 10 điểm
    questions: [
      {
        id: 'e_fixed',
        fixed: true, // CÂU BẮT BUỘC LUÔN XUẤT HIỆN
        level: 'fixed',
        q: 'My sister ___ for a new job at the moment.',
        options: ['is looking', 'look', 'looked', 'looks'],
        answer: 0
      },

      // --- MỨC ĐỘ DỄ (10 câu: e_1 đến e_10) ---
      { id: 'e_1', level: 'easy', q: 'Teenagers sometimes have conflicts with their parents because of the ___ gap.', options: ['general', 'generator', 'generous', 'generation'], answer: 3 },
      { id: 'e_2', level: 'easy', q: 'My parents are very ___. They never allow me to stay out late at night.', options: ['strict', 'careless', 'flexible', 'generous'], answer: 0 },
      { id: 'e_3', level: 'easy', q: 'Mark the word whose underlined part differs in pronunciation: h(ea)t, s(ea)t, br(ea)d, t(ea)m.', options: ['team', 'bread', 'seat', 'heat'], answer: 1 },
      { id: 'e_4', level: 'easy', q: 'She is not allowed ___ out after 10 p.m.', options: ['going', 'went', 'to go', 'go'], answer: 2 },
      { id: 'e_5', level: 'easy', q: 'Learning to cook is an important life ___ for teenagers.', options: ['skilled', 'skilful', 'skill', 'skills'], answer: 2 },
      { id: 'e_6', level: 'easy', q: 'Vietnam became an official member of ASEAN in ___.', options: ['1999', '1995', '1967', '2000'], answer: 1 },
      { id: 'e_7', level: 'easy', q: 'Burning fossil fuels releases greenhouse ___ into the atmosphere.', options: ['bags', 'foods', 'lights', 'gases'], answer: 3 },
      { id: 'e_8', level: 'easy', q: 'English ___ in many countries around the world.', options: ['is spoken', 'speaks', 'spoke', 'speaking'], answer: 0 },
      { id: 'e_9', level: 'easy', q: 'The film ___ we watched last night was fantastic.', options: ['which', 'where', 'whose', 'who'], answer: 0 },
      { id: 'e_10', level: 'easy', q: 'Lan said, "I am tired." → Lan said that she ___ tired.', options: ['is', 'has been', 'was', 'were'], answer: 2 },

      // --- MỨC ĐỘ TRUNG BÌNH (15 câu: e_11 đến e_25) ---
      { id: 'e_11', level: 'medium', q: 'Hue Imperial City is a UNESCO World ___ Site.', options: ['Heritages', 'Heritage', 'Inherit', 'Hereditary'], answer: 1 },
      { id: 'e_12', level: 'medium', q: 'You ___ wear a helmet when riding a motorbike. It is the law.', options: ['may', 'needn\'t', 'mustn\'t', 'must'], answer: 3 },
      { id: 'e_13', level: 'medium', q: 'If I were you, I ___ apologise to her at once.', options: ['did', 'will', 'would', 'can'], answer: 2 },
      { id: 'e_14', level: 'medium', q: 'Tom said, "I will call you tomorrow." → Tom said he ___ call me the next day.', options: ['will', 'did', 'had', 'would'], answer: 3 },
      { id: 'e_15', level: 'medium', q: 'My grandfather, ___ is 80 years old, still goes jogging every morning.', options: ['that', 'who', 'which', 'whom'], answer: 1 },
      { id: 'e_16', level: 'medium', q: 'The more exercise you do, ___ you will be.', options: ['healthier', 'healthy', 'the healthier', 'the healthiest'], answer: 2 },
      { id: 'e_17', level: 'medium', q: 'Our school has launched a campaign ___ raise money for homeless people.', options: ['for', 'of', 'in', 'to'], answer: 3 },
      { id: 'e_18', level: 'medium', q: 'We stopped ___ a break because we were very tired.', options: ['took', 'taking', 'take', 'to take'], answer: 3 },
      { id: 'e_19', level: 'medium', q: 'To be financially ___, you should earn your own money.', options: ['independence', 'independent', 'dependent', 'depend'], answer: 1 },
      { id: 'e_20', level: 'medium', q: 'Deforestation is one of the main ___ of floods in many regions.', options: ['solutions', 'causes', 'effects', 'aims'], answer: 1 },
      { id: 'e_21', level: 'medium', q: 'Rising sea levels ___ by global warming.', options: ['causing', 'are caused', 'cause', 'caused'], answer: 1 },
      { id: 'e_22', level: 'medium', q: 'Many tourists visit Ha Long Bay, ___ was recognised as a World Heritage Site in 1994.', options: ['where', 'that', 'which', 'who'], answer: 2 },
      { id: 'e_23', level: 'medium', q: 'If we don\'t protect heritage sites, they ___ disappear.', options: ['will', 'would', 'had', 'did'], answer: 0 },
      { id: 'e_24', level: 'medium', q: 'She suggested ___ a volunteer club at our school.', options: ['setting up', 'to set up', 'set up', 'to setting up'], answer: 0 },
      { id: 'e_25', level: 'medium', q: 'I don\'t mind ___ the housework when my mother is busy.', options: ['doing', 'to do', 'do', 'done'], answer: 0 },

      // --- MỨC ĐỘ NÂNG CAO / KHÓ (25 câu: e_26 đến e_50) ---
      { id: 'e_26', level: 'advanced', q: 'Mark the word that differs in primary stress: "generation", "education", "conversation", "tradition".', options: ['tradition', 'education', 'generation', 'conversation'], answer: 0 },
      { id: 'e_27', level: 'advanced', q: 'If she ___ harder last year, she would have passed the exam.', options: ['would study', 'studied', 'studies', 'had studied'], answer: 3 },
      { id: 'e_28', level: 'advanced', q: 'I wish I ___ speak Japanese fluently.', options: ['could', 'would', 'will', 'can'], answer: 0 },
      { id: 'e_29', level: 'advanced', q: 'Not only ___ the exam, but he also won a scholarship.', options: ['he did pass', 'did he pass', 'passed he', 'he passed'], answer: 1 },
      { id: 'e_30', level: 'advanced', q: 'The man, ___ car was stolen, called the police.', options: ['which', 'whom', 'who', 'whose'], answer: 3 },
      { id: 'e_31', level: 'advanced', q: 'By the time we arrived at the cinema, the film ___.', options: ['has already started', 'already started', 'had already started', 'was already starting'], answer: 2 },
      { id: 'e_32', level: 'advanced', q: 'Find the mistake: "Despite of (A) the heavy rain, the volunteers (B) continued (C) cleaning (D) the beach."', options: ['B (volunteers → volunteer)', 'C (continued → continue)', 'A (Despite of → Despite)', 'D (cleaning → to clean)'], answer: 2 },
      { id: 'e_33', level: 'advanced', q: 'Arrange the dialogue: a. Why don\'t you join the school volunteer club? / b. I\'d love to, but I\'m not sure I have enough time. / c. Hmm, I\'m looking for something to do after school.', options: ['c - a - b', 'a - c - b', 'b - a - c', 'a - b - c'], answer: 0 },
      { id: 'e_34', level: 'advanced', q: 'ASEAN ___ in 1967 by five countries in Southeast Asia.', options: ['established', 'was established', 'has established', 'is establishing'], answer: 1 },
      { id: 'e_35', level: 'advanced', q: 'Rewrite: "People think that teenagers spend too much time on social media." → Teenagers ___ spend too much time on social media.', options: ['are thought', 'thought to', 'think to', 'are thought to'], answer: 3 },
      { id: 'e_36', level: 'advanced', q: 'Choose the sentence closest in meaning: "He didn\'t revise carefully, so he failed the test."', options: ['If he revised carefully, he wouldn\'t fail the test.', 'If he had revised carefully, he wouldn\'t have failed the test.', 'If he revises carefully, he wouldn\'t have failed the test.', 'If he hadn\'t revised carefully, he would have passed the test.'], answer: 1 },
      { id: 'e_37', level: 'advanced', q: 'Rewrite in reported speech: "Don\'t touch the wires," the electrician told us.', options: ['The electrician told us to not touching the wires.', 'The electrician told us don\'t touch the wires.', 'The electrician told us not to touch the wires.', 'The electrician told us we not touch the wires.'], answer: 2 },
      { id: 'e_38', level: 'advanced', q: 'Hardly ___ the station when the train left.', options: ['did we reach', 'had we reached', 'we reached', 'we had reached'], answer: 1 },
      { id: 'e_39', level: 'advanced', q: 'Arrange the paragraph: a. Firstly, it increases the temperature of the Earth. / b. Global warming has become a serious problem for the whole world. / c. In conclusion, everyone should take action to reduce greenhouse gas emissions. / d. Secondly, it causes the sea level to rise and threatens coastal cities.', options: ['b - a - d - c', 'b - d - a - c', 'b - a - c - d', 'a - b - d - c'], answer: 0 },
      { id: 'e_40', level: 'advanced', q: 'It is essential that every student ___ the rules of the school.', options: ['follow', 'follows', 'followed', 'is following'], answer: 0 },
      { id: 'e_41', level: 'advanced', q: 'He is interested ___ learning about traditional Vietnamese music.', options: ['on', 'in', 'at', 'for'], answer: 1 },
      { id: 'e_42', level: 'advanced', q: 'Had I known about the traffic jam, I ___ earlier.', options: ['would leave', 'left', 'would have left', 'had left'], answer: 2 },
      { id: 'e_43', level: 'advanced', q: 'Scarcely ___ the classroom when the bell rang.', options: ['she had entered', 'did she enter', 'she entered', 'had she entered'], answer: 3 },
      { id: 'e_44', level: 'advanced', q: 'It is high time the government ___ stricter laws to protect wildlife.', options: ['pass', 'passed', 'passes', 'will pass'], answer: 1 },
      { id: 'e_45', level: 'advanced', q: 'The report ___ by the committee before the deadline yesterday.', options: ['was submitting', 'has been submitted', 'had been submitted', 'submitted'], answer: 2 },
      { id: 'e_46', level: 'advanced', q: 'No sooner ___ home than it started pouring with rain.', options: ['we had arrived', 'did we arrive', 'we arrived', 'had we arrived'], answer: 3 },
      { id: 'e_47', level: 'advanced', q: '___ the heavy workload, she managed to finish all her assignments on time.', options: ['Although', 'Notwithstanding', 'Even though', 'Because'], answer: 1 },
      { id: 'e_48', level: 'advanced', q: 'She accused him of ___ her idea without permission.', options: ['to steal', 'steal', 'stealing', 'stolen'], answer: 2 },
      { id: 'e_49', level: 'advanced', q: 'The ancient temple, ___ in the 15th century, attracts thousands of visitors.', options: ['building', 'was built', 'to build', 'built'], answer: 3 },
      { id: 'e_50', level: 'advanced', q: 'Seldom ___ such a breathtaking sunset over the bay.', options: ['I have seen', 'have I seen', 'did I see', 'I saw'], answer: 1 }
    ]
  }
};

function shuffleArray(items) {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Random câu hỏi theo thứ tự: câu fixed -> Dễ -> Trung bình -> Nâng cao/Khó.
 * Tỷ lệ nguồn: 10 dễ / 15 trung bình / 25 nâng cao-khó.
 */
export function pickQuizQuestions(
  subjectKey,
  quota = { easy: 4, medium: 6, advanced: 9 }
) {
  const bank = QUIZ_BANK[subjectKey];
  if (!bank) return [];

  const all = bank.questions || [];
  const fixedList = all.filter(q => q.fixed);
  const easyPool = shuffleArray(all.filter(q => !q.fixed && q.level === 'easy'));
  const mediumPool = shuffleArray(all.filter(q => !q.fixed && q.level === 'medium'));
  const advancedPool = shuffleArray(
    all.filter(q => !q.fixed && (q.level === 'advanced' || q.level === 'hard'))
  );

  const picked = [
    ...fixedList,
    ...easyPool.slice(0, quota.easy ?? 0),
    ...mediumPool.slice(0, quota.medium ?? 0),
    ...advancedPool.slice(0, quota.advanced ?? 0),
  ];

  const target = bank.totalPick ?? 20;
  if (picked.length < target) {
    const usedIds = new Set(picked.map(q => q.id));
    const extras = shuffleArray([...easyPool, ...mediumPool, ...advancedPool].filter(q => !usedIds.has(q.id)));
    for (const item of extras) {
      if (picked.length >= target) break;
      picked.push(item);
    }
  }

  return picked.slice(0, target);
}