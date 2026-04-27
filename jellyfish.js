// =============================================
//  DOSYA: jellyfish.js
//  Perlin Noise Rotası, Yaşam Döngüsü ve PARAMETRİK HSB ANATOMİ
// =============================================

// ── YAŞAM DÖNGÜSÜ AYARLARI ──────────────────────────────────────────────
const JELLY_MIN_LIFESPAN = 15;   // saniye - minimum ömür
const JELLY_MAX_LIFESPAN = 50;   // saniye - maksimum ömür
const JELLY_BORN_GROW_TIME = 10; // saniye - doğumda büyüme süresi
const JELLY_DEATH_FADE_TIME = 4.0; // saniye - ölürken şeffaflaşma süresi
// ────────────────────────────────────────────────────────────────────────

class Jellyfish {
    constructor() {
        this.x = random(width);
        this.y = random(height);
        this.size = random(0.1, 0.3); // Bu, genel büyüklük çarpanıdır

        // Biyomekanik Ritim (Ortak Etkiler İçin Korundu)
        this.t = random(100);
        this.tSpeed = random(0.03, 0.05);

        // Perlin Noise ve Yönelim (Steering)
        this.angle = random(TWO_PI);
        this.angleNoise = random(1000);
        this.turnSpeed = random(0.01, 0.03);

        // Hız Ayarları
        this.baseSpeed = random(0.3, 0.6);
        this.burstSpeed = 1;

        // ── Yaşam Döngüsü Matematiği ────────────────────────────────────
        let lifespanSeconds = random(JELLY_MIN_LIFESPAN, JELLY_MAX_LIFESPAN);
        this.maxAge = lifespanSeconds * 60; // 60 FPS varsayımıyla toplam frame
        this.age = 0;

        this.bornFrames = JELLY_BORN_GROW_TIME * 60;
        this.deathFrames = JELLY_DEATH_FADE_TIME * 60;

        // ==========================================
        // YENİ: PARAMETRİK ANATOMİ (Her denizanası farklı doğar)
        // Önceden belirlediğin güvenli sınırlar içinde rastgele oluşurlar
        // ==========================================
        this.baseHue = random(0, 360);                // Renk tonu (Kırmızıdan maviye spektrum)
        this.bellWidth = random(0.8, 1.2);            // Gövde genişliği
        this.bellHeight = random(0.8, 1.5);           // Gövde yüksekliği
        this.bellRings = floor(random(8, 20));        // Gövdedeki halka sayısı
        this.ringSpacing = random(10, 20);            // Halkalar arası boşluk
        this.pulseDepth = random(0.1, 0.4);           // Kasılma şiddeti

        this.tLenBase = random(200, 500);             // Maksimum dokunaç uzunluğu
        this.tVar = random(0.0, 0.3);                 // Şemsiye varyasyonu (Dıştakiler kısalır)
        this.tCount = floor(random(2, 6)) * 2;        // Toplam dokunaç (Her zaman çift sayı: 4,6,8,10)
        this.tThick = random(10, 25);                 // Dokunaç kalınlığı

        this.waveFreq = random(3, 8);                 // Dalga sıklığı
        this.waveAmp = random(20, 60);                // Dalga şiddeti
    }

    // Yaşamı doldu mu? (sketch.js tarafından kontrol edilir)
    isDead() {
        return this.age >= this.maxAge;
    }

    update() {
        // Çevresel etkiler ve hareket mantığı asıl projeyle aynı kaldı
        this.age++;

        this.t += this.tSpeed;
        this.angleNoise += this.turnSpeed;

        let angleTurn = map(noise(this.angleNoise), 0, 1, -0.01, 0.01);
        this.angle += angleTurn;

        let contractionPhase = -sin(this.t - 1);
        let burst = pow(max(0, contractionPhase), 4);
        let currentSpeed = this.baseSpeed + (burst * this.burstSpeed);

        this.x += cos(this.angle) * currentSpeed;
        this.y += sin(this.angle) * currentSpeed;

        let margin = 200;
        if (this.x < -margin) this.x = width + margin;
        if (this.x > width + margin) this.x = -margin;
        if (this.y < -margin) this.y = height + margin;
        if (this.y > height + margin) this.y = -margin;
    }

