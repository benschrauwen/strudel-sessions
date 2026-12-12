// Les Grandes Marches · JavaScript synth definitions for SuperSonic.
// Stereo pairs: 8 percussion, 10 bass, 12 melody, 14 room, 18 kick,
// 20 string echo, 22 high echo, 24 hall, 26 string room, 30 bass room.
// Bus 16 carries only the kick key.

synth('mreed', {
  amp:.2135, freq:415.305, pan:-.12, atk:.002, dec:.22, sus:.92, rel:.052,
  vib:4.15, depth:.032, bend:.12, fall:.037, rise:.002, index:.025,
  ratio:2.012, fdec:.031, fsus:.002, cut:3900, sweep:.45, ldec:.082,
  send:.68, echo:.71, dur:.304, touch:.5, phase:0
}, p => {
  // The body rings almost level. The upper partials fall away much faster.
  const attack = min(p.atk, p.dur)
  const decay = min(p.dec, p.dur - attack)
  const gate = env([0, 1, p.sus, p.sus, 0],
    [attack, decay, p.dur - attack - decay, p.rel], [1, 0, 0, -2], true)
  const [drift] = voices()
  const push = env([0, p.bend, 0], [p.rise, p.fall], [0,-4])
  const lift = env([0,0,1], [p.dur*.82,p.dur*.18])
  const flex = lfo(p.vib, p.phase) * p.depth * (.56 + lift * 11.6)
  const slack = lfo(1.43,p.phase + p.touch*4) * .029
  const f = p.freq * .997 * 2 ** ((push + drift * (flex + slack)) / 12)
  const edge = env([1,p.fsus], [p.fdec], -3)
  const strike = sin(f * p.ratio) * p.index * edge
  const bloom = env([.8,1,.95], [.077,.21], 0)
  const third = .14 + .52 * p.touch
  const tint = min(1,max(0,(p.freq-455)/44)) * min(1,max(0,(555-p.freq)/52))
  const register = min(1,max(0,(p.freq-495)/98))
  const fundamental = sin(f,p.phase+strike) * (1-.39*tint-.28*register)
  const neck = .183 + .153*register
  const rasp = env([1,.3,.04,0], [.014,.075,.28], -1)
  const soft = .12+1.02*p.touch
  const damp = 1 - .38*tint
  const core = fundamental * bloom + neck*sin(f*2,.55+strike)
    + (third + .25*tint)*sin(f*3,1.8+p.phase*.82+strike*2)
    + .121*sin(f*4,2.4) + .065*sin(f*5,.91) + .053*sin(f*7,3)
  // Two stretched modes beat against each other as the string damps.
  const ring = env([1,.44,.122,0], [.080,.17,.27], [-1,-.8,-1])
  const wire = sin(4*f+9.6*drift,.5)*.687*soft*damp + sin(5*f+7.5*drift,3.8)*.40*soft
    + sin(6*f+10*drift,1.9)*.46 + sin(8*f+10*drift,2.8)*.31
    + sin(10*f+14*drift,.56)*.075
    + sin(11*f+21*drift,2.4)*.051 + sin(12*f+16*drift,1.3)*.072
    + sin(13*f+27*drift,2.1)*.041 + sin(15*f+25*drift,.3)*.023
  // A little finger noise on contact and on release keeps the gaps alive.
  const scrape = hp(lp(noise(),5900),1350)
  const brush = scrape*(.152*edge + rasp*.079 + ring*.023 + .006)
  const knock = (sin(167)*.1 + bp(noise(),640,.7)*.4)*rasp
  const fret = bp(noise(),1690,.8) * (lift**3) * .31
  const stop = env([0,0,.24,1,0],[p.dur*.819,p.dur*.14,p.dur*.041,.052])
  const drag = (sin(f*1.044+24*lift,.3) + sin(f*.984-23*lift,1.3)) * stop * .46
  const formant = env([p.sweep,0], [p.ldec], -1)
  const struck = core + wire*ring*(.92+.40*p.touch) + brush + fret + knock + drag
  const tone = rlpf(struck, min(p.cut*2**formant,15000),1.23)
  const wood = bp(tone,466,.049)*.42 + bp(tone,550,.069)*.55
    + bp(tone,1395,.037)*.47 + bp(tone,1664,.065)*.17
  const x = pan(sat((tone+wood)*.615),p.pan) * p.amp * gate * (.133+.015*register)
  out(12, x)
  out(26, x * p.send)
  out(20, x * p.echo)
})

