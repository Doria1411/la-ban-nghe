// Số liệu cho các biểu đồ ở trang "Thị trường" và cho chip lương trong danh mục.
// Mỗi bộ số liệu có khóa nguồn `src` trỏ tới sources.js. Không có nguồn thì không ghi số.
// Đơn vị lương: triệu đồng/tháng.

// 1) Nhu cầu tuyển dụng TP.HCM (sau sáp nhập) năm 2026, theo nhóm nghề.
//    Trung tâm Dịch vụ việc làm TP.HCM, qua TTXVN/Việt Nam News (30/12/2025).
export const HCM_DEMAND = {
  src: 'tphcm26',
  total: 'hơn 313.000',
  parts: [
    { id: 'TP.HCM cũ', v: 136340 },
    { id: 'Bình Dương cũ', v: 105080 },
    { id: 'Bà Rịa – Vũng Tàu cũ', v: 72261 },
  ],
  rows: [
    { name: 'Lao động phổ thông', v: 39.82 },
    { name: 'Chế biến, kỹ thuật', v: 23.23 },
    { name: 'Thương mại, dịch vụ, logistics', v: 8.99 },
    { name: 'Tài chính, kế toán, bất động sản', v: 6.34 },
    { name: 'Hành chính, luật, quản lý', v: 4.83 },
    { name: 'Giáo dục, công tác xã hội', v: 2.64 },
    { name: 'Công nghệ thông tin, truyền thông', v: 1.89 },
    { name: 'Y tế', v: 0.31 },
  ],
  rest: 11.95, // 100 trừ tổng các nhóm nguồn có nêu.
  // Số theo khu vực là nhu cầu đã ghi nhận năm 2025, không phải dự báo 2026.
  area2025: { src: 'ldtphcm25', total: 313681 },
};

// Kết quả đối chiếu chéo cho từng biểu đồ. s: khop = nguồn thứ hai khớp; lech = các nguồn nói khác nhau;
// mot = mới có một nguồn; goc = đã so trực tiếp với văn bản, báo cáo gốc.
export const VERIFY = {
  hcm: { s: 'lech', text: 'Cùng hai tỉ lệ 39,82% và 23,23%, Việt Nam News gắn với dự báo cả năm 2026, còn Sài Gòn Giải Phóng gắn với khoảng 60.000 chỗ cần tuyển ngay sau Tết. Cơ cấu khớp nhau, nhưng phạm vi chưa thống nhất, nên hãy đọc đây là tỉ lệ chứ không phải số người.', with: ['sggp26'] },
  hcmArea: { s: 'khop', text: 'Lao Động ghi rõ đây là nhu cầu năm 2025 (313.681 chỗ). Dự báo năm 2026 là hơn 313.000 chỗ.', with: ['ldtphcm25'] },
  gso: { s: 'goc', text: 'Đã so với thông cáo gốc của Cục Thống kê.', with: ['nso26'] },
  posted: { s: 'mot', text: 'Đây là dữ liệu tin tuyển dụng của một nền tảng. Ví dụ đặt cạnh khảo sát: back-end trên TopCV trung bình 25 triệu, còn khảo sát ITviec ra trung vị 37,8 triệu.', with: ['topcvbe'] },
  it: { s: 'goc', text: 'Đã so từng con số với bảng trong báo cáo gốc của ITviec. Tin tuyển dụng trên TopCV cho back-end thấp hơn (trung bình 25 triệu) vì phần nhiều là vị trí ít kinh nghiệm.', with: ['topcvbe'] },
  entry: { s: 'mot', text: 'Mới có Viettimes nêu số theo từng ngành; các báo khác chỉ xác nhận báo cáo của Navigos dựa trên hơn 4.000 ứng viên và 550 doanh nghiệp.' },
  wage: { s: 'khop', with: ['ltt2', 'lcs2'] },
  wef: { s: 'goc', text: 'Đã so với báo cáo gốc và bài tóm tắt của chính WEF.', with: ['wefstory'] },
  aiVN: { s: 'mot', text: 'TopCV không công bố cách tính các tỉ lệ này.' },
};

