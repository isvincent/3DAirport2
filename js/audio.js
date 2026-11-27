// Tone.js 國際機場程序化音訊合成引擎（旗艦全場域擴充版）
// 包含：渦輪扇引擎推力聲、航廈四音廣播鐘聲、塔台無線電、安檢門、兒童八音盒、美食叫號、觀景台相機連拍、
// 過境旅館舒眠和弦、消防車水門警笛、VIP 直升機旋翼拍擊聲、機場捷運進站音樂鈴、檢疫犬互動音、免稅廣場水舞聲

export class AirportAudioEngine {
  constructor() {
    this.enabled = false;
    this.initialized = false;
    this.lastTriggerTime = 0;
    this.masterGain = null;
    this.reverb = null;
    this.ambienceNoise = null;
    this.jetNoise = null;
    this.jetFilter = null;
    this.jetWhine = null;
    this.jetGain = null;
    this.chimeSynth = null;
    this.uiSynth = null;
    this.musicBoxSynth = null;
  }

  safeNow() {
    const Tone = window.Tone;
    const now = Tone.now();
    const t = now <= this.lastTriggerTime ? this.lastTriggerTime + 0.008 : now;
    this.lastTriggerTime = t;
    return t;
  }

  async initNodes() {
    if (this.initialized || typeof window.Tone === 'undefined') return;
    const Tone = window.Tone;

    this.masterGain = new Tone.Gain(0.75).toDestination();
    this.reverb = new Tone.Reverb({ decay: 2.8, wet: 0.36 }).connect(this.masterGain);
    await this.reverb.generate();

    // 1. 機場大廳與遠處停機坪環境底噪
    const ambFilter = new Tone.Filter({ frequency: 240, type: 'lowpass', rolloff: -24 }).connect(this.masterGain);
    const ambGain = new Tone.Gain(0.075).connect(ambFilter);
    this.ambienceNoise = new Tone.Noise('brown').connect(ambGain);
    this.ambienceNoise.start();

    // 2. 客機渦輪扇發動機雙層合成
    this.jetGain = new Tone.Gain(0.04).connect(this.masterGain);
    this.jetFilter = new Tone.Filter({ frequency: 380, type: 'bandpass', Q: 0.9 }).connect(this.jetGain);
    this.jetNoise = new Tone.Noise('pink').connect(this.jetFilter);
    this.jetNoise.start();

    const whineGain = new Tone.Gain(0.022).connect(this.jetGain);
    this.jetWhine = new Tone.Oscillator({ frequency: 410, type: 'triangle' }).connect(whineGain);
    this.jetWhine.start();

    // 3. 航廈廣播鐘聲與過境旅館舒眠和弦合成器
    this.chimeSynth = new Tone.PolySynth(Tone.Synth, {
      maxPolyphony: 12,
      oscillator: { type: 'sine' },
      envelope: { attack: 0.02, decay: 0.95, sustain: 0.18, release: 1.8 }
    }).connect(this.reverb);
    this.chimeSynth.volume.value = -8;

    // 4. 航電 UI、安檢門與無線電回饋多音合成器
    this.uiSynth = new Tone.PolySynth(Tone.Synth, {
      maxPolyphony: 12,
      oscillator: { type: 'triangle' },
      envelope: { attack: 0.005, decay: 0.12, sustain: 0.0, release: 0.08 }
    }).connect(this.masterGain);
    this.uiSynth.volume.value = -10;

    // 5. 兒童遊樂區、捷運鈴聲與水舞清脆八音盒合成器
    this.musicBoxSynth = new Tone.PolySynth(Tone.Synth, {
      maxPolyphony: 12,
      oscillator: { type: 'sine' },
      envelope: { attack: 0.005, decay: 0.45, sustain: 0.0, release: 0.6 }
    }).connect(this.reverb);
    this.musicBoxSynth.volume.value = -9;

    this.initialized = true;
  }

  async toggle() {
    if (typeof window.Tone === 'undefined') return false;
    const Tone = window.Tone;
    if (Tone.context.state !== 'running') {
      await Tone.start();
    }
    if (!this.initialized) {
      await this.initNodes();
    }
    this.enabled = !this.enabled;
    if (this.masterGain) {
      this.masterGain.gain.rampTo(this.enabled ? 0.75 : 0.0, 0.25);
    }
    if (this.enabled) {
      this.playUiClick(740);
    }
    return this.enabled;
  }

