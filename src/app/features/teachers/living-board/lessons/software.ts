import { blue, orange, type Lesson } from '../chalk';

export const modelling: Lesson = {
  heading: 'Du concept au modèle',
  moduleTitle: 'Ingénierie dirigée par les modèles',
  definition:
    'Cette approche décrit un logiciel à l’aide de modèles qui servent à concevoir, vérifier et générer une partie de son code.',
  draw(c) {
    c.text('« Un étudiant suit un cours. »', 450, 168, 42);
    c.line('M303 192L210 254 M601 192L690 254', blue, 4, true);
    c.box(72, 269, 260, 129);
    c.box(568, 269, 260, 129);
    c.line('M72 334h260 M568 334h260', blue, 3);
    c.text('Étudiant', 202, 316, 41);
    c.text('nom', 202, 376, 36, blue);
    c.text('Cours', 698, 316, 41);
    c.text('titre', 698, 376, 36, blue);
    c.text('suit', 448, 306, 38, orange);
    c.arrow(342, 335, 555);
  },
};

export const fullStack: Lesson = {
  heading: 'Du navigateur aux données',
  moduleTitle: 'Développement web full stack',
  definition:
    'Le développement full stack couvre toute une application web, de l’interface dans le navigateur au serveur et à la base de données.',
  draw(c) {
    c.box(48, 180, 216, 167);
    c.line('M49 217h213 M71 199h4 M91 199h4 M112 199h4', blue);
    c.text('</>', 153, 302, 58, orange);
    c.arrow(274, 265, 353);
    for (let i = 0; i < 3; i++) {
      c.box(372, 175 + i * 62, 161, 48);
      c.circle(399, 199 + i * 62, 6, orange);
      c.line(`M447 ${199 + i * 62}h60`, blue);
    }
    c.arrow(548, 265, 627);
    c.line(
      'M649 200 C649 150 846 150 846 200 C846 250 649 250 649 200 M649 200V327 C649 375 846 375 846 327V200',
    );
    c.line('M649 263 C649 311 846 311 846 263', blue);
    c.text('Navigateur', 155, 417, 36);
    c.text('Serveur', 450, 417, 36);
    c.text('Données', 748, 417, 36);
  },
};

export const semanticWeb: Lesson = {
  heading: 'Le Web sémantique',
  moduleTitle: 'Technologie web sémantique',
  definition:
    'Le Web sémantique décrit les données et leurs relations dans un format que les logiciels peuvent interpréter et relier entre eux.',
  draw(c) {
    c.line('M296 270H597', blue, 5, true);
    c.line('M574 254l23 16 -23 16', orange);
    c.circle(175, 270, 111);
    c.circle(724, 270, 111);
    c.text('Casablanca', 175, 283, 41);
    c.text('Maroc', 724, 283, 48);
    c.text('se situe au', 447, 244, 42, orange);
    ['Sujet', 'Propriété', 'Objet'].forEach((label, i) =>
      c.text(label, 175 + i * 275, 444, 37, blue),
    );
  },
};

export const structures: Lesson = {
  heading: 'Un arbre binaire de recherche',
  moduleTitle: 'Structures de données avancées',
  definition:
    'Les arbres et les graphes organisent les données pour faciliter la recherche et représenter des relations complexes.',
  draw(c) {
    c.line('M413 183L277 255 M487 183L623 255 M207 304L139 369 M273 304L341 369', blue);
    for (const [x, y, value] of [
      [450, 162, 8],
      [240, 276, 4],
      [660, 276, 12],
      [110, 398, 2],
      [370, 398, 6],
    ]) {
      c.circle(x, y, 42, orange);
      c.text(String(value), x, y + 16, 45);
    }
  },
};

export const python: Lesson = {
  heading: 'Les générateurs en Python',
  moduleTitle: 'Advanced Python',
  definition:
    'Les générateurs produisent les valeurs à la demande, sans stocker toute la séquence en mémoire.',
  draw(c) {
    c.box(69, 140, 450, 270);
    c.text('def squares():', 245, 205, 42);
    c.text('for n in range(3):', 277, 277, 41, blue);
    c.text('yield n ** 2', 309, 352, 42);
    c.arrow(532, 276, 631);
    c.text('0, 1, 4', 739, 293, 55, orange);
  },
};

export const artificialIntelligence: Lesson = {
  heading: 'Les couches d’un réseau de neurones',
  moduleTitle: 'Intelligence artificielle',
  definition:
    'L’intelligence artificielle étudie les méthodes qui permettent aux machines de raisonner, d’apprendre et de prendre des décisions.',
  draw(c) {
    ['Sortie', 'Couche cachée', 'Entrée'].forEach((label, i) => {
      const y = 122 + i * 121;
      c.line(
        `M88 ${y + 52}l115 -49h221l-115 49z M88 ${y + 52}v22h221l115 -49v-22 M309 ${y + 52}v22`,
        i === 1 ? orange : blue,
      );
      c.line(`M446 ${y + 35}h102`, blue, 4, true);
      c.text(label, 694, y + 48, 41);
    });
  },
};

export const agents: Lesson = {
  heading: 'Une équipe d’agents',
  moduleTitle: 'Ingénierie des LLM et des agents IA',
  definition:
    'Ce module explore la conception d’agents qui utilisent de grands modèles de langage (LLM) pour planifier des tâches et interagir avec des outils.',
  draw(c) {
    c.box(297, 112, 306, 88, orange);
    c.text('Coordination', 450, 169, 45);
    ['Chercher', 'Comparer', 'Vérifier'].forEach((label, i) => {
      const x = 153 + 297 * i;
      c.line(`M450 205Q450 245 ${x} 305`, blue, 4, true);
      c.box(x - 62, 310, 124, 76);
      c.circle(x - 24, 347, 6, orange, 8);
      c.circle(x + 24, 347, 6, orange, 8);
      c.text(label, x, 449, 38);
    });
  },
};
