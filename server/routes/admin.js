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

const adminLayout = '../views/layouts/admin';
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

// a higher order function to use for valitating logged in user's role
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



// GET /admin - login page for admin's to login
router.get('/admin', async (req, res) => {
  try {
    const locals = {
      title: "Admin",
      description: "Simple Blog created with NodeJs, Express & MongoDb."
    }

    res.render('admin/index', { locals, layout: adminLayout });
  } catch (error) {
    console.error(error);
    res.status(500).send('Internal Server Error');
  }
});


// POST /admin - post route to validate the user's login credentials on form submission
router.post('/admin', async (req, res) => {
  try {
    const { username, password } = req.body;

    const adminuser = await adminUser.findOne({ username });

    if (!adminuser) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const isPasswordValid = await bcrypt.compare(password, adminuser.password);

    if (!isPasswordValid) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = jwt.sign({ userId: adminuser._id, role: 'adminUser' }, jwtSecret, { expiresIn: '1d' });
    res.cookie('token', token, jwtCookieOptions);
    res.redirect('/');

  } catch (error) {
    console.error(error);
    res.status(500).send('Internal Server Error');
  }
});



// GET /adminRegister - registration page for admin
router.get('/adminRegister', async (req, res) => {
  try {
    const locals = {
      title: "User",
      description: "Simple Blog created with NodeJs, Express & MongoDb."
    }

    res.render('admin/admin-register.ejs', { locals, layout: adminLayout });
  } catch (error) {
    console.error(error);
    res.status(500).send('Internal Server Error');
  }
});



