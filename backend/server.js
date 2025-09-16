const express = require('express');
const cors = require('cors');
const multer = require('multer');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

// ensure folders exist
const uploadsDir = path.join(__dirname, 'uploads');
const dataDir = path.join(__dirname, 'data');
const profilesFile = path.join(dataDir, 'profiles.json');
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir);
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir);
if (!fs.existsSync(profilesFile)) fs.writeFileSync(profilesFile, '[]');

// serve uploaded images statically
app.use('/uploads', express.static(uploadsDir));

// multer storage config
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadsDir),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    const name = `${Date.now()}-${Math.round(Math.random()*1e9)}${ext}`;
    cb(null, name);
  }
});
const upload = multer({ storage });

// POST endpoint to receive form + multiple photos
app.post('/api/profile', upload.array('photos', 6), (req, res) => {
  try {
    const { name, rollNo, email, dob } = req.body;
    const files = req.files || [];

    if (!name || !rollNo) {
      return res.status(400).json({ error: 'Name and rollNo are required' });
    }

    const photos = files.map(f => `/uploads/${f.filename}`);
    const newProfile = { id: Date.now(), name, rollNo, email, dob, photos };

    const profiles = JSON.parse(fs.readFileSync(profilesFile));
    profiles.unshift(newProfile); 
    fs.writeFileSync(profilesFile, JSON.stringify(profiles, null, 2));

    res.json({ ok: true, profile: newProfile });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'server error' });
  }
});

// GET all profiles
app.get('/api/profiles', (req, res) => {
  try {
    const profiles = JSON.parse(fs.readFileSync(profilesFile));
    res.json(profiles);
  } catch (err) {
    console.error(err);
    res.status(500).json([]);
  }
});

app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));