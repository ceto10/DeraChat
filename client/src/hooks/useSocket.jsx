import { useEffect, useState } from 'react';
import { io } from 'socket.io-client';

const SOCKET_URL = 'http://localhost:5000';

let socketInstance = null;

export const useSocket = (token) => {
  const [, forceUpdate] = useState(0);

  useEffect(() => {
    if (!token) return;
    if (!socketInstance) {
      socketInstance = io(SOCKET_URL, {
        auth: { token },
        transports: ['websocket'],
      });
      forceUpdate((n) => n + 1);
    }
  }, [token]);

  return socketInstance;
};

export const getSocket = () => socketInstance;
