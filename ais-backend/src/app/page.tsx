export default function Home() {
  return (
    <main style={{ padding: '2rem', fontFamily: 'system-ui' }}>
      <h1>AIS Platform Backend API</h1>
      <p>The API server is running. Use the following endpoints:</p>
      
      <h2>Authentication Service</h2>
      <ul>
        <li>POST /api/v1/auth/authenticate - Login</li>
        <li>POST /api/v1/auth/register - Register new user</li>
        <li>GET /api/v1/auth/me - Get current user</li>
        <li>PUT /api/v1/auth/activate-account/:id - Activate account (Admin)</li>
        <li>PUT /api/v1/auth/make-admin/:id - Promote to admin (Admin)</li>
        <li>GET /api/v1/auth/health - Health check</li>
      </ul>

      <h2>Project Service</h2>
      <ul>
        <li>POST /api/v1/project/create-project - Create project (Admin)</li>
        <li>PUT /api/v1/project/modify-project - Update project (Admin)</li>
        <li>DELETE /api/v1/project/delete-project/:id - Delete project (Admin)</li>
        <li>PUT /api/v1/project/join-project/:id - Join project</li>
        <li>DELETE /api/v1/project/leave-project/:id - Leave project</li>
        <li>GET /api/v1/project/my-projects - Get my projects</li>
        <li>GET /api/v1/project/all-projects - Get all projects</li>
        <li>GET /api/v1/project/all-project-tasks/:id - Get project tasks</li>
      </ul>

      <h2>Chat Service</h2>
      <ul>
        <li>POST /api/v1/chat/direct-room/create-room - Create direct room (Admin)</li>
        <li>GET /api/v1/chat/direct-room/all - Get all direct rooms</li>
        <li>GET /api/v1/chat/direct-room/get-room/:id - Get direct room</li>
        <li>GET /api/v1/chat/direct-room/get-participant-rooms - Get my direct rooms</li>
        <li>POST /api/v1/chat/group-room/create-room - Create group room (Admin)</li>
        <li>GET /api/v1/chat/group-room/all - Get all group rooms</li>
        <li>GET /api/v1/chat/group-room/all-participant-rooms - Get my group rooms</li>
      </ul>

      <h2>WebSocket</h2>
      <p>Connect to WebSocket at: ws://localhost:3001/socket.io</p>
      <ul>
        <li>Event: join_room - Join a chat room</li>
        <li>Event: send_message - Send a message</li>
        <li>Event: typing - Send typing indicator</li>
      </ul>
    </main>
  );
}
