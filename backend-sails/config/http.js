const frontendOrigin = process.env.FRONTEND_ORIGIN || 'http://localhost:8080';
const unsafeMethods = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

module.exports.http = {
  middleware: {
    order: [
      'cookieParser',
      'session',
      'bodyParser',
      'compress',
      'poweredBy',
      'securityHeaders',
      'router',
      'www',
      'favicon'
    ],
    securityHeaders(req, res, next) {
      res.removeHeader('X-Powered-By');
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('X-Frame-Options', 'DENY');
      res.setHeader('Referrer-Policy', 'no-referrer');
      res.setHeader('Cache-Control', 'no-store');
      res.setHeader('Content-Security-Policy', "default-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'; object-src 'none'");

      if (unsafeMethods.has(req.method) && req.headers.origin && req.headers.origin !== frontendOrigin) {
        return res.status(403).json({ error: 'Origen no permitido.' });
      }
      return next();
    }
  }
};
