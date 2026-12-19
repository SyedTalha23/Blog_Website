const jwt = require('jsonwebtoken');
const adminUser = require('../models/adminUser');
const standardUser = require('../models/standardUser');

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
          id: user._id.toString(),
          username: user.username,
          role: 'adminUser'
        };
      }
    }

    if (decoded.role === 'standardUser') {
      const user = await standardUser.findById(decoded.userId);
      if (user) {
        res.locals.loggedInUser = {
          id: user._id.toString(),
          username: user.username,
          role: 'standardUser'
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
