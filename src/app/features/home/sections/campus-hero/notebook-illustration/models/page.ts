import { BackSide, Group, Mesh, MeshStandardMaterial, PlaneGeometry, type Texture } from 'three';

export const pageWidth = 3.22;
export const pageHeight = 4;
const columns = 40;
const rows = 8;
const ridges = Array.from({ length: columns + 1 }, (_, column) => {
  const offset = (column / columns) * 7;
  return 0.15 * offset * Math.exp(1 - offset);
});

export function createPage() {
  const group = new Group();
  const geometry = new PlaneGeometry(pageWidth, pageHeight, columns, rows);
  const position = geometry.getAttribute('position');
  const reverse = geometry.clone();
  // Both sides share the same moving sheet, with independent, legible printing.
  reverse.setAttribute('position', position);
  reverse.setAttribute('normal', geometry.getAttribute('normal'));
  const uv = reverse.getAttribute('uv');
  for (let i = 0; i < uv.count; i++) uv.setX(i, 1 - uv.getX(i));
  const front = new MeshStandardMaterial();
  const back = new MeshStandardMaterial({ side: BackSide });
  group.add(new Mesh(geometry, front), new Mesh(reverse, back));
  group.children.forEach((face) => (face.frustumCulled = false));

  function print(rightPage: Texture, leftPage: Texture) {
    front.map = rightPage;
    back.map = leftPage;
  }

  // Integrating the angle of successive strips keeps the length of the sheet
  // constant. The free edge lags the spine and the lower corner lifts first.
  function bend(turn: number, opened = 1) {
    const angle = Math.PI * turn;
    const lift = Math.sin(angle);
    const arch = opened * Math.cos(angle) ** 2;
    for (let row = 0; row <= rows; row++) {
      let x = 0;
      let z = -0.012;
      const y = (0.5 - row / rows) * pageHeight;
      for (let col = 0; col <= columns; col++) {
        const u = col / columns;
        position.setXYZ(row * (columns + 1) + col, x, y, z + ridges[col] * arch);
        const tangent = angle + lift * (1.32 * (0.62 - u) - y * 0.06);
        x += (Math.cos(tangent) * pageWidth) / columns;
        z += (Math.sin(tangent) * pageWidth) / columns;
      }
    }
    position.needsUpdate = true;
    geometry.computeVertexNormals();
  }
  return { group, print, bend };
}