synth('mbow', {
  amp:.09394, freq:415.305, pan:.12, atk:.003, dec:.119, sus:.13, rel:.093,
  vib:4.8, depth:.028, cut:4400, send:.68, echo:.6, dur:.308, phase:0, touch:.5
}, p => {
  // A second string and the body of the instrument, most audible on the attack.
  const [drift,layers] = voices()
  const attack = min(p.atk, p.dur)
  const decay = min(p.dec,p.dur-attack)
  const gate = env([0,1,p.sus,p.sus,0],
    [attack,decay,p.dur-attack-decay,p.rel], [0,-1.7,-1,-2],true)
  const stretch = env([1,.15,0], [.068,.203], -1)
  const f = p.freq * .997 * 2 ** (p.depth * lfo(p.vib,p.phase) * drift / 12)
  const shimmer = (31 + stretch*2)*drift
  const pair = .30*sin(f*4+shimmer,.8) + .42*sin(f*6+shimmer,2.3)
    + .36*sin(f*8+shimmer,.1) + .13*sin(f*9+shimmer,1.2)
  const body = .28*sin(f*2+10*drift,3.5) + .22*sin(f*5-3*drift,p.phase)
    + .18*sin(f*3-6*drift,.51) + .12*sin(f*7+9*drift,2.75)
  const ring = sin(f*1.0038,p.phase+1.15)*.102 + sin(f*2.997,p.phase+2.35)*.145
  const tone = lp(ring + body + pair*(1.44-.64*p.touch),p.cut)
  const x = pan(tone,p.pan) * p.amp * gate * .172 * layers
  out(12, x)
  out(26, x * p.send)
  out(20, x * p.echo)
})

synth('mcatch', {
  amp:.12, freq:246.942, bend:.30, rise:.048, atk:.048, dec:.12,
  sus:.1, rel:.07, cut:850, send:.51, echo:.63, dur:.169, pan:.54
}, p => {
  // A soft low resonance just before the second pick. Let the delay answer it.
  const attack = min(p.atk, p.dur)
  const decay = min(p.dec, p.dur - attack)
  const gate = env([0, 1, p.sus, p.sus, 0],
    [attack, decay, p.dur-attack-decay,p.rel], [0,-1,0,-1], true)
  const f = p.freq * 1.004 * 2 ** (env([-p.bend,0],[p.rise])/12)
  const tone = sin(f) + .5*sin(f*.678,1.45) + .16*sin(2*f,.8)
    + bp(noise(),340,.87)*.81
  const x = pan(lp(tone,p.cut),p.pan) * p.amp * gate * .104
  out(12, x)
  out(26, x * p.send)
  out(20, x * p.echo)
})

synth('mbreath', { amp:.026, pan:.2, atk:.025, dec:.054, center:2100, q:1.75 }, p => {
  const gate = env([0,1,0],[p.atk,p.dec],-1,true)
  const air = bp(noise(),p.center,1/p.q)
  const finger = bp(noise(),730,.6)
  const x = pan(air*.5+finger,p.pan) * p.amp * gate * .114
  out(12,x)
  out(26,x*.4)
})

synth('mflick', { amp: 0.2196, pan: -0.05, atk: 0.001, dec: 0.062, hi: 3300, send: 0.34 }, p => {
  const gate = env([0, 1, 0], [p.atk, p.dec], 0, true)
  const tone = hp(lp(noise(), 12000), p.hi)
  const x = pan(tone, p.pan) * p.amp * gate * 0.052
  out(8, x)
  out(14, x * p.send)
})

