// Ngân hàng câu hỏi trắc nghiệm KIẾN THỨC LỚP 12 (Toán + Tiếng Anh).
// Mỗi môn: 1 câu bắt buộc (fixed) + 50 câu chia theo mức độ (10 dễ, 15 trung bình, 25 nâng cao/khó).
// Khi làm bài, hệ thống random câu hỏi theo thứ tự Dễ -> Trung bình -> Nâng cao/Khó (luôn có câu fixed).
// Mặc định lấy 20 câu (0,5 điểm/câu = 10 điểm); đổi totalPick: 50 và pointPerQuestion: 0.2 nếu muốn làm đủ 50 câu.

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
        q: 'Họ nguyên hàm của hàm số f(x) = 2x là:',
        options: ['x² + C', '2x² + C', '2 + C', 'x + C'],
        answer: 0
      },

      // --- MỨC ĐỘ DỄ (10 câu: m_1 đến m_10) ---
      { id: 'm_1', level: 'easy', q: 'Nếu f\'(x) > 0 với mọi x thuộc khoảng (a; b) thì hàm số f(x) trên khoảng đó:', options: ['đồng biến', 'có cực đại', 'nghịch biến', 'không đổi'], answer: 0 },
      { id: 'm_2', level: 'easy', q: 'Hàm số y = x² - 4x + 3 đạt cực tiểu tại điểm:', options: ['x = -2', 'x = 2', 'x = 3', 'x = 4'], answer: 1 },
      { id: 'm_3', level: 'easy', q: 'Đồ thị hàm số y = 1 / (x - 2) có tiệm cận đứng là đường thẳng:', options: ['x = 2', 'y = 2', 'x = -2', 'y = 0'], answer: 0 },
      { id: 'm_4', level: 'easy', q: 'Đồ thị hàm số y = (2x + 1) / (x - 1) có tiệm cận ngang là đường thẳng:', options: ['y = 1', 'y = 2', 'x = 1', 'y = -1'], answer: 1 },
      { id: 'm_5', level: 'easy', q: 'Họ nguyên hàm của hàm số f(x) = cos x là:', options: ['-cos x + C', 'cos x + C', '-sin x + C', 'sin x + C'], answer: 3 },
      { id: 'm_6', level: 'easy', q: 'Giá trị của tích phân ∫₀¹ 2x dx bằng:', options: ['1', '2', '1/2', '0'], answer: 0 },
      { id: 'm_7', level: 'easy', q: 'Họ nguyên hàm của hàm số f(x) = eˣ là:', options: ['ln x + C', 'xeˣ + C', 'eˣ⁺¹ + C', 'eˣ + C'], answer: 3 },
      { id: 'm_8', level: 'easy', q: 'Trong không gian Oxyz, cho a = (1; 2; 3) và b = (2; 0; -1). Tọa độ của a + b là:', options: ['(-1; 2; 4)', '(2; 0; -3)', '(3; 2; 2)', '(3; 2; 4)'], answer: 2 },
      { id: 'm_9', level: 'easy', q: 'Trong không gian Oxyz, độ dài của vectơ a = (1; 2; 2) bằng:', options: ['9', '5', '3', '√3'], answer: 2 },
      { id: 'm_10', level: 'easy', q: 'Mặt cầu (x - 1)² + (y + 2)² + (z - 3)² = 4 có tâm I và bán kính R là:', options: ['I(1; -2; 3), R = 4', 'I(1; -2; 3), R = 2', 'I(1; 2; 3), R = 2', 'I(-1; 2; -3), R = 2'], answer: 1 },

      // --- MỨC ĐỘ TRUNG BÌNH (15 câu: m_11 đến m_25) ---
      { id: 'm_11', level: 'medium', q: 'Họ nguyên hàm của hàm số f(x) = 1/x trên khoảng (0; +∞) là:', options: ['-1/x² + C', 'eˣ + C', 'ln x + C', '1/x + C'], answer: 2 },
      { id: 'm_12', level: 'medium', q: 'Khoảng biến thiên của mẫu số liệu 3; 5; 8; 12; 20 là:', options: ['8', '12', '20', '17'], answer: 3 },
      { id: 'm_13', level: 'medium', q: 'Hàm số y = x³ - 3x² + 1 nghịch biến trên khoảng nào dưới đây?', options: ['(-∞; 0)', '(-2; 0)', '(0; 2)', '(2; +∞)'], answer: 2 },
      { id: 'm_14', level: 'medium', q: 'Hàm số y = x³ - 3x đạt cực đại tại điểm:', options: ['x = 3', 'x = -1', 'x = 0', 'x = 1'], answer: 1 },
      { id: 'm_15', level: 'medium', q: 'Giá trị lớn nhất của hàm số y = x³ - 3x + 1 trên đoạn [0; 2] bằng:', options: ['3', '-1', '2', '1'], answer: 0 },
      { id: 'm_16', level: 'medium', q: 'Đồ thị hàm số y = (3x - 1) / (x + 2) có tiệm cận đứng và tiệm cận ngang lần lượt là:', options: ['x = -2; y = 3', 'x = 2; y = 3', 'x = 3; y = -2', 'x = -2; y = -1'], answer: 0 },
      { id: 'm_17', level: 'medium', q: 'Họ nguyên hàm của hàm số f(x) = 3x² + 2x là:', options: ['6x + 2 + C', 'x³ + 2x² + C', '3x³ + x² + C', 'x³ + x² + C'], answer: 3 },
      { id: 'm_18', level: 'medium', q: 'Giá trị của tích phân ∫₁² (2x + 1) dx bằng:', options: ['6', '4', '5', '3'], answer: 1 },
      { id: 'm_19', level: 'medium', q: 'Họ nguyên hàm của hàm số f(x) = sin 2x là:', options: ['-(1/2)cos 2x + C', '2cos 2x + C', '-cos 2x + C', '(1/2)cos 2x + C'], answer: 0 },
      { id: 'm_20', level: 'medium', q: 'Trong không gian Oxyz, cho A(1; 2; 3) và B(3; 4; 5). Tọa độ trung điểm M của đoạn AB là:', options: ['M(4; 6; 8)', 'M(2; 2; 2)', 'M(1; 1; 1)', 'M(2; 3; 4)'], answer: 3 },
      { id: 'm_21', level: 'medium', q: 'Trong không gian Oxyz, tích vô hướng của a = (1; 2; -1) và b = (2; 1; 3) bằng:', options: ['5', '-1', '1', '3'], answer: 2 },
      { id: 'm_22', level: 'medium', q: 'Trong không gian Oxyz, mặt phẳng (P): 2x - y + 3z - 5 = 0 có một vectơ pháp tuyến là:', options: ['n = (2; -1; -5)', 'n = (2; -1; 3)', 'n = (2; 1; 3)', 'n = (1; -1; 3)'], answer: 1 },
      { id: 'm_23', level: 'medium', q: 'Cho hai biến cố A, B có P(A) = 0,5 và P(A ∩ B) = 0,2. Xác suất có điều kiện P(B | A) bằng:', options: ['0,25', '0,1', '0,4', '0,7'], answer: 2 },
      { id: 'm_24', level: 'medium', q: 'Phương sai của mẫu số liệu 1; 3; 5; 7 là:', options: ['4', '5', '2,5', '20'], answer: 1 },
      { id: 'm_25', level: 'medium', q: 'Trong không gian Oxyz, khoảng cách từ điểm M(1; 2; 3) đến mặt phẳng (P): x + 2y + 2z - 3 = 0 bằng:', options: ['8', '3', '4/3', '8/3'], answer: 3 },

      // --- MỨC ĐỘ NÂNG CAO / KHÓ (25 câu: m_26 đến m_50) ---
      { id: 'm_26', level: 'advanced', q: 'Trong không gian Oxyz, đường thẳng d: x = 1 + t, y = 2 - t, z = 3 + 2t có một vectơ chỉ phương là:', options: ['u = (1; -1; 2)', 'u = (1; 1; 2)', 'u = (1; 2; 3)', 'u = (-1; -1; 2)'], answer: 0 },
      { id: 'm_27', level: 'advanced', q: 'Tập hợp tất cả các giá trị của m để hàm số y = x³ - 3x² + mx + 1 đồng biến trên ℝ là:', options: ['m ≤ 3', 'm ≥ 1', 'm > 3', 'm ≥ 3'], answer: 3 },
      { id: 'm_28', level: 'advanced', q: 'Tìm m để giá trị lớn nhất của hàm số y = x³ - 3x + m trên đoạn [0; 2] bằng 5:', options: ['m = 3', 'm = 5', 'm = 1', 'm = 2'], answer: 0 },
      { id: 'm_29', level: 'advanced', q: 'Số đường tiệm cận (đứng và ngang) của đồ thị hàm số y = (x + 1) / √(x² - 1) là:', options: ['2', '4', '1', '3'], answer: 3 },
      { id: 'm_30', level: 'advanced', q: 'Giá trị của tích phân ∫₀¹ x·eˣ dx bằng:', options: ['e', 'e - 1', '1', '0'], answer: 2 },
      { id: 'm_31', level: 'advanced', q: 'Diện tích hình phẳng giới hạn bởi đồ thị hai hàm số y = x² và y = x bằng:', options: ['1/12', '1/3', '1/6', '1/2'], answer: 2 },
      { id: 'm_32', level: 'advanced', q: 'Phương trình mặt phẳng đi qua ba điểm A(1; 0; 0), B(0; 2; 0), C(0; 0; 3) là:', options: ['2x + 3y + 6z - 6 = 0', '6x + 3y + 2z - 6 = 0', 'x + 2y + 3z - 1 = 0', '6x + 3y + 2z + 6 = 0'], answer: 1 },
      { id: 'm_33', level: 'advanced', q: 'Một hộp có 6 bi đỏ và 4 bi trắng. Lấy lần lượt 2 bi, không hoàn lại. Biết bi lấy lần đầu là bi đỏ, xác suất để bi lấy lần hai cũng là bi đỏ bằng:', options: ['1/2', '5/9', '2/3', '3/5'], answer: 1 },
      { id: 'm_34', level: 'advanced', q: 'Kết quả đo chiều cao 40 học sinh được ghép nhóm: [0; 10): 5 em, [10; 20): 10 em, [20; 30): 15 em, [30; 40): 10 em. Phương sai của mẫu số liệu ghép nhóm này là:', options: ['93,75', '100', '9,68', '87,5'], answer: 0 },
      { id: 'm_35', level: 'advanced', q: 'Tìm tất cả các giá trị của m để hàm số y = (mx + 4) / (x + m) đồng biến trên khoảng (1; +∞):', options: ['m < -2', 'm ≥ 2', 'm > 2', '|m| > 2'], answer: 2 },
      { id: 'm_36', level: 'advanced', q: 'Giá trị lớn nhất của hàm số y = x√(4 - x²) trên đoạn [-2; 2] bằng:', options: ['2', '4', '√2', '1'], answer: 0 },
      { id: 'm_37', level: 'advanced', q: 'Diện tích hình phẳng giới hạn bởi parabol y = x² - 4x + 3 và trục hoành bằng:', options: ['8/3', '4/3', '4', '2/3'], answer: 1 },
      { id: 'm_38', level: 'advanced', q: 'Thể tích khối tròn xoay tạo thành khi quay quanh trục Ox hình phẳng giới hạn bởi y = √x, y = 0, x = 4 bằng:', options: ['8π', '16π', '8π/3', '4π'], answer: 0 },
      { id: 'm_39', level: 'advanced', q: 'Trong không gian Oxyz, mặt cầu (S) có tâm I(1; 2; -1) và tiếp xúc với mặt phẳng (P): 2x - y + 2z + 3 = 0. Bán kính của (S) bằng:', options: ['1', '2/3', '3', '1/3'], answer: 3 },
      { id: 'm_40', level: 'advanced', q: 'Phân xưởng A và B sản xuất lần lượt 60% và 40% sản phẩm của một nhà máy. Tỉ lệ phế phẩm của A là 2%, của B là 5%. Lấy ngẫu nhiên một sản phẩm và thấy nó là phế phẩm. Xác suất để sản phẩm đó do phân xưởng A sản xuất là:', options: ['0,6', '0,375', '0,4', '0,012'], answer: 1 },
      { id: 'm_41', level: 'advanced', q: 'Số điểm cực trị của hàm số y = x⁴ - 2x² + 3 là:', options: ['1', '2', '3', '0'], answer: 2 },
      { id: 'm_42', level: 'advanced', q: 'Giá trị của tích phân ∫₀^(π/2) cos x dx bằng:', options: ['0', '1', '-1', 'π/2'], answer: 1 },
      { id: 'm_43', level: 'advanced', q: 'Trong không gian Oxyz, cho hai điểm A(1; 0; 2) và B(3; 2; 0). Độ dài đoạn thẳng AB bằng:', options: ['2√3', '3√2', '6', '12'], answer: 0 },
      { id: 'm_44', level: 'advanced', q: 'Khoảng tứ phân vị ΔQ của mẫu số liệu 2; 4; 5; 7; 8; 10; 12 là:', options: ['5', '6', '4', '10'], answer: 1 },
      { id: 'm_45', level: 'advanced', q: 'Họ nguyên hàm của hàm số f(x) = 1 / cos²x trên khoảng (-π/2; π/2) là:', options: ['-cot x + C', 'tan x + C', '-tan x + C', 'cot x + C'], answer: 1 },
      { id: 'm_46', level: 'advanced', q: 'Cho hàm số y = (2x - 1) / (x + 1). Khẳng định nào sau đây đúng?', options: ['Hàm số đồng biến trên ℝ', 'Hàm số nghịch biến trên (-∞; -1)', 'Hàm số đồng biến trên (-1; +∞)', 'Hàm số có cực trị'], answer: 2 },
      { id: 'm_47', level: 'advanced', q: 'Trong không gian Oxyz, mặt phẳng đi qua M(2; -1; 3) và vuông góc với đường thẳng có vectơ chỉ phương u = (1; 2; -2) có phương trình là:', options: ['x + 2y - 2z + 6 = 0', 'x + 2y - 2z - 6 = 0', 'x - 2y - 2z + 6 = 0', '2x + y - 2z - 3 = 0'], answer: 0 },
      { id: 'm_48', level: 'advanced', q: 'Diện tích hình phẳng giới hạn bởi đồ thị hàm số y = eˣ, trục Ox, đường thẳng x = 0 và x = 1 là:', options: ['e', 'e - 1', 'e + 1', '1 - e'], answer: 1 },
      { id: 'm_49', level: 'advanced', q: 'Cho P(A) = 0,4, P(B) = 0,6 và P(A ∩ B) = 0,24. Hai biến cố A và B có tính chất gì?', options: ['Xung khắc', 'Độc lập', 'Đối nhau', 'Bằng nhau'], answer: 1 },
      { id: 'm_50', level: 'advanced', q: 'Thể tích khối tròn xoay khi quay hình phẳng giới hạn bởi y = x, y = 0, x = 0, x = 2 quanh trục Ox bằng:', options: ['4π/3', '8π/3', '4π', '2π'], answer: 1 }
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
        q: 'She ___ in this company since 2018.',
        options: ['has worked', 'is working', 'works', 'worked'],
        answer: 0
      },

      // --- MỨC ĐỘ DỄ (10 câu: e_1 đến e_10) ---
      { id: 'e_1', level: 'easy', q: 'Marie Curie was awarded the Nobel Prize ___ her great contribution to science.', options: ['to', 'for', 'at', 'with'], answer: 1 },
      { id: 'e_2', level: 'easy', q: 'A person who travels into space is called an ___.', options: ['astronaut', 'architect', 'athlete', 'astronomer'], answer: 0 },
      { id: 'e_3', level: 'easy', q: 'Vietnam is a ___ country with 54 ethnic groups.', options: ['unicultural', 'multicultural', 'uncultural', 'monocultural'], answer: 1 },
      { id: 'e_4', level: 'easy', q: 'People of different cultures should show ___ for each other\'s customs.', options: ['respectful', 'respected', 'respectfully', 'respect'], answer: 3 },
      { id: 'e_5', level: 'easy', q: 'We should use ___ energy such as solar and wind power.', options: ['renewable', 'harmful', 'limited', 'polluted'], answer: 0 },
      { id: 'e_6', level: 'easy', q: '___ is the process of turning waste materials into new products.', options: ['Wasting', 'Polluting', 'Dumping', 'Recycling'], answer: 3 },
      { id: 'e_7', level: 'easy', q: 'More and more people are moving from rural areas to ___ in search of jobs.', options: ['urban areas', 'countryside', 'farms', 'villages'], answer: 0 },
      { id: 'e_8', level: 'easy', q: 'He applied for the job and attended an ___ yesterday.', options: ['interviewee', 'interviewer', 'interview', 'interviewing'], answer: 2 },
      { id: 'e_9', level: 'easy', q: 'Artificial intelligence is changing the way we ___ and work.', options: ['living', 'live', 'lived', 'lives'], answer: 1 },
      { id: 'e_10', level: 'easy', q: 'Students should ___ for the exam carefully.', options: ['preparing', 'prepared', 'preparation', 'prepare'], answer: 3 },

      // --- MỨC ĐỘ TRUNG BÌNH (15 câu: e_11 đến e_25) ---
      { id: 'e_11', level: 'medium', q: 'The new bridge ___ next year.', options: ['is building', 'will build', 'will be built', 'built'], answer: 2 },
      { id: 'e_12', level: 'medium', q: 'Many wild animals are in danger ___ extinction because of illegal hunting.', options: ['from', 'with', 'of', 'on'], answer: 2 },
      { id: 'e_13', level: 'medium', q: 'If it ___ tomorrow, we will cancel the picnic.', options: ['rains', 'rained', 'will rain', 'rain'], answer: 0 },
      { id: 'e_14', level: 'medium', q: 'She asked me ___ I had finished my homework.', options: ['what', 'if', 'that', 'which'], answer: 1 },
      { id: 'e_15', level: 'medium', q: 'The students ___ project is reported in the newspaper are from our school.', options: ['which', 'whose', 'whom', 'who'], answer: 1 },
      { id: 'e_16', level: 'medium', q: 'I\'m looking forward ___ you soon.', options: ['see', 'to see', 'seeing', 'to seeing'], answer: 3 },
      { id: 'e_17', level: 'medium', q: 'My brother is used to ___ up early every morning.', options: ['gets', 'getting', 'got', 'get'], answer: 1 },
      { id: 'e_18', level: 'medium', q: 'We had our house ___ last month.', options: ['paint', 'to paint', 'painting', 'painted'], answer: 3 },
      { id: 'e_19', level: 'medium', q: 'Cloth bags are more ___ than plastic ones.', options: ['environment friendly', 'environmentally friendly', 'environmentally friend', 'environmental friendly'], answer: 1 },
      { id: 'e_20', level: 'medium', q: 'Overcrowding is a major problem in big cities. ___, air pollution is also getting worse.', options: ['Instead', 'Otherwise', 'Moreover', 'However'], answer: 2 },
      { id: 'e_21', level: 'medium', q: '___ the report, she sent it to her boss.', options: ['Finished', 'Finish', 'Having finishing', 'Having finished'], answer: 3 },
      { id: 'e_22', level: 'medium', q: '"We are planning a trip," they said. → They said they ___ a trip.', options: ['are planning', 'will plan', 'were planning', 'planned'], answer: 2 },
      { id: 'e_23', level: 'medium', q: 'Climate change has a serious ___ on agriculture.', options: ['impacting', 'impacts', 'impact', 'impacted'], answer: 2 },
      { id: 'e_24', level: 'medium', q: 'Mark the word that differs in primary stress: "career", "advantage", "employee", "salary".', options: ['salary', 'career', 'advantage', 'employee'], answer: 0 },
      { id: 'e_25', level: 'medium', q: 'There ___ a lot of traffic in big cities at rush hour.', options: ['is', 'have been', 'are', 'were'], answer: 0 },

      // --- MỨC ĐỘ NÂNG CAO / KHÓ (25 câu: e_26 đến e_50) ---
      { id: 'e_26', level: 'advanced', q: 'Unless you ___ harder, you will fail the exam.', options: ['study', 'don\'t study', 'will study', 'studied'], answer: 0 },
      { id: 'e_27', level: 'advanced', q: 'If I had known about the meeting, I ___ there.', options: ['would go', 'would have gone', 'will go', 'had gone'], answer: 1 },
      { id: 'e_28', level: 'advanced', q: 'I wish I ___ the answer yesterday.', options: ['would know', 'know', 'knew', 'had known'], answer: 3 },
      { id: 'e_29', level: 'advanced', q: 'No sooner ___ home than it started to rain.', options: ['she arrived', 'did she arrive', 'she had arrived', 'had she arrived'], answer: 3 },
      { id: 'e_30', level: 'advanced', q: 'The book ___ cover is red belongs to my sister.', options: ['which', 'whose', 'that', 'who'], answer: 1 },
      { id: 'e_31', level: 'advanced', q: 'The professor ___ I spoke yesterday is a leading AI expert.', options: ['to whom', 'whom to', 'who to', 'whom'], answer: 0 },
      { id: 'e_32', level: 'advanced', q: 'Find the mistake: "The number of cars on the road (A) are (B) increasing rapidly, which (C) causes (D) serious traffic jams."', options: ['C (which → that)', 'A (number → numbers)', 'B (are → is)', 'D (causes → cause)'], answer: 2 },
      { id: 'e_33', level: 'advanced', q: 'Arrange the dialogue: a. Yes, I\'m applying for a part-time job at a café. / b. Are you busy this summer? / c. That sounds great! I hope you get it.', options: ['c - b - a', 'a - b - c', 'b - a - c', 'b - c - a'], answer: 2 },
      { id: 'e_34', level: 'advanced', q: '___ you need any help, please let me know.', options: ['Should', 'Might', 'Could', 'Must'], answer: 0 },
      { id: 'e_35', level: 'advanced', q: 'Rewrite: "People say that AI will replace many jobs." → AI ___ replace many jobs.', options: ['is said to', 'said to', 'says to', 'is said that'], answer: 0 },
      { id: 'e_36', level: 'advanced', q: 'Rewrite in reported speech: "I\'ll finish the report tomorrow," he said.', options: ['He said he would finish the report yesterday.', 'He said he had finished the report the day before.', 'He said he will finish the report tomorrow.', 'He said he would finish the report the next day.'], answer: 3 },
      { id: 'e_37', level: 'advanced', q: 'Choose the sentence closest in meaning: "Although he was tired, he kept working."', options: ['Tired as he was, he kept working.', 'As tired he was, he kept working.', 'Tired as he was, he stopped working.', 'Because he was tired, he kept working.'], answer: 0 },
      { id: 'e_38', level: 'advanced', q: 'Not until he left the company ___ how important his job was.', options: ['realised he', 'did he realise', 'he did realise', 'he realised'], answer: 1 },
      { id: 'e_39', level: 'advanced', q: 'Arrange the paragraph: a. Firstly, it helps students develop critical thinking skills. / b. Lifelong learning is essential in today\'s fast-changing world. / c. Therefore, everyone should keep learning throughout their lives. / d. Secondly, it helps workers adapt to new technologies.', options: ['b - d - a - c', 'b - a - d - c', 'a - b - d - c', 'd - a - b - c'], answer: 1 },
      { id: 'e_40', level: 'advanced', q: 'He is ___ talented a programmer that every company wants to hire him.', options: ['too', 'such', 'so', 'very'], answer: 2 },
      { id: 'e_41', level: 'advanced', q: 'The manager has decided to ___ the new software across all departments.', options: ['put off', 'roll out', 'turn down', 'break out'], answer: 1 },
      { id: 'e_42', level: 'advanced', q: 'Had she practiced more regularly, she ___ the speaking contest.', options: ['would win', 'had won', 'would have won', 'won'], answer: 2 },
      { id: 'e_43', level: 'advanced', q: 'Only after the exam ended ___ that she had forgotten to write her name.', options: ['she realised', 'did she realise', 'had she realised', 'she did realise'], answer: 1 },
      { id: 'e_44', level: 'advanced', q: 'It is vital that every citizen ___ environmental regulations.', options: ['obeys', 'obeyed', 'obeying', 'obey'], answer: 3 },
      { id: 'e_45', level: 'advanced', q: 'The research ___, the scientists published their findings in a major journal.', options: ['completed', 'completing', 'having completed', 'being completed'], answer: 2 },
      { id: 'e_46', level: 'advanced', q: '___ the rising cost of living, many young people still choose to live in big cities.', options: ['Although', 'Despite', 'Because of', 'Whereas'], answer: 1 },
      { id: 'e_47', level: 'advanced', q: 'He denied ___ the confidential files from the server.', options: ['to leak', 'leak', 'leaking', 'leaked'], answer: 2 },
      { id: 'e_48', level: 'advanced', q: 'The documentary, ___ last month, won first prize at the festival.', options: ['releasing', 'was released', 'to release', 'released'], answer: 3 },
      { id: 'e_49', level: 'advanced', q: 'Little ___ that the decision would change her career path forever.', options: ['she knew', 'did she know', 'had she known', 'she had known'], answer: 1 },
      { id: 'e_50', level: 'advanced', q: 'They suggested ___ renewable energy sources to reduce carbon emissions.', options: ['to adopt', 'adopt', 'adopting', 'adopted'], answer: 2 },
      { id: 'e_51', level: 'easy', q: 'Mark the word whose underlined part differs in pronunciation: ch(a)nge, innov(a)te, urb(a)n, c(a)pable.', options: ['change', 'innovate', 'urban', 'capable'], answer: 2 }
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
 * Ngân hàng nguồn: 10 dễ / 15 trung bình / 25 nâng cao-khó.
 */
export function pickGrade12Questions(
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
    const extras = shuffleArray([
      ...easyPool,
      ...mediumPool,
      ...advancedPool,
    ].filter(q => !usedIds.has(q.id)));

    for (const item of extras) {
      if (picked.length >= target) break;
      picked.push(item);
    }
  }

  return picked.slice(0, target);
}