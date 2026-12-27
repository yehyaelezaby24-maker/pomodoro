# مذاكرتي

ارفع كل الملفات في الريبو، وبعدين Settings ← Pages ← Deploy from branch (main / root).

مفتاح Gemini بيتكتب جوه التطبيق بس. متحطوش في الكود.

نص الأحاديث من github.com/fawazahmed0/hadith-api (الأربعين النووية).

## دليل صاحب الدفعة
عدّل `batch.json` من GitHub، والتغيير بيوصل للطلاب اللي ضافوا الدفعة أول ما يفتحوا التطبيق بنت. مثال (البيانات دي وهمية):

```json
{"name":"الفرقة التالتة",
 "news":["مثال: السكشن اتنقل"],
 "courses":[{"name":"مادة تجريبية","examDate":"2027-01-20","maxAbsent":3}],
 "schedule":[{"course":"مادة تجريبية","day":"الأحد","time":"10:00","room":"مدرج 1"}]}
```

## تشغيل المزامنة
1. اعمل مشروع في Firebase Console وضيف Web app.
2. فعّل Authentication (Google) وFirestore.
3. الصق الإعدادات في `firebase-config.js`، وانشر `firestore.rules`.
4. في Authentication > Settings > Authorized domains ضيف دومين GitHub Pages بتاعك.
جربها على كام طالب الأول وراقب الاستهلاك، لأن الخطة المجانية ليها حد يومي.