synth('mmotor', {
  amp: 0.2562, freq: 103.826, atk: 0.001, dec: 0.088, sus: 0.8, rel: 0.037,
  vib: 3.8, depth: 0.067, cut: 620, sweep: 1.8, latk: 0.002, ldec: 0.105,
  lsus: 0.08, dur: 0.22059
}, p => {
  const attack = min(p.atk, p.dur)
  const decay = min(p.dec, p.dur - attack)
  const peak = attack / p.atk
  const sustain = peak * (1 - (1 - p.sus) * decay / p.dec)
  const gate = env([0, peak, sustain, sustain, 0],
    [attack, decay, p.dur - attack - decay, p.rel], 0, true)
  // Reopen the filter on every pulse while the score lifts its resting point.
  const f = p.freq * 2 ** (p.depth * lfo(p.vib) / 12)
  const peakHz = p.cut * 2 ** p.sweep
  const restHz = p.cut + (peakHz - p.cut) * p.lsus
  const sweep = env([p.cut, peakHz, restHz], [p.latk, p.ldec], [1.2, -1.1])
  const tone = rlpf(varSaw(f, .5, .995), min(sweep, 17000), .89)
  const x = pan(tone) * p.amp * gate * 0.248
  out(10, x)
})

synth('mcore', {
  amp: 0.1342, freq: 103.826, atk: 0.006, dec: 0.13, sus: 0.84, rel: 0.057,
  dur: 0.22059
}, p => {
  const attack = min(p.atk, p.dur)
  const decay = min(p.dec, p.dur - attack)
  const peak = attack / p.atk
  const sustain = peak * (1 - (1 - p.sus) * decay / p.dec)
  const gate = env([0, peak, sustain, sustain, 0],
    [attack, decay, p.dur - attack - decay, p.rel], 0, true)
  // Tie the octave support to the four uneven bass gates.
  const tone = sin(p.freq)
  const x = pan(tone) * p.amp * gate * 0.3
  out(10, x)
})

synth('msub', {
  amp: .46, freq: 51.9131, atk: .017, dec: .15, sus: .87, rel: .419,
  dur: .23051
}, p => {
  const attack = min(p.atk, p.dur)
  const decay = min(p.dec, p.dur - attack)
  const peak = attack / p.atk
  const sustain = peak * (1 - (1 - p.sus) * decay / p.dec)
  const gate = env([0, peak, sustain, sustain, 0],
    [attack, decay, p.dur - attack - decay, p.rel], [-1,0,0,-4.18], true)
  // Keep the pressure centred. The pitch settles as the kick clears.
  const fall = env([.076,.002,0,-.19],[.048,p.dur,p.rel],[-3,0,0])
  const f = p.freq*(1 + fall + .004*lfo(3.2))
  const root = sin(f,.42)
  // Driving the upper partials separately keeps the sub from flattening out.
  const grit = sin(f*3,.86)*.163 + sin(f*4,2.52)*.172
    + sin(f*5,.76)*.135 + sin(f*6,.16)*.19 + sin(f*7,1.3)*.093
  const cones = varSaw(f*1.016,.54,.977) - varSaw(f*.981,.54,.976)
  const push = env([.44,1,.85,0],[.047,p.dur,.154],-1)
  const dirt = lp(sat((grit + cones*.31)*1.6), 825)*push
  const body = root*.68 + sat(1.7*root)*.28 + dirt*.76
  // A driven, loose upper octave rattles for the first part of the note.
  const shake = bp(noise(),325,1.12)
  const crackle = sat(5.3*(cones*.34 + grit*1.47 + shake*2.15 + root*.67))
  const edge = lp(hp(crackle,381),2530)
  const rattle = (edge*.37 + bp(shake,390,1.25)*.53)*push
  const x = pan(body+rattle) * p.amp * gate * .508
  out(10, x)
  // The return lives in the mixer so the sound keeps travelling after note-off.
  out(30, x)
})

