const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const Question = require('../models/Question');
const Answer = require('../models/Answer');

const isOwner = (doc, user) => {
  if (!doc || !user) return false;
  if (doc.userId && doc.userRole) {
    return doc.userId.toString() === user.id && doc.userRole === user.role;
  }
  return false;
};

// GET /questions - main Q&A page listing all questions
router.get('/questions', async (req, res) => {
  try {
    const locals = {
      title: 'Q&A - Questions',
      description: 'Ask questions and get answers from the community.'
    };

    const perPage = 10;
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);

    const questions = await Question.aggregate([
      { $sort: { createdAt: -1 } },
      { $skip: perPage * page - perPage },
      { $limit: perPage },
      {
        $lookup: {
          from: 'answers',
          localField: '_id',
          foreignField: 'questionId',
          as: 'answers'
        }
      },
      {
        $addFields: {
          answerCount: { $size: '$answers' }
        }
      },
      {
        $project: {
          answers: 0
        }
      }
    ]).exec();

    const count = await Question.countDocuments({});
    const nextPage = page + 1;
    const hasNextPage = nextPage <= Math.ceil(count / perPage);

    res.render('questions', {
      locals,
      questions,
      current: page,
      nextPage: hasNextPage ? nextPage : null,
      currentRoute: '/questions'
    });
  } catch (error) {
    console.log(error);
    res.status(500).send('Internal Server Error');
  }
});

// GET /questions/ask - page to ask a new question (must be logged in)
router.get('/questions/ask', (req, res) => {
  if (!res.locals.loggedInUser) {
    return res.status(401).send('Unauthorized. Please log in to ask a question.');
  }

  const locals = {
    title: 'Ask a Question',
    description: 'Ask a question to the community.'
  };

  res.render('askQuestion', {
    locals,
    currentRoute: '/questions'
  });
});

// POST /questions - create a new question (admin or standard logged-in user)
router.post('/questions', async (req, res) => {
  try {
    if (!res.locals.loggedInUser) {
      return res.status(401).send('Unauthorized. Please log in to ask a question.');
    }

    const title = (req.body.title || '').trim();

    if (!title) {
      return res.status(400).send('Question cannot be empty.');
    }

    const question = await Question.create({
      title,
      userId: res.locals.loggedInUser.id,
      userRole: res.locals.loggedInUser.role,
      username: res.locals.loggedInUser.username
    });

    res.redirect(`/questions/${question._id}`);
  } catch (error) {
    console.log(error);
    res.status(500).send('Internal Server Error');
  }
});

// GET /questions/:id - display a single question with all its answers
router.get('/questions/:id', async (req, res) => {
  try {
    const questionId = req.params.id;
    if (!mongoose.Types.ObjectId.isValid(questionId)) {
      return res.status(404).send('Question not found.');
    }

    const question = await Question.findById(questionId);
    if (!question) {
      return res.status(404).send('Question not found.');
    }

    const answers = await Answer.find({ questionId }).sort({ createdAt: -1 });

    const locals = {
      title: question.title,
      description: 'Community Q&A'
    };

    res.render('question', {
      locals,
      question,
      answers,
      currentRoute: '/questions'
    });
  } catch (error) {
    console.log(error);
    res.status(500).send('Internal Server Error');
  }
});

// PUT /questions/:id - edit a question (owner only)
router.put('/questions/:id', async (req, res) => {
  try {
    if (!res.locals.loggedInUser) {
      return res.status(401).send('Unauthorized. Please log in.');
    }

    const questionId = req.params.id;
    if (!mongoose.Types.ObjectId.isValid(questionId)) {
      return res.status(404).send('Question not found.');
    }

    const title = (req.body.title || '').trim();
    if (!title) {
      return res.status(400).send('Question cannot be empty.');
    }

    const question = await Question.findById(questionId);
    if (!question) {
      return res.status(404).send('Question not found.');
    }

    if (!isOwner(question, res.locals.loggedInUser)) {
      return res.status(403).send('Forbidden. You can only edit your own questions.');
    }

    question.title = title;
    question.updatedAt = Date.now();
    await question.save();

    res.redirect(`/questions/${question._id}`);
  } catch (error) {
    console.log(error);
    res.status(500).send('Internal Server Error');
  }
});

