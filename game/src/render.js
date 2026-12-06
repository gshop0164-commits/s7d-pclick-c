// The Lighthouse Keeper — everything the player sees, painted on one canvas at run
// time. No image is loaded: the storm sky, the foaming sea, the striped tower, Tomas
// himself and every icon are drawn stroke by stroke, with a brush texture of short,
// slightly varied strokes so nothing reads as a flat colour.
import { AGAIN_BUTTON, DIALOGUE, FIELD, FONT, FONT_UI, GROUND_Y, HOTSPOTS, INVENTORY, INVENTORY_SLOTS, ITEMS, PALETTE, SCENE_BOTTOM, SEA_Y } from './config.js';

/** One short brush stroke: a thick, soft-edged line at a slight angle. */
function brushStroke(ctx, x, y, length, angle, width, colour, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = colour;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + Math.cos(angle) * length, y + Math.sin(angle) * length);
  ctx.stroke();
  ctx.restore();
}

/** A soft vertical wash, used for the sky and the sea so the light feels painted. */
function verticalWash(ctx, x, y, width, height, top, bottom) {
  const gradient = ctx.createLinearGradient(0, y, 0, y + height);
  gradient.addColorStop(0, top);
  gradient.addColorStop(1, bottom);
  ctx.fillStyle = gradient;
  ctx.fillRect(x, y, width, height);
}

/** The storm sky: purple-grey wash, drifting cloud strokes, and slanting rain. */
function drawSky(ctx, state) {
  verticalWash(ctx, 0, 0, FIELD.width, SEA_Y, PALETTE.skyTop, PALETTE.skyLow);
  // Cloud banks: clusters of short, soft strokes at slight angles, drifting slowly,
  // so the sky reads as painted weather rather than flat bands.
  for (let bank = 0; bank < 4; bank += 1) {
    const baseY = 46 + bank * 96;
    const drift = ((state.time * (6 + bank * 3)) % 260) - 130;
    for (let index = 0; index < 10; index += 1) {
      const x = ((index * 137 + bank * 53 + drift) % (FIELD.width + 120)) - 60;
      const y = baseY + ((index * 41 + bank * 17) % 44) - 22;
      const dark = (index + bank) % 3 === 0;
      const angle = ((index * 13) % 20 - 10) * 0.012;
      brushStroke(ctx, x, y, 42 + ((index * 29) % 38), angle, 7 + ((index * 7) % 6), dark ? PALETTE.cloudDark : PALETTE.cloudLight, dark ? 0.34 : 0.26);
      brushStroke(ctx, x + 18, y - 12, 30 + ((index * 17) % 24), angle, 6, dark ? PALETTE.cloudDark : PALETTE.cloudLight, dark ? 0.26 : 0.2);
    }
  }
  // A pale moon smothered by cloud, top left, so the scene has a cold second light.
  const moon = ctx.createRadialGradient(190, 96, 6, 190, 96, 64);
  moon.addColorStop(0, 'rgba(232, 226, 205, 0.85)');
  moon.addColorStop(0.35, 'rgba(200, 190, 175, 0.35)');
  moon.addColorStop(1, 'rgba(200, 190, 175, 0)');
  ctx.fillStyle = moon;
  ctx.fillRect(110, 16, 160, 160);
  // Rain, slanted by the wind, falling through the whole scene.
  ctx.lineCap = 'round';
  for (const drop of state.rain) {
    ctx.strokeStyle = `rgba(210, 220, 235, ${drop.alpha})`;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(drop.x, drop.y);
    ctx.lineTo(drop.x - drop.slant * drop.length, drop.y + drop.length);
    ctx.stroke();
  }
}

