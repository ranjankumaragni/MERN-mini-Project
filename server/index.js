const express = require('express');
const mongoose = require('mongoose');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const cors = require('cors');
require('dotenv').config();

const File = require('./models/File');

const app = express();
app.use(cors());
app.use(express.json());

const UPLOAD_DIR = path.join(__dirname, 'uploads');
if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOAD_DIR),
  filename: (req, file, cb) => {
    const unique = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, unique + '-' + file.originalname);
  }
});

const upload = multer({ storage });

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/mern-file-share';
mongoose.connect(MONGO_URI).then(() => console.log('MongoDB connected')).catch(err => console.error(err));

app.post('/api/upload', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
    const file = new File({
      filename: req.file.filename,
      originalName: req.file.originalname,
      mimeType: req.file.mimetype,
      size: req.file.size,
      path: `/uploads/${req.file.filename}`
    });
    await file.save();
    return res.json({ id: file._id, viewUrl: `/view/${file._id}` });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Upload failed' });
  }
});

app.get('/api/files/:id', async (req, res) => {
  try {
    const file = await File.findById(req.params.id).lean();
    if (!file) return res.status(404).json({ error: 'Not found' });
    res.json(file);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// serve uploads statically
app.use('/uploads', express.static(UPLOAD_DIR));

// view page that shows the file
app.get('/view/:id', async (req, res) => {
  try {
    const file = await File.findById(req.params.id).lean();
    if (!file) return res.status(404).send('File not found');

    const fileUrl = file.path; // /uploads/filename
    const ext = file.mimeType || '';
    // Basic HTML page to preview or download
    res.send(`<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width,initial-scale=1" />
    <title>${file.originalName}</title>
  </head>
  <body style="font-family:system-ui,Segoe UI,Roboto,Helvetica,Arial,sans-serif;padding:20px">
    <h1>${file.originalName}</h1>
    <p>Uploaded: ${new Date(file.createdAt).toLocaleString()}</p>
    ${file.mimeType.startsWith('image/') ? `<img src="${fileUrl}" style="max-width:100%;height:auto"/>` : ''}
    ${file.mimeType === 'application/pdf' ? `<embed src="${fileUrl}" type="application/pdf" width="100%" height="800px" />` : ''}
    <p><a href="${fileUrl}" download>Download file</a></p>
  </body>
</html>`);
  } catch (err) {
    res.status(500).send('Server error');
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
