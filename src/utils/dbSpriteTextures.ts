import * as THREE from 'three';
import {
  DATABASE_ENGINES,
  computeDbOrbitalPose,
  serviceGlyph,
  type EngineId,
} from './databaseEngines';

function drawDbGlyphOnContext(ctx: CanvasRenderingContext2D, id: EngineId): void {
  // Coordinates authored in 24x24 viewBox, scaled onto 128x128 canvas
  const scale = 128 / 24;
  ctx.save();
  ctx.scale(scale, scale);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Soft dark radial halo behind strokes so icon stays legible over bright particles
  const halo = ctx.createRadialGradient(12, 12, 2, 12, 12, 11.5);
  halo.addColorStop(0, 'rgba(4, 6, 14, 0.85)');
  halo.addColorStop(0.7, 'rgba(4, 6, 14, 0.35)');
  halo.addColorStop(1, 'rgba(4, 6, 14, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(12, 12, 11.5, 0, Math.PI * 2);
  ctx.fill();

  switch (id) {
    case 'postgresql': {
      ctx.strokeStyle = '#5B7CFA';
      ctx.lineWidth = 1.7;
      ctx.beginPath();
      ctx.moveTo(17.5, 8.2);
      ctx.bezierCurveTo(17.5, 5.4, 15.1, 3.5, 12, 3.5);
      ctx.bezierCurveTo(8.9, 3.5, 6.5, 5.4, 6.5, 8.2);
      ctx.bezierCurveTo(6.5, 10.7, 7.6, 12.2, 8.2, 14.5);
      ctx.bezierCurveTo(8.5, 15.9, 8.2, 18.2, 9.4, 19.6);
      ctx.bezierCurveTo(10.1, 20.4, 11.4, 20.5, 12, 20.5);
      ctx.bezierCurveTo(12.7, 20.5, 13.7, 20, 13.9, 19);
      ctx.bezierCurveTo(14.2, 17.6, 13.7, 15.8, 14.3, 14.2);
      ctx.bezierCurveTo(15, 12.4, 17.5, 11.1, 17.5, 8.2);
      ctx.stroke();

      // Ears
      ctx.beginPath();
      ctx.moveTo(6.8, 6.4);
      ctx.lineTo(4.2, 5.4);
      ctx.lineTo(5.2, 9.2);
      ctx.moveTo(17.2, 6.4);
      ctx.lineTo(19.8, 5.4);
      ctx.lineTo(18.8, 9.2);
      ctx.stroke();

      // Trunk + eyes
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(12, 12.5);
      ctx.lineTo(12, 16.8);
      ctx.quadraticCurveTo(12.6, 18.2, 13.8, 17.3);
      ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(9.1, 8.0, 1.3, 1.3);
      ctx.fillRect(13.6, 8.0, 1.3, 1.3);
      break;
    }

    case 'mysql': {
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = 1.75;
      ctx.beginPath();
      ctx.moveTo(4.5, 15.5);
      ctx.bezierCurveTo(6.2, 9.8, 10.6, 5.2, 15.8, 4.8);
      ctx.bezierCurveTo(17.2, 4.7, 18.4, 5.5, 19.6, 6.8);
      ctx.bezierCurveTo(18.2, 7.2, 17.4, 8.1, 17.6, 9.4);
      ctx.bezierCurveTo(15, 9.2, 12.8, 10.5, 11.8, 13.1);
      ctx.bezierCurveTo(11.1, 14.9, 11.6, 16.6, 12.8, 17.8);
      ctx.stroke();

      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(12.2, 5.9);
      ctx.lineTo(10.8, 3.6);
      ctx.lineTo(13.6, 4.9);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(255,255,255,0.6)';
      ctx.beginPath();
      ctx.moveTo(4, 19.2);
      ctx.lineTo(20, 19.2);
      ctx.stroke();

      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(15.8, 7.2, 0.9, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'mongodb': {
      ctx.strokeStyle = '#34D399';
      ctx.lineWidth = 1.7;
      ctx.beginPath();
      ctx.moveTo(12, 3.2);
      ctx.bezierCurveTo(14.9, 6.6, 16.5, 9.9, 16.5, 13.2);
      ctx.bezierCurveTo(16.5, 16.4, 14.6, 18.6, 12, 20.1);
      ctx.bezierCurveTo(9.4, 18.6, 7.5, 16.4, 7.5, 13.2);
      ctx.bezierCurveTo(7.5, 9.9, 9.1, 6.6, 12, 3.2);
      ctx.stroke();

      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(12, 6.8);
      ctx.lineTo(12, 21.5);
      ctx.stroke();

      ctx.strokeStyle = '#34D399';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(12, 11.2);
      ctx.lineTo(14.3, 9.5);
      ctx.moveTo(12, 14.5);
      ctx.lineTo(9.7, 12.8);
      ctx.stroke();
      break;
    }

    case 'rabbitmq':
    case 'jenkins':
    case 'kubernetes': {
      const { glyph, accentHex } = serviceGlyph(id);
      ctx.strokeStyle = accentHex;
      ctx.lineJoin = 'round';
      ctx.lineWidth = 1.8;
      ctx.stroke(new Path2D(glyph));
      break;
    }
    case 's3': {
      ctx.strokeStyle = '#65A30D';
      ctx.lineWidth = 1.7;
      ctx.beginPath();
      ctx.ellipse(12, 6, 8, 3, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.stroke(new Path2D('M4 6l2 12c.7 3.5 11.3 3.5 12 0l2-12M5 12c2 3.5 12 3.5 14 0'));
      break;
    }
    case 'clickhouse': {
      ctx.fillStyle = '#FBBF24';
      ctx.fillRect(3, 4.5, 2.2, 15);
      ctx.fillStyle = '#5B7CFA';
      ctx.fillRect(3, 16.8, 2.2, 2.7);
      ctx.fillStyle = '#FBBF24';
      ctx.fillRect(7, 4.5, 2.2, 15);
      ctx.fillRect(11, 4.5, 2.2, 15);
      ctx.fillRect(15, 4.5, 2.2, 15);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(19, 9.2, 2.2, 5.6);
      break;
    }

    case 'sqlite': {
      ctx.strokeStyle = '#A78BFA';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(11, 6.2, 6.5, 2.4, 0, 0, Math.PI * 2);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(4.5, 6.2);
      ctx.lineTo(4.5, 17.4);
      ctx.bezierCurveTo(4.5, 18.7, 7.4, 19.8, 11, 19.8);
      ctx.bezierCurveTo(14.6, 19.8, 17.5, 18.7, 17.5, 17.4);
      ctx.lineTo(17.5, 6.2);
      ctx.stroke();

      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(15.2, 19.8);
      ctx.lineTo(20.5, 7.2);
      ctx.lineTo(17.4, 10.1);
      ctx.stroke();
      break;
    }

    case 'valkey': {
      ctx.strokeStyle = '#60A5FA';
      ctx.lineWidth = 1.7;
      ctx.beginPath();
      ctx.moveTo(12, 3);
      ctx.lineTo(20, 7.5);
      ctx.lineTo(20, 16.5);
      ctx.lineTo(12, 21);
      ctx.lineTo(4, 16.5);
      ctx.lineTo(4, 7.5);
      ctx.closePath();
      ctx.stroke();

      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(9, 10);
      ctx.lineTo(12, 15.5);
      ctx.lineTo(15, 10);
      ctx.stroke();

      ctx.fillStyle = '#60A5FA';
      ctx.beginPath();
      ctx.arc(12, 7.5, 1.15, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'redis': {
      ctx.strokeStyle = '#F87171';
      ctx.lineWidth = 1.65;
      ctx.beginPath();
      ctx.moveTo(12, 3.5);
      ctx.lineTo(20.5, 7.2);
      ctx.lineTo(12, 10.9);
      ctx.lineTo(3.5, 7.2);
      ctx.closePath();
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(3.5, 12);
      ctx.lineTo(12, 15.7);
      ctx.lineTo(20.5, 12);
      ctx.stroke();

      ctx.strokeStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.moveTo(3.5, 16.8);
      ctx.lineTo(12, 20.5);
      ctx.lineTo(20.5, 16.8);
      ctx.stroke();

      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(12, 7.2, 1.15, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'turso': {
      ctx.strokeStyle = '#2DD4BF';
      ctx.lineWidth = 1.65;
      ctx.beginPath();
      ctx.moveTo(12, 3.2);
      ctx.lineTo(19.6, 7.6);
      ctx.lineTo(17.8, 17.8);
      ctx.lineTo(12, 20.8);
      ctx.lineTo(6.2, 17.8);
      ctx.lineTo(4.4, 7.6);
      ctx.closePath();
      ctx.stroke();

      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 1.45;
      ctx.beginPath();
      ctx.moveTo(4.4, 7.6);
      ctx.lineTo(12, 11.4);
      ctx.lineTo(19.6, 7.6);
      ctx.stroke();

      ctx.strokeStyle = '#2DD4BF';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(12, 3.2);
      ctx.lineTo(12, 20.8);
      ctx.moveTo(6.2, 17.8);
      ctx.lineTo(12, 11.4);
      ctx.lineTo(17.8, 17.8);
      ctx.stroke();
      break;
    }

    case 'mariadb': {
      ctx.strokeStyle = '#2DD4BF';
      ctx.lineWidth = 1.65;
      ctx.beginPath();
      ctx.moveTo(4.2, 14.8);
      ctx.bezierCurveTo(6.5, 8.2, 11.5, 5.2, 16.5, 5.4);
      ctx.bezierCurveTo(18.5, 5.5, 19.6, 6.8, 19.8, 8.2);
      ctx.bezierCurveTo(16.8, 8.4, 14.8, 10.2, 14.0, 13.6);
      ctx.stroke();

      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(4.5, 18.2);
      ctx.lineTo(19.5, 18.2);
      ctx.moveTo(7.2, 15.6);
      ctx.lineTo(16.8, 15.6);
      ctx.stroke();
      break;
    }

    case 'duckdb': {
      ctx.strokeStyle = '#FACC15';
      ctx.lineWidth = 1.7;
      ctx.beginPath();
      ctx.arc(11.5, 12, 7.6, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = '#FACC15';
      ctx.beginPath();
      ctx.arc(10.2, 11.4, 2.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(13.2, 11.4);
      ctx.lineTo(17.2, 11.4);
      ctx.stroke();
      break;
    }

    case 'mssql': {
      ctx.strokeStyle = '#EF4444';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(12, 6.2, 7, 2.5, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(5, 6.2);
      ctx.lineTo(5, 17.6);
      ctx.ellipse(12, 17.6, 7, 2.5, 0, Math.PI, 0, true);
      ctx.lineTo(19, 6.2);
      ctx.stroke();

      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(9, 10.6);
      ctx.lineTo(15, 10.6);
      ctx.moveTo(9, 14.2);
      ctx.lineTo(15, 14.2);
      ctx.stroke();
      break;
    }
  }

  ctx.restore();
}

export function createDbSpriteTexture(
  id: EngineId,
  renderer: THREE.WebGLRenderer,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    drawDbGlyphOnContext(ctx, id);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  tex.needsUpdate = true;
  return tex;
}

export { computeDbOrbitalPose };
export const ALL_ENGINE_IDS: EngineId[] = DATABASE_ENGINES.map((e) => e.id);

