# La Bàn Nghề

Web app hướng nghiệp cho học sinh THPT: làm 3 bài trắc nghiệm ngắn (sở thích, tính cách, năng lực tự đánh giá), rồi xem danh mục 77 nghề kèm lương ở Việt Nam, xu hướng tăng hay giảm và nguồn số liệu để tự kiểm tra.

Chạy hoàn toàn trên trình duyệt, không cần đăng nhập, không gửi dữ liệu đi đâu. Kết quả lưu trong `localStorage` của máy người dùng.

## Có gì trong app

- **Bài 1. Sở thích nghề nghiệp**: 48 câu RIASEC Markers (Armstrong, Allison & Rounds, 2008), bộ câu hỏi công khai dựa trên mô hình Holland.
- **Bài 2. Tính cách**: 50 câu IPIP Big-Five Factor Markers (Goldberg, 1992), công khai. Có quy đổi gần đúng sang 4 chữ cái kiểu MBTI kèm giải thích giới hạn.
- **Bài 3. Năng lực tự đánh giá**: 12 lĩnh vực, ghép với nhóm kiến thức của O*NET.
- **Danh mục 77 nghề**: mô tả công việc, con đường học (đại học, cao đẳng, học nghề), lương có nguồn, bằng chứng xu hướng, mã Holland, kiến thức và phẩm chất cần có.
- **Bức tranh việc làm (biểu đồ)**: chín câu hỏi, mỗi câu một biểu đồ: TP.HCM cần tuyển ai, ngành nào có lực đẩy và mặt trái của nó, lao động dịch chuyển, lương đăng tuyển, lương IT theo kinh nghiệm, lương khởi điểm theo ngành, nghề tăng giảm trên thế giới, kỹ năng doanh nghiệp cần, AI ảnh hưởng tới đâu. Biểu đồ nào cũng có bảng số liệu đi kèm và dòng kết quả đối chiếu chéo.
- **Thẻ hướng nghiệp và bản đồ nghề**: trang kết quả tóm tắt mã sở thích, nét tính cách nổi bật, rồi đặt 77 nghề lên một bản đồ theo độ phù hợp và xu hướng tuyển dụng; có thể lọc theo con đường học (đại học, cao đẳng, học nghề).
- **Đọc số liệu cho tỉnh**: cách nhận ra lương đăng tuyển, trung vị, số liệu trường tự công bố, khi hai nguồn nói ngược nhau.

## Nguồn dữ liệu chính (truy cập 26/11/2026)

| Dữ liệu | Nguồn |
|---|---|
| Thu nhập, thất nghiệp, cơ cấu lao động | Cục Thống kê (Bộ Tài chính), quý III và 9 tháng 2026 |
| Lương tối thiểu vùng, lương cơ sở, phụ cấp nhà giáo | Nghị định 293/2025, 161/2026, 182/2026 |
| Lương IT theo kinh nghiệm | ITviec IT Salary & Recruitment Market Report 2025–2026 |
| Lương khởi điểm theo ngành | Navigos Group, Báo cáo Lương và Thị trường Lao động 2026 |
| Lương đăng tuyển theo vị trí | Công cụ tra cứu lương TopCV |
| Ngành lên, ngành chững, ảnh hưởng của AI | TopCV, Báo cáo thị trường tuyển dụng 2025–2026 |
| Nghề tăng, giảm trên thế giới | WEF Future of Jobs Report 2025 |
| Mã Holland, kiến thức, phẩm chất, dự báo Mỹ 2025–2035 | O*NET OnLine |
| Mức chịu tác động của AI tạo sinh | ILO Working Paper 140 (2025); WEF Future of Jobs 2025, chương kỹ năng |
| Nhu cầu tuyển dụng TP.HCM theo nhóm nghề | Trung tâm Dịch vụ việc làm TP.HCM (qua TTXVN, Lao Động, Sài Gòn Giải Phóng) |
| Tỉ lệ doanh nghiệp dùng AI | Khảo sát của AWS 2025 và 2026 (qua VnEconomy, Việt Nam News) |
| Bán dẫn, năng lượng, y tế, du lịch, logistics, dân số già | QĐ 1017/QĐ-TTg, Quy hoạch điện VIII điều chỉnh, Bộ Y tế, Cục Du lịch Quốc gia, Hiệp hội Logistics, VietnamPlus |

