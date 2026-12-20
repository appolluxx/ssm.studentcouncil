---
version: "5.0.0"
name: ssm-student-council
direction: modern-varsity-campus-portal
skills_applied:
  - elayadesign/ai-design-skills (landing-page-design + figma-designer)
  - cognitive-ux-and-motor-ergonomics
  - 20-point-anti-ai-slop-checklist
  - awesome-design-md
  - ui-ux-pro-max
  - impeccable
description: >-
  Modern Varsity / Campus Portal UI combining Event Infographic clarity with
  Editorial Swiss-Modern discipline for Surasakmontree School Student Council
  (สภานักเรียนโรงเรียนสุรศักดิ์มนตรี รุ่นที่ 55 / ปีการศึกษา 2569).
  Built around 4 signature techniques derived directly from the council's real
  PRE KOR NOR visual language: (1) Duotone Royal-Blue Photo Wash + Cutout Portraits Hero,
  (2) Editorial Bold Headline with Dot-Capped Line Framing, (3) White Pill Capsules
  for visual rhythm on royal blue, and (4) Clean Modular White Bento Cards with
  3-Step Chevron Timeline and Split QR Access Zone.

assets:
  council-logo: "logo/couisin.PNG"
  school-logo: "logo/ssm.PNG"
  instagram: "@ssm.studentcouncil"
  facebook: "สภานักเรียนโรงเรียนสุรศักดิ์มนตรี"

typography:
  primary-family: "Anuphan, system-ui, sans-serif"
  mono-family: "Geist Mono, ui-monospace, SFMono-Regular, monospace"
  rules:
    - "One primary typeface (Anuphan) + Geist Mono strictly for dates, times, ticket codes, QR IDs, and numeric counters."
    - "No italic styles anywhere. Cap weight at Semibold (600) or Bold (700); never 800/900."
    - "No hyphens inside visible Thai copy, headings, or labels."
    - "No middle dots (· or •) separating words in UI copy."
    - "All font sizes snap to Tailwind default type scale via named text styles (Heading 1..6, Title 1..5, Body 1..6, Button-md..Xsm, Caption 1..5)."

spacing_tokens: [0, 2, 4, 8, 12, 16, 24, 32, 40, 48, 64, 80, 96]
radius_tokens: [0, 2, 4, 6, 8, 12, 16, 24, 9999]
nested_radius_rule: "inner radius = outer radius - gap (when gap < 32px and result > 2)"

icons:
  library: "Phosphor Icons (@phosphor-icons/react)"
  weight: "regular"
  banned: ["Material Icons", "Material Symbols", "Sparkle icons", "Emoji as UI icons"]

motion:
  base_curve: "cubic-bezier(0.22, 1, 0.36, 1)"
  hover_duration: "220ms"
  layout_duration: "450ms"
  scroll_fade: "Disabled (renders immediately at full opacity)."
---

# DESIGN.md — Modern Varsity / Campus Portal UI (SSM v5.0)

> **ทิศทางหลักที่ล็อกไว้:** **Modern Event Infographic × Campus Editorial Swiss-Modern** — โทนสี **น้ำเงินโรยัลบลู (`#0B2499`) – ขาวบริสุทธิ์ (`#FFFFFF`) – ทอง (`#F5C400`)** ยกระดับภาษาภาพจริงจากโปสเตอร์ `PRE KOR NOR` ของ `@ssm.studentcouncil` ให้เป็นเว็บพอร์ทัลนักเรียนที่ดูเป็นสถาบันแต่ทันสมัย สแกนอ่านเร็วทั้งมือถือและคอม และผ่านกฎ 20 ข้อห้ามงานออกแบบ AI Slop

---

## 1. 4 เทคนิคหลักประจำเว็บ ส.ศ.ม. (4 Signature Techniques)

### 1) Duotone Photo Wash + Cutout Portraits (โซน Hero ด้านบน)
- พื้นหลัง Hero ใช้ภาพบรรยากาศโรงเรียนย้อมสีเดียวด้วย **SSM Royal Blue (`#0B2499` / `#081B75`)** พร้อมลายเส้นตาราง Blueprint จางๆ (`rgba(255,255,255,0.06)`) เพื่อคุมความสะอาดไม่กวนสายตา
- วางภาพนักเรียน/กรรมการสภาใส่สูทน้ำเงินแบบ **Cutout Portrait** คมชัดด้านขวาของ Hero เพื่อสร้างมิติและความเป็นกันเอง *(ใน `/admin` สามารถอัปโหลดภาพ PNG โปร่งใสของสภารุ่นใหม่เพื่อเปลี่ยน Hero ได้เองเมื่อเปลี่ยนปีการศึกษา)*

