const express = require ("express");
const dotenv = require ("dotenv");
const cors = require ("cors");
const {connectDB} = require ("./config/db.config")
const app = require('./src/app');

dotenv.config();

const PORT = process.env.PORT || 5000;
connectDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Failed to connect to MongoDB', err);
    process.exit(1);
  });


app.listen(PORT, () => console.log(`✅ Server running on port ${PORT}`));