// Mặt còn lại của bức tranh: nhu cầu tăng không có nghĩa là dễ có việc.
export const COUNTER = [
  { big: '8,87%', text: 'thanh niên 15–24 tuổi thất nghiệp (ở thành thị 10,97%), gấp khoảng bốn lần tỉ lệ chung 2,22%', src: 'gso' },
  { big: '1,6 triệu', text: 'thanh niên không đi học, không đi làm, không học nghề trong quý III/2026', src: 'gso' },
  { big: '47%', text: 'doanh nghiệp sản xuất khó tìm người có kinh nghiệm, nên người mới ra trường cần có kỹ năng thực hành', src: 'topcv26' },
];

// 2) Những tín hiệu tăng trưởng ở Việt Nam. Mỗi ô một đơn vị riêng, nên không gộp chung một trục.
export const SIGNALS = [
  { emoji: 'Microscope/3D/microscope_3d.png', field: 'Bán dẫn', big: '50.000', unit: 'người', text: 'nhân lực trình độ đại học trở lên cần đào tạo cho ngành bán dẫn đến năm 2030', src: 'qd1017', jobs: ['dien-tu-nhung'], check: { s: 'khop', with: ['bdsggp'] } },
  { emoji: 'Stethoscope/3D/stethoscope_3d.png', field: 'Y tế', big: '12,5 → 19', unit: 'bác sĩ/10.000 dân', text: 'là mức năm 2023 và mục tiêu năm 2030; điều dưỡng cần đạt 33 người trên 10.000 dân', src: 'ytqh', jobs: ['bac-si', 'dieu-duong'],
    check: { s: 'lech', text: 'Số người cần bổ sung đến 2030 được công bố khác nhau: 72.000 bác sĩ và 304.000 điều dưỡng (năm 2023), hoặc 173.400 bác sĩ và 313.900 điều dưỡng (năm 2025). Mục tiêu 33 điều dưỡng trên 10.000 dân thì hai nguồn khớp nhau.', with: ['ytvnp23', 'ytld25'] } },
  { emoji: 'Package/3D/package_3d.png', field: 'Logistics', big: '14–16%', unit: 'mỗi năm', text: 'là tốc độ tăng trưởng của ngành dịch vụ logistics, với khoảng 45.000 doanh nghiệp', src: 'vla', jobs: ['logistics', 'kho'], check: { s: 'khop', with: ['ddnlog'] } },
  { emoji: 'Robot/3D/robot_3d.png', field: 'Trí tuệ nhân tạo', big: '18% → 26%', unit: '', text: 'là tỉ lệ doanh nghiệp Việt Nam dùng AI, tăng chỉ trong một năm, dù phần lớn mới ở bước thử nghiệm', src: 'aws26', jobs: ['ky-su-ai', 'du-lieu'], check: { s: 'khop', text: 'Khảo sát năm trước ghi 18%, khớp với mốc xuất phát của khảo sát 2026.', with: ['aws25'] } },
  { emoji: 'Factory/3D/factory_3d.png', field: 'Sản xuất', big: '68%', unit: 'doanh nghiệp', text: 'trong ngành sản xuất đang tăng tuyển, nhưng gần một nửa khó tìm người có kinh nghiệm', src: 'topcv26', jobs: ['ky-su-co-khi', 'tho-dien'], check: { s: 'mot', text: 'Mới có báo cáo của TopCV nêu con số này.' } },
  { emoji: 'Luggage/3D/luggage_3d.png', field: 'Du lịch', big: '19,5 triệu', unit: 'lượt khách', text: 'quốc tế đến Việt Nam trong 10 tháng 2026, tăng 13,8% so với cùng kỳ', src: 'dulich', jobs: ['khach-san'], check: { s: 'khop', with: ['ddkdl'] } },
  { emoji: 'Old woman/Default/3D/old_woman_3d_default.png', field: 'Chăm sóc người cao tuổi', big: '16–16,5 triệu', unit: 'người', text: 'từ 60 tuổi trở lên, khoảng 16% dân số, và con số này còn tăng nhanh', src: 'giahoa', jobs: ['dieu-duong'], check: { s: 'khop', text: 'Bộ Y tế ghi 16,1 triệu (số đến 2025), VietnamPlus ghi 16,5 triệu (năm 2026). Hai con số lệch nhau vì khác thời điểm.', with: ['nctvne'] } },
  { emoji: 'Sun/3D/sun_3d.png', field: 'Năng lượng mặt trời', big: '46–73 GW', unit: '', text: 'là mục tiêu công suất điện mặt trời vào năm 2030, kéo theo nhu cầu người lắp đặt và bảo trì', src: 'qhd8', jobs: ['tho-dien'], check: { s: 'khop', with: ['pd8moit'] } },
];

