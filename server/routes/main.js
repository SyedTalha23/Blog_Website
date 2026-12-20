const express = require('express');
const router = express.Router();
const Post = require('../models/Post');
const Comment = require('../models/Comment');

// GET '' - to display the home page
router.get('', async (req, res) => {
  try {
    const locals = {
      title: "NodeJs Blog",
      description: "Simple Blog created with NodeJs, Express & MongoDb."
    }

    //pagination
    let perPage = 10;
    let page = req.query.page || 1;

    const data = await Post.aggregate([ { $sort: { createdAt: -1 } } ])
    .skip(perPage * page - perPage)
    .limit(perPage)
    .exec();

    const count = await Post.countDocuments({});
    const nextPage = parseInt(page) + 1;
    const hasNextPage = nextPage <= Math.ceil(count / perPage);

    res.render('index', { 
      locals,
      data,
      current: page,
      nextPage: hasNextPage ? nextPage : null,
      currentRoute: '/'
    });

  } catch (error) {
    console.log(error);
  }

});




//GET /post/:id - to diplay a specific page
router.get('/post/:id', async (req, res) => {
  try {
    let slug = req.params.id;

    const data = await Post.findById({ _id: slug });
    if (!data) {
      return res.status(404).send('Post not found');
    }

    const comments = await Comment.find({ postId: slug }).sort({ createdAt: -1 });

    const upvotes = data.upvotes || [];
    const downvotes = data.downvotes || [];
    const loggedInUser = res.locals.loggedInUser;
    const currentUserId = loggedInUser ? loggedInUser.id : null;
    const currentUserRole = loggedInUser ? loggedInUser.role : null;

    let userVote = null;
    if (loggedInUser) {
      if (upvotes.some(v => v.userId.toString() === loggedInUser.id && v.userRole === loggedInUser.role)) {
        userVote = 'upvote';
      } else if (downvotes.some(v => v.userId.toString() === loggedInUser.id && v.userRole === loggedInUser.role)) {
        userVote = 'downvote';
      }
    }

    const locals = {
      title: data.title,
      description: "Simple Blog created with NodeJs, Express & MongoDb.",
      currentUserId,
      currentUserRole
    };

    res.render('post', {
      locals,
      data,
      comments,
      upvoteCount: upvotes.length,
      downvoteCount: downvotes.length,
      userVote,
      currentRoute: `/post/${slug}`,
      currentUserId,
      currentUserRole
    });
  } catch (error) {
    console.log(error);
    res.status(500).send('Internal Server Error');
  }

});


const isCommentOwner = (comment, user) => {
  if (!comment || !user) return false;
  if (comment.userId && comment.userRole) {
    return comment.userId.toString() === user.id && comment.userRole === user.role;
  }
  return comment.username === user.username;
};


//POST /post/:id/vote - toggle upvote or downvote on a post (admin or standard logged-in user)
router.post('/post/:id/vote', async (req, res) => {
  try {
    if (!res.locals.loggedInUser) {
      return res.status(401).send('Unauthorized. Please log in to vote.');
    }

    const { type } = req.body;
    if (type !== 'upvote' && type !== 'downvote') {
      return res.status(400).send('Invalid vote type.');
    }

    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).send('Post not found.');
    }

    const { id: userId, role: userRole } = res.locals.loggedInUser;
    const isSameUser = (v) => v.userId.toString() === userId && v.userRole === userRole;

    const alreadyUpvoted = post.upvotes.some(isSameUser);
    const alreadyDownvoted = post.downvotes.some(isSameUser);

    // Always clear any existing vote by this user first
    post.upvotes = post.upvotes.filter(v => !isSameUser(v));
    post.downvotes = post.downvotes.filter(v => !isSameUser(v));

    // Toggle the clicked vote on if it wasn't already active
    if (type === 'upvote' && !alreadyUpvoted) {
      post.upvotes.push({ userId, userRole });
    } else if (type === 'downvote' && !alreadyDownvoted) {
      post.downvotes.push({ userId, userRole });
    }

    await post.save();
    res.redirect(`/post/${post._id}`);
  } catch (error) {
    console.log(error);
    res.status(500).send('Internal Server Error');
  }
});


