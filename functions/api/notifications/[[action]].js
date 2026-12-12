export function onRequest() {
  return Response.json({ configured: false, retired: true }, {
    status: 410,
    headers: { 'Cache-Control': 'no-store' },
  });
}