// DELETE /questions/:id - delete a question and its answers (admin for any, standard user for own only)
router.delete('/questions/:id', async (req, res) => {
  try {
    if (!res.locals.loggedInUser) {
      return res.status(401).send('Unauthorized. Please log in.');
    }

    const questionId = req.params.id;
    if (!mongoose.Types.ObjectId.isValid(questionId)) {
      return res.status(404).send('Question not found.');
    }

    const question = await Question.findById(questionId);
    if (!question) {
      return res.status(404).send('Question not found.');
    }

    const isAdmin = res.locals.loggedInUser.role === 'adminUser';
    if (!isAdmin && !isOwner(question, res.locals.loggedInUser)) {
      return res.status(403).send('Forbidden. You can only delete your own questions.');
    }

    await Question.deleteOne({ _id: question._id });
    await Answer.deleteMany({ questionId: question._id });
    res.redirect('/questions');
  } catch (error) {
    console.log(error);
    res.status(500).send('Internal Server Error');
  }
});

// POST /questions/:id/answers - add an answer (admin or standard logged-in user)
router.post('/questions/:id/answers', async (req, res) => {
  try {
    if (!res.locals.loggedInUser) {
      return res.status(401).send('Unauthorized. Please log in to answer.');
    }

    const questionId = req.params.id;
    if (!mongoose.Types.ObjectId.isValid(questionId)) {
      return res.status(404).send('Question not found.');
    }

    const text = (req.body.answer || '').trim();
    if (!text) {
      return res.status(400).send('Answer cannot be empty.');
    }

    const question = await Question.findById(questionId);
    if (!question) {
      return res.status(404).send('Question not found.');
    }

    await Answer.create({
      questionId: question._id,
      userId: res.locals.loggedInUser.id,
      userRole: res.locals.loggedInUser.role,
      username: res.locals.loggedInUser.username,
      text
    });

    res.redirect(`/questions/${questionId}`);
  } catch (error) {
    console.log(error);
    res.status(500).send('Internal Server Error');
  }
});

// PUT /answers/:answerId - edit an answer (owner only, for both admin and standard users)
router.put('/answers/:answerId', async (req, res) => {
  try {
    if (!res.locals.loggedInUser) {
      return res.status(401).send('Unauthorized. Please log in.');
    }

    const answerId = req.params.answerId;
    if (!mongoose.Types.ObjectId.isValid(answerId)) {
      return res.status(404).send('Answer not found.');
    }

    const text = (req.body.answer || '').trim();
    if (!text) {
      return res.status(400).send('Answer cannot be empty.');
    }

    const answer = await Answer.findById(answerId);
    if (!answer) {
      return res.status(404).send('Answer not found.');
    }

    if (!isOwner(answer, res.locals.loggedInUser)) {
      return res.status(403).send('Forbidden. You can only edit your own answers.');
    }

    answer.text = text;
    answer.updatedAt = Date.now();
    await answer.save();

    res.redirect(`/questions/${answer.questionId}`);
  } catch (error) {
    console.log(error);
    res.status(500).send('Internal Server Error');
  }
});

// DELETE /answers/:answerId - delete an answer (admin for any answer, standard user for own only)
router.delete('/answers/:answerId', async (req, res) => {
  try {
    if (!res.locals.loggedInUser) {
      return res.status(401).send('Unauthorized. Please log in.');
    }

    const answerId = req.params.answerId;
    if (!mongoose.Types.ObjectId.isValid(answerId)) {
      return res.status(404).send('Answer not found.');
    }

    const answer = await Answer.findById(answerId);
    if (!answer) {
      return res.status(404).send('Answer not found.');
    }

    const isAdmin = res.locals.loggedInUser.role === 'adminUser';
    if (!isAdmin && !isOwner(answer, res.locals.loggedInUser)) {
      return res.status(403).send('Forbidden. You can only delete your own answers.');
    }

    await Answer.deleteOne({ _id: answer._id });
    res.redirect(`/questions/${answer.questionId}`);
  } catch (error) {
    console.log(error);
    res.status(500).send('Internal Server Error');
  }
});

module.exports = router;
