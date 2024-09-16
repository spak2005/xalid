// src/server.js
const app = require('./app');
const port = process.env.PORT || 3000;

app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});


app.get("/", (req, res) => {
  res.status(200).send("Server is running!");
});