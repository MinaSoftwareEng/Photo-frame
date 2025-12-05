const express = require('express');
const app = express();
const path = require('path');
const uploadRouter = require('./routers/uploadRouter');


app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
//Set up middleware
app.use(express.urlencoded({extended: true}));
app.use(express.static('public'));
app.use('/uploads', express.static('uploads'));
// app.use("/download", express.static("files"));
app.use(
  "/js",
  express.static(path.join(__dirname, "node_modules/html2canvas/dist"))
);

app.use('/', uploadRouter);


app.listen(3000, ()=> {
    console.log('Server is running at http://localhost: 3000');
});