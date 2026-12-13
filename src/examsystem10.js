// Ngân hàng câu hỏi trắc nghiệm KIẾN THỨC LỚP 10 (Toán + Tiếng Anh) - nội dung gốc của game.
// Mỗi môn: 1 câu bắt buộc (fixed) + 40 câu chia theo mức độ (12 dễ, 14 trung bình, 8 nâng cao, 6 khó).
// Khi làm bài, hệ thống random 20 câu từ ngân hàng này (luôn có câu fixed), mỗi câu 0,5 điểm.
// Thêm / sửa câu: { id: 'm_41', q: 'Nội dung?', options: ['A','B','C','D'], answer: 0 }  (answer = vị trí đáp án đúng, từ 0 đến 3)

export const QUIZ_BANK = {
  math: {
    subjectName: "Toán",
    icon: "🧮",
    totalPick: 20,
    pointPerQuestion: 0.5, // 20 câu * 0.5 = 10 điểm
    questions: [
      {
        id: 'm_fixed',
        fixed: true, // CÂU BẮT BUỘC LUÔN XUẤT HIỆN
        level: 'fixed',
        q: 'Nghiệm của phương trình x² - 5x + 6 = 0 là:',
        options: ['x = 1 hoặc x = 6', 'x = 2 hoặc x = 3', 'x = -2 hoặc x = -3', 'x = 2 hoặc x = -3'],
        answer: 1
      },
      // --- MỨC ĐỘ DỄ (NHẬN BIẾT): m_1 đến m_12 ---
      { id: 'm_1', level: 'easy', q: 'Cho tập hợp A = {1; 2; 3; 4} và B = {3; 4; 5}. Tập hợp A ∪ B là:', options: ['{3; 4}', '{1; 2; 3; 4; 5}', '{1; 2}', '{5}'], answer: 1 },
      { id: 'm_2', level: 'easy', q: 'Mệnh đề phủ định của mệnh đề P: "∀x ∈ ℝ, x² + 1 > 0" là:', options: ['∀x ∈ ℝ, x² + 1 ≤ 0', '∃x ∈ ℝ, x² + 1 ≤ 0', '∃x ∈ ℝ, x² + 1 < 0', '∀x ∈ ℝ, x² + 1 < 0'], answer: 1 },
      { id: 'm_3', level: 'easy', q: 'Tập xác định của hàm số y = 1 / (x - 3) là:', options: ['ℝ \\ {3}', 'ℝ \\ {-3}', '(3; +∞)', 'ℝ'], answer: 0 },
      { id: 'm_4', level: 'easy', q: 'Trục đối xứng của parabol y = 2x² - 4x + 1 là đường thẳng:', options: ['x = 2', 'x = -1', 'x = 1', 'x = -2'], answer: 2 },
      { id: 'm_5', level: 'easy', q: 'Điểm nào sau đây thuộc miền nghiệm của bất phương trình 2x + y - 3 < 0?', options: ['(1; 1)', '(0; 0)', '(2; 1)', '(1; 2)'], answer: 1 },
      { id: 'm_6', level: 'easy', q: 'Giá trị của sin 30° + cos 60° bằng:', options: ['1', '√3', '1/2', '0'], answer: 0 },
      { id: 'm_7', level: 'easy', q: 'Tam giác ABC vuông tại A, có độ dài |vectơ AB| = 5 và |vectơ AC| = 12. Độ dài của vectơ BC là:', options: ['14', '169', '13', '12'], answer: 2 },
      { id: 'm_8', level: 'easy', q: 'Trong mặt phẳng Oxy, cho vectơ a = (2; -3) và vectơ b = (1; 4). Tọa độ của vectơ a + b là:', options: ['(3; 1)', '(1; -7)', '(3; -1)', '(2; -12)'], answer: 0 },
      { id: 'm_9', level: 'easy', q: 'Trong mặt phẳng Oxy, đường thẳng d: 3x - 2y + 5 = 0 có một vectơ pháp tuyến là:', options: ['n = (3; 2)', 'n = (2; 3)', 'n = (3; -2)', 'n = (-2; 3)'], answer: 2 },
      { id: 'm_10', level: 'easy', q: 'Đường tròn (C): (x - 2)² + (y + 1)² = 9 có tâm I và bán kính R là:', options: ['I(2; -1), R = 3', 'I(-2; 1), R = 9', 'I(2; -1), R = 9', 'I(-2; -1), R = 3'], answer: 0 },
      { id: 'm_11', level: 'easy', q: 'Số cách chọn 3 học sinh từ một nhóm 10 học sinh đi lao động là:', options: ['A₁₀³', 'C₁₀³', '10³', '3!'], answer: 1 },
      { id: 'm_12', level: 'easy', q: 'Gieo một đồng xu cân đối đồng chất 2 lần. Số phần tử của không gian mẫu là:', options: ['2', '4', '6', '8'], answer: 1 },

      // --- MỨC ĐỘ TRUNG BÌNH (THÔNG HIỂU): m_13 đến m_26 ---
      { id: 'm_13', level: 'medium', q: 'Cho hai tập hợp A = [-3; 2) và B = (-1; 4]. Khi đó A ∩ B là:', options: ['[-3; 4]', '(-1; 2)', '[-3; -1)', '[2; 4]'], answer: 1 },
      { id: 'm_14', level: 'medium', q: 'Tọa độ đỉnh I của parabol y = -x² + 2x + 3 là:', options: ['I(-1; 0)', 'I(2; 3)', 'I(1; 4)', 'I(1; -4)'], answer: 2 },
      { id: 'm_15', level: 'medium', q: 'Hàm số y = x² - 4x + 5 đồng biến trên khoảng nào dưới đây?', options: ['(-∞; 2)', '(2; +∞)', '(-∞; -2)', '(-2; +∞)'], answer: 1 },
      { id: 'm_16', level: 'medium', q: 'Tam thức bậc hai f(x) = x² - 4x + 4 nhận giá trị dương khi và chỉ khi:', options: ['x ∈ ℝ', 'x > 2', 'Không có giá trị nào', 'x ∈ ℝ \\ {2}'], answer: 3 },
      { id: 'm_17', level: 'medium', q: 'Tập nghiệm của bất phương trình x² - 3x + 2 < 0 là:', options: ['(-∞; 1) ∪ (2; +∞)', '(1; 2)', '[1; 2]', '(-2; -1)'], answer: 1 },
      { id: 'm_18', level: 'medium', q: 'Tập nghiệm của phương trình √(2x - 3) = x - 3 là:', options: ['{2; 6}', '{2}', '{6}', '∅'], answer: 2 },
      { id: 'm_19', level: 'medium', q: 'Cho tam giác ABC có a = 8, b = 10, góc C = 60°. Độ dài cạnh c bằng:', options: ['2√61', '√74', '6', '2√21'], answer: 3 },
      { id: 'm_20', level: 'medium', q: 'Cho tam giác ABC đều cạnh a. Tích vô hướng của vectơ AB · vectơ AC bằng:', options: ['-a² / 2', 'a² / 2', 'a²√3 / 2', 'a²'], answer: 1 },
      { id: 'm_21', level: 'medium', q: 'Trong mặt phẳng Oxy, cho A(1; 2), B(3; -1), C(-1; 5). Tọa độ trọng tâm G của tam giác ABC là:', options: ['(3; 6)', '(1; -2)', '(1; 2)', '(2; 1)'], answer: 2 },
      { id: 'm_22', level: 'medium', q: 'Khoảng cách từ điểm M(1; -1) đến đường thẳng Δ: 3x - 4y - 2 = 0 bằng:', options: ['5', '3/5', '7/5', '1'], answer: 3 },
      { id: 'm_23', level: 'medium', q: 'Phương trình chính tắc của elip (E) có độ dài trục lớn bằng 10 và tiêu cự bằng 6 là:', options: ['x²/25 + y²/9 = 1', 'x²/25 + y²/16 = 1', 'x²/100 + y²/36 = 1', 'x²/16 + y²/25 = 1'], answer: 1 },
      { id: 'm_24', level: 'medium', q: 'Từ các chữ số 1, 2, 3, 4, 5 lập được bao nhiêu số tự nhiên gồm 3 chữ số đôi một khác nhau?', options: ['125', '10', '60', '15'], answer: 2 },
      { id: 'm_25', level: 'medium', q: 'Hệ số của x³ trong khai triển nhị thức Newton của (x + 2)⁴ là:', options: ['32', '24', '4', '8'], answer: 3 },
      { id: 'm_26', level: 'medium', q: 'Một hộp có 5 bi đỏ và 4 bi xanh. Lấy ngẫu nhiên 2 bi. Xác suất để lấy được 2 bi cùng màu là:', options: ['5/9', '4/9', '5/18', '1/3'], answer: 1 },

      // --- MỨC ĐỘ NÂNG CAO (VẬN DỤNG): m_27 đến m_34 ---
      { id: 'm_27', level: 'advanced', q: 'Tìm tất cả các giá trị của tham số m để phương trình x² - 2(m - 1)x + m² - 3m = 0 có hai nghiệm phân biệt x₁, x₂ thỏa mãn x₁² + x₂² = 8:', options: ['m = -1', 'm = 2 hoặc m = -1', 'm = 2', 'm = 1'], answer: 2 },
      { id: 'm_28', level: 'advanced', q: 'Bất phương trình x² - 2mx + 2m + 3 > 0 nghiệm đúng với mọi x ∈ ℝ khi và chỉ khi:', options: ['m < -1 hoặc m > 3', '-1 ≤ m ≤ 3', '-3 < m < 1', '-1 < m < 3'], answer: 3 },
      { id: 'm_29', level: 'advanced', q: 'Số nghiệm của phương trình √(x² - 4x + 3) = √(1 - x) là:', options: ['2', '1', '0', '3'], answer: 1 },
      { id: 'm_30', level: 'advanced', q: 'Cho tam giác ABC có AB = 5, AC = 8, góc A = 60°. Bán kính đường tròn ngoại tiếp R của tam giác ABC là:', options: ['7', '14√3 / 3', '7√3 / 3', '7/2'], answer: 2 },
      { id: 'm_31', level: 'advanced', q: 'Trong mặt phẳng Oxy, cho tam giác ABC có A(1; 1), B(3; 2), C(2; 4). Diện tích tam giác ABC bằng:', options: ['5', '3/2', '3', '5/2'], answer: 3 },
      { id: 'm_32', level: 'advanced', q: 'Phương trình đường tròn đi qua ba điểm A(1; 2), B(5; 2), C(1; -3) có tâm I là:', options: ['I(3; 1/2)', 'I(3; -1/2)', 'I(-3; 1/2)', 'I(6; -1)'], answer: 1 },
      { id: 'm_33', level: 'advanced', q: 'Số hạng không chứa x trong khai triển của (x² + 1/x)⁶ (với x ≠ 0) là:', options: ['20', '6', '15', '1'], answer: 2 },
      { id: 'm_34', level: 'advanced', q: 'Xếp ngẫu nhiên 4 bạn nam và 3 bạn nữ thành một hàng ngang. Xác suất để 3 bạn nữ luôn đứng cạnh nhau là:', options: ['2/7', '1/35', '6/35', '1/7'], answer: 3 },

      // --- MỨC ĐỘ KHÓ (VẬN DỤNG CAO): m_35 đến m_40 ---
      { id: 'm_35', level: 'advanced', q: 'Có bao nhiêu giá trị nguyên của tham số m ∈ [-10; 10] để hàm số y = √(x² - 2mx + 4) có tập xác định là ℝ?', options: ['4', '5', '3', '21'], answer: 1 },
      { id: 'm_36', level: 'advanced', q: 'Cho parabol (P): y = x² - 4x + 3 và đường thẳng d: y = mx + 3. Giá trị của m để d cắt (P) tại hai điểm phân biệt A, B sao cho diện tích tam giác OAB bằng 6 là:', options: ['m = 2 hoặc m = -6', 'm = 4 hoặc m = -4', 'm = 0 hoặc m = -8', 'm = -2 hoặc m = -6'], answer: 2 },
      { id: 'm_37', level: 'advanced', q: 'Cho tam giác ABC vuông cân tại A có AB = a. Điểm M di động trên cạnh BC. Giá trị nhỏ nhất của biểu thức P = |vectơ MA + vectơ MB + 2·vectơ MC| bằng:', options: ['a√2', '2a', 'a', 'a√2 / 2'], answer: 3 },
      { id: 'm_38', level: 'advanced', q: 'Trong mặt phẳng Oxy, cho đường tròn (C): (x - 1)² + (y - 2)² = 4 và điểm M(3; 4). Từ M kẻ hai tiếp tuyến MA, MB đến (C) (A, B là tiếp điểm). Phương trình đường thẳng AB là:', options: ['x + y - 3 = 0', 'x + y - 5 = 0', '2x + 2y - 7 = 0', 'x - y + 1 = 0'], answer: 1 },
      { id: 'm_39', level: 'advanced', q: 'Có bao nhiêu số tự nhiên gồm 5 chữ số đôi một khác nhau được lập từ các chữ số 0, 1, 2, 3, 4, 5, 6 sao cho số đó chia hết cho 5 và luôn có mặt chữ số 1?', options: ['360', '480', '444', '300'], answer: 2 },
      { id: 'm_40', level: 'advanced', q: 'Gọi S là tập hợp tất cả các số tự nhiên có 4 chữ số đôi một khác nhau lập từ tập {1; 2; 3; 4; 5; 6; 7}. Chọn ngẫu nhiên một số từ S. Xác suất để số được chọn có tổng các chữ số là một số lẻ bằng:', options: ['17/35', '1/2', '4/7', '16/35'], answer: 3 }
    ]
  },

  english: {
    subjectName: "Tiếng Anh",
    icon: "🔤",
    totalPick: 20,
    pointPerQuestion: 0.5,
    questions: [
      {
        id: 'e_fixed',
        fixed: true,
        level: 'fixed',
        q: 'She ___ to school every day.',
        options: ['go', 'goes', 'going', 'gone'],
        answer: 1
      },
      // --- MỨC ĐỘ DỄ (NHẬN BIẾT): e_1 đến e_12 ---
      { id: 'e_1', level: 'easy', q: 'I ___ watching TV when my mother came home yesterday.', options: ['am', 'were', 'was', 'be'], answer: 2 },
      { id: 'e_2', level: 'easy', q: 'In my family, my father is the ___ who earns money to support us.', options: ['homemaker', 'breadwinner', 'housewife', 'servant'], answer: 1 },
      { id: 'e_3', level: 'easy', q: 'You should turn ___ all electrical appliances before leaving the room to save energy.', options: ['on', 'up', 'off', 'in'], answer: 2 },
      { id: 'e_4', level: 'easy', q: 'Son Tung M-TP is a famous Vietnamese pop ___ with millions of fans.', options: ['composer', 'idol', 'audience', 'judge'], answer: 1 },
      { id: 'e_5', level: 'easy', q: 'If it rains tomorrow, we ___ the outdoor volunteer activity.', options: ['cancel', 'will cancel', 'cancelled', 'would cancel'], answer: 1 },
      { id: 'e_6', level: 'easy', q: 'This is the ___ smartphone I have ever used.', options: ['good', 'better', 'best', 'most good'], answer: 2 },
      { id: 'e_7', level: 'easy', q: 'A smartphone is a useful ___ that helps students look up new words easily.', options: ['device', 'software', 'hardware', 'battery'], answer: 0 },
      { id: 'e_8', level: 'easy', q: 'Doing ___ work helps teenagers become more responsible and sympathetic.', options: ['voluntary', 'volunteer', 'voluntarily', 'volunteered'], answer: 0 },
      { id: 'e_9', level: 'easy', q: 'Look at those dark clouds! It ___ rain soon.', options: ['will', 'is going to', 'is', 'shall'], answer: 1 },
      { id: 'e_10', level: 'easy', q: 'Mark the word whose underlined part differs in pronunciation: c(o)mputer, c(o)mmunity, pr(o)tect, (o)rphanage.', options: ['computer', 'community', 'protect', 'orphanage'], answer: 3 },
      { id: 'e_11', level: 'easy', q: 'Women should be given the same job ___ as men in modern society.', options: ['opportunities', 'equal', 'treatments', 'differences'], answer: 0 },
      { id: 'e_12', level: 'easy', q: 'Choose the word CLOSEST in meaning to "eliminate": We must eliminate gender discrimination.', options: ['create', 'remove', 'support', 'keep'], answer: 1 },

      // --- MỨC ĐỘ TRUNG BÌNH (THÔNG HIỂU): e_13 đến e_26 ---
      { id: 'e_13', level: 'medium', q: 'A lot of trees ___ in the school yard by the students last Sunday.', options: ['planted', 'were planted', 'are planted', 'have planted'], answer: 1 },
      { id: 'e_14', level: 'medium', q: 'My parents don\'t let me ___ out late at night with my friends.', options: ['to stay', 'staying', 'stay', 'stayed'], answer: 2 },
      { id: 'e_15', level: 'medium', q: 'We decided ___ part in the Green Summer Campaign to clean up the local beach.', options: ['taking', 'to take', 'take', 'took'], answer: 1 },
      { id: 'e_16', level: 'medium', q: 'The man ___ is talking to our English teacher is a famous environmentalist.', options: ['which', 'whom', 'who', 'whose'], answer: 2 },
      { id: 'e_17', level: 'medium', q: 'Vietnam has become an active member of many international ___ such as ASEAN and the UN.', options: ['organise', 'organisers', 'organisations', 'organised'], answer: 2 },
      { id: 'e_18', level: 'medium', q: 'I ___ my best friend since we were in grade 6.', options: ['know', 'knew', 'have known', 'am knowing'], answer: 2 },
      { id: 'e_19', level: 'medium', q: 'Electronic waste is harmful ___ both human health and the environment.', options: ['for', 'to', 'with', 'at'], answer: 1 },
      { id: 'e_20', level: 'medium', q: 'He wanted to win the singing competition, ___ he practiced every single day.', options: ['but', 'or', 'so', 'for'], answer: 2 },
      { id: 'e_21', level: 'medium', q: 'Choose the word OPPOSITE in meaning to "generous": She is always generous to poor children.', options: ['kind', 'mean', 'helpful', 'friendly'], answer: 1 },
      { id: 'e_22', level: 'medium', q: 'Ecotourism helps tourists learn how to ___ the local wildlife and culture.', options: ['destroy', 'pollute', 'protect', 'hunt'], answer: 2 },
      { id: 'e_23', level: 'medium', q: 'Mark the word that differs in primary stress: "inventor", "computer", "charity", "equipment".', options: ['inventor', 'computer', 'charity', 'equipment'], answer: 2 },
      { id: 'e_24', level: 'medium', q: 'While I ___ for the bus, I saw an old friend from secondary school.', options: ['waited', 'was waiting', 'am waiting', 'have waited'], answer: 1 },
      { id: 'e_25', level: 'medium', q: 'Using public transport instead of private cars helps reduce our carbon ___.', options: ['dioxide', 'energy', 'emission', 'footprint'], answer: 3 },
      { id: 'e_26', level: 'medium', q: 'Arrange the dialogue: a. That sounds great! What time shall we meet? / b. Would you like to join our clean-up event this Sunday? / c. Let\'s meet at 7 a.m. at the school gate.', options: ['a - b - c', 'b - a - c', 'b - c - a', 'c - a - b'], answer: 1 },

      // --- MỨC ĐỘ NÂNG CAO (VẬN DỤNG): e_27 đến e_34 ---
      { id: 'e_27', level: 'advanced', q: 'If I ___ you, I would apply for that scholarship to study abroad.', options: ['am', 'was', 'were', 'had been'], answer: 2 },
      { id: 'e_28', level: 'advanced', q: 'This is the village ___ my grandparents were born and grew up.', options: ['which', 'where', 'that', 'when'], answer: 1 },
      { id: 'e_29', level: 'advanced', q: 'The more plastic bags people use, ___ the environment becomes.', options: ['the polluted', 'more polluted', 'the more polluted', 'the most polluted'], answer: 2 },
      { id: 'e_30', level: 'advanced', q: 'Child marriage must ___ in all rural areas to protect young girls\' rights.', options: ['stop', 'be stopped', 'be stopping', 'stopped'], answer: 1 },
      { id: 'e_31', level: 'advanced', q: 'She asked me ___ I was interested in joining the school music club.', options: ['what', 'whether', 'that', 'who'], answer: 1 },
      { id: 'e_32', level: 'advanced', q: 'Find the mistake: "The books (A) whose I borrowed (B) from the library (C) yesterday are very (D) interesting."', options: ['B (from -> in)', 'C (are -> is)', 'A (whose -> which)', 'D (interesting -> interested)'], answer: 2 },
      { id: 'e_33', level: 'advanced', q: 'Arrange the email: a. I am writing to apply for the volunteer position at your center. / b. Dear Sir or Madam, / c. I look forward to hearing from you soon. / d. I have experience in teaching children and organizing games.', options: ['b - d - a - c', 'a - b - d - c', 'b - a - c - d', 'b - a - d - c'], answer: 3 },
      { id: 'e_34', level: 'advanced', q: 'Vietnam is one of the ___ destinations for foreign investors in Southeast Asia.', options: ['more attractive', 'most attractive', 'as attractive', 'attractively'], answer: 1 },

      // --- MỨC ĐỘ KHÓ (VẬN DỤNG CAO): e_35 đến e_40 ---
      { id: 'e_35', level: 'advanced', q: 'Rewrite the sentence: "They started building this eco-friendly school two years ago."', options: ['They built this eco-friendly school since two years.', 'They have built this eco-friendly school for two years.', 'This eco-friendly school was built for two years.', 'They have started building this school two years ago.'], answer: 1 },
      { id: 'e_36', level: 'advanced', q: 'Combine the sentences: "The invention is the smartphone. It has changed the way we communicate."', options: ['The invention which it has changed the way we communicate is the smartphone.', 'The smartphone is the invention that has changed the way we communicate.', 'The smartphone, that has changed the way we communicate, is the invention.', 'The invention whom has changed the way we communicate is the smartphone.'], answer: 1 },
      { id: 'e_37', level: 'advanced', q: 'Rewrite in reported speech: "I will take part in the green campaign tomorrow," Nam said.', options: ['Nam said he will take part in the green campaign the next day.', 'Nam said he would take part in the green campaign tomorrow.', 'Nam said he would take part in the green campaign the following day.', 'Nam said I would take part in the green campaign the following day.'], answer: 2 },
      { id: 'e_38', level: 'advanced', q: 'Hardly ___ the classroom when the bell rang for the English test.', options: ['I had entered', 'did I enter', 'had I entered', 'I entered'], answer: 2 },
      { id: 'e_39', level: 'advanced', q: 'Arrange the paragraph: a. First, it allows students to access a huge source of online learning materials. / b. In conclusion, laptops bring great benefits to modern education if used properly. / c. Moreover, students can easily collaborate on group projects via cloud apps. / d. Using laptops in class has several advantages for high school students.', options: ['a - c - d - b', 'd - c - a - b', 'a - d - c - b', 'd - a - c - b'], answer: 3 },
      { id: 'e_40', level: 'advanced', q: 'Not only ___ fluent in English, but she also works as a volunteer tour guide for foreign visitors.', options: ['she is', 'is she', 'she was', 'does she'], answer: 1 }
    ]
  }
};
