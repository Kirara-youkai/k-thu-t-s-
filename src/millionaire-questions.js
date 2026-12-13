// ===== BỘ CÂU HỎI "AI LÀ TRIỆU PHÚ – THỬ THÁCH KIẾN THỨC VÀ TƯ DUY" =====
// Ngân hàng 30 câu hỏi thuộc 8 lĩnh vực:
// Toán học, Ngữ văn, Khoa học, Lịch sử, Địa lý, Tin học, Kiến thức đời sống, Kiến thức về AI & An toàn dữ liệu.
// Mỗi ván bốc ngẫu nhiên 15 câu (QUESTIONS_PER_GAME).
export const QUESTIONS = [
  // --- Toán học ---
  {
    q: '[Toán học] Một hình tam giác vuông có hai cạnh góc vuông dài 6 cm và 8 cm. Độ dài cạnh huyền của tam giác đó là bao nhiêu?',
    a: ['10 cm', '12 cm', '14 cm', '9 cm'],
    correct: 0,
  },
  {
    q: '[Toán học] Tổng số đo các góc trong của một tứ giác bất kỳ luôn bằng bao nhiêu độ?',
    a: ['180 độ', '270 độ', '360 độ', '540 độ'],
    correct: 2,
  },
  {
    q: '[Toán học] Nếu một bạn đọc sách với tốc độ đều 20 trang trong 40 phút, thì với tốc độ đó bạn đọc 45 trang hết bao lâu?',
    a: ['75 phút', '90 phút', '80 phút', '100 phút'],
    correct: 1,
  },
  {
    q: '[Toán học] Trong một hộp có 3 bi đỏ và 7 bi xanh giống hệt nhau. Lấy ngẫu nhiên 1 viên bi, xác suất lấy được bi đỏ là bao nhiêu?',
    a: ['30%', '40%', '70%', '25%'],
    correct: 0,
  },

  // --- Ngữ văn ---
  {
    q: '[Ngữ văn] Ai là tác giả của tác phẩm "Truyện Kiều" — kiệt tác văn học cổ điển Việt Nam?',
    a: ['Nguyễn Du', 'Nguyễn Trãi', 'Hồ Xuân Hương', 'Nguyễn Đình Chiểu'],
    correct: 0,
  },
  {
    q: '[Ngữ văn] Trong câu: "Mặt trời xuống biển như hòn lửa", biện pháp tu từ nào được sử dụng?',
    a: ['Ẩn dụ', 'So sánh', 'Hoán dụ', 'Nói giảm nói tránh'],
    correct: 1,
  },
  {
    q: '[Ngữ văn] Khi viết một bài văn nghị luận có sử dụng tài liệu tham khảo hoặc gợi ý ý tưởng, điều gì làm nên giá trị cốt lõi của bài viết?',
    a: ['Chiều dài thật nhiều trang bất kể trùng lặp', 'Quan điểm rõ ràng, dẫn chứng xác thực và giọng văn chân thật của người viết', 'Dùng thật nhiều từ ngữ cầu kỳ khó hiểu', 'Chép nguyên văn phần mở bài mẫu trên mạng'],
    correct: 1,
  },
  {
    q: '[Ngữ văn] Tác phẩm "Bình Ngô đại cáo" gắn liền với sự kiện lịch sử vĩ đại nào và do ai soạn thảo?',
    a: ['Kháng chiến chống quân Minh · Nguyễn Trãi', 'Kháng chiến chống Tống · Lý Thường Kiệt', 'Chiến thắng Ngọc Hồi - Đống Đa · Ngô Thì Nhậm', 'Khởi nghĩa Hai Bà Trưng · Lê Quý Đôn'],
    correct: 0,
  },

  // --- Khoa học (Vật lý / Hóa / Sinh) ---
  {
    q: '[Khoa học] Ở thực vật xanh, quá trình nào sử dụng ánh sáng mặt trời để tổng hợp chất hữu cơ từ khí CO2 và nước?',
    a: ['Hô hấp tế bào', 'Quang hợp', 'Thoát hơi nước', 'Lên men'],
    correct: 1,
  },
  {
    q: '[Khoa học] Trên Trái Đất ở điều kiện áp suất khí quyển tiêu chuẩn (1 atm), nước tinh khiết sôi ở nhiệt độ bao nhiêu?',
    a: ['80 °C', '90 °C', '100 °C', '120 °C'],
    correct: 2,
  },
  {
    q: '[Khoa học] Khí nào chiếm tỉ lệ thể tích lớn nhất (khoảng 78%) trong bầu khí quyển Trái Đất?',
    a: ['Oxy (O2)', 'Nitơ (N2)', 'Cacbon đioxit (CO2)', 'Hydro (H2)'],
    correct: 1,
  },
  {
    q: '[Khoa học] Đơn vị đo cường độ dòng điện trong hệ đo lường quốc tế SI là gì?',
    a: ['Vôn (V)', 'Ôm (Ω)', 'Ampe (A)', 'Oát (W)'],
    correct: 2,
  },

  // --- Lịch sử ---
  {
    q: '[Lịch sử] Năm 1945, Chủ tịch Hồ Chí Minh đọc bản Tuyên ngôn Độc lập khai sinh nước Việt Nam Dân chủ Cộng hòa tại đâu?',
    a: ['Quảng trường Ba Đình (Hà Nội)', 'Bến Nhà Rồng (TP.HCM)', 'Cố đô Huế', 'Tân Trào (Tuyên Quang)'],
    correct: 0,
  },
  {
    q: '[Lịch sử] Vào năm 938, vị anh hùng dân tộc nào đã lãnh đạo nhân dân ta đánh thắng quân Nam Hán trên sông Bạch Đằng?',
    a: ['Đinh Bộ Lĩnh', 'Ngô Quyền', 'Lê Hoàn', 'Trần Hưng Đạo'],
    correct: 1,
  },
  {
    q: '[Lịch sử] Chiến dịch lịch sử nào diễn ra vào năm 1954 đã kết thúc 9 năm kháng chiến trường kỳ chống thực dân Pháp?',
    a: ['Chiến dịch Biên giới', 'Chiến dịch Điện Biên Phủ', 'Chiến dịch Việt Bắc', 'Chiến dịch Tây Nguyên'],
    correct: 1,
  },
  {
    q: '[Lịch sử] Vị vua nào đã ban hành "Chiếu dời đô" năm 1010, chuyển kinh đô từ Hoa Lư ra thành Đại La (Thăng Long)?',
    a: ['Lý Thái Tổ', 'Lê Lợi', 'Trần Nhân Tông', 'Quang Trung'],
    correct: 0,
  },

  // --- Địa lý ---
  {
    q: '[Địa lý] Dãy núi nào được mệnh danh là "nóc nhà Đông Dương" với đỉnh Phan-xi-păng cao 3.147,3 m?',
    a: ['Dãy Trường Sơn', 'Dãy Hoàng Liên Sơn', 'Dãy Bạch Mã', 'Dãy Đông Triều'],
    correct: 1,
  },
  {
    q: '[Địa lý] Đồng bằng nào có diện tích lớn nhất Việt Nam, nổi tiếng là vựa lúa lớn nhất cả nước?',
    a: ['Đồng bằng sông Hồng', 'Đồng bằng sông Cửu Long', 'Đồng bằng duyên hải miền Trung', 'Cao nguyên Mộc Châu'],
    correct: 1,
  },
  {
    q: '[Địa lý] Đường kinh tuyến gốc (0 độ) đi qua đài thiên văn Greenwich nằm ở quốc gia nào?',
    a: ['Pháp', 'Vương quốc Anh', 'Mỹ', 'Nhật Bản'],
    correct: 1,
  },
  {
    q: '[Địa lý] Sông nào dài nhất khu vực Đông Nam Á, chảy qua 6 quốc gia trước khi đổ ra Biển Đông qua 9 cửa?',
    a: ['Sông Hồng', 'Sông Mê Kông (Cửu Long)', 'Sông Đà', 'Sông Đồng Nai'],
    correct: 1,
  },

  // --- Tin học ---
  {
    q: '[Tin học] Trong khoa học máy tính, 1 Byte tương đương với bao nhiêu bit?',
    a: ['4 bit', '8 bit', '16 bit', '32 bit'],
    correct: 1,
  },
  {
    q: '[Tin học] Giao thức nào có biểu tượng ổ khóa bảo mật trên trình duyệt web, giúp mã hóa dữ liệu trao đổi giữa máy bạn và máy chủ?',
    a: ['HTTP', 'HTTPS', 'FTP', 'TXT'],
    correct: 1,
  },
  {
    q: '[Tin học] Tổ hợp phím tắt nào thường dùng để hoàn tác (Undo) thao tác vừa thực hiện trên hầu hết phần mềm máy tính?',
    a: ['Ctrl + C', 'Ctrl + V', 'Ctrl + Z', 'Ctrl + S'],
    correct: 2,
  },

  // --- Kiến thức đời sống ---
  {
    q: '[Đời sống] Khi vừa học bài xong và chuẩn bị cho một kỳ thi sáng hôm sau, thói quen nào giúp não bộ ghi nhớ hiệu quả và tỉnh táo nhất?',
    a: ['Thức trắng đêm cày liên tục đến sáng', 'Ôn theo khung giờ hợp lý, ngủ đủ giấc và chuẩn bị cặp sách từ tối hôm trước', 'Chỉ đọc lướt lúc đang ngái ngủ trên xe', 'Vừa học vừa mở hàng chục tab trò chuyện liên tục'],
    correct: 1,
  },
  {
    q: '[Đời sống] Để giảm mỏi mắt khi học trên máy tính (quy tắc 20-20-20), cứ sau 20 phút làm việc bạn nên làm gì?',
    a: ['Tăng độ sáng màn hình lên 100%', 'Nhìn ra xa khoảng 20 feet (6 mét) trong ít nhất 20 giây', 'Nhìn sát vào màn hình hơn để đọc nhanh', 'Thức thêm 20 phút rồi mới chớp mắt'],
    correct: 1,
  },
  {
    q: '[Đời sống] Khi một người bạn thân nhờ giúp bài tập vào phút chót trước giờ nộp, cách giúp vừa giữ tình bạn vừa giúp bạn tiến bộ là gì?',
    a: ['Gửi nguyên bài làm của mình cho bạn chép cho nhanh', 'Hướng dẫn bạn hướng giải từng bước hoặc chỉ ra lỗi sai để bạn tự hoàn thành', 'Từ chối và cắt liên lạc luôn', 'Nhờ AI giải rồi chép sang hai bản giống hệt nhau'],
    correct: 1,
  },

  // --- Kiến thức về AI & An toàn dữ liệu ---
  {
    q: '[AI & Dữ liệu] Hiện tượng mô hình AI tạo sinh viết ra câu trả lời nghe rất trôi chảy, tự tin nhưng sai sự thật được gọi là gì?',
    a: ['Ảo giác AI (Hallucination)', 'Nâng cấp phần cứng', 'Lưu trữ đám mây', 'Nén dữ liệu không mất mát'],
    correct: 0,
  },
  {
    q: '[AI & Dữ liệu] Khi tham gia đăng ký một cuộc thi học sinh trên website, cách xử lý dữ liệu cá nhân nào là thông minh và an toàn nhất?',
    a: ['Kiểm tra tên miền trang web và chỉ điền thông tin tối thiểu được yêu cầu (tên, lớp)', 'Điền luôn mật khẩu tài khoản cá nhân và số CCCD phòng trường hợp cần xác minh', 'Dùng chung một mật khẩu đơn giản cho mọi website', 'Tắt toàn bộ cảnh báo trình duyệt cho đỡ phiền'],
    correct: 0,
  },
  {
    q: '[AI & Dữ liệu] Nếu muốn dùng AI hỗ trợ ôn tập cho một kỳ thi quan trọng, cách sử dụng nào mang lại hiệu quả thực chất nhất?',
    a: ['Nhờ AI đoán đề rồi học tủ nguyên văn bài mẫu', 'Nhờ AI tạo câu hỏi luyện tập, tự giải trước rồi đối chiếu cách lập luận', 'Chép toàn bộ lời giải của AI mà không cần đọc lại', 'Không bao giờ sử dụng công cụ số cho bất kỳ việc gì'],
    correct: 1,
  },
  {
    q: '[AI & Dữ liệu] Khi một người đề nghị trả tiền để bạn gửi ảnh bạn học cho họ đưa lên phần mềm AI chỉnh sửa chế ảnh, lựa chọn đúng đắn là gì?',
    a: ['Đồng ý nếu họ hứa chỉ xem trong nhóm nhỏ', 'Từ chối dứt khoát và tôn trọng quyền riêng tư, hình ảnh của bạn học', 'Gửi ảnh mờ để tránh bị nhận ra', 'Nhận tiền rồi xóa tin nhắn ngay'],
    correct: 1,
  },
];

// ===== Cài đặt chung =====
export const QUESTIONS_PER_GAME = 15;
export const TIME_PER_QUESTION = 30;
export const SAFE_LEVELS = [5, 10];
export const SHUFFLE_ANSWERS = true;
export const PRIZE_TABLE = [200000, 400000, 600000, 1000000, 2000000, 3000000, 6000000, 10000000, 14000000, 22000000, 30000000, 40000000, 80000000, 150000000, 250000000];
