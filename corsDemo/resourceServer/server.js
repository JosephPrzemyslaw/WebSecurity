// Resource server — origin B — http://localhost:4000
// No dependencies: `node server.js` just works.
// CORS is set to "*" (Demo 1). In Demo 2 you remove this header live in Burp.

const http = require("http");

const users = [
  { id: 1, name: "Ada Kowalska",       email: "ada@example.com",   role: "admin"  },
  { id: 2, name: "Jan Nowak",          email: "jan@example.com",   role: "user"   },
  { id: 3, name: "Zofia Wisniewska",   email: "zofia@example.com", role: "editor" },
  { id: 4, name: "Piotr Zajac",        email: "piotr@example.com", role: "user"   },
  { id: 5, name: "Maria Lewandowska",  email: "maria@example.com", role: "user"   },
];

http.createServer((req, res) => {
  if (req.method === "GET" && req.url === "/users") {
    res.setHeader("Access-Control-Allow-Origin", "*");   // Demo 1: any origin may read
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.end(JSON.stringify(users));
    return;
  }

  res.writeHead(404, { "Content-Type": "text/plain" });
  res.end("Not found");
}).listen(4000, () => {
  console.log("Resource server (B) running on http://localhost:4000  ->  GET /users");
});
