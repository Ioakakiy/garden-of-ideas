const GROQ_API_KEY = process.env.GROQ_API_KEY;
const GROQ_BASE_URL = 'https://api.groq.com/openai/v1';

interface TranscriptionResult {
  text: string;
}

async function groqTranscribe(buffer: Buffer, filename: string, mimeType: string): Promise<string | null> {
  if (!GROQ_API_KEY) return null;

  const formData = new FormData();
  formData.append('file', new File([new Uint8Array(buffer)], filename, { type: mimeType }));
  formData.append('model', 'whisper-large-v3');
  formData.append('language', 'ru');
  formData.append('response_format', 'json');

  const res = await fetch(`${GROQ_BASE_URL}/audio/transcriptions`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${GROQ_API_KEY}` },
    body: formData,
  });

  if (!res.ok) {
    const err = await res.text();
    console.error('Groq transcription error:', res.status, err);
    return null;
  }

  const data: TranscriptionResult = await res.json();
  return data.text || null;
}

export async function transcribeAudio(buffer: Buffer, ext: string): Promise<string | null> {
  const mimeMap: Record<string, string> = {
    ogg: 'audio/ogg',
   oga: 'audio/ogg',
    mp3: 'audio/mpeg',
    m4a: 'audio/mp4',
    wav: 'audio/wav',
    webm: 'audio/webm',
    mp4: 'video/mp4',
  };
  const mimeType = mimeMap[ext] || 'audio/ogg';
  const filename = `voice.${ext}`;

  return groqTranscribe(buffer, filename, mimeType);
}
