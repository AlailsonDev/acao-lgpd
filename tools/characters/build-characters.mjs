// Converte avatares da Microsoft Rocketbox (FBX, licença MIT) em GLB otimizados para o jogo,
// e monta uma biblioteca de animações (captura de movimento) por sexo.
// Uso: node build-characters.mjs
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { prune, dedup, meshopt, resample, quantize } from '@gltf-transform/functions';
import { MeshoptEncoder, MeshoptDecoder } from 'meshoptimizer';

const RB = '/home/claude/microsoft/microsoft-rocketbox/Assets';
const FBX2GLTF = path.resolve('node_modules/fbx2gltf/bin/Linux/FBX2glTF');
const OUT = path.resolve(process.argv[2] ?? 'out');
const TMP = path.resolve('tmp');
fs.mkdirSync(OUT, { recursive: true });
fs.mkdirSync(TMP, { recursive: true });

export const CAST = [
  { id: 'helena', avatar: 'Professions/Business_Female_04', sex: 'f' },
  { id: 'juliana', avatar: 'Professions/Business_Female_01', sex: 'f' },
  { id: 'patricia', avatar: 'Adults/Female_Adult_11', sex: 'f' },
  { id: 'fernanda', avatar: 'Professions/Business_Female_02', sex: 'f', dropHairCards: true },
  { id: 'cida', avatar: 'Adults/Female_Adult_02', sex: 'f' },
  { id: 'carlos', avatar: 'Professions/Business_Male_06', sex: 'm' },
  { id: 'marcos', avatar: 'Adults/Male_Adult_03', sex: 'm' },
  { id: 'roberto', avatar: 'Adults/Male_Adult_13', sex: 'm' },
  { id: 'lucas', avatar: 'Adults/Male_Adult_02', sex: 'm' },
  { id: 'antonio', avatar: 'Adults/Male_Adult_14', sex: 'm' },
  { id: 'p1', avatar: 'Adults/Male_Adult_08', sex: 'm' },
  { id: 'p2', avatar: 'Adults/Female_Adult_05', sex: 'f' },
  { id: 'p3', avatar: 'Professions/Business_Male_05', sex: 'm' },
  { id: 'p4', avatar: 'Adults/Female_Adult_03', sex: 'f' },
];

// Expressões faciais mantidas (nome no FBX → nome no jogo)
const KEEP_SHAPES = {
  AU_45_Blink: 'blink',
  AK_25_JawOpen: 'jawOpen',
  AK_44_MouthSmileLeft: 'smileL',
  AK_45_MouthSmileRight: 'smileR',
  AK_03_BrowInnerUp: 'browInnerUp',
  AA_VI_10_aa: 'visemeA',
  AA_VI_13_O: 'visemeO',
};

// Animações (nome no jogo → arquivo; {s} = m/f)
const S = `${RB}/Animations/all_animations_max_motextr_static`;
const XY = `${RB}/Animations/all_animations_max_motextr_xy`;
const CLIPS = {
  idle: `${S}/{s}_idle_neutral_01.max.fbx`,
  walk: `${XY}/{s}_walk_neutral_01.max.fbx`,
  // Poses sentadas: os clipes femininos da biblioteca não dobram o quadril, então todos usam os masculinos
  sit: `${S}/m_sit_chair_idle_neutral_01.max.fbx`,
  work: `${S}/m_sit_table_idle_neutral_02.max.fbx`,
  sitTalk: `${S}/m_sit_chair_gestic_thoughtful.max.fbx`,
  talk: `${S}/{s}_gestic_talk_neutral_01.max.fbx`,
  wave: `${S}/{s}_wave_01.max.fbx`,
  point: `${S}/{s}_gestic_presentation_right_01.max.fbx`,
  celebrate: `${S}/{s}_cheer_01.max.fbx`,
  worried: `${S}/{s}_idle_nervous_01.max.fbx`,
  use: `${S}/{s}_documents_idle.max.fbx`,
  phone: `${S}/{s}_cell_phone_textmessage.max.fbx`,
};

const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({
  'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder,
});

function fbx2glb(src, name, extra = []) {
  const out = path.join(TMP, name);
  execFileSync(FBX2GLTF, ['-b', ...extra, '-i', src, '-o', out], { stdio: 'pipe' });
  return out + '.glb';
}

function blendShapeNames(fbxPath) {
  const b = fs.readFileSync(fbxPath);
  const s = b.toString('latin1');
  const re = /([A-Za-z0-9_.]{2,60})\x00\x01SubDeformer/g;
  const names = [];
  let m;
  while ((m = re.exec(s))) names.push(m[1].replace(/^blendShape\d+\./, ''));
  return names;
}

