// Stands in for Google Gemini. The test hides the "bill" inside the photo it
// uploads, and this server reads it back out. It remembers nothing, so
// scenarios can run at the same time without affecting each other.
import { createServer } from 'node:http';

const MARKER = '%%BILL%%';

createServer((req, res) => {
  if (req.method !== 'POST') return res.end('ok');

  const chunks = [];
  req.on('data', (chunk) => chunks.push(chunk));
  req.on('end', () => {
    const body = JSON.parse(Buffer.concat(chunks).toString());
    const parts = body.contents.flatMap((content) => content.parts);
    const image = parts.map((part) => part.inlineData ?? part.inline_data).find(Boolean);
    // The Python library may send url-safe base64; Buffer reads both kinds.
    const photo = Buffer.from(image?.data ?? '', 'base64').toString('utf8');
    const text = photo.includes(MARKER)
      ? '```json\n' + photo.split(MARKER)[1] + '\n```'
      : 'Sorry, I cannot read this image.';

    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({
      candidates: [{ content: { role: 'model', parts: [{ text }] }, finishReason: 'STOP', index: 0 }],
    }));
  });
}).listen(Number(process.env.PORT));
