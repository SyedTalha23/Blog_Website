require('dotenv').config();

const express = require('express');
const expressLayout = require('express-ejs-layouts');
const methodOverride = require('method-override');
const cookieParser = require('cookie-parser');
const session = require('express-session');
const MongoStore = require('connect-mongo');

const connectDB = require('./server/config/db');
const { isActiveRoute } = require('./server/helpers/routeHelpers');

const loggedInUserInfo = require('./server/helpers/loggedInUserInfo');


const jwtSecret = process.env.JWT_SECRET;


const app = express(); 
const PORT = process.env.PORT || 5000;
  

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(cookieParser());





// Make logged-in user info available in all EJS templates
app.use(loggedInUserInfo);






app.use(methodOverride('_method'));

app.use(session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: true,
  store: MongoStore.create({
    mongoUrl: process.env.MONGODB_URI
  }),
  cookie: {
    secure: process.env.NODE_ENV === 'production',
    maxAge: 1000 * 60 * 60 * 24 // 1 day
  }
}));


app.use(express.static('public'));

// Templating Engine
app.use(expressLayout);
app.set('layout', './layouts/main');
app.set('view engine', 'ejs');


app.locals.isActiveRoute = isActiveRoute; 


app.use('/', require('./server/routes/main'));
app.use('/', require('./server/routes/admin'));
app.use('/', require('./server/routes/standardUser'));
app.use('/', require('./server/routes/qa'));




const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`App listening on port ${PORT}`);
    });

  } catch (error) {
    console.error('Application startup failed:', error.message);
    process.exit(1);
  }
};

startServer();
