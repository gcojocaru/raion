import { isVoice } from './places-file.mjs';

// Has ElevenLabs say a text in Romanian, and answers with the mp3. Their best model, v4, is reached only as a dialogue, here of one turn.
export async function speak({ voice,text },key) {
  if (!key) throw new TypeError('put ELEVENLABS_API_KEY=… in the file .env, then stop npm run dev and start it again');
  if (!isVoice(voice)) throw new TypeError('that is not the ID of a voice');
  if (typeof text!=='string' || !text.trim() || text.length>2000) throw new TypeError('a text has 1 to 2000 characters');
  const reply = await fetch('https://api.elevenlabs.io/v1/text-to-dialogue?output_format=mp3_44100_128',{
    method:'POST',headers:{ 'xi-api-key':key,'Content-Type':'application/json' },signal:AbortSignal.timeout(90000),
    body:JSON.stringify({ model_id:'eleven_v4',language_code:'ro',inputs:[{ text,voice_id:voice }] })
  });
  if (reply.ok) return Buffer.from(await reply.arrayBuffer());
  const { detail } = await reply.json().catch(()=>({}));
  throw new Error(`ElevenLabs answered ${reply.status}: ${detail?.message ?? JSON.stringify(detail) ?? reply.statusText}`);
}
