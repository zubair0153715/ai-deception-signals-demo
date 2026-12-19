// Knowledge base: deception-signal research, with sources and honest strength.
// Every claim carries a source. Weak signals are labelled weak.
(function (root) {
  const SIGNALS = {
    blink: {
      name: 'Blink rate',
      strength: 'Weak–moderate',
      effect: 'Small. Blink rate rises under cognitive load and stress in many studies, but also with dry eyes, contact lenses, screen use and fatigue.',
      science: 'Spontaneous blink rate at rest averages about 17/min in adults (Bentivoglio et al., 1997). Deception meta-analyses find a small positive association between blinking and lying, too small to judge one person (DePaulo et al., 2003).',
      source: 'Bentivoglio et al. 1997, Mov Disord; DePaulo et al. 2003, Psychol Bull 129:74–118'
    },
    gaze: {
      name: 'Gaze direction / gaze aversion',
      strength: 'Weak — myth-level',
      effect: 'Near zero. Liars do not reliably look away. In several studies liars hold eye contact MORE, to check if they are believed.',
      science: 'Mann et al. (2012) found liars gave more deliberate eye contact than truth tellers. Meta-analyses put gaze aversion effect size close to zero (DePaulo et al., 2003; Hartwig & Bond, 2011).',
      source: 'Mann et al. 2012, J Appl Res Mem Cogn; Hartwig & Bond 2011, J Appl Psychol'
    },
    head: {
      name: 'Head movement',
      strength: 'Weak',
      effect: 'Small and inconsistent. Some studies find liars move less (rigidity under load), others find more movement. Direction flips with context.',
      science: 'DePaulo et al. (2003) meta-analysis: head movements show a small, heterogeneous association with deception. Cognitive-load theory predicts reduced movement when lying is mentally hard (Vrij et al., 2008).',
      source: 'DePaulo et al. 2003; Vrij, Fisher, Mann & Leal 2008, Trends Cogn Sci'
    },
    pitch: {
      name: 'Voice pitch (fundamental frequency)',
      strength: 'Moderate — strongest voice cue',
      effect: 'Pitch rises with arousal/stress. Meta-analyses find a small-to-moderate pitch increase in liars vs truth tellers, but stress alone does the same.',
      science: 'Physiology: sympathetic arousal tenses laryngeal muscles and raises subglottal pressure, raising pitch — this is a stress signal, not a lie signal (physiology of voice production; Titze, 1994). Deception meta-analysis: pitch effect d≈0.2–0.3 (DePaulo et al., 2003; Sporer & Schwandt, 2006).',
      source: 'Sporer & Schwandt 2006, Appl Cogn Psychol; Titze 1994, Principles of Voice Production'
    },
    volume: {
      name: 'Voice volume / intensity variation',
      strength: 'Weak–moderate',
      effect: 'Small. Intensity variation tracks arousal and emphasis. Microphone distance changes it more than lying does.',
      science: 'Respiratory physiology: speech intensity depends on subglottal pressure from the lungs/diaphragm; anxiety changes breathing rate and depth, which changes volume stability. As a deception cue alone it is weak (Sporer & Schwandt, 2006).',
      source: 'Sporer & Schwandt 2006; respiratory physiology of speech (Hixon et al.)'
    }
  };

  const TOPICS = [
    {
      title: 'The 54% number — human lie detection',
      body: 'Bond & DePaulo (2006) meta-analysed 206 studies and 24,483 judges: average accuracy 54%, barely above the 50% coin flip. People detect truth slightly better than lies (truth bias). Experts (police, judges) do no better than students in most studies.',
      source: 'Bond & DePaulo 2006, Pers Soc Psychol Rev 10:214–234'
    },
    {
      title: 'Why single cues fail — Hartwig & Bond',
      body: 'Hartwig & Bond (2011) showed no single behavioural cue is a reliable lie sign; the strongest cues have small effect sizes (d≈0.2–0.3). Combining many weak cues helps a little, never to certainty. Any product claiming 100% from face/voice is contradicting this literature.',
      source: 'Hartwig & Bond 2011, J Appl Psychol 96:1155–1170'
    },
    {
      title: 'Ekman, FACS and micro-expressions',
      body: 'Paul Ekman built FACS (Facial Action Coding System, 1978, with Friesen): 44 action units describing every facial muscle movement. Micro-expressions are brief (1/25–1/5 s) involuntary expressions. Ekman claimed trained people can spot concealed emotion — later reviews find micro-expression detection is hard, brief expressions are rare, and spotting an emotion is not spotting a lie (Porter & ten Brinke, 2008).',
      source: 'Ekman & Friesen 1978; Porter & ten Brinke 2008, Curr Dir Psychol Sci'
    },
    {
      title: 'Duchenne smile vs social smile',
      body: 'A genuine (Duchenne) smile uses AU6 (cheek raiser, orbicularis oculi) + AU12 (lip corner puller). A posed smile often has AU12 alone. This distinguishes felt vs posed emotion in lab studies — it does not detect lying about facts.',
      source: 'Ekman, Davidson & Friesen 1990, J Pers Soc Psychol'
    },
    {
      title: 'Cognitive load approach — Vrij',
      body: 'Aldert Vrij\'s research: lying is mentally harder than truth telling. Interview techniques that raise cognitive load (reverse-order recall, unexpected questions, dual tasks) widen the gap between liars and truth tellers more than watching body language does. Verbal content beats nonverbal cues.',
      source: 'Vrij et al. 2008, Trends Cogn Sci; Vrij 2015, Detecting Lies and Deceit'
    },
    {
      title: 'Verbal cues are stronger than body cues',
      body: 'Meta-analyses consistently find verbal/content cues (detail, consistency, plausibility) outperform nonverbal cues. Criteria-Based Content Analysis (CBCA) and Reality Monitoring score statement content, not faces.',
      source: 'DePaulo et al. 2003; Amado et al. 2016, Eur J Psychol Appl Legal Context'
    },
    {
      title: 'Polygraph science and its limits',
      body: 'Polygraph measures arousal (heart rate, blood pressure, sweating, breathing), not lies. US National Research Council (2003): polygraph accuracy in specific-incident tests is above chance but far from perfect, and screening use is weak. Countermeasures can beat it. No physiological signal is lie-specific.',
      source: 'National Research Council 2003, The Polygraph and Lie Detection'
    },
    {
      title: 'Voice stress analysis — the cautionary tale',
      body: 'Commercial voice-stress products (VSA, Layered Voice Analysis) claim to detect lies from voice micro-tremors. Independent tests (e.g., US DoD Polygraph Institute studies) found accuracy near chance. Pitch/arousal is real physiology; "lie frequency" is not.',
      source: 'Haddad et al., DoDPI voice stress studies; Eriksson & Lacerda 2007'
    },
    {
      title: 'Breathing and voice physiology',
      body: 'Speech rides on exhaled air: lungs/diaphragm set subglottal pressure, vocal folds set pitch, articulators shape words. Anxiety raises respiratory rate, shortens phrases, dries the mouth and tenses laryngeal muscles — so voice changes under stress whether or not a person lies. Baseline comparison of the SAME person is essential.',
      source: 'Titze 1994; Hixon, Weismer & Hoit, Preclinical Speech Science'
    },
    {
      title: 'Baseline and culture — two rules',
      body: 'Rule 1: compare a person to their own calm baseline, never to a universal threshold. Rule 2: eye contact, gesture, personal space and expressiveness differ by culture (e.g., gaze norms in East Asian vs Western contexts) — reading them with one culture\'s rules creates false alarms.',
      source: 'Vrij 2015; Bond, Omar et al., cross-cultural deception studies'
    },
    {
      title: 'AI deception detection today',
      body: 'Machine-learning systems on face/voice/text typically report 54–70% in lab datasets, dropping on new people/cultures/contexts. Datasets are small and acted. No peer-reviewed system supports 90%+, let alone 100%, on real-world lies.',
      source: 'Pérez-Rosas et al. 2015; reviews of automated deception detection 2020–2024'
    },
    {
      title: 'What actually works better',
      body: 'Ask for verifiable detail, check facts against evidence, use unexpected questions, compare statements over time. Evidence-based interviewing outperforms every face/voice gadget in the literature.',
      source: 'Hartwig et al. 2006, strategic use of evidence; Vrij 2015'
    }
  ];

  const api = { SIGNALS, TOPICS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.KnowledgeBase = api;
})(typeof window !== 'undefined' ? window : globalThis);
