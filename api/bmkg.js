const BMKG_BASE_URL = 'https://api.bmkg.go.id/publik/prakiraan-cuaca';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const adm4 = String(req.query?.adm4 || '32.16.09.2010');
  if (!/^\d{2}\.\d{2}\.\d{2}\.\d{4}$/.test(adm4)) {
    return res.status(400).json({ error: 'Invalid adm4 area code' });
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12000);

  try {
    const upstream = await fetch(
      `${BMKG_BASE_URL}?adm4=${encodeURIComponent(adm4)}`,
      {
        method: 'GET',
        headers: { Accept: 'application/json' },
        signal: controller.signal,
      }
    );

    const body = await upstream.text();
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Cache-Control', 's-maxage=300, stale-while-revalidate=600');

    if (!upstream.ok) {
      return res.status(upstream.status).send(
        JSON.stringify({ error: `BMKG upstream returned ${upstream.status}` })
      );
    }

    return res.status(200).send(body);
  } catch (error) {
    const message = error?.name === 'AbortError'
      ? 'BMKG request timed out'
      : 'Unable to retrieve forecast from BMKG';
    return res.status(502).json({ error: message });
  } finally {
    clearTimeout(timeout);
  }
}
