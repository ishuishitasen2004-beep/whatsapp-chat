import React, { useEffect, useMemo, useRef, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { createSocket } from "../lib/socket";

export default function Chat() {
  const { api, token, user, logout, apiUrl } = useAuth();

  const socket = useMemo(() => createSocket({ serverUrl: apiUrl, token }), [apiUrl, token]);
  const [rooms, setRooms] = useState([]);
  const [activeRoomId, setActiveRoomId] = useState("");
  const [messages, setMessages] = useState([]);
  const [roomName, setRoomName] = useState("");
  const [text, setText] = useState("");
  const [status, setStatus] = useState("disconnected");
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  useEffect(() => {
    let mounted = true;
    async function loadRooms() {
      const res = await api.get("/api/rooms");
      if (!mounted) return;
      setRooms(res.data.rooms || []);
      if (!activeRoomId && res.data.rooms?.length) {
        setActiveRoomId(res.data.rooms[0]._id);
      }
    }
    loadRooms();
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    function onConnect() {
      setStatus("connected");
    }
    function onDisconnect() {
      setStatus("disconnected");
    }
    function onConnectError(err) {
      console.error(err);
      setStatus("error");
    }
    function onNewMessage(msg) {
      if (msg.roomId !== activeRoomId) return;
      setMessages((prev) => prev.concat(msg));
    }

    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);
    socket.on("connect_error", onConnectError);
    socket.on("message:new", onNewMessage);

    socket.connect();
    return () => {
      socket.off("connect", onConnect);
      socket.off("disconnect", onDisconnect);
      socket.off("connect_error", onConnectError);
      socket.off("message:new", onNewMessage);
      socket.disconnect();
    };
  }, [socket, activeRoomId]);

  useEffect(() => {
    let mounted = true;
    async function loadHistory() {
      if (!activeRoomId) return;

      setMessages([]);
      socket.emit("room:join", { roomId: activeRoomId });

      const res = await api.get(`/api/messages/${activeRoomId}?limit=100`);
      if (!mounted) return;
      setMessages(res.data.messages || []);
    }

    loadHistory();
    return () => {
      mounted = false;
    };
  }, [activeRoomId]);

  async function createRoom(e) {
    e.preventDefault();
    const name = roomName.trim();
    if (!name) return;
    const res = await api.post("/api/rooms", { name });
    setRooms((prev) => [res.data.room, ...prev]);
    setRoomName("");
  }

  function sendMessage(e) {
    e.preventDefault();
    if (!activeRoomId) return;
    if (!text.trim()) return;
    socket.emit("message:send", { roomId: activeRoomId, text });
    setText("");
  }

  const activeRoom = rooms.find((r) => r._id === activeRoomId);

  return (
    <div className="chatShell">
      <aside className="sidebar">
        <div className="sidebarHeader">
          <div>
            <div className="title">Realtime Chat</div>
            <div className="muted small">
              {user?.username} • {status}
            </div>
          </div>
          <button className="linkBtn" onClick={logout} title="Logout">
            Logout
          </button>
        </div>

        <form onSubmit={createRoom} className="row gap">
          <input
            placeholder="New room name..."
            value={roomName}
            onChange={(e) => setRoomName(e.target.value)}
          />
          <button type="submit">Add</button>
        </form>

        <div className="roomList">
          {rooms.map((r) => (
            <button
              key={r._id}
              className={r._id === activeRoomId ? "roomBtn active" : "roomBtn"}
              onClick={() => setActiveRoomId(r._id)}
            >
              #{r.name}
            </button>
          ))}
          {!rooms.length ? <div className="muted small">Create your first room.</div> : null}
        </div>
      </aside>

      <main className="chatMain">
        <div className="chatHeader">
          <div className="title">{activeRoom ? `#${activeRoom.name}` : "Select a room"}</div>
        </div>

        <div className="messages">
          {messages.map((m) => (
            <div key={m._id} className={m.user?._id === user?._id ? "msg me" : "msg"}>
              <div className="meta">
                <span className="author">{m.user?.username || "?"}</span>
                <span className="time">
                  {new Date(m.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                </span>
              </div>
              <div className="bubble">{m.text}</div>
            </div>
          ))}
          <div ref={bottomRef} />
        </div>

        <form onSubmit={sendMessage} className="composer">
          <input
            placeholder={activeRoom ? "Type a message..." : "Select a room to start chatting"}
            value={text}
            onChange={(e) => setText(e.target.value)}
            disabled={!activeRoomId}
          />
          <button type="submit" disabled={!activeRoomId}>
            Send
          </button>
        </form>
      </main>
    </div>
  );
}

