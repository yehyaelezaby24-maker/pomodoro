# مذاكرتي

ارفع كل الملفات في الريبو، وبعدين Settings ← Pages ← Deploy from branch (main / root).

## مع كل رفع جديد
- غيّر رقم النسخة في `sw.js` (السطر `const C='app-v41'`) وفي `ext.js` (السطر `const VER='app-v41'`) لنفس الرقم الجديد. من غيره الطلاب مش هياخدوا التعديل.
- أي ملف جديد لازم اسمه يتضاف في قايمة `F` في `sw.js`، وأي ملف اتشال يتشال منها.
- اسم التطبيق في `app-name.js`، ومكتوب كمان في `manifest.webmanifest` وعناوين `index.html` و`mudawen.html` و`notes.html`. بيانات الطلاب مش مربوطة بيه.

## الرجوع للنسخة القديمة
النسخة اللي قبل التصميم الجديد كاملة على فرع `old-version`. من Settings ← Pages اختار الفرع ده بدل `main` وهي ترجع للطلاب زي ما كانت. نوتهم ومحاضراتهم بتفضل، والصور اللي جوه النوت وملفات المكتبة هتلاقيهم مع مرفقات المحاضرات.

مفتاح Gemini بيتكتب جوه التطبيق بس. متحطوش في الكود.

نص الأحاديث من github.com/fawazahmed0/hadith-api (الأربعين النووية).

## ملفات قديمة لسه في الريبو
`batch.js` و`ez.js` و`fixes.js` و`md-plus.js` و`mudawen.js` و`plan.js` و`plus.js` و`settings.js` و`shell.js` و`srs.js` و`tour.js` و`tour (1).js` و`uni.js`: التطبيق الجديد مش بيستخدمهم.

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
