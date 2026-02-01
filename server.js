const http = require('http');
const url = require('url');
const fs = require('fs');
const path = require('path');
const Utils = require('./modules/utils');
const strings = require('./lang/en/en');

class Server {
    constructor(port = 3000) {
        this.port = port;
        this.utils = new Utils();
        this.server = http.createServer(this.handleRequest.bind(this));
    }

    handleRequest(req, res) {
        const parsedUrl = url.parse(req.url, true);
        const pathname = parsedUrl.pathname;

        if (pathname === '/COMP4537/labs/3/getDate/') {
            this.handleGetDate(req, res, parsedUrl);
        }
        else if (pathname === '/COMP4537/labs/3/writeFile/') {
            this.handleWriteFile(req, res, parsedUrl);
        }
        else if (pathname.startsWith('/COMP4537/labs/3/readFile/')) {
            this.handleReadFile(req, res, pathname);
        }
        else {
            res.writeHead(404, { 'Content-Type': 'text/html' });
            res.end('<h1>404 - Not Found</h1>');
        }
    }

    handleGetDate(req, res, parsedUrl) {
        const name = parsedUrl.query.name || 'Guest';
        const currentDate = this.utils.getDate();
        const message = strings.greeting.replace('%1', name) + currentDate;
        
        res.writeHead(200, { 'Content-Type': 'text/html' });
        res.end(`<p style="color: blue;">${message}</p>`);
    }

    handleWriteFile(req, res, parsedUrl) {
        const text = parsedUrl.query.text;
        
        if (!text) {
            res.writeHead(400, { 'Content-Type': 'text/html' });
            res.end('<p style="color: red;">Error: No text provided</p>');
            return;
        }

        const filePath = path.join(__dirname, 'file.txt');
        
        fs.appendFile(filePath, text + '\n', (err) => {
            if (err) {
                res.writeHead(500, { 'Content-Type': 'text/html' });
                res.end('<p style="color: red;">Error writing to file</p>');
                return;
            }
            
            res.writeHead(200, { 'Content-Type': 'text/html' });
            res.end(`<p style="color: green;">Text "${text}" has been appended to file.txt</p>`);
        });
    }

    handleReadFile(req, res, pathname) {
        const fileName = pathname.split('/readFile/')[1];
        
        if (!fileName) {
            res.writeHead(400, { 'Content-Type': 'text/html' });
            res.end('<p style="color: red;">Error: No filename provided</p>');
            return;
        }

        const filePath = path.join(__dirname, fileName);
        
        fs.readFile(filePath, 'utf8', (err, data) => {
            if (err) {
                res.writeHead(404, { 'Content-Type': 'text/html' });
                res.end(`<p style="color: red;">404 - File "${fileName}" not found</p>`);
                return;
            }
            
            res.writeHead(200, { 'Content-Type': 'text/html' });
            res.end(`<pre>${data}</pre>`);
        });
    }

    start() {
        this.server.listen(this.port, () => {
            console.log(`Server is running on port ${this.port}`);
        });
    }
}

const server = new Server(process.env.PORT || 3000);
server.start();