  async ensureOn() {
    if (this.enabled) return true;
    return this.toggle();
  }

  updateJetEngine(throttleNorm, cameraDistance) {
    if (!this.enabled || !this.initialized) return;
    const distAtten = Math.max(0.08, Math.min(1.0, 95 / Math.max(25, cameraDistance)));
    const targetGain = (0.03 + throttleNorm * 0.22) * distAtten;
    const targetFreq = 260 + throttleNorm * 1150;
    const targetWhine = 340 + throttleNorm * 680;

    this.jetGain.gain.rampTo(targetGain, 0.12);
    this.jetFilter.frequency.rampTo(targetFreq, 0.12);
    this.jetWhine.frequency.rampTo(targetWhine, 0.12);
  }

  playAirportChime() {
    if (!this.enabled || !this.initialized) return;
    const now = this.safeNow();
    this.chimeSynth.triggerAttackRelease('G4', '8n', now);
    this.chimeSynth.triggerAttackRelease('B4', '8n', now + 0.36);
    this.chimeSynth.triggerAttackRelease('D5', '8n', now + 0.72);
    this.chimeSynth.triggerAttackRelease('G5', '2n', now + 1.08);
  }

  playAtcRadio() {
    if (!this.enabled || !this.initialized) return;
    const Tone = window.Tone;
    const now = this.safeNow();

    const bp = new Tone.Filter({ frequency: 1450, type: 'bandpass', Q: 3.5 }).connect(this.masterGain);
    const g = new Tone.Gain(0.09).connect(bp);
    const n = new Tone.Noise('white').connect(g);
    n.start(now);
    n.stop(now + 0.45);
    setTimeout(() => {
      n.dispose();
      g.dispose();
      bp.dispose();
    }, 650);

    this.uiSynth.triggerAttackRelease('C6', '32n', now);
    this.uiSynth.triggerAttackRelease('G5', '32n', now + 0.42);
  }

  playSecurityBeep(passed = true) {
    if (!this.enabled || !this.initialized) return;
    const now = this.safeNow();
    if (passed) {
      this.uiSynth.triggerAttackRelease('E6', '16n', now);
    } else {
      this.uiSynth.triggerAttackRelease('A4', '16n', now);
      this.uiSynth.triggerAttackRelease('A4', '16n', now + 0.14);
    }
  }

  playGroundSignal(type = 'whistle') {
    if (!this.enabled || !this.initialized) return;
    const now = this.safeNow();
    if (type === 'beep') {
      this.uiSynth.triggerAttackRelease('B5', '16n', now);
      this.uiSynth.triggerAttackRelease('B5', '16n', now + 0.28);
    } else {
      this.uiSynth.triggerAttackRelease('D6', '16n', now);
      this.uiSynth.triggerAttackRelease('F#6', '8n', now + 0.11);
    }
  }

  playFoodOrderBell() {
    if (!this.enabled || !this.initialized) return;
    const now = this.safeNow();
    this.chimeSynth.triggerAttackRelease('E5', '16n', now);
    this.chimeSynth.triggerAttackRelease('C5', '8n', now + 0.18);
    this.uiSynth.triggerAttackRelease('G6', '32n', now + 0.38);
  }

  playKidsMelody() {
    if (!this.enabled || !this.initialized) return;
    const now = this.safeNow();
    const notes = ['C5', 'E5', 'G5', 'C6', 'A5', 'G5', 'E5', 'C6'];
    notes.forEach((note, idx) => {
      this.musicBoxSynth.triggerAttackRelease(note, '16n', now + idx * 0.15);
    });
  }

