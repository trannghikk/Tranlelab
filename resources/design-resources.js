/**
 * Nguồn tham khảo thiết kế website.
 * Dùng: import { designResources } from "./resources/design-resources.js";
 */
export const designResources = [
  {
    name: "MotionSites",
    url: "https://motionsites.ai",
    category: "prompt",
    description:
      "Thư viện prompt thiết kế website 3D với các chuyển động kiểu điện ảnh bằng Claude Code hoặc Codex.",
  },
  {
    name: "CTA Gallery",
    url: "https://cta.gallery",
    category: "cta",
    description: "Ý tưởng sáng tạo để thiết kế nút bấm, phần bảng giá và đăng ký.",
  },
  {
    name: "Fontshare",
    url: "https://fontshare.com",
    category: "font",
    description: "Thư viện font chữ chuyên nghiệp miễn phí cho mục đích thương mại.",
  },
  {
    name: "Footer Design",
    url: "https://footer.design",
    category: "footer",
    description: "Nguồn cảm hứng thiết kế phần chân trang website một cách chuyên nghiệp.",
  },
  {
    name: "MotionSites Studio",
    url: "https://studio.motionsites.ai",
    category: "ai-tool",
    description:
      "Tùy chỉnh thiết kế bằng AI theo nhận diện thương hiệu, hình ảnh và nội dung văn bản của bạn, ngay trên trình duyệt.",
  },
  {
    name: "60fps",
    url: "https://60fps.design",
    category: "motion",
    description: "Thư viện chuyển động và tương tác hình ảnh từ những ứng dụng nổi tiếng nhất.",
  },
];

/** Lọc theo nhóm, ví dụ: getByCategory("font") */
export const getByCategory = (category) =>
  designResources.filter((r) => r.category === category);

export default designResources;
