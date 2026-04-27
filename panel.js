// =============================================
//  DOSYA: panel.js
//  Veri Brütalizmi - Salt Okunur (Read-Only) Bilgi Paneli
//  Orchestrator — delegates to individual panel modules in /panels/
// =============================================
//
//  Panels are split into separate files under the panels/ folder:
//    panels/phPanel.js    → PhPanel   (pH gauge)
//    panels/o2Panel.js    → O2Panel   (oxygen level)
//    panels/tempPanel.js  → TempPanel (temperature)
//    panels/scaleRuler.js → ScaleRuler (L-shaped p5.js ruler)

class InfoPanel {
    constructor() {
        // Ana kapsayıcıyı (container) oluştur
        this.container = document.createElement('div');
        this.container.id = 'anoxia-hud';
        document.body.appendChild(this.container);

        // ── Veri Modülleri ─────────────────────────────────────────────────
        this.ph = new PhPanel(this.container);
        this.o2 = new O2Panel(this.container);
        this.temp = new TempPanel(this.container);
        this.ruler = new ScaleRuler();
    }

    // ── Main update — called every frame from sketch.js ────────────────────
    update(phValue, o2Value, tempValue) {
        this.ph.update(phValue);
        this.o2.update(o2Value);
        this.temp.update(tempValue);
    }

    // ── L-shaped scale ruler — called once per frame from sketch.js draw() ─
    drawScaleRuler() {
        this.ruler.draw();
    }
}