// 3) Lương trong tin tuyển dụng (TopCV): trung bình và khoảng phổ biến.
export const PAY_POSTED = {
  src: 'topcvluong',
  rows: [
    { name: 'Kỹ sư AI', job: 'ky-su-ai', avg: 20.5, lo: 16, hi: 25 },
    { name: 'Kỹ sư xây dựng', job: 'ky-su-xay-dung', avg: 17.5, lo: 15, hi: 20 },
    { name: 'Pháp chế doanh nghiệp', job: 'luat', avg: 15.8, lo: 13, hi: 18.5 },
    { name: 'Nhân viên kinh doanh', job: 'sales', avg: 15, lo: 10, hi: 20 },
    { name: 'Kiểm toán viên', job: 'ke-toan', avg: 14, lo: 12, hi: 16 },
    { name: 'Nhân viên kỹ thuật (nhóm chung)', job: null, avg: 12.5, lo: 10, hi: 15 },
    { name: 'Chuyên viên marketing', job: 'marketing', avg: 12.5, lo: 10, hi: 15 },
    { name: 'Content marketing', job: 'noi-dung', avg: 12.5, lo: 10, hi: 15 },
    { name: 'Thiết kế đồ họa', job: 'do-hoa', avg: 12.5, lo: 10, hi: 15 },
    { name: 'Nhân viên kế toán', job: 'ke-toan', avg: 12.5, lo: null, hi: null },
    { name: 'Tài xế', job: 'tai-xe', avg: 12, lo: 10, hi: 14 },
    { name: 'Hành chính nhân sự', job: 'nhan-su', avg: 12, lo: 10, hi: 14 },
    { name: 'Shipper', job: 'tai-xe', avg: 10.5, lo: 9, hi: 12 },
    { name: 'Lễ tân', job: 'le-tan', avg: 9.5, lo: 8, hi: 11 },
    { name: 'Nhân viên kho', job: 'kho', avg: 9.5, lo: 8, hi: 11 },
    { name: 'Thu ngân', job: 'thu-ngan', avg: 8.5, lo: 7, hi: 10 },
    { name: 'Phục vụ nhà hàng', job: 'phuc-vu', avg: 8.3, lo: 7, hi: 9.5 },
  ],
};

// 4) Lương ngành IT (ITviec, khảo sát người đang làm): trung vị mọi mức kinh nghiệm,
//    và trung vị của người dưới 1 năm kinh nghiệm nếu báo cáo có nêu.
export const PAY_IT = {
  src: 'itviec',
  rows: [
    { name: 'Quản lý dự án IT', job: 'quan-ly-du-an', med: 50.1, entry: 17.2 },
    { name: 'Data Engineer', job: 'du-lieu', med: 41.3, entry: null },
    { name: 'Data Analyst, Data Scientist', job: 'du-lieu', med: 40.65, entry: null },
    { name: 'Lập trình back-end', job: 'lap-trinh-vien', med: 37.8, entry: 12.4 },
    { name: 'Lập trình full-stack', job: 'lap-trinh-vien', med: 37.25, entry: 10.1 },
    { name: 'Lập trình mobile', job: 'lap-trinh-vien', med: 36.85, entry: 14.15 },
    { name: 'Kỹ sư nhúng', job: 'dien-tu-nhung', med: 34.35, entry: 21.4 },
    { name: 'Lập trình game', job: 'game', med: 33.35, entry: null },
    { name: 'QA – QC', job: 'kiem-thu', med: 31.2, entry: null },
    { name: 'Business Analyst', job: 'ba', med: 30, entry: 12.2 },
    { name: 'Tester', job: 'kiem-thu', med: 28.8, entry: 14.15 },
    { name: 'IT Support, Helpdesk', job: 'it-helpdesk', med: 20, entry: null },
  ],
  // Ba nghề báo cáo nêu cả mức dưới 1 năm và trên 8 năm kinh nghiệm.
  climb: [
    { name: 'Kỹ sư nhúng', from: 21.4, to: 60.65 },
    { name: 'Lập trình back-end', from: 12.4, to: 54.9 },
    { name: 'Tester', from: 14.15, to: 36.5 },
  ],
};