//POST /post/:id/comments - add a comment (admin or standard logged-in user)
router.post('/post/:id/comments', async (req, res) => {
  try {
    if (!res.locals.loggedInUser) {
      return res.status(401).send('Unauthorized. Please log in to comment.');
    }

    const postId = req.params.id;
    const text = (req.body.comment || '').trim();

    if (!text) {
      return res.status(400).send('Comment cannot be empty.');
    }

    const post = await Post.findById(postId);
    if (!post) {
      return res.status(404).send('Post not found.');
    }

    await Comment.create({
      postId: post._id,
      userId: res.locals.loggedInUser.id,
      userRole: res.locals.loggedInUser.role,
      username: res.locals.loggedInUser.username,
      text
    });

    res.redirect(`/post/${postId}`);
  } catch (error) {
    console.log(error);
    res.status(500).send('Internal Server Error');
  }
});


//PUT /comment/:commentId - edit a comment (owner only, for both admin and standard users)
router.put('/comment/:commentId', async (req, res) => {
  try {
    if (!res.locals.loggedInUser) {
      return res.status(401).send('Unauthorized. Please log in.');
    }

    const text = (req.body.comment || '').trim();
    if (!text) {
      return res.status(400).send('Comment cannot be empty.');
    }

    const comment = await Comment.findById(req.params.commentId);
    if (!comment) {
      return res.status(404).send('Comment not found.');
    }

    if (!isCommentOwner(comment, res.locals.loggedInUser)) {
      return res.status(403).send('Forbidden. You can only edit your own comments.');
    }

    comment.text = text;
    comment.updatedAt = Date.now();
    await comment.save();

    res.redirect(`/post/${comment.postId}`);
  } catch (error) {
    console.log(error);
    res.status(500).send('Internal Server Error');
  }
});


//DELETE /comment/:commentId - delete a comment (admin for any comment, standard user for own only)
router.delete('/comment/:commentId', async (req, res) => {
  try {
    if (!res.locals.loggedInUser) {
      return res.status(401).send('Unauthorized. Please log in.');
    }

    const comment = await Comment.findById(req.params.commentId);
    if (!comment) {
      return res.status(404).send('Comment not found.');
    }

    const isAdmin = res.locals.loggedInUser.role === 'adminUser';
    if (!isAdmin && !isCommentOwner(comment, res.locals.loggedInUser)) {
      return res.status(403).send('Forbidden. You can only delete your own comments.');
    }

    await Comment.deleteOne({ _id: comment._id });
    res.redirect(`/post/${comment.postId}`);
  } catch (error) {
    console.log(error);
    res.status(500).send('Internal Server Error');
  }
});


//POST /search - to search and render posts matching the search term
router.post('/search', async (req, res) => {
  try {
    const locals = {
      title: "Seach",
      description: "Simple Blog created with NodeJs, Express & MongoDb."
    }

    let searchTerm = req.body.searchTerm;
    const searchNoSpecialChar = searchTerm.replace(/[^a-zA-Z0-9 ]/g, "")

    const data = await Post.find({
      $or: [
        { title: { $regex: new RegExp(searchNoSpecialChar, 'i') }},
        { body: { $regex: new RegExp(searchNoSpecialChar, 'i') }}
      ]
    });

    res.render("search", {
      data,
      locals,
      currentRoute: '/'
    });

  } catch (error) {
    console.log(error);
  }

});


//GET /about - to display the about page
router.get('/about', (req, res) => {
  res.render('about', {
    currentRoute: '/about'
  });
});


//GET /contact - to display the contact page
router.get('/contact', (req, res) => {
  res.render('contact', {
    currentRoute: '/contact'
  });
});




//GET /logout - to clear cookie and logout
router.get('/logout', (req, res) => {
  res.clearCookie('token');
  res.redirect('/');
});

module.exports = router;