synth('mrasp', {
  amp:.204, freq:103.826, index:.44, ratio:1.004, cut:1340, sweep:1.43,
  ldec:.142, atk:.004, dec:.155, sus:.49, rel:.165, dur:.22059
}, p => {
  const attack = min(p.atk, p.dur)
  const decay = min(p.dec, p.dur - attack)
  const peak = attack / p.atk
  const sustain = peak * (1 - (1 - p.sus) * decay / p.dec)
  const gate = env([0, peak, sustain, sustain, 0],
    [attack, decay, p.dur - attack - decay, p.rel], 0, true)
  // A pair of slightly stretched oscillators buzz against a fixed octave.
  const f = p.freq*(1+env([.024,0,-.003],[.034,p.dur],-3))
  const mod = sin(f*p.ratio,.25) * p.index
  const reed = sin(f,mod) + .57*sin(f*3.004,mod*.7)
  const teeth = varSaw(f*p.ratio,.465,.989) + varSaw(f/p.ratio,.55,.954)
  const bite = sat(reed*2.15 + teeth*.9 + .66*sin(f*4,.94))
  const sweep = env([1,p.sweep,0,-.74],[.008,p.ldec,p.dur],[-1,-1.8,-1])
  const spit = bp(noise(),1054,.66) + bp(noise(),497,.97)
  const buzz = sat(bite*1.85 + teeth*.82 + spit*1.64 + sin(3*f,.63)*.71)
  const tone = rlpf(hp(buzz,194), min(15000,p.cut*2**sweep),.85)
  const bark = bp(buzz*1.38+spit,975,.43)*env([1,.31,0],[.091,.161],-1)
  const x = pan(tone + bark*1.52) * p.amp * gate * .325
  // The short reflections live above the sub.
  const rim = hp(x,210)
  out(10,[delay(rim[1],.015),delay(rim[0],.023)]*.36)
  out(24,rim*.23)
  out(30,x*.94)
  out(10, x)
})

synth('mkick', {
  amp: 0.8662, freq: 46.2493, bend: 35, rise: 0.001, fall: 0.425, atk: 0.001,
  dec: 0.334
}, p => {
  const gate = env([0, 1, 0], [p.atk, p.dec], 0, true)
  // Exponential bend in semitones. Most of the dive happens in the first 60 ms.
  const pitch = env([0, p.bend, 0], [p.rise, p.fall], [14.9, -14.9])
  const tone = sin(p.freq * 2 ** (pitch / 12))
  const key = env([0, 1, .76, 0], [.003, .03, p.dec * .48], [0, -.2, -1.3])
  out(16, key)
  const x = pan(tone) * p.amp * gate * 0.306
  out(18, x)
})

synth('mknock', {
  amp: 0.488, freq: 155.563, bend: 18, fall: 0.036, atk: 0.001, dec: 0.062,
  cut: 3100
}, p => {
  const gate = env([0, 1, 0], [p.atk, p.dec], 0, true)
  const pitch = env([0, p.bend, 0], [.001, p.fall])
  const tone = lp(varSaw(p.freq * 2 ** (pitch / 12), .25, .5), p.cut)
  const x = pan(tone) * p.amp * gate * 0.296
  out(18, x)
})

synth('mgrit', { amp: 0.3965, dec: 0.058, cut: 3100, atk: 0.001 }, p => {
  const gate = env([0, 1, 0], [p.atk, p.dec], 0, true)
  const hiss = noise()
  const pink = .12 * hiss + .23 * lp(hiss, 1540) + .7 * lp(hiss, 210)
  const tone = lp(pink, p.cut)
  const x = pan(tone) * p.amp * gate * 0.3
  out(18, x)
})

synth('msnap', { amp: 0.4392, freq: 184.997, bend: 9, fall: 0.04, atk: 0.001, dec: 0.15 }, p => {
  const gate = env([0, 1, 0], [p.atk, p.dec], 0, true)
  const pitch = env([0, p.bend, 0], [.001, p.fall])
  const tone = varSaw(p.freq * 2 ** (pitch / 12), .25, .5)
  const x = pan(tone) * p.amp * gate * 0.3
  out(8, x)
})

synth('mclap', { amp: 0.3355, hi: 870, cut: 4400, atk: 0.002, dec: 0.045, send: 0.46 }, p => {
  const gate = env([0, 1, 0], [p.atk, p.dec], 0, true)
  // The score plays this twice with different filters and a 14 ms offset.
  const tone = hp(rlpf(noise(), p.cut, .9), p.hi)
  const x = pan(tone) * p.amp * gate * 0.343
  out(8, x)
  out(14, x * p.send)
})

