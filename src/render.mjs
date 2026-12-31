import { createServer } from 'node:http';
import { reportHtml } from './report.mjs';
import { isReportRoute } from './report-route.mjs';

const port = Number(process.env.PORT || 4080);
const fullViewportCss = '<style id="render-full-viewport">html,body{width:100%;min-height:100%;margin:0}body{min-height:100vh}main,.wrap,.app,.container{max-width:none;box-sizing:border-box}@media(max-width:640px){body{min-width:0;overflow-x:hidden}}</style>';

// No local report discovery or file serving in the hosted demo.
const html = reportHtml().replace('</head>', fullViewportCss + '</head>');
createServer((request, response) => {
  if (!isReportRoute(request.method, request.url)) { response.writeHead(404); response.end('Report not found'); return; }
  response.writeHead(200, {'Content-Type':'text/html; charset=utf-8', 'Cache-Control':'no-store', 'X-Content-Type-Options':'nosniff'});
  response.end(html);
}).listen(port, '0.0.0.0', () => console.log(JSON.stringify({port, mode:'synthetic-demo-report-host'})));
