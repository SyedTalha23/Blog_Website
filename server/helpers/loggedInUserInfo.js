const jwt = require('jsonwebtoken');
const adminUser = require('../models/adminUser');
const normalUser = require('../models/normalUser');

const jwtSecret = process.env.JWT_SECRET;

const loggedInUserInfo = async (req, res, next) => {
  const token = req.cookies.token;

  // by default no user is logged in
  res.locals.loggedInUser = null;

  if (!token) {
    return next();
  }

  try {
    const decoded = jwt.verify(token, jwtSecret);

    if (decoded.role === 'adminUser') {
      const user = await adminUser.findById(decoded.userId);
      if (user) {
        res.locals.loggedInUser = {
          username: user.username,
          role: 'adminUser'
        };
      }
    }

    if (decoded.role === 'normalUser') {
      const user = await normalUser.findById(decoded.userId);
      if (user) {
        res.locals.loggedInUser = {
          username: user.username,
          role: 'normalUser'
        };
      }
    }

    next();
  } catch (err) {
    // treating invalid or expired token as logged out
    res.locals.loggedInUser = null;
    next();
  }
};

module.exports = loggedInUserInfo;
