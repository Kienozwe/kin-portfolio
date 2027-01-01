# Kien S. Salalima — Portfolio

Static site: separate HTML, CSS, JS and JSON files. No build step.

## Run locally
The site loads its content from `data/*.json`, so open it through a server (not by double-clicking):

    python3 -m http.server 8000
    # then visit http://localhost:8000

## Structure
    index.html
    css/        base.css · layout.css · components.css · animations.css
    js/         utils.js · theme.js · nav.js · render.js · cv-builder.js · cv.js · form.js · main.js
    js/vendor/  jspdf.umd.min.js (PDF library, bundled — works offline)
    data/       profile.json · config.json · projects.json · skills.json · education.json
    assets/     Kien_S_Salalima_CV.pdf (fallback) · images/ · icons/ · fonts/
    tools/      build-cv.js (rebuilds the fallback PDF)

## The CV updates itself
Clicking DOWNLOAD CV / VIEW CV **generates the PDF in the browser from the data files**, so it always matches the site:
- `data/profile.json` — name, bio, course, location, interests, CV header (title, address, phone, email, personal details, photo)
- `data/skills.json`, `data/projects.json`, `data/education.json`

Edit those files, upload them, and the next download has the changes. No rebuild needed.
The CV photo is `assets/images/cv-photo.png` (square-ish; it is cover-cropped automatically).

`assets/Kien_S_Salalima_CV.pdf` is only a **fallback** used if the browser can't generate the PDF.
To refresh it after editing the data: `npm install jspdf` (once), then `node tools/build-cv.js`.

## Things only you can fill in
1. **Portrait** — replace `assets/images/portrait.png` with your photo (PNG, 4:5 ratio, same file name, so no code changes needed). The black-and-white treatment is applied by CSS.
2. **Contact links** — `data/config.json` → `contact` (email, github, facebook, linkedin). Empty ones show as "NOT ADDED YET". (The CV's phone/email come from `data/profile.json`.)
3. **Contact form** — connected to `kenkensonsona9@gmail.com` through FormSubmit (`data/config.json` → `form.endpoint`). **First time only:** submit one test message from the live site, then open that inbox (check Spam too) and click the activation link FormSubmit sends. To use a different email, change the address at the end of the endpoint URL. Works only when the site is served over http(s), not opened as a local file.
4. **Project links / screenshots** — `data/projects.json` (`viewUrl`, `githubUrl`, `preview`). Screenshots should be 16:9; cards stay identical in size regardless.

## Hosting
Upload the whole folder to Netlify, Vercel, GitHub Pages, or any static host. The CV link is relative, so it works from any path.
