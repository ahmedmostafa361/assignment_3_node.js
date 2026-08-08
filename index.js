/**
 * 1. What is the Node.js Event Loop?

The Event Loop is the mechanism that allows Node.js to
 handle asynchronous operations without blocking the main JavaScript thread.
  When an asynchronous operation finishes, its callback is queued, 
and the Event Loop takes the callback and executes it on the main thread.

2. What is libuv and what role does it play in Node.js?
libuv is a library used by Node.js to handle asynchronous operations in the background.
 It provides a thread pool for operations such as cryptography, DNS lookups, compression,
 and many file-system operations. The default thread pool size is 4 threads.

3. How does Node.js handle asynchronous operations under the hood?

Node.js handles asynchronous operations using the Event Loop,
 libuv, and the operating system. 
 Some operations are handled by the OS using native asynchronous I/O,
  while other operations such as crypto, DNS lookups, zlib,
   and many file-system operations are handled by libuv's thread pool. When the operation finishes, 
its callback is queued and executed by the Event Loop on the main thread.

4. What is the difference between the Call Stack, Event Queue, and Event Loop?

The Call Stack is where JavaScript code is executed.
 The Event Queue stores callbacks that are ready to be executed.
  The Event Loop checks when the Call Stack is available and
   moves ready callbacks from the queue so they can execute on the main thread.

5. What is the Node.js Thread Pool and how to set the Thread Pool Size?

The Node.js thread pool is a group of background threads provided by libuv to handle operations such as crypto,
 DNS lookups, zlib, and many file-system operations.
  Its default size is 4.
   It can be changed using the UV_THREADPOOL_SIZE environment variable before starting Node.js.
 
6. How does Node.js handle Blocking and Non-Blocking Code Execution?

Node.js executes JavaScript on a single main thread,
 so blocking code prevents that thread from handling other work.
  For non-blocking operations, 
  Node.js offloads the work to the OS or libuv's thread pool,
   allowing the main thread to continue handling other requests. When the operation finishes,
 its callback is executed on the main thread through the Event Loop.

 * 
 * 
 * 
 * 
 */

const express = require('express');
const app = express();
const fs = require('fs');
const path = require('path');
app.use(express.json());
function readUsers() {
     if (!fs.existsSync("./users.json")) return [];

    const data = fs.readFileSync("./users.json", "utf8");

    if (!data.trim()) return [];

    const parsed = JSON.parse(data);

    if (Array.isArray(parsed)) {
        return parsed;
    }

    return [parsed];
}

function writeUsers(users) {
    fs.writeFileSync("./users.json", JSON.stringify(users, null, 2));
}
app.listen(3000, () => {
  console.log('Server is running on port 3000');
});
app.get('/user', (req, res) => {
    const users = readUsers();
   if (!fs.existsSync("./users.json") || users.length === 0) {
    return res.status(404).json({ message: 'No users found' });
  }
  return res.status(200).json(users);
 

});
app.post('/user', (req, res) => {

    if (!req.body || Object.keys(req.body).length === 0) {
        return res.status(400).json({ message: 'Request body is empty' });
    }
   let userData = req.body;
   let users = readUsers();
   userData.id = Date.now();
   if (users.some(user => user.email === userData.email)) {
    return res.status(400).json({ message: 'Email already exists.' });
  } else if (users.some(user => user.id === userData.id)) {
    return res.status(400).json({ message: 'User with this ID already exists' });
  }

   users.push(userData);
   writeUsers(users);
   return res.status(201).json({ message: 'User added successfully.' });
});

app.patch('/user/:id', (req, res) => {

    if (!req.body || Object.keys(req.body).length === 0) {
        return res.status(400).json({ message: 'Request body is empty' });
    }
    let userId = parseInt(req.params.id);
    let users = readUsers();
    let userIndex = users.findIndex(user => user.id === userId);
    
   let userUpdatedData = req.body;
   if (userIndex !== -1) {
    users[userIndex] = { ...users[userIndex], ...userUpdatedData };
    writeUsers(users);
    return res.status(200).json({ message: 'User updated successfully.' });
   } else {
    return res.status(404).json({ message: 'User ID not found.' });
   }
});
app.delete('/user/:id', (req, res) => {
    let userId = parseInt(req.params.id);
    let users = readUsers();
    users = users.filter(user => user.id !== userId);
    if (users.length === readUsers().length) {
    return res.status(404).json({ message: 'User ID not found.' });
  }

    writeUsers(users);
  return res.status(200).json({ message: 'User deleted successfully.' });
});

app.delete('/user', (req, res) => {
    let userId = parseInt(req.body.id);
    let users = readUsers();
    users = users.filter(user => user.id !== userId);
    if (users.length === readUsers().length) {
    return res.status(404).json({ message: 'User ID not found.' });
  }

    writeUsers(users);
  return res.status(200).json({ message: 'User deleted successfully.' });
});

app.get('/user/getByName', (req, res) => {
    let userName = req.query.name;
    let users = readUsers();
    let user = users.find(user => user.name === userName);
    if (!user) {
    return res.status(404).json({ message: 'User name not found.' });
  }
  return res.status(200).json(user);
});
app.get('/user/filter', (req, res) => {

    let minAge = parseInt(req.query.minAge);
    let users = readUsers();
    let filteredUsers = users.filter(user => user.age >= minAge);
    if (filteredUsers.length === 0) {
        return res.status(404).json({ message: 'no user found' });
    }

    return res.status(200).json(filteredUsers);
});
app.get('/user/:id', (req, res) => {
    let userId = parseInt(req.params.id);
    let users = readUsers();
    let user = users.find(user => user.id === userId);
    if (!user) {
    return res.status(404).json({ message: 'User not found.' });
  }
  return res.status(200).json(user);
});