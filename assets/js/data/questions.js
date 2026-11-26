// Bộ câu hỏi của 3 bài trắc nghiệm.
// 1) Sở thích nghề nghiệp: 48 câu RIASEC Markers (Armstrong, Allison & Rounds, 2008),
//    bộ câu hỏi công khai (public domain) của Interest Item Pool. Bản dịch tiếng Việt do La Bàn Nghề thực hiện.
// 2) Tính cách: 50 câu IPIP Big-Five Factor Markers (Goldberg, 1992), thuộc International
//    Personality Item Pool, công khai (public domain). Bản dịch tiếng Việt do La Bàn Nghề thực hiện.
// 3) Năng lực tự đánh giá: 12 lĩnh vực, do La Bàn Nghề soạn để đối chiếu với nhóm kiến thức (Knowledge) của O*NET.

export const RIASEC = {
  R: {
    key: 'R', name: 'Kỹ thuật', full: 'Thực tế – Kỹ thuật', en: 'Realistic',
    emoji: 'Hammer and wrench/3D/hammer_and_wrench_3d.png',
    like: 'Bạn thích làm việc với máy móc, dụng cụ, cây cối hay con vật, và thấy vui khi nhìn thấy kết quả do chính tay mình làm ra.',
    nick: 'Người bắt tay vào làm', verb: 'tự tay làm ra hoặc sửa được một thứ gì đó',
    place: 'Xưởng, công trường, nhà máy, ngoài trời, phòng kỹ thuật.',
  },
  I: {
    key: 'I', name: 'Nghiên cứu', full: 'Nghiên cứu', en: 'Investigative',
    emoji: 'Microscope/3D/microscope_3d.png',
    like: 'Bạn hay đặt câu hỏi "tại sao", thích quan sát, phân tích và không ngại những bài toán khó.',
    nick: 'Người thích tìm hiểu', verb: 'tìm ra lý do vì sao mọi thứ lại như vậy',
    place: 'Phòng thí nghiệm, bệnh viện, viện nghiên cứu, công ty công nghệ.',
  },
  A: {
    key: 'A', name: 'Nghệ thuật', full: 'Nghệ thuật', en: 'Artistic',
    emoji: 'Artist palette/3D/artist_palette_3d.png',
    like: 'Bạn thích thể hiện ý tưởng qua hình ảnh, âm nhạc, câu chữ hay chuyển động, và dễ thấy gò bó khi phải làm theo khuôn mẫu.',
    nick: 'Người sáng tạo', verb: 'nghĩ ra ý tưởng mới rồi thể hiện theo cách của riêng mình',
    place: 'Studio, tòa soạn, sân khấu, công ty thiết kế, quảng cáo.',
  },
  S: {
    key: 'S', name: 'Xã hội', full: 'Xã hội', en: 'Social',
    emoji: 'Handshake/3D/handshake_3d.png',
    like: 'Bạn thích giảng giải, chăm sóc, lắng nghe người khác, và thấy vui khi ai đó tiến bộ nhờ mình.',
    nick: 'Người giúp đỡ', verb: 'giúp người khác hiểu ra, khỏe hơn hoặc tiến bộ hơn',
    place: 'Trường học, bệnh viện, trung tâm tư vấn, tổ chức cộng đồng.',
  },
  E: {
    key: 'E', name: 'Kinh doanh', full: 'Dám làm – Kinh doanh', en: 'Enterprising',
    emoji: 'Rocket/3D/rocket_3d.png',
    like: 'Bạn thích thuyết phục, dẫn dắt, buôn bán, dám ra quyết định và chấp nhận rủi ro để đạt mục tiêu.',
    nick: 'Người dẫn dắt', verb: 'thuyết phục người khác, kéo cả nhóm đi tới mục tiêu',
    place: 'Công ty, cửa hàng, khách sạn, startup, văn phòng kinh doanh.',
  },
  C: {
    key: 'C', name: 'Nghiệp vụ', full: 'Nghiệp vụ – Quy củ', en: 'Conventional',
    emoji: 'Card index dividers/3D/card_index_dividers_3d.png',
    like: 'Bạn thích làm việc với số liệu, hồ sơ và quy trình rõ ràng, làm gì cũng cẩn thận và muốn mọi thứ ngăn nắp.',
    nick: 'Người sắp xếp', verb: 'sắp xếp số liệu, giấy tờ, quy trình cho gọn gàng, chính xác',
    place: 'Văn phòng, ngân hàng, phòng kế toán, kho, cơ quan hành chính.',
  },
};
export const RIASEC_ORDER = ['R', 'I', 'A', 'S', 'E', 'C'];

