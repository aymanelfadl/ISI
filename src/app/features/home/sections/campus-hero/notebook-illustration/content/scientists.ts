export const scientists = [
  {
    name: 'Alan Turing',
    caption: 'Calculabilité',
    contribution: 'La machine de Turing',
    portrait: 'alan-turing.webp',
    diagram: 'surface',
    lines: [
      'Nous ne pouvons',
      'voir bien loin devant',
      'nous, mais nous voyons',
      'déjà beaucoup à faire.',
    ],
    source: 'https://www.cs.toronto.edu/~frank/csc2501/Readings/R1_Turing/Turing-1950.pdf#page=29',
  },
  {
    name: 'Fei-Fei Li',
    caption: 'Vision par ordinateur',
    contribution: 'Le projet ImageNet',
    portrait: 'fei-fei-li.webp',
    diagram: 'vision',
    lines: ['Chacun peut jouer', 'un rôle de premier', 'plan en intelligence', 'artificielle.'],
    source:
      'https://hai.stanford.edu/news/fei-fei-li-candid-look-young-immigrants-rise-ai-trailblazer',
  },
  {
    name: 'Ada Lovelace',
    caption: 'Programmation',
    contribution: 'Les nombres de Bernoulli',
    portrait: 'ada-lovelace.webp',
    diagram: 'weave',
    lines: [
      'La machine analytique',
      'tisse des motifs',
      'algébriques comme le',
      'métier Jacquard tisse',
      'des fleurs et des feuilles.',
    ],
    source: 'https://www.fourmilab.ch/babbage/sketch.html',
  },
  {
    name: 'Tim Berners-Lee',
    caption: 'Hypertexte',
    contribution: 'Le premier navigateur web',
    portrait: 'tim-berners-lee.webp',
    diagram: 'web',
    lines: [
      'Si nous rêvons un peu',
      'et travaillons beaucoup,',
      'nous pouvons créer',
      'le Web que nous voulons.',
    ],
    source:
      'https://www.theguardian.com/technology/2019/mar/12/tim-berners-lee-on-30-years-of-the-web-if-we-dream-a-little-we-can-get-the-web-we-want',
  },
  {
    name: 'Grace Hopper',
    caption: 'Langages de programmation',
    contribution: 'Le compilateur A-0',
    portrait: 'grace-hopper.webp',
    diagram: 'circuit',
    lines: [
      'On vient me demander :',
      '« Vous pensez qu’on',
      'peut le faire ? »',
      'Je réponds : « Essayez. »',
    ],
    source:
      'https://www.nsa.gov/Press-Room/Press-Releases-Statements/Press-Release-View/Article/3884041/nsa-releases-copy-of-internal-lecture-delivered-by-computing-giant-rear-adm-gra/',
  },
  {
    name: 'Andrew Ng',
    caption: 'Apprentissage automatique',
    contribution: 'L’équipe Google Brain',
    portrait: 'andrew-ng.webp',
    diagram: 'network',
    lines: [
      'Quand on débute,',
      'on peut très bien',
      'commencer petit',
      'pour apprendre et',
      'continuer à progresser !',
    ],
    source: 'https://www.deeplearning.ai/blog/andrew-ng-machine-learning-specialization',
  },
  {
    name: 'Richard Hamming',
    caption: 'Théorie de l’information',
    contribution: 'Les codes correcteurs',
    portrait: 'richard-hamming.webp',
    diagram: 'cube',
    lines: ['L’une des qualités', 'des scientifiques', 'qui réussissent,', 'c’est le courage.'],
    source: 'https://www.cs.virginia.edu/~robins/YouAndYourResearch.html',
  },
] as const;

export type Scientist = (typeof scientists)[number];