// POST /adminRegister - route to validate and create admin user in db
router.post('/adminRegister', async (req, res) => {
  try {
    const { username, password, adminSecret } = req.body;

    // validating admin registration secret key
    if (adminSecret !== process.env.ADMIN_REGISTRATION_SECRET) {
      return res.status(403).send('Invalid admin registration secret key');
    }

    // checking if username satisfies requirement
    const usernameRegex = /^[a-zA-Z0-9_]{3,20}$/;
    if (!usernameRegex.test(username)) {
      return res
        .status(400)
        .send('Username must be 3–20 characters and contain only letters, numbers, or _');
    }

    // checking if password satisfies requirement
    if (!password || password.length < 6) {
      return res
        .status(400)
        .send('Password must be at least 6 characters long');
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    try {
      const adminuser = await adminUser.create({
        username,
        password: hashedPassword
      });

      res.render('admin/admin-register-success', { locals: { title: 'Admin Registration Successful', description: 'Your admin account has been created successfully.' }, layout: adminLayout });
    } catch (error) {
      if (error.code === 11000) {
        return res.status(409).json({ message: 'Username already in use' });
      }
      return res.status(500).json({ message: 'Internal server error' });
    }

  } catch (error) {
    console.error(error);
    res.status(500).send('Internal Server Error');
  }
});


// GET /adminDashboard - to display dashboard page for admin
router.get('/adminDashboard', authMiddleware, requireRole('adminUser'), async (req, res) => {
  try {
    const locals = {
      title: 'Dashboard',
      description: 'Simple Blog created with NodeJs, Express & MongoDb.'
    };

    const data = await Post.find().sort({ createdAt: -1 });

    res.render('admin/dashboard', {
      locals,
      data,
      layout: adminLayout
    });
  } catch (error) {
    console.error(error);
    res.status(500).send('Internal Server Error');
  }
}
);


// GET /adminAddPost - to display post creation page for admin
router.get('/adminAddPost', authMiddleware, requireRole('adminUser'), async (req, res) => {
  try {
    const locals = {
      title: 'Add Post',
      description: 'Simple Blog created with NodeJs, Express & MongoDb.'
    }

    const data = await Post.find();
    res.render('admin/adminAddPost', {
      locals,
      layout: adminLayout
    });

  } catch (error) {
    console.error(error);
    res.status(500).send('Internal Server Error');
  }

});


// POST /adminAddPost - route to save the post created by admin in db on form submission
router.post('/adminAddPost', authMiddleware, requireRole('adminUser'), async (req, res) => {

  try {
    const newPost = new Post({
      title: req.body.title,
      body: req.body.body,
      authorUsername: res.locals.loggedInUser ? res.locals.loggedInUser.username : null,
      authorId: req.userId || null,
      authorRole: req.decoded ? req.decoded.role : null
    });

    await Post.create(newPost);
    res.redirect('/adminDashboard');
  } catch (error) {
    console.error(error);
    res.status(500).send('Internal Server Error');
  }

});


// GET //editPost/:id - to display the post editing page
router.get('/editPost/:id', authMiddleware, requireRole('adminUser'), async (req, res) => {
  try {

    const locals = {
      title: "Edit Post",
      description: "Free NodeJs User Management System",
    };

    const data = await Post.findOne({ _id: req.params.id });

    res.render('admin/editPost', {
      locals,
      data,
      layout: adminLayout
    })

  } catch (error) {
    console.error(error);
    res.status(500).send('Internal Server Error');
  }

});


//PUT /editPost/:id - to save the edited post in DB
router.put('/editPost/:id', authMiddleware, requireRole('adminUser'), async (req, res) => {
  try {

    await Post.findByIdAndUpdate(req.params.id, {
      title: req.body.title,
      body: req.body.body,
      updatedAt: Date.now()
    });

    res.redirect(`/post/${req.params.id}`);

  } catch (error) {
    console.error(error);
    res.status(500).send('Internal Server Error');
  }

});



// DELETE /deletePost/:id - to delete a specific post
router.delete('/deletePost/:id', authMiddleware, requireRole('adminUser'), async (req, res) => {

  try {
    await Post.deleteOne({ _id: req.params.id });
    await Comment.deleteMany({ postId: req.params.id });
    res.redirect('/adminDashboard');
  } catch (error) {
    console.error(error);
    res.status(500).send('Internal Server Error');
  }

});





// GET /admin/posts - list admin's own posts
router.get('/admin/posts', authMiddleware, requireRole('adminUser'), async (req, res) => {
  try {
    const locals = {
      title: 'My Posts',
      description: 'Your blog posts',
    };

    const posts = await Post.find({ authorId: req.userId }).sort({ createdAt: -1 });

    res.render('admin/posts', {
      locals,
      data: posts,
      layout: adminLayout,
    });
  } catch (error) {
    console.error(error);
    res.status(500).send('Internal Server Error');
  }
});

// GET /admin/comments - list admin's own comments
router.get('/admin/comments', authMiddleware, requireRole('adminUser'), async (req, res) => {
  try {
    const locals = {
      title: 'My Comments',
      description: 'Your comments on blog posts',
    };

    const comments = await Comment.find({ userId: req.userId, userRole: 'adminUser' })
      .sort({ createdAt: -1 });

    res.render('admin/comments', {
      locals,
      data: comments,
      layout: adminLayout,
    });
  } catch (error) {
    console.error(error);
    res.status(500).send('Internal Server Error');
  }
});

// GET /admin/qa - list admin's questions and answers
router.get('/admin/qa', authMiddleware, requireRole('adminUser'), async (req, res) => {
  try {
    const locals = {
      title: 'My Q&A Activity',
      description: 'Your questions and answers',
    };

    const questions = await Question.find({ userId: req.userId, userRole: 'adminUser' })
      .sort({ createdAt: -1 });

    const answers = await Answer.find({ userId: req.userId, userRole: 'adminUser' })
      .sort({ createdAt: -1 });

    res.render('admin/qa', {
      locals,
      questions,
      answers,
      layout: adminLayout,
    });
  } catch (error) {
    console.error(error);
    res.status(500).send('Internal Server Error');
  }
});

// GET /admin/profile - admin's profile page
router.get('/admin/profile', authMiddleware, requireRole('adminUser'), async (req, res) => {
  try {
    const locals = {
      title: 'My Profile',
      description: 'Your profile page',
    };

    res.render('admin/profile', {
      locals,
      user: res.locals.loggedInUser,
      layout: adminLayout,
    });
  } catch (error) {
    console.error(error);
    res.status(500).send('Internal Server Error');
  }
});

module.exports = router;