// 5) Lương khởi điểm (dưới 2 năm kinh nghiệm, lương gộp) theo Navigos Group.
export const PAY_ENTRY = {
  src: 'navigos',
  rows: [
    { name: 'Kiến trúc, thiết kế (bất động sản, xây dựng)', job: 'kien-truc', lo: 18, hi: 55 },
    { name: 'Quản lý dự án (bất động sản, xây dựng)', job: 'quan-ly-du-an', lo: 17, hi: 44 },
    { name: 'Bán hàng dự án bất động sản', job: 'bat-dong-san', lo: 13, hi: 41, note: 'chưa tính hoa hồng' },
    { name: 'Chuỗi cung ứng', job: 'logistics', lo: 10, hi: 34 },
    { name: 'Phát triển phần mềm', job: 'lap-trinh-vien', lo: 13, hi: 32 },
    { name: 'Du lịch, sự kiện, dịch vụ', job: 'khach-san', lo: 9, hi: 32 },
    { name: 'Tài chính, kế toán (tài chính, bảo hiểm, chứng khoán)', job: 'tai-chinh', lo: 14, hi: 31 },
    { name: 'Chăm sóc khách hàng ngân hàng', job: 'giao-dich-vien', lo: 5, hi: 13 },
  ],
};

// Mốc so sánh cho biểu đồ lương.
export const PAY_REF = [
  { v: 5.31, label: 'Lương tối thiểu vùng I', src: 'nd293' },
  { v: 10.1, label: 'Thu nhập bình quân lao động làm công', src: 'gso' },
];

// 6) Kỹ năng theo WEF, Future of Jobs 2025 (toàn cầu, khảo sát doanh nghiệp).
export const SKILLS = {
  src: 'wefskills',
  core: [
    { name: 'Tư duy phân tích', v: 70, note: '7 trên 10 doanh nghiệp coi là kỹ năng cốt lõi' },
    { name: 'Kiên cường, linh hoạt, thích nghi', v: 67, note: 'mức trung bình toàn cầu' },
    { name: 'Tò mò và học suốt đời', v: 50, note: 'mức trung bình toàn cầu' },
  ],
  riseTop: ['AI và dữ liệu lớn', 'Mạng máy tính và an ninh mạng', 'Hiểu biết công nghệ'],
  riseRest: [
    { name: 'Tư duy sáng tạo', type: 'nguoi' },
    { name: 'Kiên cường, linh hoạt, thích nghi', type: 'nguoi' },
    { name: 'Tò mò và học suốt đời', type: 'nguoi' },
    { name: 'Lãnh đạo và tạo ảnh hưởng', type: 'nguoi' },
    { name: 'Quản lý và phát triển con người', type: 'nguoi' },
    { name: 'Tư duy phân tích', type: 'nguoi' },
    { name: 'Ý thức bảo vệ môi trường', type: 'xanh' },
  ],
  change: 39, // % kỹ năng cốt lõi của người lao động dự kiến thay đổi đến 2030.
};

// 7) AI tạo sinh thay được bao nhiêu kỹ năng (WEF phân tích hơn 2.800 kỹ năng).
export const AI_SKILLS = {
  src: 'wefskills',
  parts: [
    { name: 'Khó hoặc rất khó thay', v: 69 },
    { name: 'Thay được một phần', v: 28.5 },
    { name: 'Dễ thay (phần còn lại)', v: 2.5 },
  ],
};