    show() {
        // ── Yaşam Döngüsü Çarpanları (Doğuş ve Ölüm Efektleri) ────────
        let scaleMod = 1;
        if (this.age < this.bornFrames) {
            scaleMod = this.age / this.bornFrames;  // 0'dan 1'e büyür
        }

        let opacity = 1;
        let framesLeft = this.maxAge - this.age;
        if (framesLeft < this.deathFrames) {
            opacity = framesLeft / this.deathFrames; // 1'den 0'a soluklaşır
        }
        opacity = constrain(opacity, 0, 1);

        // ÇİZİM BAŞLANGICI
        push();

        // SADECE DENİZANASI İÇİN GEÇERLİ HSB RENK MODU
        // (Böylece arka plan, HUD ve mikroplastiklerin RGB dengesi bozulmaz)
        colorMode(HSB, 360, 100, 100, 255);

        translate(this.x, this.y);
        rotate(this.angle + PI / 2);

        // Genel boyut (size) ile doğuş boyutunu (scaleMod) çarp
        scale(this.size * scaleMod);

        let numPoints = 25;
        let tSpread = 0.5;
        let startY = this.bellRings * this.ringSpacing;

        // --- 1. DOKUNAÇLAR (PARAMETRİK) ---
        for (let j = 0; j < this.tCount; j++) {
            let dir = (j < this.tCount / 2) ? 1 : -1;
            let posIdx = j % (this.tCount / 2);

            let spreadFactor = (posIdx + 1) * tSpread;
            let startXOffset = (posIdx + 0.5) * 15 * dir;
            let currentLen = this.tLenBase * (1.0 - (posIdx * this.tVar));

            for (let p = 0; p <= numPoints; p++) {
                let normP = p / numPoints;
                let py = startY + normP * currentLen;

                let wave = sin(this.t * 1.5 - normP * this.waveFreq + j);
                let px = startXOffset + (normP * 80 * spreadFactor * dir) + (wave * this.waveAmp * normP);

                noStroke();
                // Opaklık hesabı: Hem uca doğru silikleşir, hem de denizanası ölürken genel olarak silinir
                let alphaVal = map(normP, 0, 1, 180, 0) * opacity;
                fill(this.baseHue, 80, 95, alphaVal);

                let radius = normP * this.tThick;
                circle(px, py, radius);
            }
        }

        // --- 2. GÖVDE STATİK GRADİENTİ (PARAMETRİK) ---
        for (let i = this.bellRings; i >= 0; i--) {
            let py = i * this.ringSpacing;
            let baseRx = (320 * this.bellWidth) * sin((i / (this.bellRings * 0.75)) * PI * 0.5);
            let wave = sin(this.t - i * 0.2);

            let rx = baseRx * (0.9 + this.pulseDepth * wave);
            let ry = (40 * this.bellHeight) * (0.8 + this.pulseDepth * wave);

            if (rx > 0 && ry > 0) {
                // Merkezden dışa doğru renk doygunluğu artar, parlaklık azalır
                let currentSat = map(i, 0, this.bellRings, 15, 100);
                let currentBrt = map(i, 0, this.bellRings, 100, 60);
                let currentAlpha = map(i, 0, this.bellRings, 255, 60) * opacity; // Ölüm anında tüm gövde silinir

                noFill();
                stroke(this.baseHue, currentSat, currentBrt, currentAlpha);
                strokeWeight(1.2 * (py / 50));
                ellipse(0, py, rx * 1.5, ry * 1.5);
            }
        }

        pop();
    }
}