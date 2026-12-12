// The knobs beside each track, in track order: [synths in the lane, knobs].
const trackKnobs = {
  lanes: [
    [['fgvoice'], ['send', 'level']],
    [['fgstrings'], ['cut', 'send', 'level']],
    [['fghorn'], ['cut', 'send', 'level']],
    [['fgpulse', 'fgedge'], ['cut', 'res', 'decay', 'send', 'level']],
    [['fgsub', 'fgreese'], ['cut', 'send', 'level']],
    [['fgkick'], ['bite', 'level']],
    [['fgclap', 'fghat', 'fgroll'], ['decay', 'send', 'level']],
    // fgcut mutes the reverb before a drop. It makes no sound to adjust.
    [['fgrise', 'fgsigh', 'fghit'], ['send', 'level'], ['fgcut']]
  ]
}
