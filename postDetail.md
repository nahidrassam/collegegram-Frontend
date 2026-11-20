# توسعه‌ی صفحه‌ی جزئیات پست

این سند نقشه‌ی مرحله‌ای توسعه‌ی صفحه‌ی جزئیات پست است. وضعیت هر بخش پس از تکمیل همان بخش به ✅ تغییر می‌کند. تا پیش از تأیید کاربر، هیچ تغییری در کدهای برنامه انجام نمی‌شود.

## دیاگرام ساختار و مراحل

```text
مرحله ۱ — بررسی قرارداد API بک‌اند (فقط خواندن)
└── back-end-service/
    └── بررسی APIهای پست، لایک، ذخیره، دیدگاه، پاسخ، ارسال و استوری
        └── تعیین مسیرها، مجوزها و شکل داده‌های موردنیاز
            └── بدون تغییر فایل

مرحله ۲ — مدل داده و API فرانت‌اند
├── frontend/src/types/postDetail.ts             [ایجاد]
├── frontend/src/api/postDetail.ts               [ایجاد: دریافت جزئیات پست و دیدگاه‌ها]
├── frontend/src/api/comments.ts                 [ایجاد: ثبت دیدگاه، پاسخ و لایک دیدگاه]
└── frontend/src/api/savedPosts.ts               [ایجاد: ذخیره و لغو ذخیره]

مرحله ۳ — صفحه و اجزای رابط کاربری
├── frontend/src/components/post-detail/
│   ├── PostDetailPage.tsx                        [ایجاد: بارگذاری و هماهنگی صفحه]
│   ├── PostDetailDesktop.tsx                     [ایجاد: چیدمان دسکتاپ]
│   ├── PostDetailMobile.tsx                      [ایجاد: چیدمان موبایل]
│   ├── PostDetailHeader.tsx                      [ایجاد: نویسنده و بستن صفحه]
│   ├── PostDetailMedia.tsx                       [ایجاد: رسانه و ورق‌زدن]
│   ├── PostDetailActions.tsx                     [ایجاد: لایک، دیدگاه، ارسال، ذخیره و شمارنده‌ها]
│   ├── CommentList.tsx                            [ایجاد: فهرست اسکرولی دیدگاه‌ها]
│   ├── CommentItem.tsx                            [ایجاد: نویسنده، زمان، لایک و پاسخ]
│   ├── CommentComposer.tsx                        [ایجاد: نوشتن و ارسال دیدگاه یا پاسخ]
│   └── CommentSuccessToast.tsx                    [ایجاد: پیام موفقیت محوشونده]
├── frontend/src/App.tsx                           [تغییر: اتصال مسیر /posts/:postId]
└── frontend/src/components/explore/TemporaryPostPage.tsx [جایگزینی یا حذف پس از بررسی]

رفتار اسکرول: فقط فهرست دیدگاه‌ها اسکرول شود؛ نوار عملیات و ورودی دیدگاه ثابت بمانند.

مرحله ۴ — اتصال ورودی‌های صفحه‌ی جزئیات
├── frontend/src/components/feed/PostCard.tsx      [تغییر: بازکردن پست از خانه]
├── frontend/src/components/profile/ownerPage/OwnerPostsContaner.tsx [بررسی و تغییر در صورت نیاز]
├── frontend/src/components/profile/littleComponent/OwnerPostContainer.tsx [بررسی و تغییر در صورت نیاز]
├── frontend/src/components/profile/littleComponent/PublicPostContainer.tsx [بررسی و تغییر در صورت نیاز]
├── frontend/src/components/explore/ExplorePage.tsx [بررسی و تغییر در صورت نیاز]
└── frontend/src/components/explore/HashtagPage.tsx [بررسی و تغییر در صورت نیاز]

مرحله ۵ — تعامل‌ها و بازگشت به موقعیت قبلی
├── frontend/src/components/post-detail/PostDetailPage.tsx [تکمیل: لایک خوش‌بینانه و بازگردانی در خطا، ذخیره، دیدگاه و پاسخ]
└── frontend/src/lib/postNavigation.ts             [ایجاد فقط اگر سازوکار فعلی کافی نباشد]

مرحله ۶ — وضعیت استوری نویسنده
├── frontend/src/api/stories.ts                    [تغییر فقط اگر API فعلی داده‌ی لازم را ندهد]
├── frontend/src/types/postDetail.ts               [تکمیل نوع داده در صورت نیاز]
└── frontend/src/components/post-detail/PostDetailHeader.tsx [نمایش حلقه‌ی استوری مجاز برای بیننده]
```

## چک‌لیست پیشرفت

- [ ] **مرحله ۱:** بررسی قرارداد API بک‌اند و ثبت مسیرها، مجوزها و داده‌های لازم.
- [ ] **مرحله ۲:** افزودن نوع‌ها و توابع API فرانت‌اند بر اساس قرارداد تأییدشده.
- [ ] **مرحله ۳:** ساخت صفحه‌ی جزئیات و اجزای واکنش‌گرای موبایل و دسکتاپ.
- [ ] **مرحله ۴:** اتصال پست‌های خانه، پروفایل و کاوش به صفحه‌ی جزئیات.
- [ ] **مرحله ۵:** تکمیل لایک، ذخیره، دیدگاه، پاسخ، شمارنده‌ها و بازگشت به موقعیت قبلی.
- [ ] **مرحله ۶:** نمایش وضعیت استوری نویسنده بر اساس داده و دسترسی بیننده.

## قاعده‌ی کار

هر مرحله جداگانه پیش می‌رود. پیش از هر تغییر در کد یا فایل، تغییر مشخص برای تأیید به کاربر ارائه می‌شود. نکته‌های جانبی نیز پیش از اعمال مطرح می‌شوند. پس از تکمیل و تأیید هر بخش، علامت آن در این سند از `[ ]` به `✅` تغییر می‌کند.
