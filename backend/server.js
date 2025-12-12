const express = require("express");
const mysql = require("mysql2");
const bodyParser = require("body-parser");
const bcrypt = require("bcrypt");
const cors = require("cors");

const app = express();
const port = 3000;

app.use(bodyParser.json());
app.use(cors());

// MySQL connection
const db = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "Sql@2025", // replace with your MySQL password
    database: "registerdemo"
});

db.connect(err => {
    if (err) throw err;
    console.log("Connected to database!");
});

// Register endpoint
app.post("/register", async (req, res) => {
    const { name, email, password } = req.body;
    if (!name || !email || !password) return res.status(400).send("All fields required");

    try {
        const hashedPassword = await bcrypt.hash(password, 10);
        db.query(
            "INSERT INTO users (name, email, password) VALUES (?, ?, ?)",
            [name, email, hashedPassword],
            (err, result) => {
                if (err) {
                    if (err.code === "ER_DUP_ENTRY") return res.status(400).send("Email already exists");
                    return res.status(500).send("Error registering user");
                }
                res.send("Registration Successful!");
            }
        );
    } catch {
        res.status(500).send("Server error");
    }
});

// Login endpoint
app.post("/login", (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).send("All fields required");

    db.query("SELECT * FROM users WHERE email = ?", [email], async (err, results) => {
        if (err) return res.status(500).send("Server Error");
        if (results.length === 0) return res.status(400).send("User not found");

        const user = results[0];
        const match = await bcrypt.compare(password, user.password);

        if (match) res.send("Login Successful!");
        else res.status(400).send("Invalid Password");
    });
});

app.listen(port, () => {
    console.log(`Server running on http://localhost:${port}`);
});