function texture(src, out, size, quality = 82, alpha = false) {
  execFileSync('python3', ['-I', '-c', `
import sys
from PIL import Image
im=Image.open(sys.argv[1]); im=im.convert('RGBA' if sys.argv[5]=='1' else 'RGB')
if sys.argv[5]=='1':
    # Preenche a cor dos pixels transparentes com a cor média visível (evita franjas pretas)
    from PIL import ImageStat, ImageFilter
    r,g,b,a=im.split(); mask=a.point(lambda v: 255 if v>60 else 0)
    mean=tuple(int(v) for v in ImageStat.Stat(im.convert('RGB'),mask).mean)
    base=Image.new('RGB',im.size,mean)
    soft=im.convert('RGB').filter(ImageFilter.BoxBlur(6))
    base=Image.composite(soft,base,mask.filter(ImageFilter.MaxFilter(9)))
    base=Image.composite(im.convert('RGB'),base,mask)
    im=Image.merge('RGBA',(*base.split(),a))
im=im.resize((int(sys.argv[3]), int(int(sys.argv[3])*im.height/im.width)), Image.LANCZOS)
im.save(sys.argv[2], 'WEBP', quality=int(sys.argv[4]), method=6)
`, src, out, String(size), String(quality), alpha ? '1' : '0']);
  return fs.readFileSync(out);
}

async function buildCharacter(c) {
  const dir = `${RB}/Avatars/${c.avatar}`;
  const base = path.basename(c.avatar);
  const fbx = `${dir}/Export/${base}_facial.fbx`;
  const names = blendShapeNames(fbx);
  const raw = fbx2glb(fbx, `${c.id}-raw`);
  const doc = await io.read(raw);
  const root = doc.getRoot();

  // Remove a animação vazia que vem junto do FBX
  root.listAnimations().forEach((a) => a.dispose());

  // Mantém só as expressões faciais usadas
  const keepIdx = [];
  const keepNames = [];
  names.forEach((n, i) => { if (KEEP_SHAPES[n]) { keepIdx.push(i); keepNames.push(KEEP_SHAPES[n]); } });
  for (const mesh of root.listMeshes()) {
    for (const prim of mesh.listPrimitives()) {
      const targets = prim.listTargets();
      if (targets.length !== names.length) console.warn(`  aviso: ${c.id} tem ${targets.length} formas, FBX lista ${names.length}`);
      targets.forEach((t, i) => {
        if (!keepIdx.includes(i)) { prim.removeTarget(t); t.dispose(); }
        else t.setName(KEEP_SHAPES[names[i]]);
      });
    }
    mesh.setWeights(keepIdx.map(() => 0));
    mesh.setExtras({ targetNames: keepNames });
  }

  // Texturas: cor 1024 px, normal 512 px, cabelo/cílios com transparência
  const texDir = `${dir}/Textures`;
  const files = fs.readdirSync(texDir);
  const find = (suffix) => files.find((f) => f.toLowerCase().endsWith(suffix));
  for (const mat of root.listMaterials()) {
    const n = mat.getName().toLowerCase();
    const part = n.endsWith('_head') ? 'head' : n.endsWith('_body') ? 'body' : n.includes('glasses') ? 'glasses' : n.includes('opacity') ? 'opacity' : null;
    mat.setMetallicFactor(0).setBaseColorFactor([1, 1, 1, 1]);
    for (const t of [mat.getBaseColorTexture(), mat.getNormalTexture(), mat.getEmissiveTexture(), mat.getMetallicRoughnessTexture(), mat.getOcclusionTexture()]) if (t) t.dispose();
    mat.setEmissiveFactor([0, 0, 0]);
    if (part === 'glasses') {
      const f = find('_glasses_opacity_color.tga');
      if (f) mat.setBaseColorTexture(doc.createTexture(`${c.id}-glasses`).setImage(texture(`${texDir}/${f}`, path.join(TMP, `${c.id}-gl.webp`), 256, 85, true)).setMimeType('image/webp'));
      mat.setAlphaMode('BLEND').setDoubleSided(true).setRoughnessFactor(0.25);
      continue;
    }
    if (part === 'opacity' && c.dropHairCards) {
      // As mechas extras deste avatar têm UVs incompatíveis; o cabelo modelado na cabeça basta
      for (const mesh of root.listMeshes()) for (const prim of mesh.listPrimitives()) if (prim.getMaterial() === mat) { mesh.removePrimitive(prim); prim.dispose(); }
      mat.dispose();
      continue;
    }
    if (part === 'opacity') {
      const f = find('_opacity_color.tga');
      if (f) {
        const img = texture(`${texDir}/${f}`, path.join(TMP, `${c.id}-op.webp`), 512, 85, true);
        mat.setBaseColorTexture(doc.createTexture(`${c.id}-opacity`).setImage(img).setMimeType('image/webp'));
      }
      mat.setAlphaMode('MASK').setAlphaCutoff(0.42).setDoubleSided(true).setRoughnessFactor(0.6);
      continue;
    }
    if (!part) continue;
    const col = find(`_${part}_color.tga`);
    const nor = find(`_${part}_normal.tga`);
    if (col) mat.setBaseColorTexture(doc.createTexture(`${c.id}-${part}`).setImage(texture(`${texDir}/${col}`, path.join(TMP, `${c.id}-${part}.webp`), 1024, 82)).setMimeType('image/webp'));
    if (nor) mat.setNormalTexture(doc.createTexture(`${c.id}-${part}-n`).setImage(texture(`${texDir}/${nor}`, path.join(TMP, `${c.id}-${part}-n.webp`), 512, 80)).setMimeType('image/webp'));
    mat.setRoughnessFactor(part === 'head' ? 0.55 : 0.72).setAlphaMode('OPAQUE').setDoubleSided(false);
  }
  doc.createExtension((await import('@gltf-transform/extensions')).EXTTextureWebP).setRequired(true);

  await doc.transform(prune(), dedup(), quantize({ quantizeNormal: 10, quantizeTexcoord: 12 }), meshopt({ encoder: MeshoptEncoder, level: 'medium' }));
  const out = path.join(OUT, `${c.id}.glb`);
  await io.write(out, doc);
  const tris = root.listMeshes().flatMap((m) => m.listPrimitives()).reduce((s, p) => s + (p.getIndices()?.getCount() ?? 0) / 3, 0);
  console.log(`${c.id.padEnd(9)} ${base.padEnd(20)} ${(fs.statSync(out).size / 1024).toFixed(0)} KB  ${tris} tri  formas: ${keepNames.join(',')}`);
}

