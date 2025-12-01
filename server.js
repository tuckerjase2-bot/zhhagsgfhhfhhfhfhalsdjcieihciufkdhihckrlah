const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
app.use(express.json());

const KEYS_DIR = path.join(__dirname, 'keys');

// Ensure keys directory exists
if (!fs.existsSync(KEYS_DIR)) {
    fs.mkdirSync(KEYS_DIR);
}

// Placeholder API key for demonstration
const PLACEHOLDER_KEY = '1234-ABCD-5678-EFGH';

// Validate key against the placeholder
function isValidLootlabsKey(key) {
    return key === PLACEHOLDER_KEY;
}

// Remove expired keys
function cleanupKeys() {
    const now = Date.now();
    fs.readdir(KEYS_DIR, (err, files) => {
        if (err) return;
        files.forEach(file => {
            const fullPath = path.join(KEYS_DIR, file);
            fs.stat(fullPath, (err, stats) => {
                if (err) return;
                if (now - stats.birthtimeMs > 12 * 3600 * 1000) { // 12 hours
                    fs.unlink(fullPath, () => {});
                }
            });
        });
    });
}

// Schedule cleanup every hour
setInterval(cleanupKeys, 3600 * 1000);

app.get('/get-key', (req, res) => {
    // Generate a random 16-character key
    const key = Math.random().toString(36).substr(2, 16).toUpperCase();

    // Save the key to a file in the keys folder
    const filePath = path.join(KEYS_DIR, key + '.KEY');
    fs.writeFile(filePath, key, (err) => {
        if (err) {
            return res.status(500).send('Failed to create KEY file');
        }
        res.send(key);
    });
});

const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
