export function isReportRoute(method, path) {
  return method === 'GET' && (path === '/' || path === '/resistor-vision.html');
}
