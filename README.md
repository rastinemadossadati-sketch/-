# قرارداد اتاق

سایت ثبت‌نام و ورود با پنل مدیریت (Next.js 14، App Router).

## اجرا

```bash
npm install
cp .env.example .env.local   # مقدارها را عوض کنید
npm run dev                  # http://localhost:3000
```

## ورود مدیر

به‌صورت پیش‌فرض: نام کاربری `admin`، موبایل `09120000000`، رمز `admin1234`.
قبل از انتشار حتماً در `.env.local` تغییرشان بدهید.

## ذخیره‌سازی

اطلاعات در پوشه `data/` (فایل `users.json` و پوشه `uploads/`) روی دیسک سرور ذخیره می‌شود.
این روش روی سرور معمولی (VPS یا Docker با Volume) کار می‌کند.
روی Vercel دیسک دائمی نیست؛ برای آنجا باید دیتابیس و فضای فایل جدا وصل کنید.

## آپلود در GitHub

```bash
git init && git add . && git commit -m "first commit"
git branch -M main
git remote add origin https://github.com/USERNAME/room-contract.git
git push -u origin main
```
