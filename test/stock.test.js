import test from 'node:test';
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { readFileSync } from 'node:fs';

const { imports } = JSON.parse(readFileSync('index.html','utf8').match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]);
registerHooks({ resolve:(name,context,next)=>next(imports[name] ? new URL('../'+imports[name],import.meta.url).href : name,context) });
const { ShaderLib } = await import('three'), { surface } = await import('../world/stock.js');

test('only a surface with something extra has a flat value, because a Mac draws those slowly',()=>{
  const shaders = options => { const { vertexShader,fragmentShader } = ShaderLib.standard, shader = { uniforms:{},vertexShader,fragmentShader }; surface(options).onBeforeCompile(shader); return [shader.vertexShader,shader.fragmentShader]; };
  for (const options of [{},{ hung:true },{ indoor:true }]) for (const text of shaders(options)) assert.doesNotMatch(text,/\bflat\s+varying\b|vExtra/);
  for (const options of [{ extra:true },{ extra:true,hung:true }]) for (const text of shaders(options)) assert.equal(text.match(/flat varying vec4 vExtra;/g).length,1);
  assert.match(shaders({ extra:true })[0],/vExtra = extra;/);
});
