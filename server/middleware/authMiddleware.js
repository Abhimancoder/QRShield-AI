import jwt from 'jsonwebtoken';

/**
 * JWT Authentication Middleware
 * Validates Bearer token in Authorization header
 */
export const protect = (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      error: 'Not authorized: Access token missing'
    });
  }

  try {
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || 'qrshield_super_secure_jwt_secret_change_in_production_2025'
    );
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({
      success: false,
      error: 'Not authorized: Token expired or invalid'
    });
  }
};

/**
 * Role-Based Access Control (RBAC) Middleware
 * Restricts endpoints to authorized roles (e.g. 'admin', 'analyst')
 */
export const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        error: `Forbidden: User role "${req.user?.role || 'anonymous'}" is not authorized for this resource`
      });
    }
    next();
  };
};