Danh sách đầy đủ có đường dẫn nằm ở `assets/js/data/sources.js` và trang "Nguồn và phương pháp" trong app.

## Đối chiếu chéo

Mỗi con số quan trọng được so với ít nhất một nguồn thứ hai độc lập, hoặc với văn bản, báo cáo gốc. Kết quả ghi ngay dưới biểu đồ:

- **Đã đối chiếu, khớp** / **Đã so với bản gốc**: nguồn thứ hai hoặc bản gốc cho cùng con số.
- **Các nguồn nói khác nhau**: app ghi cả hai con số và nguồn của từng con số, không chọn hộ người đọc. Ví dụ: số bác sĩ cần bổ sung đến 2030 được công bố là 72.000 (2023) hoặc 173.400 (2025); tỉ lệ nhu cầu tuyển dụng TP.HCM được báo này gắn với cả năm 2026, báo khác gắn với đợt sau Tết.
- **Mới có một nguồn**: chưa tìm được nguồn thứ hai, nên đọc thận trọng (ví dụ lương khởi điểm theo ngành của Navigos, tỉ lệ lĩnh vực chịu ảnh hưởng AI của TopCV).

Kết quả đối chiếu nằm trong `VERIFY` và trường `check` của `assets/js/data/market.js`.

## Cập nhật số liệu

Toàn bộ nội dung nằm trong 4 file dữ liệu, không cần biết lập trình nhiều:

- `assets/js/data/jobs.js`: danh mục nghề. Mỗi dòng lương (`salary`) và bằng chứng (`ev`) phải có khóa nguồn `src` trỏ tới `sources.js`.
- `assets/js/data/sources.js`: danh sách nguồn.
- `assets/js/data/market.js`: số liệu cho các biểu đồ và kết quả đối chiếu chéo.
- `assets/js/data/questions.js`: câu hỏi 3 bài trắc nghiệm.

Quy tắc: không có nguồn thì không ghi số. Nghề chưa có khảo sát lương đáng tin để mảng `salary` trống, app sẽ tự ghi "chưa có".

## Chạy thử trên máy

Đây là trang tĩnh. Mở bằng bất kỳ máy chủ tĩnh nào, ví dụ:

```
npx serve .
```

## Giấy phép và ghi công

- Mã nguồn: MIT (xem `LICENSE`).
- This site includes information from O*NET OnLine by the U.S. Department of Labor, Employment and Training Administration (USDOL/ETA). Used under the CC BY 4.0 license. O*NET® is a trademark of USDOL/ETA. La Bàn Nghề has modified all or some of this information. USDOL/ETA has not approved, endorsed, or tested these modifications.
- Câu hỏi trắc nghiệm: IPIP (public domain) và RIASEC Markers của Interest Item Pool (public domain); bản dịch tiếng Việt do La Bàn Nghề thực hiện, chưa được kiểm định tâm trắc trên học sinh Việt Nam.
- Hình minh họa: [Fluent Emoji](https://github.com/microsoft/fluentui-emoji) của Microsoft, giấy phép MIT.
- Phông chữ: Bricolage Grotesque, Be Vietnam Pro, Patrick Hand qua Google Fonts (SIL Open Font License).

## Giới hạn

Kết quả trắc nghiệm là để gợi ý nghề nên tìm hiểu, không phải để chốt ngành. Điểm phù hợp là công thức sắp xếp đơn giản (60% sở thích, 25% năng lực, 15% tính cách), không phải mô hình dự đoán đã được kiểm chứng. Dự báo của Mỹ chỉ dùng làm tham khảo.
