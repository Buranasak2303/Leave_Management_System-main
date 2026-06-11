import express from 'express';
import config from './config.js';
import cors from 'cors';
import fileUpload from 'express-fileupload';
import indexRouter from "./index.route.js"


const app = express();
const port = config.app.port;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(fileUpload({ limits: { fileSize: 10 * 1024 * 1024 } }));
app.use(cors());




app.use('/api', indexRouter)


app.get('/', (req, res) => {
  res.status(200).send('Successfully');
});

app.listen(port, () => {
  console.log(`Server Running At port ${port}`);
});


