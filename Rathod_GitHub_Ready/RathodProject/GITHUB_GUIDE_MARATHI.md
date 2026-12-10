# GitHub वर लाईव्ह करण्याची पद्धत (Eventora)

## आधी समजून घे (महत्त्वाचं)
- हा प्रोजेक्ट **Flask (Python) सर्व्हर** वर चालतो (login, database, payment). **GitHub Pages वर Python चालत नाही** — तिथे फक्त HTML/CSS/JS चालतं.
- म्हणून दोन गोष्टी केल्या आहेत:
  1. `docs/` फोल्डर = **GitHub Pages डेमो** (डेस्कटॉप/मोबाईलवर साइट कशी दिसते ते चेक करण्यासाठी). यात login/register/events/admin सगळं ब्राउझरमध्येच (localStorage) चालतं, खरा सर्व्हर नाही.
  2. बाकीचा पूर्ण प्रोजेक्ट = **खरा Flask प्रोजेक्ट** (`app.py` वगैरे). हा खऱ्या live साठी Railway/Render वर GitHub repo जोडून चालवायचा (`Procfile`, `railway.toml` तयार आहेत).

## GitHub Pages डेमो सुरू करणे
1. github.com वर नवीन repository बनव (उदा. `eventora`).
2. ZIP extract कर. `RathodProject` फोल्डरमधले सगळे फाईल्स repo मध्ये अपलोड कर
   (GitHub → Add file → Upload files; किंवा `git add . && git commit -m "first" && git push`).
   **`.github`/`docs` फोल्डर नक्की जाऊ दे.**
3. Repo → **Settings → Pages** → Source: *Deploy from a branch* → Branch: `main`, Folder: **`/docs`** → Save.
4. 1-2 मिनिटांनी लिंक मिळेल: `https://तुझे-username.github.io/eventora/`

## डेमोमध्ये लॉगिन
- Admin (फक्त डेमो): `admin@demo.test` / `Demo@12345`
- User: Sign Up करून नवीन खाते बनव (हा डेटा फक्त त्या ब्राउझरमध्ये राहतो).
- डेमोमध्ये Razorpay payment, खरे ईमेल, admin चे काही सर्व्हर-आधारित actions चालणार नाहीत — ते खऱ्या Flask सर्व्हरवर चालतात.

## सुरक्षितता (GitHub वर public repo असेल तर)
- `.env` फाईल कधीही push करू नको (`.gitignore` मध्ये आधीच आहे). Razorpay **Key Secret** फक्त Railway/Render च्या Environment Variables मध्ये टाक.
- `config.py` मध्ये default admin password `Admin@12345` आहे आणि README/START_HERE मध्येही लिहिलाय. खऱ्या live ला जाण्यापूर्वी `EVENTORA_ADMIN_PASSWORD` आणि `EVENTORA_SECRET_KEY` Environment Variable ने बदल, आणि README/START_HERE मधून पासवर्ड काढ.

## खरा live (login + payment सह)
Railway किंवा Render मध्ये "Deploy from GitHub repo" निवड → हीच repo जोड → Environment Variables: `EVENTORA_SECRET_KEY`, `EVENTORA_ADMIN_PASSWORD`, `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`.
टीप: SQLite डेटाबेस आणि uploads redeploy ला पुसले जाऊ शकतात; कायमचे ठेवायचे असतील तर Railway Volume वापर.

## काय दुरुस्त केलं
- Hero background इमेज (`static/assets/eventora-hero-bg.png`) कोडमध्ये होती पण फाईल नव्हती (assets फोल्डर रिकामा) — आता जोडली.
- GitHub Pages साठी सगळे रस्ते (paths) relative केले, Flask templates आधीच HTML मध्ये रूपांतरित केले (`docs/index.html`).
