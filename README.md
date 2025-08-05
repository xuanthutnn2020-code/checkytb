# 📊 YouTube Channel Video Statistics Tool

Công cụ thống kê và phân tích video từ kênh YouTube với giao diện tiếng Việt, hỗ trợ xuất dữ liệu CSV.

## ✨ Tính năng chính

- 🔍 **Phân tích kênh YouTube**: Nhập URL kênh hoặc tên kênh để phân tích
- 📊 **Thống kê chi tiết**: Hiển thị tổng số video, lượt xem, thời lượng
- 📋 **Danh sách video**: Bảng chi tiết với tiêu đề, ngày đăng, lượt xem, thời lượng
- 🔍 **Tìm kiếm và sắp xếp**: Tìm kiếm video theo tên, sắp xếp theo nhiều tiêu chí
- 📥 **Xuất CSV**: Tải xuống dữ liệu dưới dạng file CSV
- 📱 **Responsive**: Giao diện thân thiện trên mọi thiết bị

## 🚀 Cách sử dụng

### 1. Mở ứng dụng
Truy cập file `index.html` trong trình duyệt web.

### 2. Nhập thông tin kênh
Có thể nhập một trong các định dạng sau:
- URL đầy đủ: `https://www.youtube.com/@channelname`
- URL với channel ID: `https://www.youtube.com/channel/UCxxxxxx`
- Tên kênh: `channelname` hoặc `@channelname`

### 3. YouTube API Key (Tùy chọn)
- Để tăng giới hạn request, bạn có thể nhập YouTube API Key của riêng mình
- Xem hướng dẫn lấy API Key bên dưới

### 4. Phân tích
- Nhấn nút "🔍 Phân Tích Kênh"
- Đợi quá trình phân tích hoàn tất
- Xem kết quả thống kê và danh sách video

### 5. Xuất dữ liệu
- Nhấn nút "📥 Tải File CSV" để tải xuống dữ liệu
- File CSV sẽ chứa đầy đủ thông tin video

## 🔑 Cách lấy YouTube API Key

### Bước 1: Tạo Google Cloud Project
1. Truy cập [Google Cloud Console](https://console.cloud.google.com/)
2. Đăng nhập bằng tài khoản Google
3. Tạo project mới hoặc chọn project có sẵn

### Bước 2: Kích hoạt YouTube Data API v3
1. Vào menu "APIs & Services" > "Library"
2. Tìm kiếm "YouTube Data API v3"
3. Nhấn "Enable" để kích hoạt

### Bước 3: Tạo API Key
1. Vào "APIs & Services" > "Credentials"
2. Nhấn "Create Credentials" > "API Key"
3. Copy API Key được tạo
4. (Tùy chọn) Hạn chế API Key chỉ cho YouTube Data API v3

### Bước 4: Sử dụng API Key
- Dán API Key vào ô "YouTube API Key" trong ứng dụng
- API Key sẽ tăng giới hạn request từ 100 lên 10,000 request/ngày

## 📋 Thông tin hiển thị

### Thống kê kênh
- Tên kênh và mô tả
- Số lượng subscriber
- Tổng số video
- Tổng lượt xem kênh

### Thống kê video
- Tổng số video được phân tích
- Tổng lượt xem tất cả video
- Trung bình lượt xem mỗi video
- Tổng thời lượng tất cả video

### Danh sách video
- STT
- Tiêu đề video
- Ngày đăng tải
- Số lượt xem
- Thời lượng video
- Link trực tiếp đến video

## 🔧 Tính năng nâng cao

### Tìm kiếm video
- Sử dụng ô tìm kiếm để lọc video theo tiêu đề
- Kết quả tìm kiếm cập nhật thời gian thực

### Sắp xếp video
- **Theo ngày**: Mới nhất trước (mặc định)
- **Theo lượt xem**: Nhiều lượt xem nhất trước
- **Theo tên**: Sắp xếp A-Z
- **Theo thời lượng**: Video dài nhất trước

### Xuất CSV
- File CSV có encoding UTF-8 với BOM
- Tương thích với Excel và Google Sheets
- Tên file tự động: `youtube_[tên_kênh]_videos.csv`

## ⚠️ Lưu ý quan trọng

### Giới hạn API
- Không có API Key: ~100 request
- Có API Key: 10,000 request/ngày
- Mỗi kênh có thể cần 5-20 request tùy số lượng video

### Hiệu suất
- Ứng dụng giới hạn tối đa 500 video để tránh quá tải
- Có delay giữa các request để tránh rate limiting
- Video được sắp xếp theo ngày đăng mới nhất

### Tương thích
- Hỗ trợ tất cả trình duyệt hiện đại
- Yêu cầu kết nối internet
- Không lưu trữ dữ liệu cá nhân

## 🐛 Xử lý lỗi

### Lỗi thường gặp
- **"Không tìm thấy kênh"**: Kiểm tra lại URL hoặc tên kênh
- **"Lỗi API YouTube"**: Kiểm tra API Key hoặc thử lại sau
- **"Không có video"**: Kênh có thể không có video công khai

### Khắc phục
1. Kiểm tra kết nối internet
2. Thử với kênh YouTube khác
3. Nhập API Key hợp lệ
4. Refresh trang và thử lại

## 📞 Hỗ trợ

Nếu gặp vấn đề khi sử dụng, vui lòng:
1. Kiểm tra console của trình duyệt (F12)
2. Thử với kênh YouTube khác
3. Đảm bảo API Key hợp lệ (nếu có)

## 📄 Giấy phép

Dự án này được phát triển cho mục đích giáo dục và nghiên cứu. Vui lòng tuân thủ Terms of Service của YouTube khi sử dụng.