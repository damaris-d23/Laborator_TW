"use strict";
const images = [
    "/static/MEDIA/g1.jpeg",
    "/static/MEDIA/g2.jpeg",
    "/static/MEDIA/g3.jpeg"
];
const captions = [
    "Laborator de Dezvoltare Web",
    "Campus Universitar Modern",
    "Arhitectură și Tehnologii Web"
];
let currentIndex = 0;
let isHovered = false;
const mainImage = document.getElementById("carousel-image");
if (!mainImage) {
    throw new Error("Elementul #carousel-image nu a fost găsit în document!");
}
const captionElement = document.getElementById("carousel-caption");
const counterElement = document.getElementById("carousel-counter");
function updateMeta(index) {
    var _a;
    if (captionElement) {
        captionElement.textContent = (_a = captions[index]) !== null && _a !== void 0 ? _a : `Imagine ${index + 1}`;
    }
    if (counterElement) {
        counterElement.textContent = `${index + 1} / ${images.length}`;
    }
}
function showNextImage() {
    if (!mainImage) {
        return;
    }
    // Animație TypeScript (Pasul 12): fade-out + ușor zoom-out înainte de schimbarea sursei
    mainImage.style.opacity = "0";
    mainImage.style.transform = "scale(0.95)";
    window.setTimeout(() => {
        var _a;
        currentIndex = (currentIndex + 1) % images.length;
        mainImage.src = images[currentIndex];
        mainImage.alt = (_a = captions[currentIndex]) !== null && _a !== void 0 ? _a : "Carusel";
        updateMeta(currentIndex);
        // Revenire animată cu fade-in și păstrarea stării de hover
        mainImage.style.opacity = "1";
        mainImage.style.transform = isHovered ? "scale(1.08)" : "scale(1)";
    }, 350);
}
// Animație suplimentară TypeScript la hover (mouseenter / mouseleave)
mainImage.addEventListener("mouseenter", () => {
    isHovered = true;
    mainImage.style.transform = "scale(1.08)";
});
mainImage.addEventListener("mouseleave", () => {
    isHovered = false;
    mainImage.style.transform = "scale(1)";
});
updateMeta(currentIndex);
window.setInterval(showNextImage, 3000);
