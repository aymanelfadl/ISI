import { type Lesson, blue, orange } from '../chalk';

export const cloud: Lesson = {
  heading: 'Du capteur au cloud',
  moduleTitle: 'Internet des objets (IoT)',
  definition:
    'L’Internet des objets relie des appareils équipés de capteurs à un réseau pour recueillir, transmettre et exploiter des données.',
  draw(c) {
    c.line('M379 263 C291 267 292 163 361 168 C377 82 507 80 534 166 C607 153 622 262 544 263 Z');
    c.text('Cloud', 456, 216, 54, blue);
    c.line('M158 284 Q165 175 289 197', blue, 5, true);
    c.line('M266 177 L289 197 L261 210', orange);
    c.line('M615 193 Q756 169 757 272', blue, 5, true);
    c.line('M739 251 L757 272 L773 249', orange);
    c.box(80, 301, 155, 99);
    c.line('M107 359v-22a8 8 0 0 1 16 0v22a15 15 0 1 1 -16 0', orange);
    c.text('23°C', 180, 367, 40);
    c.text('Capteur', 157, 453, 40, blue);
    c.box(694, 288, 119, 161);
    c.line('M734 306h38 M749 428h10', blue);
    c.text('23°C', 753, 380, 45, orange);
    c.line(
      'M393 342 Q456 284 519 342 M414 364 Q456 326 498 364 M438 385 Q456 366 474 385',
      blue,
      7,
    );
    c.circle(456, 406, 5, orange, 9);
  },
};

export const distributed: Lesson = {
  heading: 'Les systèmes distribués',
  moduleTitle: 'Systèmes répartis',
  definition:
    'Un système réparti réunit plusieurs ordinateurs qui communiquent et se partagent les tâches pour fournir un service commun.',
  draw(c) {
    c.box(76, 202, 202, 133);
    c.line('M53 353h249 M118 277l29 -24 29 24 32 -42 32 13', orange);
    c.text('Client', 175, 407, 40);
    [155, 280, 405].forEach((y, i) => {
      c.line(`M294 270 C448 270 407 ${y} 584 ${y}`, blue, 4, true);
      c.box(595, y - 36, 223, 72);
      c.circle(629, y, 7, orange);
      c.text('Serveur ' + (i + 1), 728, y + 11, 35);
    });
  },
};

export const security: Lesson = {
  heading: 'Le chiffrement',
  moduleTitle: 'Sécurité des systèmes d’information',
  definition:
    'La sécurité des systèmes d’information vise à protéger les données et les services contre les accès non autorisés, les modifications et les interruptions.',
  draw(c) {
    c.box(44, 211, 218, 109);
    c.text('Bonjour', 153, 280, 49);
    c.arrow(274, 265, 356);
    c.line('M401 229v-35a49 49 0 1 1 98 0v35', blue, 11);
    c.box(373, 227, 154, 121);
    c.circle(450, 278, 15, orange, 8);
    c.line('M450 295v22', orange, 10);
    c.arrow(546, 265, 628);
    c.box(648, 211, 208, 109);
    c.text('•••  ••••', 752, 285, 46, orange);
    c.text('Message', 153, 379, 36, blue);
    c.text('Chiffrement', 450, 412, 36, blue);
    c.text('Données chiffrées', 752, 379, 33, blue);
  },
};

export const routing: Lesson = {
  heading: 'Le trajet d’un paquet',
  moduleTitle: 'SDN & Réseaux de nouvelle génération',
  definition:
    'Dans un réseau défini par logiciel (SDN), un contrôleur programmable fixe les règles que les équipements appliquent pour acheminer les données.',
  draw(c) {
    const nodes = [
      [99, 285],
      [304, 160],
      [304, 374],
      [575, 150],
      [575, 370],
      [800, 264],
    ];
    for (const [a, b] of [
      [0, 1],
      [0, 2],
      [1, 2],
      [1, 3],
      [2, 3],
      [2, 4],
      [3, 4],
      [3, 5],
      [4, 5],
    ]) {
      c.line(`M${nodes[a]} L${nodes[b]}`, blue, 3);
    }
    c.line('M99 285 L304 374 575 150 800 264', orange, 6, true);
    nodes.forEach(([x, y]) => c.circle(x, y, 25));
    c.text('Départ', 97, 358, 37);
    c.text('Arrivée', 799, 337, 37);
    c.text('Routeurs', 442, 451, 36, blue);
  },
};

export const microservices: Lesson = {
  heading: 'Les microservices',
  moduleTitle: 'Architecture microservice',
  definition:
    'Une architecture en microservices décompose une application en services autonomes qui communiquent par des interfaces et peuvent être déployés séparément.',
  draw(c) {
    c.box(70, 218, 155, 108);
    c.line('M70 246h155 M92 232h6m15 0h6', blue);
    c.text('Appli', 145, 300, 38);
    c.arrow(238, 273, 330);
    c.box(350, 162, 130, 233, orange);
    c.text('API', 415, 291, 47);
    ['Comptes', 'Cours', 'Notes'].forEach((label, i) => {
      const y = 156 + i * 125;
      c.line(`M485 276Q544 ${y} 615 ${y}`, blue, 4, true);
      c.box(626, y - 40, 203, 80);
      c.text(label, 727, y + 13, 38);
    });
  },
};