export const HOLLAND_SCALE = [
  { v: 1, label: 'Không thích' },
  { v: 2, label: 'Hơi không thích' },
  { v: 3, label: 'Bình thường' },
  { v: 4, label: 'Hơi thích' },
  { v: 5, label: 'Thích' },
];

const H = {
  R: [
    'Kiểm tra chất lượng linh kiện trước khi xuất xưởng',
    'Lát gạch nền hoặc ốp gạch tường',
    'Làm việc trên giàn khoan dầu khí ngoài khơi',
    'Lắp ráp linh kiện điện tử',
    'Vận hành máy mài trong nhà máy',
    'Sửa vòi nước bị hỏng',
    'Lắp ráp sản phẩm trong nhà máy',
    'Lát sàn cho các căn nhà',
  ],
  I: [
    'Tìm hiểu cấu tạo cơ thể người',
    'Quan sát, tìm hiểu tập tính của động vật',
    'Nghiên cứu về thực vật hoặc động vật',
    'Tìm ra một cách chữa bệnh mới',
    'Làm nghiên cứu sinh học',
    'Nghiên cứu cá voi và các sinh vật biển',
    'Làm việc trong phòng thí nghiệm sinh học',
    'Vẽ bản đồ đáy đại dương',
  ],
  A: [
    'Chỉ huy một dàn hợp xướng',
    'Đạo diễn một vở kịch',
    'Thiết kế hình ảnh cho tạp chí',
    'Sáng tác một bài hát',
    'Viết sách hoặc kịch bản',
    'Chơi một nhạc cụ',
    'Đóng thế các pha hành động cho phim',
    'Thiết kế sân khấu, bối cảnh cho vở diễn',
  ],
  S: [
    'Tư vấn chọn nghề cho người khác',
    'Làm tình nguyện cho một tổ chức phi lợi nhuận',
    'Giúp người đang gặp vấn đề với rượu bia hoặc chất gây nghiện',
    'Hướng dẫn một người tập bài thể dục',
    'Giúp người khác gỡ rối chuyện gia đình',
    'Trông và tổ chức hoạt động cho trẻ em ở trại hè',
    'Dạy trẻ em tập đọc',
    'Giúp người cao tuổi trong sinh hoạt hằng ngày',
  ],
  E: [
    'Bán nhượng quyền chuỗi nhà hàng cho nhà đầu tư',
    'Bán hàng ở trung tâm thương mại',
    'Quản lý hoạt động của một khách sạn',
    'Mở và điều hành một tiệm làm tóc',
    'Quản lý một phòng ban trong công ty lớn',
    'Quản lý một cửa hàng quần áo',
    'Bán nhà, bán bất động sản',
    'Kinh doanh một cửa hàng đồ chơi',
  ],
  C: [
    'Tính và lập bảng lương hằng tháng cho cả văn phòng',
    'Kiểm kê hàng trong kho bằng máy quét cầm tay',
    'Dùng phần mềm để lập hóa đơn cho khách hàng',
    'Quản lý hồ sơ nhân viên',
    'Tính toán và ghi chép số liệu thống kê',
    'Dùng máy tính cầm tay để tính toán số liệu',
    'Xử lý giao dịch ngân hàng cho khách',
    'Ghi sổ hàng nhập, hàng xuất',
  ],
};

// Xen kẽ R, I, A, S, E, C để không làm liền 8 câu cùng nhóm.
export const HOLLAND_ITEMS = [];
for (let i = 0; i < 8; i++) {
  for (const t of RIASEC_ORDER) HOLLAND_ITEMS.push({ t, q: H[t][i] });
}

