# Lộc Xuân – Frontend

Trang quảng bá phong bao lì xì và hộp quà Tết Đinh Mùi 2027.

- Next.js, React
- React Three Fiber, Three.js: cảnh 3D đầu trang và rèm lụa
- GSAP ScrollTrigger: chuyển cảnh theo thao tác cuộn

## Chạy thử

```bash
npm ci
npm run dev
```

Mở http://localhost:3000.

## Bản chính thức

```bash
npm run build
npm start
```

## Cấu trúc

| Đường dẫn | Nội dung |
|---|---|
| `app/page.jsx` | Trang chính, menu, hộp gửi lời chúc |
| `app/Garden.jsx`, `app/Curtain.jsx` | Cảnh 3D đầu trang, rèm mở màn |
| `app/Chapter.jsx`, `app/SpringCards.jsx` | Bộ lì xì, tám lời chúc |
| `app/Gifts.jsx` | Hộp quà Tết |
| `app/Canh.jsx` | Tranh gỗ mở theo thao tác cuộn |
| `public/` | Ảnh và mô hình 3D |

Trang chạy độc lập, chưa gọi API nào.