async function buildAnimations(sex) {
  let lib = null;
  for (const [name, pattern] of Object.entries(CLIPS)) {
    const src = pattern.replace('{s}', sex);
    if (!fs.existsSync(src)) { console.warn(`  sem clipe ${name} (${sex})`); continue; }
    const glb = fbx2glb(src, `anim-${sex}-${name}`, ['--anim-framerate', 'bake30']);
    const doc = await io.read(glb);
    const anim = doc.getRoot().listAnimations()[0];
    anim.setName(name);
    // Só rotações (e a translação do osso raiz), para servir a corpos de proporções diferentes
    for (const ch of anim.listChannels()) {
      const nodeName = ch.getTargetNode().getName();
      const keep = nodeName !== 'Bip01 Footsteps' && (ch.getTargetPath() === 'rotation' || (ch.getTargetPath() === 'translation' && nodeName === 'Bip01'));
      if (!keep) { const s = ch.getSampler(); ch.dispose(); s.dispose(); }
    }
    if (!lib) { lib = doc; continue; }
    // Copia o clipe para a biblioteca, ligando pelos nomes dos ossos
    const byName = new Map(lib.getRoot().listNodes().map((n) => [n.getName(), n]));
    const a2 = lib.createAnimation(name);
    for (const ch of anim.listChannels()) {
      const node = byName.get(ch.getTargetNode().getName());
      if (!node) continue;
      const s = ch.getSampler();
      const inp = lib.createAccessor().setType('SCALAR').setArray(s.getInput().getArray().slice());
      const outp = lib.createAccessor().setType(s.getOutput().getType()).setArray(s.getOutput().getArray().slice());
      const s2 = lib.createAnimationSampler().setInput(inp).setOutput(outp).setInterpolation(s.getInterpolation());
      a2.addSampler(s2).addChannel(lib.createAnimationChannel().setSampler(s2).setTargetNode(node).setTargetPath(ch.getTargetPath()));
    }
  }
  const buf = lib.getRoot().listBuffers()[0];
  lib.getRoot().listAccessors().forEach((a) => a.setBuffer(buf));
  await lib.transform(resample({ tolerance: 0.0008 }), prune({ keepLeaves: true }), meshopt({ encoder: MeshoptEncoder, level: 'medium' }));
  const out = path.join(OUT, `anims-${sex}.glb`);
  await io.write(out, lib);
  console.log(`anims-${sex}: ${lib.getRoot().listAnimations().map((a) => a.getName()).join(', ')}  ${(fs.statSync(out).size / 1024).toFixed(0)} KB`);
}

await MeshoptEncoder.ready;
const only = process.env.ONLY?.split(',');
for (const c of CAST) if (!only || only.includes(c.id)) await buildCharacter(c);
if (!process.env.SKIP_ANIMS) { await buildAnimations('m'); await buildAnimations('f'); }
