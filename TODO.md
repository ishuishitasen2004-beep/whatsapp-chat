# TODO

## Frontend (/client)
- [x] Create Vite+React app skeleton
- [x] Implement routing: /login, /register, authenticated / (chat)
- [x] Implement AuthContext with JWT + REST calls
- [x] Implement realtime Socket.IO client integration
- [x] Implement Chat UI (rooms list, create room, message history, send message)
- [x] Add basic styles (styles.css)
- [ ] (Optional) Add more robust UI states (loading/error banners)

## Backend (/server)
- [x] Create Express + Socket.IO server
- [x] Add MongoDB connection helper (Mongoose)
- [x] Add JWT utils (sign/verify)
- [x] Add REST routes: auth, rooms, messages
- [x] Add auth middleware for REST
- [x] Add Socket.IO auth middleware
- [x] Implement realtime events: room:join, room:leave, message:send
- [x] Persist messages to MongoDB and broadcast to room
- [ ] (Optional) Add input validation and pagination for messages

## Project root
- [x] Add root package.json with dev/build scripts for client/server
- [x] Restructure into standard layout: /client and /server
- [ ] Ensure root README.md documents setup + environment variables

## Deployment/DB
- [x] Provide docker-compose.yml for MongoDB
- [ ] Document MongoDB startup steps in README

