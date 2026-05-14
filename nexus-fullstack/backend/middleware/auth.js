import passport from 'passport';

/**
 * Protect routes — requires valid JWT access token
 */
export const protect = (req, res, next) => {
  passport.authenticate('jwt', { session: false }, (err, user, info) => {
    if (err) return next(err);

    if (!user) {
      return res.status(401).json({
        error: 'Unauthorized',
        message: info?.message || 'Valid authentication required',
      });
    }

    req.user = user;
    next();
  })(req, res, next);
};

/**
 * Restrict to specific roles
 */
export const restrictTo = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user?.role)) {
    return res.status(403).json({
      error: 'Forbidden',
      message: 'You do not have permission to perform this action',
    });
  }
  next();
};

/**
 * Optional auth — attaches user if token exists, doesn't block if not
 */
export const optionalAuth = (req, res, next) => {
  passport.authenticate('jwt', { session: false }, (err, user) => {
    if (user) req.user = user;
    next();
  })(req, res, next);
};