export const BIG5 = {
  E: {
    key: 'E', name: 'Hướng ngoại', en: 'Extraversion', lowName: 'Hướng nội',
    emoji: 'Speaking head/3D/speaking_head_3d.png',
    high: {
      text: 'Bạn có thêm năng lượng khi ở cùng người khác. Nói chuyện, làm nhóm, đứng trước đám đông không làm bạn ngại.',
      plus: ['Dễ bắt chuyện, dễ kết nối', 'Hợp việc cần giao tiếp nhiều: bán hàng, sự kiện, giảng dạy'],
      minus: ['Dễ thấy chán khi phải làm một mình lâu', 'Đôi khi nói trước, nghĩ sau'],
    },
    mid: {
      text: 'Bạn ở khoảng giữa: lúc thích đông người, lúc cần yên tĩnh. Nhiều người như vậy và đó là lợi thế vì bạn hợp với cả việc làm nhóm lẫn việc cần tập trung.',
      plus: ['Linh hoạt giữa làm nhóm và làm một mình'],
      minus: ['Nên để ý môi trường nào làm bạn đỡ mệt hơn'],
    },
    low: {
      text: 'Bạn thích không gian yên tĩnh, nói ít nhưng nghĩ kỹ. Hướng nội không có nghĩa là nhút nhát hay kém giao tiếp.',
      plus: ['Tập trung được lâu', 'Lắng nghe tốt, quan sát kỹ'],
      minus: ['Việc phải chủ động gặp người lạ liên tục sẽ tốn sức hơn', 'Nên luyện kỹ năng trình bày để ý tưởng hay không bị bỏ qua'],
    },
  },
  A: {
    key: 'A', name: 'Dễ hợp tác', en: 'Agreeableness', lowName: 'Thẳng thắn',
    emoji: 'Handshake/3D/handshake_3d.png',
    high: {
      text: 'Bạn dễ đồng cảm, thích giúp đỡ và thường tránh làm người khác phật lòng.',
      plus: ['Làm nhóm tốt, được tin tưởng', 'Hợp việc chăm sóc, hỗ trợ, dạy học'],
      minus: ['Khó nói "không", dễ ôm việc của người khác', 'Có thể chịu thiệt khi thương lượng'],
    },
    mid: {
      text: 'Bạn biết hợp tác nhưng cũng dám nói thẳng khi cần.',
      plus: ['Cân bằng giữa giữ hòa khí và bảo vệ ý kiến của mình'],
      minus: ['Đôi khi phân vân không biết nên nhường hay nên tranh luận'],
    },
    low: {
      text: 'Bạn thẳng thắn, dám tranh luận và không ngại làm người khác phật ý nếu bạn thấy mình đúng.',
      plus: ['Hợp vai trò cần phản biện, đàm phán, ra quyết định khó', 'Ít bị người khác dắt mũi'],
      minus: ['Dễ bị xem là khó gần', 'Nên chú ý cách nói để ý đúng không bị bỏ qua vì lời khó nghe'],
    },
  },
  C: {
    key: 'C', name: 'Tận tâm', en: 'Conscientiousness', lowName: 'Tùy hứng',
    emoji: 'Spiral calendar/3D/spiral_calendar_3d.png',
    high: {
      text: 'Bạn có kế hoạch, làm đến nơi đến chốn. Trong nhiều nghiên cứu, đây là đặc điểm tính cách liên quan rõ nhất đến kết quả học tập và hiệu quả công việc, ở hầu hết các nghề.',
      plus: ['Đáng tin, đúng hạn', 'Hợp việc cần chính xác, quy trình chặt'],
      minus: ['Dễ cầu toàn', 'Căng thẳng khi mọi thứ không theo kế hoạch'],
    },
    mid: {
      text: 'Bạn có lúc rất kỷ luật, có lúc để mọi thứ trôi. Thường bạn chỉ chăm chỉ với việc mình thật sự quan tâm.',
      plus: ['Không quá cứng nhắc, vẫn đủ ngăn nắp'],
      minus: ['Việc chán dễ bị để dồn đến phút chót'],
    },
    low: {
      text: 'Bạn linh hoạt, tùy hứng, không thích bị bó buộc bởi lịch trình.',
      plus: ['Thích nghi nhanh khi kế hoạch thay đổi', 'Dễ thử cái mới'],
      minus: ['Dễ trễ hạn, quên việc', 'Nên dùng lịch, danh sách việc, chia nhỏ mục tiêu: đây là kỹ năng luyện được'],
    },
  },
  N: {
    key: 'N', name: 'Ổn định cảm xúc', en: 'Emotional stability', lowName: 'Nhạy cảm cảm xúc',
    emoji: 'Lotus/3D/lotus_3d.png',
    // Điểm hiển thị = 100 - điểm Nhạy cảm (Neuroticism), để thang đo cùng chiều với các đặc điểm khác.
    high: {
      text: 'Bạn thường giữ được bình tĩnh khi có chuyện, ít lo lắng kéo dài.',
      plus: ['Chịu được môi trường áp lực: cấp cứu, sự kiện, bán hàng', 'Ra quyết định khi gấp'],
      minus: ['Đôi khi chủ quan với rủi ro'],
    },
    mid: {
      text: 'Bạn có lúc lo, lúc bình tĩnh, giống phần đông mọi người.',
      plus: ['Đủ nhạy để thấy rủi ro, đủ vững để không bị cuốn theo'],
      minus: ['Áp lực kéo dài vẫn làm bạn mệt'],
    },
    low: {
      text: 'Bạn cảm nhận cảm xúc mạnh, hay lo trước khi việc xảy ra. Điều này không phải là bệnh, cũng không phải điểm yếu cố định.',
      plus: ['Nhạy với rủi ro, cẩn thận', 'Dễ đồng cảm với người đang khó khăn'],
      minus: ['Môi trường áp lực cao liên tục sẽ làm bạn kiệt sức nhanh', 'Nên học cách nghỉ ngơi, chia sẻ, quản lý căng thẳng'],
    },
  },
  O: {
    key: 'O', name: 'Cởi mở', en: 'Openness / Intellect', lowName: 'Thực tế',
    emoji: 'Light bulb/3D/light_bulb_3d.png',
    high: {
      text: 'Bạn tò mò, thích ý tưởng mới, thích suy nghĩ về những điều trừu tượng.',
      plus: ['Học cái mới nhanh', 'Hợp việc sáng tạo, nghiên cứu, giải quyết vấn đề chưa có lời giải sẵn'],
      minus: ['Dễ chán việc lặp lại', 'Nhiều ý tưởng nhưng cần kỷ luật để làm xong'],
    },
    mid: {
      text: 'Bạn thích cái mới vừa phải và vẫn coi trọng cách làm đã được kiểm chứng.',
      plus: ['Biết khi nào nên thử, khi nào nên giữ cách cũ'],
      minus: ['Có thể bỏ lỡ hướng đi mới nếu không chủ động tìm hiểu'],
    },
    low: {
      text: 'Bạn thực tế, thích cái đã được chứng minh và những việc cụ thể, rõ ràng.',
      plus: ['Ổn định, đáng tin trong việc có quy trình rõ', 'Ít bị cuốn theo trào lưu'],
      minus: ['Có thể chậm thích nghi khi công nghệ thay đổi', 'Nên chủ động học kỹ năng mới mỗi năm'],
    },
  },
};
export const BIG5_ORDER = ['O', 'C', 'E', 'A', 'N'];