### 2) Editorial Headline & Line Framing
- พาดหัวหลักขนาดใหญ่ (เช่น `SSM` / `KOR NOR 55` หรือชื่อแคมเปญเด่น) ใช้ฟอนต์ `Anuphan` น้ำหนัก Bold/Semibold ระยะชิดคม
- ล้อมกรอบด้านบนและด้านล่างด้วย **เส้นบางสีขาว (`1.5px`) ที่มีจุดวงกลมเล็กที่ปลายทั้งสองด้าน (`●────────●`)** — สร้างอัตลักษณ์ทางการที่ทันสมัยและไม่ดูแก่

### 3) Pill Badges (ป้ายแคปซูลสีขาวคั่นจังหวะ)
- ใช้ป้ายทรงแคปซูลสีขาว (`bg-white text-[#0B2499] rounded-full px-4 py-1.5`) เป็นตัวคั่นจังหวะสายตาและเน้นหัวข้อสำคัญบนพื้นน้ำเงิน (เช่น `สภานักเรียนรุ่นที่ 55 ปีการศึกษา 2569`, `กำหนดการสำคัญ`) — ใช้เฉพาะจุดสำคัญเพื่อนำสายตา ไม่วางพร่ำเพรื่อเหนือทุกหัวข้อ

### 4) Clean Modular Cards (กึ่ง Bento Grid — Swiss-Modern)
- ครึ่งล่างวางข้อมูลเป็นโมดูลสีขาวขอบมน (`rounded-2xl` / `rounded-3xl`) บนพื้น `#F4F6FC` จัดกริดเป๊ะ มีพื้นที่ว่างและ Contrast สูง แบ่งสัดส่วนอ่านเร็ว:
  - **3-Step Horizontal Timeline Card:** ไทม์ไลน์ 3 ขั้นตอนคั่นด้วยลูกศร Chevron (`>`) พร้อมไอคอนและวันที่เด่นชัด
  - **Services + Split QR Access Zone:** ฝั่งซ้ายรวมปุ่มหลัก (`โหวตกิจกรรม`, `แจ้งปัญหา`) และ 4 บริการไอคอน (`ยืม QR`, `แผนที่`, `พอร์ต`, `ค่ายและ ก.น.`); ฝั่งขวาเป็นโซน **Split White + Royal Blue QR Code** สำหรับสแกนเข้ากลุ่ม/ยืมอุปกรณ์ทันที
  - **Real Poster Showcase & School Systems Strip:** แสดงโปสเตอร์จริงจากสภา (`4:5`) และแถบลิงก์ระบบเดิมของโรงเรียนพร้อมตรา `logo/ssm.PNG`

---

## 2. การใช้โลโก้จริง (Official Emblems)

| ไฟล์ | ตำแหน่ง | ขนาด |
| :--- | :--- | :--- |
| `logo/couisin.PNG` *(ตราสภานักเรียน)* | Header ซ้าย, Hero Lockup, `/admin`, Modal ยืนยันตัวตน, Footer, Favicon | `44–48px` (Header/Hero), `40px` (Modal/Admin) |
| `logo/ssm.PNG` *(ตราโรงเรียน)* | Header ขวา (ลิงก์ไป `surasak.ac.th`), หัวข้อ `ระบบโรงเรียน`, Footer | `40px` (Header), `28px` (School Strip/Footer) |

---

## 3. ระบบสีแบบ 2 ชั้น (Core Colors → Color System)

### Layer 1: Core Colors
- **Primary (SSM Royal Blue):** `100: #E2E8FB` · `500: #0B2499` · `600: #091D7D` · `700: #071661` · `800: #050F45`
- **Accent (Varsity Gold):** `100: #FEF5CC` · `500: #F5C400` · `600: #D4A900`
- **Grayscale:** `00: #FFFFFF` · `50: #F4F6FC` · `100: #EBEEF7` · `200: #D7DFEE` · `600: #55607A` · `700: #273046` · `950: #0A0D16`
- **Semantic:** Green `100: #E6F6EE` / `600: #0F633A` · Yellow `100: #FEF5DB` / `700: #946200` · Red `100: #FDECEC` / `500: #E11D2E` / `700: #B51220`
- **5 คณะสี (ราชพฤกษ์เกมส์):** ม่วง `#6D28D9` · ชมพู `#DB2777` · เขียว `#15803D` · ส้ม `#EA580C` · ฟ้า `#0284C7`