synth('mhats', { amp: 0.18361, pan: -0.26, hi: 5200, dec: 0.105, cut: 19500, atk: 0.001 }, p => {
  const gate = env([0, 1, 0], [p.atk, p.dec], 0, true)
  // Both hat patterns share this patch. The shuffle has a lower ceiling.
  const tone = lp(hp(lp(noise(), 12000), p.hi), p.cut)
  const x = pan(tone, p.pan) * p.amp * gate * 0.287
  out(8, x)
})

synth('mstring', {
  amp:.086, freq:830.61, pan:.06, detune:.18, width:.94, cut:3900,
  atk:.85, dec:.7, sus:.87, rel:1.55, vib:4.7, depth:.085, send:.98, echo:.16,
  dur:3.72, bend:.19, rise:.31, touch:.42, phase:0
}, p => {
  // A slow bow change. Adjacent notes share the last part of the swell.
  const [drift, layers] = voices()
  const a = min(p.atk,p.dur)
  const d = min(p.dec,p.dur-a)
  const peak = a / p.atk
  const sustain = peak * (1-(1-p.sus)*d/p.dec)
  const gate = env([0,peak,sustain,sustain,0],
    [a,d,p.dur-a-d,p.rel], [.55,-1,0,-2.4],true)
  // The peak moves through the second bar, then the bow lifts.
  const swell = env([.61,.78,1.08,.76,.53],
    [p.dur*.23,p.dur*.39,p.dur*.38,p.rel], [0,1.1,-.3,-1])
  const slide = env([-p.bend,0],[p.rise],-2.1)
  const ease = env([.18,1,.75],[p.atk,.8],-1)
  const driftPitch = lfo(.24,p.phase) * .034 + lfo(.52,p.phase*2) * .016
  const hz = p.freq * 2 ** ((slide + driftPitch*drift) / 12)
  // Two players on each side. Each vibrato has its own speed and starting phase.
  let choir = [0,0]
  for(let i=0;i<4;i++){
    const offset = [-.52,.23,-.17,.48][i]
    const phase = p.phase + i*1.73
    const vibrato = lfo(p.vib * (.91+i*.065),phase) * p.depth * ease
    const pitch = offset*p.detune + vibrato + .026*lfo(.18+.05*i,phase)
    const f = hz * 2 ** (pitch*drift/12)
    const pos = p.pan + (i%2 ? 1 : -1) * (1-abs(p.pan))*p.width*(i<2?1:.94)
    const grain = varSaw(f,(.28+i*.19)%1,.94)
    const tone = sin(f,phase)*.49 + grain*p.touch*1.27 + sin(f*2,phase*1.23)*.24
      + sin(f*3,phase+.46)*.40 + sin(f*5,phase+.95)*.115
      + sin(f*4,phase+.28)*.12
    choir += pan(tone*(.87+.16*lfo(.37+i*.06,phase)),pos)
  }
  // The centre stays audible on a single speaker even when the sides are wide.
  const centre = sin(hz,1.4+p.phase)*.25
  const hair = [noise(),noise()]
  const bow = bp(hair,min(5800,p.freq*2.45),.61)*.32
    + bp(hair,p.freq*1.04,.19)*.41
  const bloom = env([.2,1,.65],[p.atk+.24,p.dur*.65],-1)
  const open = env([.53,1,.65],[p.atk+.35,p.dur],-1)
  const signal = lp(choir + pan(centre,p.pan) + bow*bloom, min(15000,p.cut*open))
  const middle = (signal[0]+signal[1])*.5
  const edge = (signal[0]-signal[1])*.5
  const motion = 1.65 + .13*lfo(.31,p.phase)
  const wide = [middle+edge*motion,middle-edge*motion]
  // Distant reflections let the upper harmonics trail behind the bow.
  const sound = wide * gate * swell * p.amp * layers * .104
  const wall = [delay(sound[1],.047),delay(sound[0],.073)]
  const x = sound + hp(wall,350)*.22
  out(12,x)
  out(24,(x + wall*.55)*p.send)
  out(22,x*p.echo)
})

