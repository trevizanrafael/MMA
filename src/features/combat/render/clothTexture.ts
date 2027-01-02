function draw(width: number, height: number, paint: (context: CanvasRenderingContext2D) => void): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  if (context) paint(context);
  return canvas;
}

/** Uniforme do árbitro: a cintura fica no topo da textura, e a camisa é a última linha esticada. */
export const uniformTexture = () =>
  draw(64, 512, (context) => {
    context.fillStyle = '#34393d';
    context.fillRect(0, 0, 64, 512);
    context.fillStyle = '#0c0e10';
    // Sapato embaixo e cinto em cima.
    context.fillRect(0, 484, 64, 28);
    context.fillRect(0, 5, 64, 13);
    context.fillStyle = '#121619';
    context.fillRect(0, 0, 64, 5);
  });

/** Tom claro da íris; a borda escurece sozinha. */
const BROWN = '#6b4526';

/** Olho: esclera, íris e pupila. */
export const eyeTexture = (color = BROWN) =>
  draw(256, 128, (context) => {
    context.fillStyle = '#e9e2da';
    context.fillRect(0, 0, 256, 128);
    const iris = context.createRadialGradient(128, 64, 4, 128, 64, 19);
    iris.addColorStop(0, color);
    iris.addColorStop(0.75, `color-mix(in srgb, ${color} 62%, #0a0806)`);
    iris.addColorStop(1, `color-mix(in srgb, ${color} 25%, #0a0806)`);
    context.fillStyle = iris;
    context.beginPath();
    context.arc(128, 64, 19, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = '#050505';
    context.beginPath();
    context.arc(128, 64, 8.5, 0, Math.PI * 2);
    context.fill();
  });

/** Estampa do top: barra preta, recortes nas laterais e a marca do jogo no peito. */
export const topTexture = (color: string, trim: string) =>
  draw(2048, 1024, (context) => {
    context.fillStyle = color;
    context.fillRect(0, 0, 2048, 1024);
    for (const middle of [512, 1536]) {
      const shade = context.createLinearGradient(middle - 320, 0, middle + 320, 0);
      shade.addColorStop(0, 'rgb(0 0 0 / 50%)');
      shade.addColorStop(0.5, 'rgb(0 0 0 / 0%)');
      shade.addColorStop(1, 'rgb(0 0 0 / 50%)');
      context.fillStyle = shade;
      context.fillRect(middle - 512, 0, 1024, 1024);
      context.fillStyle = trim;
      for (const side of [-1, 1]) {
        context.beginPath();
        context.moveTo(middle + side * 120, 900);
        context.lineTo(middle + side * 150, 900);
        context.lineTo(middle + side * 330, 520);
        context.lineTo(middle + side * 330, 440);
        context.fill();
      }
      context.fillStyle = '#0b0d0c';
      context.fillRect(middle - 512, 900, 1024, 124);
      // A textura é mais esticada na largura do que na altura do tecido.
      context.save();
      context.translate(middle, 610);
      context.scale(1, 2.4);
      context.fillStyle = '#f2f5ef';
      context.font = 'italic 800 54px "Barlow Condensed", sans-serif';
      context.textAlign = 'center';
      context.textBaseline = 'middle';
      context.fillText('MMA', 0, 0);
      context.restore();
    }
  });

/** Estampa do shorts: frente à esquerda, costas à direita. Só a marca do próprio jogo. */
export const shortsTexture = (color: string, trim: string) =>
  draw(2048, 1024, (context) => {
    context.fillStyle = color;
    context.fillRect(0, 0, 2048, 1024);
    for (const middle of [512, 1536]) {
      const shade = context.createLinearGradient(middle - 340, 0, middle + 340, 0);
      shade.addColorStop(0, 'rgb(0 0 0 / 55%)');
      shade.addColorStop(0.5, 'rgb(0 0 0 / 0%)');
      shade.addColorStop(1, 'rgb(0 0 0 / 55%)');
      context.fillStyle = shade;
      context.fillRect(middle - 512, 0, 1024, 1024);
      context.fillStyle = trim;
      for (const side of [-1, 1]) {
        context.beginPath();
        context.moveTo(middle + side * 300, 1024);
        context.lineTo(middle + side * 250, 1024);
        context.lineTo(middle + side * 330, 130);
        context.lineTo(middle + side * 360, 130);
        context.fill();
      }
      context.fillStyle = '#0b0d0c';
      context.fillRect(middle - 512, 0, 1024, 130);
      context.fillStyle = '#f2f5ef';
      context.font = 'italic 800 104px "Barlow Condensed", sans-serif';
      context.textAlign = 'center';
      context.textBaseline = 'middle';
      context.fillText('MMA', middle, 70);
    }
    context.globalAlpha = 0.05;
    for (let line = 0; line < 1024; line += 6) {
      context.fillStyle = line % 12 === 0 ? '#ffffff' : '#000000';
      context.fillRect(0, line, 2048, 3);
    }
  });
