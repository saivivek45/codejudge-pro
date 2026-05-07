import { io } from 'socket.io-client';

export const SOCKET_URL = process.env.REACT_APP_SOCKET_URL || 'http://localhost:5000';

let socket;

export const getSocket = () => {
  if (!socket) {
    socket = io(SOCKET_URL, {
      autoConnect: false,
      transports: ['websocket', 'polling'],
    });
  }

  return socket;
};

export const connectSubmissionSocket = () => {
  const activeSocket = getSocket();
  if (!activeSocket.connected) {
    activeSocket.connect();
  }
  return activeSocket;
};

export const disconnectSubmissionSocket = () => {
  if (socket?.connected) {
    socket.disconnect();
  }
};