### Layer 2: Semantic Tokens
- `Surface/Canvas`: `#F4F6FC` (พื้นครึ่งล่างให้การ์ดสีขาวเด่นคม) · `Surface/Card`: `#FFFFFF` · `Surface/Hero`: `#0B2499` · `Surface/Inverted`: `#0A0D16`
- `Action/Primary`: `#0B2499` (Hover `#091D7D`) · `Action/Accent`: `#F5C400` (ตัวอักษร `#0A0D16`, Contrast > 12:1)
- `Border/Primary`: `#D7DFEE` · `Divider`: `#E7ECF6` (`h-px`)
- `Text/Primary`: `#0A0D16` · `Text/Body`: `#273046` · `Text/Muted`: `#55607A`

---

## 4. กฎเหล็ก 20 ข้อห้าม (Anti-AI-Slop Guardrails)

1. ห้ามใส่ลูกศร (`→`, `↗`) บนทุกปุ่ม *(ยกเว้นตัวคั่น Chevron `>` ระหว่าง 3 ขั้นตอนใน Timeline ตามสเปก)*
2. ห้ามใส่จุดคั่นกลางระหว่างคำ (`·`, `•`)
3. ห้ามใช้ Eyebrow ซ้ำซากเหนือทุกหัวข้อ
4. ห้ามใช้พื้นหลังสีครีม/เบจ
5. ห้ามใช้ตัวเอียง (`italic`) และน้ำหนักเกิน Bold (`700`)
6. ห้ามใช้ Sparkle icons และห้ามใช้ Emoji เป็นไอคอน UI
7. ห้ามซ้อนการ์ดพร่ำเพรื่อ (Card-itis) — จัดกลุ่มให้ชัดเจน ไม่ห่อกล่องซ้อนกล่อง
8. ห้ามใช้คำโฆษณาอย่าง `"quiet"` และ `"real"`
9. ห้ามใส่เลขนำหน้า Section (`01`, `02`, `03`)
10. ห้ามใส่จุดเขียวกระพริบ (Pulsing green dots)
11. ห้ามใส่แสงเบลอฟุ้งหลัง Hero (Blurry glows) และห้ามใช้ Gradient พื้นหลัง
12. ห้ามใช้ `Instrument Serif`
13. ห้ามใส่เส้นขอบสีด้านซ้าย (Colored left borders)
14. ห้ามวางการ์ดไอคอน 3 ใบเรียงแถวเท่ากัน
15. ห้ามวาง Pill ลอยเหนือหัวข้อซ้ำซาก *(ใช้ White Pill Capsule เฉพาะคั่นจังหวะในโซน Hero/Header ตามสเปก)*
16. ห้ามมโนตัวเลขสถิติ (แสดงเฉพาะจำนวนจริงจากข้อมูล หรือ `—` เมื่อยังไม่ต่อฐานข้อมูล)
17. ห้ามเขียนประโยคสั้นห้วน 2 คำสไตล์โฆษณา AI
18. ห้ามทำ Section ค่อยๆ เฟดตอนเลื่อนหน้าจอ (No fade-on-scroll)
19. ห้ามใส่ Dithering / Grain Overlay
20. Header และ 4 แท็บหลัก (`หน้าแรก`, `ปฏิทิน`, `โหวต`, `หลังบ้าน`) ต้องชื่อและโครงตรงกันระหว่างมือถือ (`390px`) กับเดสก์ท็อป (`1120px`)

---

## 5. Starter Tokens (`src/app/globals.css` — Tailwind v4)

```css
@import "tailwindcss";

@theme inline {
  --font-sans: var(--font-anuphan), system-ui, sans-serif;
  --font-mono: var(--font-geist-mono), ui-monospace, SFMono-Regular, monospace;

  --color-primary-100: #e2e8fb;
  --color-primary-500: #0b2499;
  --color-primary-600: #091d7d;
  --color-primary-700: #071661;
  --color-accent-100: #fef5cc;
  --color-accent-500: #f5c400;
  --color-accent-600: #d4a900;
  --color-gray-00: #ffffff;
  --color-gray-50: #f4f6fc;
  --color-gray-100: #ebeef7;
  --color-gray-200: #d7dfee;
  --color-gray-600: #55607a;
  --color-gray-700: #273046;
  --color-gray-950: #0a0d16;
  --color-red-500: #e11d2e;
  --color-red-700: #b51220;
  --color-green-100: #e6f6ee;
  --color-green-600: #0f633a;
  --color-yellow-100: #fef5db;
  --color-yellow-700: #946200;

  --ease-ssm: cubic-bezier(0.22, 1, 0.36, 1);
}

html {
  background-color: var(--color-gray-50);
  color: var(--color-gray-950);
  -webkit-font-smoothing: antialiased;
}

.varsity-grid-dark {
  background-color: var(--color-primary-500);
  background-image:
    linear-gradient(to right, rgba(255, 255, 255, 0.06) 1px, transparent 1px),
    linear-gradient(to bottom, rgba(255, 255, 255, 0.06) 1px, transparent 1px);
  background-size: 24px 24px;
}
```