export const BIG5_SCALE = [
  { v: 1, label: 'Hoàn toàn không đúng' },
  { v: 2, label: 'Không đúng lắm' },
  { v: 3, label: 'Lưng chừng' },
  { v: 4, label: 'Khá đúng' },
  { v: 5, label: 'Rất đúng' },
];

// k = +1: đồng ý làm tăng điểm; k = -1: câu đảo chiều. Thứ tự theo bản IPIP 50 câu gốc.
export const BIG5_ITEMS = [
  { f: 'E', k: 1, q: 'Hay khuấy động không khí trong nhóm' },
  { f: 'A', k: -1, q: 'Ít khi bận tâm đến người khác' },
  { f: 'C', k: 1, q: 'Luôn chuẩn bị sẵn sàng trước khi làm việc gì' },
  { f: 'N', k: 1, q: 'Dễ bị căng thẳng' },
  { f: 'O', k: 1, q: 'Có vốn từ phong phú' },
  { f: 'E', k: -1, q: 'Không nói nhiều' },
  { f: 'A', k: 1, q: 'Quan tâm đến mọi người' },
  { f: 'C', k: -1, q: 'Hay để đồ đạc bừa bãi' },
  { f: 'N', k: -1, q: 'Phần lớn thời gian thấy thư thái' },
  { f: 'O', k: -1, q: 'Thấy khó hiểu các ý tưởng trừu tượng' },
  { f: 'E', k: 1, q: 'Thấy thoải mái khi ở cạnh mọi người' },
  { f: 'A', k: -1, q: 'Hay nói những lời làm người khác tổn thương' },
  { f: 'C', k: 1, q: 'Chú ý đến từng chi tiết' },
  { f: 'N', k: 1, q: 'Hay lo lắng về mọi chuyện' },
  { f: 'O', k: 1, q: 'Có trí tưởng tượng phong phú' },
  { f: 'E', k: -1, q: 'Thường đứng phía sau, ít thể hiện' },
  { f: 'A', k: 1, q: 'Đồng cảm với cảm xúc của người khác' },
  { f: 'C', k: -1, q: 'Hay làm rối tung mọi việc' },
  { f: 'N', k: -1, q: 'Hiếm khi thấy buồn bã, ủ rũ' },
  { f: 'O', k: -1, q: 'Không hứng thú với các ý tưởng trừu tượng' },
  { f: 'E', k: 1, q: 'Hay là người bắt chuyện trước' },
  { f: 'A', k: -1, q: 'Không quan tâm đến chuyện của người khác' },
  { f: 'C', k: 1, q: 'Làm việc được giao ngay, không để dồn' },
  { f: 'N', k: 1, q: 'Dễ bị xáo trộn, bất an' },
  { f: 'O', k: 1, q: 'Hay nghĩ ra ý tưởng hay' },
  { f: 'E', k: -1, q: 'Thường không có nhiều điều để nói' },
  { f: 'A', k: 1, q: 'Dễ mềm lòng' },
  { f: 'C', k: -1, q: 'Hay quên cất đồ về đúng chỗ' },
  { f: 'N', k: 1, q: 'Dễ buồn bực, phiền lòng' },
  { f: 'O', k: -1, q: 'Trí tưởng tượng không tốt lắm' },
  { f: 'E', k: 1, q: 'Ở các buổi tụ tập, nói chuyện với rất nhiều người khác nhau' },
  { f: 'A', k: -1, q: 'Thật ra không mấy hứng thú với người khác' },
  { f: 'C', k: 1, q: 'Thích sự ngăn nắp' },
  { f: 'N', k: 1, q: 'Tâm trạng hay thay đổi' },
  { f: 'O', k: 1, q: 'Hiểu vấn đề nhanh' },
  { f: 'E', k: -1, q: 'Không thích gây sự chú ý' },
  { f: 'A', k: 1, q: 'Dành thời gian cho người khác' },
  { f: 'C', k: -1, q: 'Hay né tránh trách nhiệm của mình' },
  { f: 'N', k: 1, q: 'Hay lên xuống cảm xúc thất thường' },
  { f: 'O', k: 1, q: 'Hay dùng từ ngữ phức tạp, chuyên sâu' },
  { f: 'E', k: 1, q: 'Không ngại trở thành tâm điểm chú ý' },
  { f: 'A', k: 1, q: 'Cảm nhận được cảm xúc của người khác' },
  { f: 'C', k: 1, q: 'Làm theo kế hoạch, thời gian biểu' },
  { f: 'N', k: 1, q: 'Dễ cáu' },
  { f: 'O', k: 1, q: 'Dành thời gian suy ngẫm về mọi thứ' },
  { f: 'E', k: -1, q: 'Ít nói khi ở cạnh người lạ' },
  { f: 'A', k: 1, q: 'Làm người khác thấy thoải mái' },
  { f: 'C', k: 1, q: 'Làm việc gì cũng đòi hỏi phải thật chính xác' },
  { f: 'N', k: 1, q: 'Hay thấy buồn' },
  { f: 'O', k: 1, q: 'Đầu óc đầy ý tưởng' },
];

