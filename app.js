// app.js
console.log("app.js file is starting...");

require('dotenv').config();
const express = require('express');
const cors = require('cors');

const buyersRouter = require('./routes/buyers');

const app = express();
app.use(cors());
app.use(express.json());

app.get('/', (req, res) => res.json({ status: 'ok', message: 'Backend running' }));

// ✅ only one use of buyersRouter
app.use('/api/buyers', buyersRouter);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));

console.log('buyersRouter export:', buyersRouter);
