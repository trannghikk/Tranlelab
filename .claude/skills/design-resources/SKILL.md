---
name: design-resources
description: Danh sách nguồn tham khảo thiết kế website đã lưu (MotionSites, CTA Gallery, Fontshare, Footer Design, MotionSites Studio, 60fps). Dùng khi người dùng hỏi "lấy nguồn thiết kế", "nguồn tham khảo", "tài nguyên design", "font", "footer", "nút CTA", "bảng giá", "chuyển động/motion", "prompt website 3D", hoặc khi bắt đầu thiết kế giao diện, landing page cho Dentalhub.
---

# Nguồn tham khảo thiết kế

Dữ liệu gốc nằm ở `resources/design-resources.js`. Luôn đọc file đó để lấy danh sách mới nhất (nếu file đã được cập nhật thì file đó là chuẩn).

## Cách dùng
- Người dùng hỏi chung → liệt kê tất cả dạng bảng: Tên | Dùng để | Link.
- Hỏi theo nhu cầu → lọc theo nhóm:
  - `prompt`: MotionSites — prompt website 3D, chuyển động điện ảnh cho Claude Code/Codex
  - `cta`: CTA Gallery — nút bấm, bảng giá, đăng ký
  - `font`: Fontshare — font miễn phí dùng thương mại
  - `footer`: Footer Design — chân trang
  - `ai-tool`: MotionSites Studio — AI chỉnh thiết kế theo thương hiệu
  - `motion`: 60fps — chuyển động và tương tác
- Khi thiết kế giao diện, gợi ý nguồn phù hợp với phần đang làm (ví dụ làm footer → Footer Design).
- Thêm nguồn mới → thêm phần tử vào mảng `designResources` trong `resources/design-resources.js` (name, url, category, description) và cập nhật danh sách nhóm ở trên.

Trả lời bằng tiếng Việt.