// Năng lực tự đánh giá: mỗi lĩnh vực ứng với các nhóm kiến thức (Knowledge) của O*NET.
export const ABILITIES = [
  { id: 'toan', short: 'toán', name: 'Toán và tư duy logic', hint: 'Giải toán, suy luận từng bước, làm việc với con số', emoji: 'Abacus/3D/abacus_3d.png',
    onet: ['Mathematics'] },
  { id: 'tin', short: 'máy tính', name: 'Máy tính và công nghệ', hint: 'Dùng phần mềm, tự mày mò lập trình, sửa máy, hiểu mạng internet', emoji: 'Laptop/3D/laptop_3d.png',
    onet: ['Computers and Electronics', 'Telecommunications'] },
  { id: 'kythuat', short: 'kỹ thuật', name: 'Vật lý, kỹ thuật, máy móc', hint: 'Hiểu máy móc chạy thế nào, môn Vật lý, Công nghệ, đọc bản vẽ', emoji: 'Gear/3D/gear_3d.png',
    onet: ['Engineering and Technology', 'Physics', 'Mechanical', 'Building and Construction'] },
  { id: 'sinh', short: 'sinh hóa', name: 'Sinh học, Hóa học, sức khỏe', hint: 'Môn Sinh, Hóa; tò mò về cơ thể người, thuốc, thực phẩm', emoji: 'Dna/3D/dna_3d.png',
    onet: ['Biology', 'Chemistry', 'Medicine and Dentistry'] },
  { id: 'van', short: 'diễn đạt', name: 'Đọc hiểu, viết và diễn đạt', hint: 'Môn Ngữ văn, viết rõ ràng, trình bày mạch lạc', emoji: 'Memo/3D/memo_3d.png',
    onet: ['English Language', 'Communications and Media'] },
  { id: 'ngoaingu', short: 'ngoại ngữ', name: 'Ngoại ngữ', hint: 'Tiếng Anh hoặc ngôn ngữ khác: nghe, nói, đọc, viết', emoji: 'Globe showing asia-australia/3D/globe_showing_asia-australia_3d.png',
    onet: ['Foreign Language'] },
  { id: 'mythuat', short: 'mỹ thuật', name: 'Mỹ thuật, thiết kế', hint: 'Vẽ, phối màu, dựng hình, có mắt thẩm mỹ', emoji: 'Artist palette/3D/artist_palette_3d.png',
    onet: ['Design', 'Fine Arts'] },
  { id: 'giaotiep', short: 'giao tiếp', name: 'Giao tiếp, thuyết phục', hint: 'Nói chuyện với người lạ, bán hàng, phục vụ, thương lượng', emoji: 'Speech balloon/3D/speech_balloon_3d.png',
    onet: ['Customer and Personal Service', 'Sales and Marketing'] },
  { id: 'thaucam', short: 'thấu hiểu người khác', name: 'Lắng nghe, thấu hiểu, dạy người khác', hint: 'Bạn bè hay tìm đến bạn để tâm sự, bạn giảng bài cho bạn khác dễ hiểu', emoji: 'Thought balloon/3D/thought_balloon_3d.png',
    onet: ['Psychology', 'Therapy and Counseling', 'Education and Training', 'Sociology and Anthropology'] },
  { id: 'kinhte', short: 'kinh tế', name: 'Kinh tế, tiền bạc, tổ chức công việc', hint: 'Quản lý chi tiêu, tổ chức sự kiện lớp, sắp xếp việc cho nhóm', emoji: 'Coin/3D/coin_3d.png',
    onet: ['Economics and Accounting', 'Administration and Management', 'Personnel and Human Resources', 'Administrative'] },
  { id: 'xahoi', short: 'kiến thức xã hội', name: 'Lịch sử, Địa lý, pháp luật', hint: 'Môn Sử, Địa, Giáo dục kinh tế và pháp luật; quan tâm thời sự', emoji: 'Balance scale/3D/balance_scale_3d.png',
    onet: ['Law and Government', 'History and Archeology', 'Geography', 'Public Safety and Security'] },
  { id: 'taychan', short: 'khéo tay', name: 'Khéo tay, làm việc chân tay', hint: 'Nấu ăn, may vá, lắp ráp, sửa đồ, làm thủ công', emoji: 'Toolbox/3D/toolbox_3d.png',
    onet: ['Production and Processing', 'Food Production'] },
];