synth('mthread', {
  amp: 0.07076, freq: 830.609, pan: 0.26, detune: 0.17, width: 0.88, cut: 3200,
  atk: 0.32, dec: 0.33, sus: 0.67, rel: 0.62, vib: 5.3, depth: 0.17, send: 1.04,
  dur: 1.32353
}, p => {
  const attack = min(p.atk, p.dur)
  const decay = min(p.dec, p.dur - attack)
  const peak = attack / p.atk
  const sustain = peak * (1 - (1 - p.sus) * decay / p.dec)
  const gate = env([0, peak, sustain, sustain, 0],
    [attack, decay, p.dur - attack - decay, p.rel], 0, true)
  // Four saws fanned across the stereo field in thirds of the detune interval.
  const [drift, layers] = voices()
  const vibrato = p.depth * lfo(p.vib)
  const pitch = vibrato * drift
  let tone = [0, 0]
  for (let i = 0; i < 4; i++) {
    const pos = i / 3 - .5
    const f = p.freq * 2 ** ((pitch + p.detune * pos * drift) / 12)
    const sawtooth = varSaw(f, (.197 + .227 * i) % 1, .973)
    const location = p.pan + pos * (1 - abs(p.pan)) * 2 * p.width
    tone += pan(sawtooth, location)
  }
  tone = rlpf(tone, p.cut, 1)
  const x = tone * p.amp * gate * 0.119 * layers
  out(12, x)
  out(24, x * p.send)
})

synth('mhalo', {
  amp: 0.09638, freq: 1108.73, pan: 0.08011, atk: 0.24, dec: 0.43, sus: 0.71,
  rel: 0.77, bend: 0.78, rise: 0.18, vib: 5.75, depth: 0.23, echo: 0.31,
  send: 0.96, dur: 0.44118
}, p => {
  const attack = min(p.atk, p.dur)
  const decay = min(p.dec, p.dur - attack)
  const peak = attack / p.atk
  const sustain = peak * (1 - (1 - p.sus) * decay / p.dec)
  const gate = env([0, peak, sustain, sustain, 0],
    [attack, decay, p.dur - attack - decay, p.rel], 0, true)
  const [drift, layers] = voices()
  const semis = env([-p.bend, 0], [p.rise]) + p.depth * lfo(p.vib) * drift
  const tone = sin(p.freq * 2 ** (semis / 12))
  const x = pan(tone, p.pan) * p.amp * gate * 0.25 * layers
  out(12, x)
  out(24, x * p.send)
  out(22, x * p.echo)
})

synth('msky', {
  amp: 0.07015, freq: 1108.73, pan: 0.08011, atk: 0.24, dec: 0.43, sus: 0.71,
  rel: 0.77, bend: 0.78, rise: 0.18, vib: 5.75, depth: 0.23, echo: 0.31,
  send: 0.96, detune: 0.26, cut: 2950, dur: 0.44118, width: 0.6
}, p => {
  const attack = min(p.atk, p.dur)
  const decay = min(p.dec, p.dur - attack)
  const peak = attack / p.atk
  const sustain = peak * (1 - (1 - p.sus) * decay / p.dec)
  const gate = env([0, peak, sustain, sustain, 0],
    [attack, decay, p.dur - attack - decay, p.rel], 0, true)
  // Four saws fanned across the stereo field in thirds of the detune interval.
  const [drift, layers] = voices()
  const vibrato = p.depth * lfo(p.vib)
  const pitch = vibrato * drift + env([-p.bend, 0], [p.rise])
  let tone = [0, 0]
  for (let i = 0; i < 4; i++) {
    const pos = i / 3 - .5
    const f = p.freq * 2 ** ((pitch + p.detune * pos * drift) / 12)
    const sawtooth = varSaw(f, (.197 + .227 * i) % 1, .973)
    const location = p.pan + pos * (1 - abs(p.pan)) * 2 * p.width
    tone += pan(sawtooth, location)
  }
  tone = rlpf(tone, p.cut, 1)
  const x = tone * p.amp * gate * 0.119 * layers
  out(12, x)
  out(24, x * p.send)
  out(22, x * p.echo)
})