/** The sea: deep wash, rolling foam crests, and the little ship out in the storm. */
function drawSea(ctx, state) {
  verticalWash(ctx, 0, SEA_Y, FIELD.width, GROUND_Y - SEA_Y + 8, PALETTE.seaMid, PALETTE.seaDeep);
  for (const wave of state.waves) {
    for (let x = 0; x < FIELD.width; x += 46) {
      const y = wave.y + Math.sin(x / 90 + wave.phase) * wave.amp;
      brushStroke(ctx, x, y, 34, 0.02, 3, PALETTE.seaFoam, 0.28);
    }
  }
  // The ship: a small dark hull and a torn sail, bobbing, waiting for the light.
  const shipX = state.won ? 130 : 168;
  const shipY = 546 + Math.sin(state.time * 1.1) * 3;
  ctx.save();
  ctx.translate(shipX, shipY);
  ctx.fillStyle = '#241f2e';
  ctx.beginPath();
  ctx.moveTo(-42, 0);
  ctx.lineTo(42, 0);
  ctx.lineTo(30, 14);
  ctx.lineTo(-30, 14);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#241f2e';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, -34);
  ctx.stroke();
  ctx.fillStyle = state.won ? '#efe3c2' : '#c9bfa8';
  ctx.beginPath();
  ctx.moveTo(0, -34);
  ctx.lineTo(26, -6);
  ctx.lineTo(0, -6);
  ctx.closePath();
  ctx.fill();
  if (state.won) {
    ctx.strokeStyle = 'rgba(255, 217, 138, 0.8)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, -20, 26, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

/** The rocky island the lighthouse stands on: dark slabs with pale foam at the waterline. */
function drawRocks(ctx, state) {
  ctx.fillStyle = PALETTE.rockDark;
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y + 48);
  ctx.lineTo(0, GROUND_Y + 6);
  ctx.quadraticCurveTo(180, GROUND_Y - 16, 380, GROUND_Y + 2);
  ctx.quadraticCurveTo(560, GROUND_Y - 12, 760, GROUND_Y + 4);
  ctx.quadraticCurveTo(1020, GROUND_Y - 14, 1280, GROUND_Y + 2);
  ctx.lineTo(1280, GROUND_Y + 48);
  ctx.closePath();
  ctx.fill();
  for (let index = 0; index < 26; index += 1) {
    const x = (index * 53 + 17) % FIELD.width;
    const y = GROUND_Y + ((index * 31) % 22) - 6;
    brushStroke(ctx, x, y, 26 + ((index * 13) % 22), 0.1, 5, index % 3 === 0 ? PALETTE.rockLight : PALETTE.rockDark, 0.5);
  }
  // Foam where the waves break on the rocks.
  for (let x = 0; x < FIELD.width; x += 30) {
    const y = GROUND_Y + 2 + Math.sin(x / 70 + state.time * 1.6) * 3;
    brushStroke(ctx, x, y, 20, 0.05, 3, PALETTE.seaFoam, 0.45);
  }
}

/** The lamp's warm beam sweeping the sea, and the glow around a lit lamp. */
function drawBeam(ctx, state) {
  if (!state.lampLit) return;
  const lampX = 905;
  const lampY = 108;
  ctx.save();
  ctx.translate(lampX, lampY);
  ctx.rotate(state.beamAngle);
  const beam = ctx.createLinearGradient(0, 0, 760, 0);
  beam.addColorStop(0, 'rgba(255, 214, 130, 0.5)');
  beam.addColorStop(1, 'rgba(255, 214, 130, 0)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(0, -14);
  ctx.lineTo(760, -64);
  ctx.lineTo(760, 64);
  ctx.lineTo(0, 14);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  const glow = ctx.createRadialGradient(lampX, lampY, 4, lampX, lampY, 130);
  glow.addColorStop(0, 'rgba(255, 243, 196, 0.75)');
  glow.addColorStop(1, 'rgba(255, 243, 196, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(lampX - 130, lampY - 130, 260, 260);
}

/** The tower: red and white bands, a stone base, a lamp room with a domed cap. */
function drawLighthouse(ctx, state) {
  const baseX = 852;
  const baseWidth = 106;
  const topWidth = 66;
  // Stone base.
  ctx.fillStyle = '#4a4038';
  ctx.beginPath();
  ctx.moveTo(baseX - 14, GROUND_Y + 2);
  ctx.lineTo(baseX + baseWidth + 14, GROUND_Y + 2);
  ctx.lineTo(baseX + baseWidth + 2, 560);
  ctx.lineTo(baseX - 2, 560);
  ctx.closePath();
  ctx.fill();
  // The striped tower, narrowing toward the lamp room.
  const bands = [
    { y0: 560, y1: 470, colour: PALETTE.towerWhite },
    { y0: 470, y1: 380, colour: PALETTE.towerRed },
    { y0: 380, y1: 290, colour: PALETTE.towerWhite },
    { y0: 290, y1: 200, colour: PALETTE.towerRed },
    { y0: 200, y1: 150, colour: PALETTE.towerWhite },
  ];
  for (const band of bands) {
    const t0 = (560 - band.y0) / (560 - 150);
    const t1 = (560 - band.y1) / (560 - 150);
    const x0 = baseX + (baseWidth - topWidth) * 0.5 * t0;
    const x1 = baseX + (baseWidth - topWidth) * 0.5 * t1;
    const w0 = baseWidth - (baseWidth - topWidth) * t0;
    const w1 = baseWidth - (baseWidth - topWidth) * t1;
    ctx.fillStyle = band.colour;
    ctx.beginPath();
    ctx.moveTo(x0, band.y0);
    ctx.lineTo(x0 + w0, band.y0);
    ctx.lineTo(x1 + w1, band.y1);
    ctx.lineTo(x1, band.y1);
    ctx.closePath();
    ctx.fill();
    // Brush shading on the tower's shaded side.
    brushStroke(ctx, x0 + w0 - 12, band.y0 + 8, band.y0 - band.y1 - 16, Math.PI / 2, 8, 'rgba(40, 30, 40, 0.25)', 0.5);
  }
  // A small arched door at the tower's foot.
  ctx.fillStyle = PALETTE.towerDark;
  ctx.beginPath();
  ctx.moveTo(888, 560);
  ctx.lineTo(888, 512);
  ctx.quadraticCurveTo(905, 494, 922, 512);
  ctx.lineTo(922, 560);
  ctx.closePath();
  ctx.fill();
  // The lamp room: glass panes, a brass frame, a domed cap, and the lamp itself.
  ctx.fillStyle = '#2c2430';
  ctx.fillRect(862, 138, 86, 16);
  const glass = state.lampLit ? PALETTE.lampHot : state.lensClean ? '#cfe4e2' : '#8d9296';
  ctx.fillStyle = glass;
  ctx.fillRect(868, 96, 74, 42);
  ctx.strokeStyle = '#3a2c1c';
  ctx.lineWidth = 4;
  ctx.strokeRect(868, 96, 74, 42);
  ctx.beginPath();
  ctx.moveTo(890, 96);
  ctx.lineTo(890, 138);
  ctx.moveTo(868, 117);
  ctx.lineTo(942, 117);
  ctx.stroke();
  if (state.lensClean && !state.lampLit) {
    // Clean glass catches the storm light: a few bright sparkles.
    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
    for (const [sx, sy] of [[878, 104], [928, 108], [912, 128]]) {
      ctx.beginPath();
      ctx.moveTo(sx, sy - 5);
      ctx.lineTo(sx + 2, sy - 2);
      ctx.lineTo(sx + 5, sy);
      ctx.lineTo(sx + 2, sy + 2);
      ctx.lineTo(sx, sy + 5);
      ctx.lineTo(sx - 2, sy + 2);
      ctx.lineTo(sx - 5, sy);
      ctx.lineTo(sx - 2, sy - 2);
      ctx.closePath();
      ctx.fill();
    }
  }
  if (state.lampLit) {
    ctx.fillStyle = PALETTE.lampHot;
    ctx.beginPath();
    ctx.arc(905, 117, 10, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#3a2c1c';
  ctx.beginPath();
  ctx.moveTo(858, 96);
  ctx.lineTo(952, 96);
  ctx.lineTo(942, 76);
  ctx.lineTo(868, 76);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#6b4a2f';
  ctx.fillRect(900, 62, 10, 14);
}

/** Tomas, the keeper: oilskin coat fluttering in the wind, sou'wester hat, lantern in hand. */
function drawTomas(ctx, state) {
  const x = 560;
  const ground = 0;
  const flutter = Math.sin(state.time * 3.1) * 5;
  const sway = Math.sin(state.time * 1.7) * 2;
  ctx.save();
  // Tomas is drawn a fifth larger than life, scaled about his boots on the rocks.
  ctx.translate(x + sway, GROUND_Y + 4);
  ctx.scale(1.2, 1.2);
  // Shadow on the rocks.
  ctx.fillStyle = 'rgba(20, 16, 26, 0.5)';
  ctx.beginPath();
  ctx.ellipse(0, ground + 2, 34, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  // Legs and boots.
  ctx.fillStyle = '#241f2e';
  ctx.fillRect(-14, ground - 34, 12, 32);
  ctx.fillRect(4, ground - 34, 12, 32);
  ctx.fillRect(-18, ground - 6, 17, 7);
  ctx.fillRect(3, ground - 6, 17, 7);
  // The coat: a long oilskin shape whose hem lifts and flutters with the wind.
  ctx.fillStyle = PALETTE.tomasCoat;
  ctx.beginPath();
  ctx.moveTo(-16, ground - 96);
  ctx.quadraticCurveTo(-20, ground - 60, -24 + flutter, ground - 32);
  ctx.lineTo(24 + flutter * 0.6, ground - 32);
  ctx.quadraticCurveTo(20, ground - 60, 16, ground - 96);
  ctx.closePath();
  ctx.fill();
  brushStroke(ctx, -12, ground - 80, 30, Math.PI / 2.2, 4, 'rgba(255, 255, 255, 0.18)', 0.6);
  brushStroke(ctx, 8, ground - 70, 26, Math.PI / 2.1, 4, 'rgba(0, 0, 0, 0.25)', 0.6);
  // A brass button and a belt.
  ctx.fillStyle = '#c9a24a';
  ctx.beginPath();
  ctx.arc(0, ground - 74, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a2c1c';
  ctx.fillRect(-18, ground - 52, 36, 5);
  // Arms: one raised against the wind, one holding a small lantern.
  ctx.strokeStyle = PALETTE.tomasCoat;
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-14, ground - 88);
  ctx.lineTo(-30, ground - 62 + flutter * 0.5);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(14, ground - 88);
  ctx.lineTo(30, ground - 66);
  ctx.stroke();
  // The lantern, its warm glass glowing faintly.
  ctx.fillStyle = '#3a2c1c';
  ctx.fillRect(26, ground - 66, 12, 14);
  ctx.fillStyle = '#ffd98a';
  ctx.fillRect(28, ground - 63, 8, 8);
  // Head, beard and sou'wester hat.
  ctx.fillStyle = PALETTE.tomasSkin;
  ctx.beginPath();
  ctx.arc(0, ground - 106, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d8d2c4';
  ctx.beginPath();
  ctx.arc(0, ground - 96, 9, 0, Math.PI);
  ctx.fill();
  ctx.fillStyle = PALETTE.tomasHat;
  ctx.beginPath();
  ctx.arc(0, ground - 112, 14, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(-20, ground - 114, 40, 4);
  ctx.restore();
}

/** The logbook desk: a small wooden table with an open, rain-spotted book. */
function drawDesk(ctx) {
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(228, 596, 84, 8);
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(234, 604, 8, 36);
  ctx.fillRect(298, 604, 8, 36);
  ctx.fillStyle = PALETTE.paper;
  ctx.beginPath();
  ctx.moveTo(250, 592);
  ctx.lineTo(268, 582);
  ctx.lineTo(286, 592);
  ctx.lineTo(286, 596);
  ctx.lineTo(250, 596);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(268, 582);
  ctx.lineTo(288, 588);
  ctx.lineTo(286, 596);
  ctx.lineTo(268, 592);
  ctx.closePath();
  ctx.fillStyle = '#e2d3a8';
  ctx.fill();
  ctx.strokeStyle = '#7a6a4a';
  ctx.lineWidth = 1;
  for (let index = 0; index < 3; index += 1) {
    ctx.beginPath();
    ctx.moveTo(254, 587 + index * 3);
    ctx.lineTo(264, 587 + index * 3);
    ctx.stroke();
  }
}

/** The supply chest: iron-banded wood, its lid shut against the storm. */
function drawChest(ctx, state) {
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(664, 606, 72, 34);
  ctx.fillStyle = PALETTE.woodDark;
  ctx.beginPath();
  ctx.moveTo(664, 606);
  ctx.lineTo(736, 606);
  ctx.lineTo(730, 590);
  ctx.lineTo(670, 590);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2c2430';
  ctx.fillRect(664, 620, 72, 4);
  ctx.fillRect(696, 590, 8, 50);
  ctx.fillStyle = '#c9a24a';
  ctx.fillRect(694, 616, 12, 10);
  if (state.chestOpened) {
    ctx.fillStyle = '#efe3c2';
    ctx.beginPath();
    ctx.arc(682, 600, 5, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** The small glyph drawn inside a hotspot's circle, one per hotspot. */
function drawHotspotIcon(ctx, icon, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = PALETTE.lampHot;
  ctx.fillStyle = PALETTE.lampHot;
  ctx.lineWidth = 2.5;
  ctx.lineCap = 'round';
  if (icon === 'lamp') {
    ctx.beginPath();
    ctx.arc(0, 0, 7, 0, Math.PI * 2);
    ctx.fill();
    for (let index = 0; index < 6; index += 1) {
      const angle = (index * Math.PI) / 3;
      ctx.beginPath();
      ctx.moveTo(Math.cos(angle) * 11, Math.sin(angle) * 11);
      ctx.lineTo(Math.cos(angle) * 16, Math.sin(angle) * 16);
      ctx.stroke();
    }
  } else if (icon === 'book') {
    ctx.fillRect(-10, -8, 20, 16);
    ctx.strokeStyle = PALETTE.panel;
    ctx.beginPath();
    ctx.moveTo(0, -8);
    ctx.lineTo(0, 8);
    ctx.moveTo(-6, -4);
    ctx.lineTo(-2, -4);
    ctx.moveTo(-6, 1);
    ctx.lineTo(-2, 1);
    ctx.moveTo(4, -4);
    ctx.lineTo(8, -4);
    ctx.moveTo(4, 1);
    ctx.lineTo(8, 1);
    ctx.stroke();
  } else if (icon === 'chest') {
    ctx.fillRect(-11, -4, 22, 12);
    ctx.beginPath();
    ctx.arc(0, -4, 11, Math.PI, 0);
    ctx.fill();
    ctx.strokeStyle = PALETTE.panel;
    ctx.beginPath();
    ctx.moveTo(0, -15);
    ctx.lineTo(0, 8);
    ctx.stroke();
  }
  ctx.restore();
}

/** The inventory glyphs: a matchstick and a folded cloth. */
function drawItemIcon(ctx, icon, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  if (icon === 'matches') {
    ctx.strokeStyle = '#e8ddcb';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-8, 6);
    ctx.lineTo(6, -6);
    ctx.stroke();
    ctx.fillStyle = '#e5534b';
    ctx.beginPath();
    ctx.arc(8, -8, 4, 0, Math.PI * 2);
    ctx.fill();
  } else if (icon === 'cloth') {
    ctx.fillStyle = '#b8c8d8';
    ctx.beginPath();
    ctx.moveTo(-10, -6);
    ctx.quadraticCurveTo(0, -10, 10, -6);
    ctx.lineTo(10, 6);
    ctx.quadraticCurveTo(0, 10, -10, 6);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#7d92a8';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-6, -2);
    ctx.lineTo(6, -2);
    ctx.moveTo(-6, 3);
    ctx.lineTo(6, 3);
    ctx.stroke();
  }
  ctx.restore();
}

/** The three hotspots: pulsing glow, icon, label pill, and a brighter ring when selected. */
function drawHotspots(ctx, state) {
  const pulse = 0.55 + 0.45 * Math.sin(state.time * 2.4);
  for (const hotspot of HOTSPOTS) {
    const selected = state.selectedHotspot === hotspot.id;
    const hovered = state.hoverHotspot === hotspot.id;
    const ringRadius = hotspot.radius * (0.52 + 0.05 * pulse);
    ctx.save();
    const glow = ctx.createRadialGradient(hotspot.x, hotspot.y, 4, hotspot.x, hotspot.y, ringRadius + 16);
    glow.addColorStop(0, `rgba(255, 217, 138, ${0.5 + 0.3 * pulse})`);
    glow.addColorStop(1, 'rgba(255, 217, 138, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(hotspot.x, hotspot.y, ringRadius + 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(20, 16, 28, 0.72)';
    ctx.beginPath();
    ctx.arc(hotspot.x, hotspot.y, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = selected ? PALETTE.lampHot : `rgba(255, 217, 138, ${0.65 + 0.3 * pulse})`;
    ctx.lineWidth = selected ? 4 : 2.5;
    ctx.beginPath();
    ctx.arc(hotspot.x, hotspot.y, ringRadius, 0, Math.PI * 2);
    ctx.stroke();
    if (hovered && !selected) {
      ctx.strokeStyle = 'rgba(255, 243, 196, 0.9)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(hotspot.x, hotspot.y, ringRadius + 6, 0, Math.PI * 2);
      ctx.stroke();
    }
    drawHotspotIcon(ctx, hotspot.icon, hotspot.x, hotspot.y);
    // Label pill above the ring, with its keyboard key.
    ctx.font = `600 15px ${FONT_UI}`;
    const text = `${hotspot.key} · ${hotspot.label}`;
    const textWidth = ctx.measureText(text).width;
    const pillX = hotspot.x - textWidth / 2 - 10;
    const pillY = hotspot.y - ringRadius - 34;
    ctx.fillStyle = 'rgba(20, 16, 28, 0.82)';
    ctx.beginPath();
    ctx.roundRect(pillX, pillY, textWidth + 20, 24, 12);
    ctx.fill();
    ctx.strokeStyle = selected ? PALETTE.lampHot : 'rgba(255, 217, 138, 0.6)';
    ctx.lineWidth = selected ? 2 : 1;
    ctx.stroke();
    ctx.fillStyle = PALETTE.text;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, hotspot.x, pillY + 13);
    ctx.restore();
  }
}

/** The dialogue bar: speaker name in amber, the line beside it, on a dark panel. */
function drawDialogue(ctx, state) {
  ctx.fillStyle = 'rgba(20, 16, 28, 0.88)';
  ctx.beginPath();
  ctx.roundRect(DIALOGUE.x, DIALOGUE.y, DIALOGUE.width, DIALOGUE.height, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.font = `700 17px ${FONT}`;
  ctx.fillStyle = PALETTE.accent;
  ctx.fillText(`${state.speaker}:`, DIALOGUE.x + 18, DIALOGUE.y + 29);
  ctx.font = `17px ${FONT}`;
  ctx.fillStyle = PALETTE.text;
  const nameWidth = ctx.measureText(`${state.speaker}:`).width;
  ctx.fillText(state.line, DIALOGUE.x + 30 + nameWidth, DIALOGUE.y + 29, DIALOGUE.width - nameWidth - 48);
}

/** The inventory strip: two object slots, a hint of the controls, and the storm's mood. */
function drawInventory(ctx, state) {
  ctx.fillStyle = 'rgba(20, 16, 28, 0.88)';
  ctx.beginPath();
  ctx.roundRect(INVENTORY.x, INVENTORY.y, INVENTORY.width, INVENTORY.height, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.font = `700 13px ${FONT_UI}`;
  ctx.fillStyle = PALETTE.muted;
  ctx.fillText('INVENTORY', 28, INVENTORY.y + 23);
  for (let index = 0; index < ITEMS.length; index += 1) {
    const item = ITEMS[index];
    const slot = { x: INVENTORY_SLOTS.x0 + index * INVENTORY_SLOTS.gap, y: INVENTORY_SLOTS.y, width: INVENTORY_SLOTS.width, height: INVENTORY_SLOTS.height };
    const selected = state.selectedItem === item.id;
    const hovered = state.hoverItem === item.id;
    ctx.fillStyle = selected ? 'rgba(255, 217, 138, 0.25)' : hovered ? 'rgba(255, 255, 255, 0.08)' : 'rgba(255, 255, 255, 0.04)';
    ctx.beginPath();
    ctx.roundRect(slot.x, slot.y, slot.width, slot.height, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? PALETTE.lampHot : 'rgba(255, 255, 255, 0.25)';
    ctx.lineWidth = selected ? 2.5 : 1;
    ctx.stroke();
    drawItemIcon(ctx, item.icon, slot.x + 22, slot.y + 18, 1.1);
    ctx.font = `600 14px ${FONT_UI}`;
    ctx.fillStyle = selected ? PALETTE.lampHot : PALETTE.text;
    ctx.fillText(item.label, slot.x + 42, slot.y + 19);
  }
  ctx.font = `13px ${FONT_UI}`;
  ctx.fillStyle = PALETTE.muted;
  ctx.textAlign = 'right';
  ctx.fillText('Click a hotspot, then an item — or press 1/2/3, Tab, Enter', INVENTORY.x + INVENTORY.width - 16, INVENTORY.y + 22);
  ctx.textAlign = 'left';
}

/** The title, painted over the sky so the cover names the game at a glance. */
function drawTitle(ctx) {
  ctx.save();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.font = `700 34px ${FONT}`;
  ctx.fillStyle = 'rgba(20, 16, 28, 0.45)';
  ctx.fillText('THE LIGHTHOUSE KEEPER', 26, 52);
  ctx.fillStyle = PALETTE.text;
  ctx.fillText('THE LIGHTHOUSE KEEPER', 24, 50);
  ctx.font = `italic 16px ${FONT}`;
  ctx.fillStyle = PALETTE.muted;
  ctx.fillText('A point-and-click tale of one storm, one lamp, and one ship.', 24, 76);
  ctx.restore();
}

/** The win screen: a warm panel over the lit scene, with a play-again button. */
function drawWinOverlay(ctx, state) {
  ctx.fillStyle = 'rgba(16, 12, 24, 0.55)';
  ctx.fillRect(0, 0, FIELD.width, SCENE_BOTTOM);
  ctx.fillStyle = 'rgba(29, 22, 38, 0.96)';
  ctx.beginPath();
  ctx.roundRect(340, 150, 600, 430, 16);
  ctx.fill();
  ctx.strokeStyle = PALETTE.lampHot;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.lampHot;
  ctx.font = `700 44px ${FONT}`;
  ctx.fillText('THE SHIP IS SAVED!', 640, 240);
  ctx.fillStyle = PALETTE.text;
  ctx.font = `19px ${FONT}`;
  ctx.fillText('The beam cuts through the storm and the ship', 640, 300);
  ctx.fillText('turns away from the rocks, sails full toward dawn.', 640, 330);
  ctx.font = `italic 17px ${FONT}`;
  ctx.fillStyle = PALETTE.muted;
  ctx.fillText('Tomas lowers his lantern and smiles for the first time tonight.', 640, 380);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `15px ${FONT_UI}`;
  ctx.fillText('You cleaned the lens, lit the wick, and kept the light.', 640, 420);
  const button = AGAIN_BUTTON;
  const hovered = state.hoverAgain === true;
  ctx.fillStyle = hovered ? '#ffe9ad' : PALETTE.lampGlow;
  ctx.beginPath();
  ctx.roundRect(button.x, button.y, button.width, button.height, 12);
  ctx.fill();
  ctx.fillStyle = '#241f2e';
  ctx.font = `700 22px ${FONT_UI}`;
  ctx.fillText('Play again', 640, button.y + 41);
  ctx.textAlign = 'left';
}

/** Paint one frame: scene, character, hotspots, dialogue, inventory — and the win screen. */
export function drawGame(ctx, state, canvasWidth, canvasHeight) {
  const scale = Math.min(canvasWidth / FIELD.width, canvasHeight / FIELD.height);
  const offsetX = (canvasWidth - FIELD.width * scale) / 2;
  const offsetY = (canvasHeight - FIELD.height * scale) / 2;
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = PALETTE.panel;
  ctx.fillRect(0, 0, canvasWidth, canvasHeight);
  ctx.translate(offsetX, offsetY);
  ctx.scale(scale, scale);
  drawSky(ctx, state);
  drawSea(ctx, state);
  drawRocks(ctx, state);
  drawDesk(ctx);
  drawChest(ctx, state);
  drawLighthouse(ctx, state);
  drawBeam(ctx, state);
  drawTomas(ctx, state);
  drawHotspots(ctx, state);
  drawTitle(ctx);
  drawDialogue(ctx, state);
  drawInventory(ctx, state);
  if (state.won) drawWinOverlay(ctx, state);
  ctx.restore();
}
