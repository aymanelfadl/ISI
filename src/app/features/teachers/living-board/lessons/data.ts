import { blue, orange, white, type Lesson, type Chalk } from '../chalk';

function axes(c: Chalk) {
  c.line('M98 143l15 -21 15 21 M113 122V416H807l-21 -14 M807 416l-21 14');
  c.text('x', 829, 435, 38);
  c.text('y', 78, 150, 38);
}

export const regression: Lesson = {
  heading: 'Impressions et clics',
  moduleTitle: 'Analyse des données dans le Web',
  definition:
    'L’analyse des données du Web permet d’étudier les parcours de navigation et de comprendre comment les internautes interagissent avec les pages d’un site.',
  draw(c) {
    axes(c);
    [
      [177, 351],
      [235, 305],
      [277, 351],
      [313, 265],
      [401, 302],
      [452, 219],
      [499, 271],
      [550, 204],
      [632, 233],
      [685, 129],
      [740, 174],
    ].forEach(([x, y]) => c.circle(x, y, 8, blue, 7));
    c.line('M144 375 L779 144', orange, 6, true);
    c.text('x : impressions', 596, 327, 36, orange);
    c.text('y : clics', 596, 373, 36, orange);
  },
};

export const maths: Lesson = {
  heading: 'La fonction carrée',
  moduleTitle: 'Mathématiques pour l’analyse des données',
  definition:
    'Les fonctions, les vecteurs et les matrices permettent de représenter des données et de modéliser la façon dont une grandeur varie en fonction d’une autre.',
  draw(c) {
    c.line('M98 401H810l-20 -13 M810 401l-20 13 M450 443V113l-13 19 M450 113l13 19');
    c.line('M180 129 Q450 674 720 129', blue, 6, true);
    for (const x of [260, 640]) {
      c.line(`M${x} 401V267`, orange, 3);
      c.circle(x, 267, 7, orange, 7);
    }
    c.line('M260 267H640', orange, 2);
    c.text('−2', 260, 452, 37);
    c.text('2', 640, 452, 37);
    c.text('4', 422, 252, 34);
    c.text('y = x²', 560, 163, 46, orange);
  },
};

export const neural: Lesson = {
  heading: 'Un réseau de neurones',
  moduleTitle: 'Apprentissage automatique (ML)',
  definition:
    'L’apprentissage automatique permet à un programme de reconnaître des régularités dans des exemples pour classer de nouvelles données ou prédire une valeur.',
  draw(c) {
    const inputs = [181, 272, 363],
      middle = [138, 227, 316, 405];
    inputs.forEach((y, i) =>
      middle.forEach((z, j) => c.line(`M175 ${y}L445 ${z}`, blue, 2.5, i === j)),
    );
    middle.forEach((y, i) => c.line(`M495 ${y}L730 272`, blue, 3, i % 2 === 0));
    inputs.forEach((y) => c.circle(150, y, 25));
    middle.forEach((y) => c.circle(470, y, 25));
    c.circle(761, 272, 32, orange, 7);
    c.text('Entrées', 145, 459, 37);
    c.text('Couche cachée', 472, 463, 35);
    c.text('Prédiction', 757, 459, 37, orange);
  },
};

export const database: Lesson = {
  heading: 'Relier deux tables',
  moduleTitle: 'Développement avancé des bases de données',
  definition:
    'La conception d’une base de données consiste à organiser les informations, à définir leurs relations et à écrire des requêtes pour les exploiter efficacement.',
  draw(c) {
    for (const [i, fields] of [
      ['Cours', 'id_cours', 'intitulé'],
      ['Inscription', 'id_cours', 'id_étudiant'],
    ].entries()) {
      const x = i === 0 ? 75 : 545;
      c.box(x, 143, 281, 252);
      c.line(`M${x} 223h280 M${x} 309h280`, blue, 3);
      fields.forEach((label, j) =>
        c.text(label, x + 140, 196 + j * 85, 40, j === 1 ? orange : white),
      );
    }
    c.line('M360 266h180', orange, 5, true);
    c.text('1', 383, 242, 36);
    c.text('n', 520, 242, 36);
  },
};

export const pixels: Lesson = {
  heading: 'Une image en pixels',
  moduleTitle: 'Traitement des données multimédia',
  definition:
    'Le traitement multimédia regroupe les méthodes qui permettent de représenter, de transformer et d’analyser des images, des sons et des vidéos.',
  draw(c) {
    c.box(55, 166, 263, 203);
    c.circle(237, 223, 23, orange);
    c.line('M57 338l80 -95 55 66 39 -32 85 77', blue);
    c.arrow(349, 266, 458);
    const rows = [
      '.........',
      '......oo.',
      '..b...oo.',
      '.bbb..b..',
      'bbbbb.bb.',
      'bbbbbbbbb',
      'bbbbbbbbb',
    ];
    rows.forEach((line, y) =>
      [...line].forEach((cell, x) => {
        const left = 490 + 39 * x;
        c.line(
          `M${left} ${151 + y * 39}h6`,
          cell === 'b' ? blue : cell === 'o' ? orange : white,
          cell === '.' ? 5 : 27,
        );
      }),
    );
    c.text('Image', 184, 433, 37);
    c.text('Pixels', 655, 461, 37);
  },
};
