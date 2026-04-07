const express = require("express");
const sqlite3 = require("sqlite3");
const { open } = require("sqlite");
const bcrypt = require("bcrypt");
const cors = require("cors");
const path = require("path");

const app = express();
app.use(express.json());
app.use(cors());

let db = null;

const initializeDBAndServer = async () => {
  try {
    const dbPath = path.join(__dirname, "users.db");

    db = await open({
      filename: dbPath,
      driver: sqlite3.Database,
    });

    console.log("Database Connected");

    await db.run(`
      CREATE TABLE IF NOT EXISTS user (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE,
        password TEXT
      )
    `);

    console.log("Table Ready");

    app.listen(3000, () => {
      console.log("Server Running at http://localhost:3000/");
    });
  } catch (error) {
    console.log(error.message);
  }
};

initializeDBAndServer();


// REGISTER
app.post("/register", async (req, res) => {
  try {
    const { username, password } = req.body;

    const hashedPassword = await bcrypt.hash(password, 10);

    await db.run(
      `INSERT INTO user (username, password) VALUES (?, ?)`,
      [username, hashedPassword]
    );

    res.send("User created successfully");
  } catch (err) {
    res.status(400).send("User already exists");
  }
});


// LOGIN
app.post("/login", async (req, res) => {
  try {
    const { username, password } = req.body;

    const user = await db.get(
      `SELECT * FROM user WHERE username = ?`,
      [username]
    );

    if (!user) {
      res.status(400).send("Invalid User");
      return;
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (isMatch) {
      res.send("Login Success");
    } else {
      res.status(400).send("Invalid Password");
    }
  } catch (err) {
    res.status(500).send("Server Error");
  }
});