synth('mair', {
  amp: 0.3172, atk: 0.45, sus: 0.81, rel: 0.46, center: 1200, q: 1.4,
  dur: 1.76471, dec: 0.001
}, p => {
  const attack = min(p.atk, p.dur)
  const decay = min(p.dec, p.dur - attack)
  const peak = attack / p.atk
  const sustain = peak * (1 - (1 - p.sus) * decay / p.dec)
  const gate = env([0, peak, sustain, sustain, 0],
    [attack, decay, p.dur - attack - decay, p.rel], 0, true)
  // Let the score move the center frequency from 1.2 to 8.2 kHz.
  const hiss = noise()
  const pink = .124 * hiss + .185 * lp(hiss, 2800) + .34 * lp(hiss, 740)
  const tone = bp(pink, p.center, 1 / p.q)
  const x = pan(tone) * p.amp * gate * 0.392
  out(12, x)
})

synth('mwash', {
  amp: 0.366, atk: 0.27, dec: 0.56, sus: 0.062, rel: 0.78, center: 2170,
  echo: 0.62, send: 1.25, dur: 0.88235, q: 1
}, p => {
  const attack = min(p.atk, p.dur)
  const decay = min(p.dec, p.dur - attack)
  const peak = attack / p.atk
  const sustain = peak * (1 - (1 - p.sus) * decay / p.dec)
  const gate = env([0, peak, sustain, sustain, 0],
    [attack, decay, p.dur - attack - decay, p.rel], 0, true)
  const hiss = noise()
  const pink = .124 * hiss + .185 * lp(hiss, 2800) + .34 * lp(hiss, 740)
  const tone = bp(pink, p.center, 1 / p.q)
  const x = pan(tone) * p.amp * gate * 0.473
  out(12, x)
  out(24, x * p.send)
  out(22, x * p.echo)
})

synth('mfar', {
  amp: 0.1159, freq: 987.767, atk: 0.15, dec: 1.25, sus: 0.34, rel: 1.4,
  vib: 4.25, depth: 0.53, send: 1.12, dur: 0.44118
}, p => {
  const attack = min(p.atk, p.dur)
  const decay = min(p.dec, p.dur - attack)
  const peak = attack / p.atk
  const sustain = peak * (1 - (1 - p.sus) * decay / p.dec)
  const gate = env([0, peak, sustain, sustain, 0],
    [attack, decay, p.dur - attack - decay, p.rel], 0, true)
  const [drift, layers] = voices()
  const f = p.freq * 2 ** (lfo(p.vib) * p.depth * drift / 12)
  const tone = varSaw(f, .25, .5)
  const x = pan(tone) * p.amp * gate * 0.336 * layers
  out(12, x)
  out(24, x * p.send)
})

synth('mfall', {
  amp: 0.2257, freq: 415.305, pan: -0.16, index: 0.28, ratio: 1.038, bend: -2,
  rise: 3.53, cut: 3020, vib: 13.8, depth: 0.53, rate: 16, amount: 0.91,
  atk: 0.42, rel: 0.35, send: 0.58, phase: 0.82353, dur: 3.52941, sus: 1,
  dec: 0.001
}, p => {
  const attack = min(p.atk, p.dur)
  const decay = min(p.dec, p.dur - attack)
  const peak = attack / p.atk
  const sustain = peak * (1 - (1 - p.sus) * decay / p.dec)
  const gate = env([0, peak, sustain, sustain, 0],
    [attack, decay, p.dur - attack - decay, p.rel], 0, true)
  // Twin spirals descend at the same rate but with different vibratos.
  const [drift] = voices()
  const pitch = env([0, p.bend], [p.rise]) + lfo(p.vib) * p.depth * drift
  const mod = p.freq * p.ratio
  const f = (p.freq + p.index * mod * sin(mod)) * 2 ** (pitch / 12)
  const ramp = .5 + .5 * varSaw(p.rate, p.phase, .984)
  const trem = 1 - p.amount + (ramp * p.amount) ** 1.5
  const tone = rlpf(varSaw(f, .5, .993), p.cut, 1) * trem
  const x = pan(tone, p.pan) * p.amp * gate * 0.178
  out(12, x)
  out(24, x * p.send)
})