  playCameraShutter() {
    if (!this.enabled || !this.initialized) return;
    const Tone = window.Tone;
    const now = this.safeNow();

    this.uiSynth.triggerAttackRelease('E6', '64n', now);
    this.uiSynth.triggerAttackRelease('E6', '64n', now + 0.07);

    for (let i = 0; i < 3; i++) {
      const t = now + 0.16 + i * 0.11;
      const hp = new Tone.Filter({ frequency: 2600, type: 'highpass' }).connect(this.masterGain);
      const g = new Tone.Gain(0.14).connect(hp);
      const clickNoise = new Tone.Noise('white').connect(g);
      clickNoise.start(t);
      clickNoise.stop(t + 0.035);
      setTimeout(() => {
        clickNoise.dispose();
        g.dispose();
        hp.dispose();
      }, 650);
    }
  }

  playHotelLullaby() {
    if (!this.enabled || !this.initialized) return;
    const now = this.safeNow();
    this.chimeSynth.triggerAttackRelease(['F4', 'A4', 'C5', 'E5'], '2n', now);
    this.musicBoxSynth.triggerAttackRelease('G5', '4n', now + 0.32);
  }

  playFireTruckWaterSalute() {
    if (!this.enabled || !this.initialized) return;
    const Tone = window.Tone;
    const now = this.safeNow();
    this.uiSynth.triggerAttackRelease('A5', '8n', now);
    this.uiSynth.triggerAttackRelease('E5', '8n', now + 0.22);
    this.uiSynth.triggerAttackRelease('A5', '8n', now + 0.44);

    const lp = new Tone.Filter({ frequency: 900, type: 'bandpass', Q: 1.2 }).connect(this.reverb);
    const g = new Tone.Gain(0.11).connect(lp);
    const spray = new Tone.Noise('pink').connect(g);
    spray.start(now + 0.2);
    spray.stop(now + 1.5);
    setTimeout(() => {
      spray.dispose();
      g.dispose();
      lp.dispose();
    }, 1800);
  }

  // 新增：VIP 直升機起飛旋翼拍擊氣流聲
  playHelicopterTakeoff() {
    if (!this.enabled || !this.initialized) return;
    const Tone = window.Tone;
    const now = this.safeNow();

    const trem = new Tone.Tremolo(13, 0.88).connect(this.masterGain).start();
    const lp = new Tone.Filter({ frequency: 340, type: 'lowpass' }).connect(trem);
    const g = new Tone.Gain(0.22).connect(lp);
    const n = new Tone.Noise('brown').connect(g);
    n.start(now);
    n.stop(now + 1.9);
    setTimeout(() => {
      n.dispose();
      g.dispose();
      lp.dispose();
      trem.dispose();
    }, 2200);

    this.uiSynth.triggerAttackRelease('D5', '16n', now);
  }

  // 新增：機場捷運直達車進站經典迎賓音樂鈴
  playTrainArrivalMelody() {
    if (!this.enabled || !this.initialized) return;
    const now = this.safeNow();
    const seq = ['D5', 'F#5', 'A5', 'D6', 'A5', 'F#5', 'E5', 'A5'];
    seq.forEach((n, i) => {
      this.musicBoxSynth.triggerAttackRelease(n, '16n', now + i * 0.13);
    });
  }

  // 新增：海關檢疫犬「豆豆」輕快汪汪叫聲
  playK9Bark() {
    if (!this.enabled || !this.initialized) return;
    const Tone = window.Tone;
    const now = this.safeNow();
    const dogSynth = new Tone.MembraneSynth({
      pitchDecay: 0.04,
      octaves: 2.5,
      envelope: { attack: 0.005, decay: 0.14, sustain: 0, release: 0.08 }
    }).connect(this.masterGain);
    dogSynth.volume.value = -8;
    dogSynth.triggerAttackRelease('G3', '16n', now);
    dogSynth.triggerAttackRelease('A3', '16n', now + 0.17);
    setTimeout(() => dogSynth.dispose(), 600);
  }

  // 新增：中央免稅廣場水舞噴泉泛音琶音
  playFountainArpeggio() {
    if (!this.enabled || !this.initialized) return;
    const now = this.safeNow();
    ['C5', 'D5', 'E5', 'G5', 'A5', 'C6', 'D6', 'G6'].forEach((n, i) => {
      this.musicBoxSynth.triggerAttackRelease(n, '16n', now + i * 0.08);
    });
  }

  playUiClick(freq = 660) {
    if (!this.enabled || !this.initialized) return;
    this.uiSynth.triggerAttackRelease(freq, '32n', this.safeNow());
  }
}
