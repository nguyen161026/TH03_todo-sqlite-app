# TH03 — Ứng dụng quản lý công việc lưu SQLite cục bộ (React Native)

Ứng dụng quản lý công việc được xây dựng bằng **React Native (Expo)** nhằm thực hành lưu trữ dữ liệu cục bộ trên thiết bị, hỗ trợ đầy đủ các thao tác **thêm, sửa, xóa, đánh dấu hoàn thành, lọc trạng thái và tìm kiếm theo từ khóa**. Dự án giữ cấu trúc thư mục phẳng (không dùng `src/`) để đồng bộ với TH01 và TH02, chống trùng dữ liệu theo tên chuẩn hóa, đảm bảo dữ liệu tồn tại sau khi tắt/mở lại ứng dụng và vận hành bình thường khi không có kết nối mạng.

## Tài liệu tham khảo
- React Native Docs: https://snack.expo.dev/@nguyen2006/th03_todo-sqlite-app

## Mục tiêu & phạm vi bài thực hành TH03
- Lưu trữ dữ liệu cục bộ trên thiết bị bằng `expo-sqlite` (sử dụng API bất đồng bộ `openDatabaseAsync`, `execAsync`, `getAllAsync`, `runAsync` kết hợp `await` để tránh treo luồng).
- Chứng minh tính bền vững của dữ liệu (persistence): sau khi thêm/sửa/xóa và đóng hoàn toàn ứng dụng rồi mở lại, danh sách vẫn giữ nguyên trạng thái.
- Xử lý ràng buộc toàn vẹn dữ liệu: ngăn trùng tên công việc (kể cả khác biệt chữ hoa/thường hoặc khoảng trắng đầu/cuối).
- Đảm bảo khả năng kiểm thử thực tế trên **Expo Go (Android/iOS)** đồng thời giữ fallback lưu trữ trình duyệt (`localStorage`) cho **Web** để tránh lỗi treo Web Worker/WASM khi thao tác nhanh.
- Cung cấp tài liệu hướng dẫn, bảng kiểm thử chi tiết và khung minh chứng nộp bài.

## Cấu trúc thư mục

```text
todo-sqlite-app/
├── db/
│   └── todoDb.js              # Khởi tạo CSDL, UNIQUE index, fallback Web, CRUD + tìm kiếm
├── components/
│   ├── TodoItemCard.js        # Card hiển thị công việc, checkbox, badge mức ưu tiên, Sửa/Xóa
│   └── TodoFormModal.js       # Modal thêm/sửa công việc, validate, saving state, timeout
├── screens/
│   └── TodoScreen.js          # Điều phối tìm kiếm, lọc, danh sách, xử lý trùng lặp & xóa
├── App.js                     # Khung màn hình chính, SafeAreaView, Header
└── README.md