synth('ar_mix', { kick: 1, bass: 1, duck: .28, space: 1, glue: .56, level: .95, beat: .441176, drift: 1, layers: 1, rumble:1 }, p => {
  replaceKR(28, [smoother(p.drift), smoother(p.layers)])
  const percussion = input(8)
  const bassGain = smoother(p.bass)
  const bass = input(10) * bassGain
  const melody = input(12)
  const key = min(1, input(16, 1)) * smoother(p.duck)
  const kick = input(18) * smoother(p.kick)

  // The 3+5+4+4 figure plays against a quarter-note repeat.
  // A first answer at 441 ms, then ~7 dB less on every trip around.
  const pluck = comb(input(20), .9, p.beat, p.beat * 8.47)
  const repeat = hp(lp(pluck,7900),105)
  const long = comb(input(22), .9, p.beat, p.beat * 11.55)
  const echo = hp(lp(long,6800),165)

  // Keep the first reflection close, then feed the repeats to a darker hall.
  const percussionSend = input(14)
  const kitRoom = reverb([delay(percussionSend[0],.013),delay(percussionSend[1],.023)],1,.64,.37)
  const front = input(26)
  const back = input(24)
  const early = [delay(front[1],.017),delay(front[0],.024)]
  const spread = [delay(early[1],.029),delay(early[0],.037)]
  const room = reverb(early + spread*.32,1,.67,.34)
  const haze = reverb([delay(repeat[1],.049),delay(repeat[0],.071)],1,.8,.42)
  const hall = reverb([delay(back[0],.03), delay(back[1],.046)] + echo*.24,1,.79,.41)
  const depth = delay(lp(early + spread,4000),.053)
  const cloud = reverb(depth,1,.84,.42)
  const air = room*.77 + haze*.74 + cloud*.49
  const centre = (air[0] + air[1])*.5
  const strings = early*.13 + spread*.08 + lp(air*.65 + centre*.43,4000)
  const tail = strings + hall*1.14 + kitRoom*1.1
  const wet = (hp(tail,180) + repeat + echo) * smoother(p.space)

  // Shared bass room. A short, centred decay holds the floor between hits.
  // The upper partials hang in the room longer and spread around the pick.
  const send = input(30,1)
  const floor = hp(lp(send,146),38)
  const walls = delay(floor,.065)*.34 + delay(floor,.107)*.29 + delay(floor,.151)*.23
  const lowRoom = reverb(floor + walls*.58,1,.58,.62)
  const lowTail = lp(hp(lowRoom,39),139)*.92 + walls*.34
  const flank = hp(lowRoom,59)
  const width = (delay(flank,.129) - delay(flank,.157))*.29
  const mids = lp(hp(send,78),1060)
  const bloom = sat(mids*5.6)*.23
  const reflections = [delay(bloom,.027)+delay(bloom,.093)*.62,
                       delay(bloom,.046)+delay(bloom,.117)*.55]
  const spill = reverb(reflections,1,.69,.59)
  const wideTail = hp(lp(spill,1280),92)*.985 + reflections*.152
  const rumble = ([lowTail+width,lowTail-width] + wideTail)*bassGain*smoother(p.rumble)
  // The kick moves the return back briefly without chopping off the decay.
  const dry = (melody + wet) * (1 - key * .6) + bass * (1 - key)
  const mix = leakDC(kick + percussion + dry + rumble*(1-min(.78,key*1.95)), .9996)
  const glue = smoother(p.glue)
  const detect = max(abs(mix[0]), abs(mix[1]))
  const linked = compander(mix, detect, .55, 1, 1 - .66 * glue, .008, .091)
  const body = linked * 1.105
  const color = body + (sat(body) - body) * glue * .44
  out(0, limiter(color * smoother(p.level), .87, .003))
})