export const ABILITY_SCALE = [
  { v: 1, label: 'Yếu' },
  { v: 2, label: 'Hơi yếu' },
  { v: 3, label: 'Trung bình' },
  { v: 4, label: 'Khá' },
  { v: 5, label: 'Giỏi' },
];

// Phẩm chất làm việc (Work Styles của O*NET) -> tiếng Việt và đặc điểm Big Five liên quan.
export const WORK_STYLES = {
  'Attention to Detail': { vi: 'Tỉ mỉ, chú ý chi tiết', b: 'C' },
  'Dependability': { vi: 'Đáng tin cậy, đúng hẹn', b: 'C' },
  'Cautiousness': { vi: 'Cẩn trọng', b: 'C' },
  'Integrity': { vi: 'Trung thực', b: 'C' },
  'Perseverance': { vi: 'Kiên trì', b: 'C' },
  'Achievement Orientation': { vi: 'Muốn làm tốt, đạt kết quả', b: 'C' },
  'Social Orientation': { vi: 'Thích làm việc cùng người khác', b: 'E' },
  'Leadership Orientation': { vi: 'Sẵn sàng dẫn dắt', b: 'E' },
  'Self-Confidence': { vi: 'Tự tin', b: 'E' },
  'Initiative': { vi: 'Chủ động', b: 'E' },
  'Optimism': { vi: 'Lạc quan', b: 'E' },
  'Empathy': { vi: 'Biết đồng cảm', b: 'A' },
  'Cooperation': { vi: 'Hợp tác', b: 'A' },
  'Sincerity': { vi: 'Chân thành', b: 'A' },
  'Stress Tolerance': { vi: 'Chịu được áp lực', b: 'N' },
  'Self-Control': { vi: 'Bình tĩnh, kiềm chế cảm xúc', b: 'N' },
  'Adaptability': { vi: 'Thích nghi nhanh', b: 'O' },
  'Innovation': { vi: 'Sáng tạo', b: 'O' },
  'Intellectual Curiosity': { vi: 'Ham tìm hiểu', b: 'O' },
};

