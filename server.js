const express = require('express');
const bodyParser = require('body-parser');
const fs = require('fs');
const path = require('path');
const app = express();
const PORT = 3000;

app.use(bodyParser.json());

const DB = 'database.json';
if (!fs.existsSync(DB)) fs.writeFileSync(DB, JSON.stringify({ users: [] }, null, 2));

const readDB = () => JSON.parse(fs.readFileSync(DB));
const writeDB = (data) => fs.writeFileSync(DB, JSON.stringify(data, null, 2));

app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'index.html')));

app.post('/auth', (req, res) => {
    const { user, pass } = req.body;
    let db = readDB();
    let account = db.users.find(u => u.user === user);

    if (!account) {
        account = { user, pass, progreso: [] };
        db.users.push(account);
        writeDB(db);
        return res.json({ success: true, data: account });
    } else {
        if (account.pass === pass) return res.json({ success: true, data: account });
        return res.json({ success: false, message: "Contraseña incorrecta" });
    }
});

app.post('/update-progress', (req, res) => {
    const { user, lessonId } = req.body;
    let db = readDB();
    let account = db.users.find(u => u.user === user);
    if (account && !account.progreso.includes(lessonId)) {
        account.progreso.push(lessonId);
        writeDB(db);
    }
    res.json({ success: true });
});

app.listen(PORT, () => console.log(`\x1b[36m%s\x1b[0m`, `Academia activa en http://localhost:${PORT}`));