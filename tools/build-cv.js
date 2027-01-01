// Builds the static fallback PDF (assets/Kien_S_Salalima_CV.pdf) from data/*.json using the
// exact same builder the website uses. Run from the project root:
//     npm install jspdf        (once)
//     node tools/build-cv.js
const fs = require("fs");
const path = require("path");
const { jsPDF } = require("jspdf");
const { build } = require("../js/cv-builder.js");

const root = path.join(__dirname, "..");
const json = (p) => JSON.parse(fs.readFileSync(path.join(root, p), "utf8"));
const b64 = (p) => fs.readFileSync(path.join(root, p)).toString("base64");

const profile = json("data/profile.json");
const doc = build(jsPDF, {
  profile,
  skills: json("data/skills.json").skills,
  projects: json("data/projects.json").projects,
  education: json("data/education.json").education
}, {
  fonts: {
    Name: b64("assets/fonts/CV-Name.ttf"), Head: b64("assets/fonts/CV-Head.ttf"),
    Body: b64("assets/fonts/CV-Body.ttf"), Sym: b64("assets/fonts/CV-Symbols.ttf")
  },
  photo: "data:image/png;base64," + b64(profile.cv.photo)
});
fs.writeFileSync(path.join(root, "assets/Kien_S_Salalima_CV.pdf"), Buffer.from(doc.output("arraybuffer")));
console.log("Wrote assets/Kien_S_Salalima_CV.pdf");
