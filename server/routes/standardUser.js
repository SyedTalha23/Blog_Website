const express = require('express');
const router = express.Router();
const Post = require('../models/Post');
const Comment = require('../models/Comment');
const Question = require('../models/Question');
const Answer = require('../models/Answer');
const adminUser = require('../models/adminUser');
const standardUser = require('../models/standardUser');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const userLayout = '../views/layouts/standardUser';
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
    } else if (decoded.role === 'standardUser') {
      const user = await standardUser.findById(decoded.userId);
      if (user) {
        res.locals.loggedInUser = { username: user.username, role: 'standardUser' };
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

//GET /standardUser - get get the login page for standard users
router.get('/standardUser', async (req, res) => {
  try {
    const locals = {
      title: "User",
      description: "Simple Blog created with NodeJs, Express & MongoDb."
    }

    res.render('standardUser/index', { locals, layout: userLayout });
  } catch (error) {
    console.log(error);
  }
});


// POST /standardUser - post route to validate the user's login credentials on form submission
router.post('/standardUser', async (req, res) => {
  try {
    const { username, password } = req.body;

    const user = await standardUser.findOne({ username });

    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = jwt.sign({ userId: user._id, role: 'standardUser' }, jwtSecret,{ expiresIn: '1d' });
    res.cookie('token', token, jwtCookieOptions);
    res.redirect('/');

  } catch (error) {
    console.error(error);
    res.status(500).send('Internal Server Error');
  }
});

//get low level user register page
router.get('/standardUserRegister', async (req, res) => {
  try {
    const locals = {
      title: "User",
      description: "Simple Blog created with NodeJs, Express & MongoDb."
    }

    res.render('standardUser/user-register.ejs', { locals, layout: userLayout });
  } catch (error) {
    console.error(error);
    res.status(500).send('Internal Server Error');
  }
});

// POST /standardUserRegister - route to validate and create standard user in db
router.post('/standardUserRegister', async (req, res) => {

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
      const user = await standardUser.create({ username, password: hashedPassword });
      res.render('standardUser/register-success', { locals: { title: 'Registration Successful', description: 'Your account has been created successfully.' }, layout: userLayout });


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



// GET /userDashboard - to display dashboard page for standard user
router.get(
  '/userDashboard',
  authMiddleware,
  requireRole('standardUser'),
  async (req, res) => {
    try {
      const locals = {
        title: 'User Dashboard',
        description: 'Blog created with NodeJs, Express & MongoDb.'
      };

      const data = await Post.find().sort({ createdAt: -1 });

      res.render('standardUser/dashboard', {
        locals,
        data,
        currentUserId: req.userId,
        layout: userLayout
      });
    } catch (error) {
      console.error(error);
      res.status(500).send('Internal Server Error');
    }
  }
);



// GET /standardUserAddPost - to display post creation page for standard user
router.get('/standardUserAddPost', authMiddleware, requireRole('standardUser'), async (req, res) => {
  try {
    const locals = {
      title: 'Add Post',
      description: 'Simple Blog created with NodeJs, Express & MongoDb.'
    }

    const data = await Post.find();
    res.render('standardUser/standardUserAddPost', {
      locals,
      layout: userLayout
    });

  } catch (error) {
    console.log(error);
  }

});


// POST /standardUserAddPost - route to save the post created by user in db on form submission
router.post('/standardUserAddPost', authMiddleware, requireRole('standardUser'), async (req, res) => {
  try {
    try {
      const newPost = new Post({
        title: req.body.title,
        body: req.body.body,
        authorUsername: res.locals.loggedInUser ? res.locals.loggedInUser.username : null,
        authorId: req.userId || null,
        authorRole: req.decoded ? req.decoded.role : null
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



// GET /user/posts - list standard user's own posts
router.get('/user/posts', authMiddleware, requireRole('standardUser'), async (req, res) => {
  try {
    const locals = {
      title: 'My Posts',
      description: 'Your blog posts',
    };

    const posts = await Post.find({ authorId: req.userId }).sort({ createdAt: -1 });

    res.render('standardUser/posts', {
      locals,
      data: posts,
      layout: userLayout,
    });
  } catch (error) {
    console.error(error);
    res.status(500).send('Internal Server Error');
  }
});

// GET /user/editPost/:id - display the post editing page for standard user (own posts only)
router.get('/user/editPost/:id', authMiddleware, requireRole('standardUser'), async (req, res) => {
  try {
    const post = await Post.findOne({ _id: req.params.id });

    if (!post) {
      return res.status(404).send('Post not found');
    }

    // Standard users can only edit their own posts
    if (post.authorId.toString() !== req.userId) {
      return res.status(403).send('Forbidden: You can only edit your own posts');
    }

    const locals = {
      title: 'Edit Post',
      description: 'Edit your blog post',
    };

    res.render('standardUser/editPost', {
      locals,
      data: post,
      layout: userLayout,
    });
  } catch (error) {
    console.error(error);
    res.status(500).send('Internal Server Error');
  }
});

// PUT /user/editPost/:id - save the edited post for standard user (own posts only)
router.put('/user/editPost/:id', authMiddleware, requireRole('standardUser'), async (req, res) => {
  try {
    const post = await Post.findOne({ _id: req.params.id });

    if (!post) {
      return res.status(404).send('Post not found');
    }

    // Standard users can only edit their own posts
    if (post.authorId.toString() !== req.userId) {
      return res.status(403).send('Forbidden: You can only edit your own posts');
    }

    await Post.findByIdAndUpdate(req.params.id, {
      title: req.body.title,
      body: req.body.body,
      updatedAt: Date.now(),
    });

    res.redirect(`/post/${req.params.id}`);
  } catch (error) {
    console.error(error);
    res.status(500).send('Internal Server Error');
  }
});

// GET /user/comments - list standard user's own comments
router.get('/user/comments', authMiddleware, requireRole('standardUser'), async (req, res) => {
  try {
    const locals = {
      title: 'My Comments',
      description: 'Your comments on blog posts',
    };

    const comments = await Comment.find({ userId: req.userId, userRole: 'standardUser' })
      .sort({ createdAt: -1 });

    res.render('standardUser/comments', {
      locals,
      data: comments,
      layout: userLayout,
    });
  } catch (error) {
    console.error(error);
    res.status(500).send('Internal Server Error');
  }
});

// GET /user/qa - list standard user's questions and answers
router.get('/user/qa', authMiddleware, requireRole('standardUser'), async (req, res) => {
  try {
    const locals = {
      title: 'My Q&A Activity',
      description: 'Your questions and answers',
    };

    const questions = await Question.find({ userId: req.userId, userRole: 'standardUser' })
      .sort({ createdAt: -1 });

    const answers = await Answer.find({ userId: req.userId, userRole: 'standardUser' })
      .sort({ createdAt: -1 });

    res.render('standardUser/qa', {
      locals,
      questions,
      answers,
      layout: userLayout,
    });
  } catch (error) {
    console.error(error);
    res.status(500).send('Internal Server Error');
  }
});

// GET /user/profile - standard user's profile page
router.get('/user/profile', authMiddleware, requireRole('standardUser'), async (req, res) => {
  try {
    const locals = {
      title: 'My Profile',
      description: 'Your profile page',
    };

    res.render('standardUser/profile', {
      locals,
      user: res.locals.loggedInUser,
      layout: userLayout,
    });
  } catch (error) {
    console.error(error);
    res.status(500).send('Internal Server Error');
  }
});

module.exports = router;