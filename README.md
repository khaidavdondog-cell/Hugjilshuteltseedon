# CivicPulse — Техникийн мэдлэггүй ИНБ-уудад зориулсан Хялбар Вэбсайтын Загвар

Код бичихгүйгээр өөрийн байгууллагын вэбсайтыг асааж, лого, бэлэн загвар (6 template), төсөл, мэдээ, тайлан, FAQ, SEO болон Google Analytics 4-өө админ самбараас удирдах загвар.

---

## Хамгийн амар арга: AI Studio дээр шууд **Remix** хийх (2 минут · Firebase автоматаар холбогдоно!)

1. **Remix дарах:** Оролцогч өөрийн Gmail-ээр **Remix** дарахад *"This app features 1 integration that will automatically be added when you remix"* гэж гарна → **Зөвшөөрч үргэлжлүүлнэ**. AI Studio тухайн оролцогчид зориулж **тусдаа цоо шинэ Firebase өгөгдлийн сан болон нэвтрэлтийг автоматаар үүсгээд холбочихно!**
2. **Rules идэвхжүүлээд анхны админ болох:** Шинэ хуулбар нээгдэхэд AI Studio чат дээрээ `"Deploy firestore.rules to my Firebase database"` гэж ганц өгүүлбэр бичих (эсвэл **Админ** дэлгэц дээр гарах **Firestore Rules хуулах** товчоор хуулж Firebase Console → Rules дээр **Publish** дарах) ба дараа нь **Google-ээр нэвтрэх** → **"Байгууллагын анхны админаар идэвхжүүлэх"** товчийг 1 удаа дарна. Ингээд тухайн байгууллага цорын ганц үндсэн админ болно.
3. **Хэрэв дараа нь GitHub → Vercel рүү гаргах бол:** Remix хийсэн аппаа AI Studio-с **GitHub руу хадгалаад** Vercel дээр **Deploy** хийхэд Firebase нь аль хэдийн холбогдсон байна! Зөвхөн Firebase Console → **Authentication → Settings → Authorized domains** дотор өөрийн `*.vercel.app` хаягийг нэмээд л болоо.

---

## Хувилбар 2: AI Studio ашиглахгүйгээр өөрөө шинэ Firebase + Vercel холбох бол

### Алхам 1. Үнэгүй Firebase сан үүсгэх (2 минут)
1. [Firebase Console](https://console.firebase.google.com/) руу Gmail-ээрээ ороод **Create a project** дарж шинэ төсөл үүсгэнэ.
2. Зүүн цэснээс **Build → Authentication → Get started → Google** сонгоод **Enable → Save** дарна.
3. Зүүн цэснээс **Build → Firestore Database → Create database → Production mode → Create** дарна.
4. **Project Settings (⚙️) → General → Your apps → Web (`</>`)** дарахад гарч ирэх `const firebaseConfig = { ... };` хэсгийг бүтнээр нь хуулж авна.

### Алхам 2. Vercel дээр ГАНЦ л мөр оруулаад байршуулах (1 минут)
1. Энэ GitHub репог өөрийн аккаунт руу **Fork** (эсвэл **Use this template**) хийнэ.
2. [Vercel](https://vercel.com/) руу орж **Add New → Project** дээрээс репогоо сонгоно.
3. **Environment Variables** хэсэгт **зөвхөн 1 мөр** нэмнэ:
   - **Name:** `VITE_FIREBASE_CONFIG`
   - **Value:** Алхам 1.4 дээр хуулсан `firebaseConfig` кодоо тэр чигээр нь наана (JSON эсвэл шууд JS код аль нь ч ажиллана!).
4. **Deploy** дарна!

### Алхам 3. Админ эрхээ асаах (1 минут)
1. Firebase Console → **Authentication → Settings → Authorized domains → Add domain** дээр өөрийн `*.vercel.app` хаягаа нэмнэ.
2. Firebase Console → **Firestore Database → Rules** руу орж:
   - Админ самбарын **Бэлэн загвар & Экспорт → Vercel & Админ баг → Алхам 2** дээр өөрийн Gmail-ээ бичээд **"Бэлэн Rules бүхлээр нь хуулах"** товчоор хуулсан дүрмээ наагаад **Publish** дарна. (Эсвэл `firestore.rules`-ийг хуулж наагаад Publish дарсны дараа `/admin` дээр анх нэвтэрсэн хүн 1 товчоор админ болно.)
3. Өөрийн сайтын **`https://танай-сайт.vercel.app/admin`** хаяг руу Gmail-ээрээ нэвтрэхэд админ самбар нээгдэнэ!

### Багийн өөр хүнд админ эрх өгөх
- Админ самбар → **Бэлэн загвар & Экспорт → Vercel & Админ баг** хэсэгт хамтрагчийнхаа **Gmail хаягийг бичээд "Админ нэмэх"** дарахад л хангалттай! (Ямар ч код, UID хэрэггүй.)
