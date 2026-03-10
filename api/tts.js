export default async function handler(req, res) {
res.setHeader('Access-Control-Allow-Origin', '*');
res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
if (req.method === 'OPTIONS') { res.status(200).end(); return; }
if (req.method !== 'POST') { res.status(405).json({ error: 'Method not allowed' }); return; }
const { text, voiceId } = req.body;
if (!text) { res.status(400).json({ error: 'Missing text' }); return; }
const VOICE = voiceId || 'cgSgspJ2msm6clMCkdW9'; // Jessica
const KEY = process.env.ELEVENLABS_KEY;
if (!KEY) { res.status(500).json({ error: 'ELEVENLABS_KEY not set' }); return; }
try {
const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${VOICE}`, {
method: 'POST',
headers: { 'xi-api-key': KEY, 'Content-Type': 'application/json', 'Accept': 'audio/mpeg' },
body: JSON.stringify({
text,
model_id: 'eleven_turbo_v2',
voice_settings: { stability: 0.50, similarity_boost: 0.78, style: 0.28, use_speaker_boost: true }
})
});
if (!response.ok) { const err = await response.text(); res.status(response.status).json({ error: err }); return; }
const audioBuffer = await response.arrayBuffer();
res.setHeader('Content-Type', 'audio/mpeg');
res.setHeader('Cache-Control', 'public, max-age=31536000');
res.status(200).send(Buffer.from(audioBuffer));
} catch (e) {
res.status(500).json({ error: e.message });
}
}
