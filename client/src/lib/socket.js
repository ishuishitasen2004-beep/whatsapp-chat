import { io } from "socket.io-client";

export function createSocket({ serverUrl, token }) {
  return io(serverUrl, {
    autoConnect: false,
    transports: ["websocket"],
    auth: {
      token,
    },
  });
}

