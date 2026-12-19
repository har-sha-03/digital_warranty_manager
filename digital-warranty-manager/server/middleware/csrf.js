import { AppError } from '../utils/AppError.js';

// The auth cookie is sent cross-site in production (Vercel -> Render), so state-changing
// requests must carry a custom header. Browsers only allow custom headers on cross-origin
// requests after a CORS preflight, which the CORS allow-list rejects for other websites.
export const csrfGuard = (req, res, next) => {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();
  if (req.get('X-Requested-With') !== 'XMLHttpRequest')
    return next(new AppError('Blocked: missing X-Requested-With header', 403));
  next();
};