export const KNOWLEDGE_VI = {
  'Mathematics': 'Toán',
  'Computers and Electronics': 'Máy tính, điện tử',
  'Telecommunications': 'Viễn thông',
  'Engineering and Technology': 'Kỹ thuật, công nghệ',
  'Physics': 'Vật lý',
  'Mechanical': 'Cơ khí, máy móc',
  'Building and Construction': 'Xây dựng',
  'Biology': 'Sinh học',
  'Chemistry': 'Hóa học',
  'Medicine and Dentistry': 'Y học',
  'English Language': 'Tiếng mẹ đẻ, diễn đạt',
  'Communications and Media': 'Truyền thông',
  'Foreign Language': 'Ngoại ngữ',
  'Design': 'Thiết kế, bản vẽ',
  'Fine Arts': 'Nghệ thuật',
  'Customer and Personal Service': 'Phục vụ khách hàng',
  'Sales and Marketing': 'Bán hàng, marketing',
  'Psychology': 'Tâm lý học',
  'Therapy and Counseling': 'Trị liệu, tham vấn',
  'Education and Training': 'Giáo dục, đào tạo',
  'Sociology and Anthropology': 'Xã hội học',
  'Economics and Accounting': 'Kinh tế, kế toán',
  'Administration and Management': 'Quản lý, điều hành',
  'Personnel and Human Resources': 'Nhân sự',
  'Administrative': 'Hành chính, văn phòng',
  'Law and Government': 'Pháp luật',
  'History and Archeology': 'Lịch sử',
  'Geography': 'Địa lý',
  'Public Safety and Security': 'An toàn, an ninh',
  'Production and Processing': 'Sản xuất, chế biến',
  'Food Production': 'Thực phẩm',
  'Transportation': 'Vận tải',
};
