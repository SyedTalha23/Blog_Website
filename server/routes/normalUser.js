const express = require('express');
const router = express.Router();
const Post = require('../models/Post');
const normalUser = require('../models/normalUser');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const userLayout = '../views/layouts/normalUser';
const jwtSecret = process.env.JWT_SECRET;



// middleware to process the jwt cookie to determine the name and role of user logged in
const authMiddleware = async (req, res, next) => {
  const token = req.cookies.token;

  if (!token) {
    // if there is no token then user not logged in
    res.locals.loggedInUser = null;
    return next();
  }

  try {
    const decoded = jwt.verify(token, jwtSecret);
    req.userId = decoded.userId;
    req.decoded = decoded;

    // attaching the user info to res.locals
    if (decoded.role === 'adminUser') {
      const user = await adminUser.findById(decoded.userId);
      if (user) {
        res.locals.loggedInUser = { username: user.username, role: 'adminUser' };
      }
    } else if (decoded.role === 'normalUser') {
      const user = await normalUser.findById(decoded.userId);
      if (user) {
        res.locals.loggedInUser = { username: user.username, role: 'normalUser' };
      }
    }

    next();
  } catch (error) {
    res.locals.loggedInUser = null;
    next();
  }
};


const requireRole = (role) => {
  return (req, res, next) => {

    if (!req.decoded || !req.decoded.role) {
      return res.status(401).send('Unauthorized. Please log in.');
    }

    if (req.decoded.role !== role) {
      return res.status(403).send('Forbidden');
    }
    next();
  };
};

const jwtCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax',
  maxAge: 1000 * 60 * 60 * 24 // 1 day
};

//GET /normalUser - get get the login page for normal users
router.get('/normalUser', async (req, res) => {
  try {
    const locals = {
      title: "User",
      description: "Simple Blog created with NodeJs, Express & MongoDb."
    }

    res.render('normalUser/index', { locals, layout: userLayout });
  } catch (error) {
    console.log(error);
  }
});


// POST /normalUser - post route to validate the user's login credentials on form submission
router.post('/normalUser', async (req, res) => {
  try {
    const { username, password } = req.body;

    const user = await normalUser.findOne({ username });

    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = jwt.sign({ userId: user._id, role: 'normalUser' }, jwtSecret,{ expiresIn: '1d' });
    res.cookie('token', token, jwtCookieOptions);
    res.redirect('/');

  } catch (error) {
    console.error(error);
    res.status(500).send('Internal Server Error');
  }
});

//get low level user register page
router.get('/normalUserRegister', async (req, res) => {
  try {
    const locals = {
      title: "User",
      description: "Simple Blog created with NodeJs, Express & MongoDb."
    }

    res.render('normalUser/user-register.ejs', { locals, layout: userLayout });
  } catch (error) {
    console.error(error);
    res.status(500).send('Internal Server Error');
  }
});

// POST /normalUserRegister - route to validate and create normal user in db
router.post('/normalUserRegister', async (req, res) => {

  try {

    const { username, password } = req.body;
  
    //checking if username satisfies requirement
    const usernameRegex = /^[a-zA-Z0-9_]{3,20}$/;
    if (!usernameRegex.test(username)) {
      return res.status(400).send('Username must be 3–20 characters and contain only letters, numbers, or _');
    }

    //checking if password satisfies requirement
    if (!password || password.length < 6) {
      return res.status(400).send('Password must be at least 6 characters long');
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    try {
      const user = await normalUser.create({ username, password: hashedPassword });
      res.status(201).json({ message: 'User Created'});


    } catch (error) {
      if (error.code === 11000) {
        return res.status(409).json({ message: 'User already in use' });
      }
      return res.status(500).json({ message: 'Internal server error' })
      
    }

  } catch (error) {
    console.error(error);
    res.status(500).send('Internal Server Error');
  }
});



// GET /userDashboard - to display dashboard page for normal user
router.get(
  '/userDashboard',
  authMiddleware,
  requireRole('normalUser'),
  async (req, res) => {
    try {
      const locals = {
        title: 'User Dashboard',
        description: 'Blog created with NodeJs, Express & MongoDb.'
      };

      const data = await Post.find();

      res.render('normalUser/dashboard', {
        locals,
        data,
        layout: userLayout
      });
    } catch (error) {
      console.error(error);
      res.status(500).send('Internal Server Error');
    }
  }
);



// GET /normalUserAddPost - to display post creation page for normal user
router.get('/normalUserAddPost', authMiddleware, requireRole('normalUser'), async (req, res) => {
  try {
    const locals = {
      title: 'Add Post',
      description: 'Simple Blog created with NodeJs, Express & MongoDb.'
    }

    const data = await Post.find();
    res.render('normalUser/normalUserAddPost', {
      locals,
      layout: userLayout
    });

  } catch (error) {
    console.log(error);
  }

});


// POST /normalUserAddPost - route to save the post created by user in db on form submission
router.post('/normalUserAddPost', authMiddleware, requireRole('normalUser'), async (req, res) => {
  try {
    try {
      const newPost = new Post({
        title: req.body.title,
        body: req.body.body
      });

      await Post.create(newPost);
      res.redirect('/userDashboard');
    } catch (error) {
      console.log(error);
    }

  } catch (error) {
    console.log(error);
  }
});



module.exports = router;