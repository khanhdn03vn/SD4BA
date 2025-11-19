# 🏗️ Backend Architecture cho Real-time Collaboration System

## 📋 **Tổng quan**

Complete backend solution cho hệ thống collaboration, từ WebSocket server đến database, authentication, scaling, và deployment.

---

## 🎯 **Architecture Overview**

```
┌─────────────────────────────────────────────────────────────┐
│                      CLIENT LAYER                            │
│  ┌────────────┐  ┌────────────┐  ┌────────────┐            │
│  │  Browser   │  │  Browser   │  │  Browser   │            │
│  │   Tab 1    │  │   Tab 2    │  │   Tab 3    │            │
│  └──────┬─────┘  └──────┬─────┘  └──────┬─────┘            │
│         │                │                │                  │
│         └────────────────┼────────────────┘                  │
│                          │ WebSocket                         │
└──────────────────────────┼──────────────────────────────────┘
                           │
                           ↓
┌─────────────────────────────────────────────────────────────┐
│                    API GATEWAY LAYER                         │
│  ┌────────────────────────────────────────────────────┐    │
│  │  NGINX / Traefik / Kong                            │    │
│  │  • Load Balancing                                  │    │
│  │  • SSL Termination                                 │    │
│  │  • Rate Limiting                                   │    │
│  │  • WebSocket Upgrade                               │    │
│  └────────────────────────────────────────────────────┘    │
└──────────────────────────┬──────────────────────────────────┘
                           │
                           ↓
┌─────────────────────────────────────────────────────────────┐
│                   APPLICATION LAYER                          │
│                                                              │
│  ┌──────────────────┐    ┌──────────────────┐              │
│  │  WebSocket       │    │  REST API        │              │
│  │  Server          │    │  Server          │              │
│  │  (Socket.io/ws)  │    │  (Express/Fastify│              │
│  │                  │    │  /NestJS)        │              │
│  │  • Connection    │    │  • Auth          │              │
│  │  • Broadcasting  │    │  • CRUD          │              │
│  │  • Presence      │    │  • Sessions      │              │
│  │  • Sync          │    │  • Users         │              │
│  └────────┬─────────┘    └────────┬─────────┘              │
│           │                       │                         │
│           └───────────┬───────────┘                         │
└───────────────────────┼─────────────────────────────────────┘
                        │
                        ↓
┌─────────────────────────────────────────────────────────────┐
│                    CACHE & QUEUE LAYER                       │
│  ┌──────────────┐   ┌──────────────┐   ┌──────────────┐   │
│  │   Redis      │   │  RabbitMQ/   │   │   Redis      │   │
│  │   (Cache)    │   │   Kafka      │   │   (Pub/Sub)  │   │
│  │              │   │              │   │              │   │
│  │  • Sessions  │   │  • Events    │   │  • Real-time │   │
│  │  • Presence  │   │  • Tasks     │   │  • Broadcast │   │
│  │  • Locks     │   │  • Jobs      │   │  • Sessions  │   │
│  └──────────────┘   └──────────────┘   └──────────────┘   │
└──────────────────────────┬──────────────────────────────────┘
                           │
                           ↓
┌─────────────────────────────────────────────────────────────┐
│                     DATABASE LAYER                           │
│  ┌──────────────┐   ┌──────────────┐   ┌──────────────┐   │
│  │  PostgreSQL  │   │   MongoDB    │   │   S3/Blob    │   │
│  │  (Primary)   │   │  (Documents) │   │  (Storage)   │   │
│  │              │   │              │   │              │   │
│  │  • Users     │   │  • Diagrams  │   │  • Files     │   │
│  │  • Projects  │   │  • Versions  │   │  • Images    │   │
│  │  • Sessions  │   │  • History   │   │  • Exports   │   │
│  │  • Analytics │   │  • Comments  │   │              │   │
│  └──────────────┘   └──────────────┘   └──────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

---

## 🛠️ **Technology Stack**

### **1. Backend Framework**

**Option A: Node.js (Recommended)**
```typescript
// Fast, event-driven, perfect for WebSocket
- Runtime: Node.js 20 LTS
- Framework: NestJS (TypeScript, enterprise-grade)
- WebSocket: Socket.io v4
- ORM: Prisma / TypeORM
```

**Option B: Go**
```go
// Ultra-fast, low latency, excellent concurrency
- Runtime: Go 1.21+
- Framework: Fiber / Echo
- WebSocket: gorilla/websocket
- ORM: GORM
```

**Option C: Python**
```python
// Great for AI/ML integration
- Runtime: Python 3.11+
- Framework: FastAPI
- WebSocket: WebSockets / Socket.io
- ORM: SQLAlchemy
```

**🏆 Recommendation: Node.js + NestJS**
- ✅ TypeScript end-to-end
- ✅ Large ecosystem
- ✅ Easy hiring
- ✅ Perfect for real-time

---

### **2. Database Stack**

**Primary Database: PostgreSQL 15+**
```sql
-- Structured data (users, projects, sessions)
- ACID compliance
- JSON support (for flexible schemas)
- Full-text search
- Replication support
```

**Document Store: MongoDB 7+**
```javascript
// Unstructured data (diagrams, versions, comments)
- Flexible schema
- Fast reads/writes
- Sharding support
- Time-series data
```

**Cache: Redis 7+**
```
// In-memory cache & pub/sub
- Session storage
- Presence tracking
- Lock management
- Pub/Sub for broadcasting
```

**File Storage: AWS S3 / MinIO**
```
// Static files
- Diagram exports
- User avatars
- Attachments
```

---

### **3. WebSocket Technology**

**Socket.io (Recommended)**
```typescript
// Production-ready, battle-tested
- Auto-reconnection
- Rooms & namespaces
- Binary support
- Fallback to HTTP long-polling
- Built-in heartbeat
```

**Alternative: Native WebSocket + Redis Pub/Sub**
```typescript
// More control, lighter weight
- ws library
- Redis for horizontal scaling
- Custom protocol
```

---

## 📊 **Database Schema Design**

### **PostgreSQL Schema**

```sql
-- Users table
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    avatar_url TEXT,
    role VARCHAR(50) DEFAULT 'user', -- admin, editor, viewer
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Projects table
CREATE TABLE projects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    owner_id UUID REFERENCES users(id) ON DELETE CASCADE,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Project members (many-to-many)
CREATE TABLE project_members (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    role VARCHAR(50) DEFAULT 'editor', -- owner, editor, viewer
    joined_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(project_id, user_id)
);

-- Collaboration sessions
CREATE TABLE collaboration_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    diagram_id UUID NOT NULL,
    created_by UUID REFERENCES users(id) ON DELETE SET NULL,
    started_at TIMESTAMP DEFAULT NOW(),
    ended_at TIMESTAMP,
    is_active BOOLEAN DEFAULT true,
    settings JSONB DEFAULT '{}', -- Session settings
    metadata JSONB DEFAULT '{}' -- Additional metadata
);

-- Session participants
CREATE TABLE session_participants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID REFERENCES collaboration_sessions(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    joined_at TIMESTAMP DEFAULT NOW(),
    left_at TIMESTAMP,
    is_online BOOLEAN DEFAULT true,
    cursor_position JSONB, -- { x, y, timestamp }
    current_view JSONB, -- { x, y, zoom }
    is_editing JSONB, -- { nodeId, edgeId }
    UNIQUE(session_id, user_id)
);

-- Locks
CREATE TABLE locks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID REFERENCES collaboration_sessions(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    target_id VARCHAR(255) NOT NULL, -- Node or edge ID
    target_type VARCHAR(50) NOT NULL, -- 'node' or 'edge'
    acquired_at TIMESTAMP DEFAULT NOW(),
    expires_at TIMESTAMP,
    is_active BOOLEAN DEFAULT true
);

-- Operations log (for debugging & audit)
CREATE TABLE operations_log (
    id BIGSERIAL PRIMARY KEY,
    session_id UUID REFERENCES collaboration_sessions(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    operation_type VARCHAR(50) NOT NULL, -- node:add, node:update, etc.
    operation_data JSONB NOT NULL,
    vector_clock JSONB, -- { user1: 5, user2: 3 }
    timestamp TIMESTAMP DEFAULT NOW(),
    created_at TIMESTAMP DEFAULT NOW()
);

-- Conflicts log
CREATE TABLE conflicts_log (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID REFERENCES collaboration_sessions(id) ON DELETE CASCADE,
    conflict_type VARCHAR(50) NOT NULL,
    operation_a JSONB NOT NULL,
    operation_b JSONB NOT NULL,
    resolution JSONB, -- Resolution strategy & result
    resolved_by UUID REFERENCES users(id) ON DELETE SET NULL,
    resolved_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Analytics
CREATE TABLE session_analytics (
    id BIGSERIAL PRIMARY KEY,
    session_id UUID REFERENCES collaboration_sessions(id) ON DELETE CASCADE,
    metric_name VARCHAR(100) NOT NULL, -- 'operations_count', 'conflicts_count', etc.
    metric_value NUMERIC,
    metadata JSONB,
    recorded_at TIMESTAMP DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX idx_sessions_diagram ON collaboration_sessions(diagram_id);
CREATE INDEX idx_sessions_active ON collaboration_sessions(is_active) WHERE is_active = true;
CREATE INDEX idx_participants_session ON session_participants(session_id);
CREATE INDEX idx_participants_online ON session_participants(is_online) WHERE is_online = true;
CREATE INDEX idx_locks_session ON locks(session_id);
CREATE INDEX idx_locks_target ON locks(target_id, target_type) WHERE is_active = true;
CREATE INDEX idx_operations_session ON operations_log(session_id);
CREATE INDEX idx_operations_timestamp ON operations_log(timestamp);
```

### **MongoDB Schema**

```javascript
// Diagrams collection
{
  _id: ObjectId,
  id: "diagram-uuid",
  name: "Luồng Đăng ký",
  type: "BPMN",
  projectId: "project-uuid",
  folderId: "folder-uuid",
  
  // Current state
  nodes: [
    {
      id: "node-1",
      type: "userTask",
      position: { x: 100, y: 200 },
      data: { label: "Task 1" },
      style: { width: 180, height: 100 }
    }
  ],
  edges: [
    {
      id: "edge-1",
      source: "node-1",
      target: "node-2",
      type: "editable"
    }
  ],
  
  // Metadata
  status: "draft",
  createdAt: ISODate,
  updatedAt: ISODate,
  createdBy: "user-uuid",
  
  // Collaboration metadata
  lastSessionId: "session-uuid",
  activeCollaborators: ["user-1", "user-2"]
}

// Versions collection
{
  _id: ObjectId,
  id: "version-uuid",
  diagramId: "diagram-uuid",
  version: "1.0.0",
  tag: "v1.0",
  description: "Initial version",
  
  // Snapshot
  nodes: [...],
  edges: [...],
  
  // Vector clock at this point
  vectorClock: {
    "user-1": 10,
    "user-2": 5
  },
  
  // Metadata
  createdBy: "user-uuid",
  createdAt: ISODate,
  isAutoSave: false
}

// Comments collection
{
  _id: ObjectId,
  id: "comment-uuid",
  diagramId: "diagram-uuid",
  content: "This needs review",
  
  // Position on canvas
  position: { x: 200, y: 300 },
  
  // Associated node (optional)
  nodeId: "node-1",
  
  // Thread
  replies: [
    {
      id: "reply-uuid",
      content: "I agree",
      author: "user-2",
      createdAt: ISODate
    }
  ],
  
  // Metadata
  author: "user-uuid",
  authorName: "John Doe",
  isResolved: false,
  createdAt: ISODate,
  updatedAt: ISODate
}

// Indexes
db.diagrams.createIndex({ id: 1 }, { unique: true });
db.diagrams.createIndex({ projectId: 1 });
db.diagrams.createIndex({ "activeCollaborators": 1 });
db.diagrams.createIndex({ updatedAt: -1 });

db.versions.createIndex({ diagramId: 1, version: -1 });
db.versions.createIndex({ createdAt: -1 });

db.comments.createIndex({ diagramId: 1 });
db.comments.createIndex({ createdAt: -1 });
```

### **Redis Data Structures**

```redis
# Active sessions (Hash)
collaboration:session:{sessionId} = {
  "diagramId": "diagram-uuid",
  "createdBy": "user-uuid",
  "startedAt": "timestamp",
  "activeUsers": ["user-1", "user-2"],
  "settings": "{...}"
}
TTL: 24 hours

# User presence (Hash)
collaboration:presence:{sessionId}:{userId} = {
  "userId": "user-1",
  "status": "online",
  "lastActive": "timestamp",
  "cursorPosition": "{x: 100, y: 200}",
  "currentView": "{x: 0, y: 0, zoom: 1}",
  "isEditing": "{nodeId: 'node-1'}"
}
TTL: 5 minutes (refreshed by heartbeat)

# Locks (Set)
collaboration:locks:{sessionId} = [
  "{targetId: 'node-1', userId: 'user-1', acquiredAt: 'timestamp'}",
  "{targetId: 'node-2', userId: 'user-2', acquiredAt: 'timestamp'}"
]
TTL: 30 seconds (auto-release)

# Vector clock (Hash)
collaboration:vectorclock:{sessionId} = {
  "user-1": 10,
  "user-2": 5,
  "user-3": 8
}
TTL: 24 hours

# Recent operations buffer (List)
collaboration:operations:{sessionId} = [
  "{id: 'op-1', type: 'node:update', ...}",
  "{id: 'op-2', type: 'edge:add', ...}"
]
LTRIM to keep last 100
TTL: 1 hour

# Pub/Sub channels
collaboration:broadcast:{sessionId} - Broadcast to all in session
collaboration:user:{userId} - Direct message to user
```

---

## 🔌 **WebSocket Server Implementation**

### **NestJS + Socket.io**

```typescript
// collaboration.gateway.ts

import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  ConnectedSocket,
  MessageBody,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Logger } from '@nestjs/common';
import { CollaborationService } from './collaboration.service';

@WebSocketGateway({
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true,
  },
  namespace: '/collaboration',
  transports: ['websocket', 'polling'],
})
export class CollaborationGateway
  implements OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer()
  server: Server;

  private logger = new Logger('CollaborationGateway');

  constructor(
    private readonly collaborationService: CollaborationService,
  ) {}

  /**
   * Handle client connection
   */
  async handleConnection(client: Socket) {
    const userId = client.handshake.auth.userId;
    const sessionId = client.handshake.query.sessionId as string;

    if (!userId || !sessionId) {
      client.disconnect();
      return;
    }

    this.logger.log(`Client connected: ${client.id}, User: ${userId}, Session: ${sessionId}`);

    // Join session room
    await client.join(sessionId);

    // Register user in session
    await this.collaborationService.joinSession(sessionId, userId, {
      socketId: client.id,
      connectedAt: new Date(),
    });

    // Broadcast user joined
    client.to(sessionId).emit('user:join', {
      userId,
      timestamp: new Date(),
    });

    // Send current state to new user
    const sessionState = await this.collaborationService.getSessionState(sessionId);
    client.emit('sync:response', sessionState);
  }

  /**
   * Handle client disconnection
   */
  async handleDisconnect(client: Socket) {
    const userId = client.handshake.auth.userId;
    const sessionId = client.handshake.query.sessionId as string;

    this.logger.log(`Client disconnected: ${client.id}`);

    if (!userId || !sessionId) return;

    // Remove user from session
    await this.collaborationService.leaveSession(sessionId, userId);

    // Release all locks held by user
    await this.collaborationService.releaseAllLocks(sessionId, userId);

    // Broadcast user left
    client.to(sessionId).emit('user:leave', {
      userId,
      timestamp: new Date(),
    });
  }

  /**
   * Handle cursor movement
   */
  @SubscribeMessage('cursor:move')
  async handleCursorMove(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { x: number; y: number },
  ) {
    const userId = client.handshake.auth.userId;
    const sessionId = client.handshake.query.sessionId as string;

    // Update cursor position in Redis
    await this.collaborationService.updateCursorPosition(
      sessionId,
      userId,
      data,
    );

    // Broadcast to others in room
    client.to(sessionId).emit('cursor:move', {
      userId,
      ...data,
      timestamp: new Date(),
    });
  }

  /**
   * Handle operation broadcast
   */
  @SubscribeMessage('operation:broadcast')
  async handleOperation(
    @ConnectedSocket() client: Socket,
    @MessageBody() operation: any,
  ) {
    const userId = client.handshake.auth.userId;
    const sessionId = client.handshake.query.sessionId as string;

    // Validate operation
    if (!operation || !operation.type) {
      return { success: false, error: 'Invalid operation' };
    }

    // Save operation to database (async, don't await)
    this.collaborationService.saveOperation(sessionId, userId, operation);

    // Broadcast to all other clients in session
    client.to(sessionId).emit('operation:broadcast', {
      operation,
      userId,
      timestamp: new Date(),
    });

    return { success: true };
  }

  /**
   * Handle lock acquisition
   */
  @SubscribeMessage('lock:acquire')
  async handleLockAcquire(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { targetId: string; targetType: string },
  ) {
    const userId = client.handshake.auth.userId;
    const sessionId = client.handshake.query.sessionId as string;

    // Try to acquire lock
    const lock = await this.collaborationService.acquireLock(
      sessionId,
      userId,
      data.targetId,
      data.targetType,
    );

    if (lock) {
      // Broadcast lock to others
      client.to(sessionId).emit('lock:acquire', {
        lock,
        timestamp: new Date(),
      });

      return { success: true, lock };
    } else {
      return { success: false, error: 'Already locked' };
    }
  }

  /**
   * Handle lock release
   */
  @SubscribeMessage('lock:release')
  async handleLockRelease(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { targetId: string },
  ) {
    const userId = client.handshake.auth.userId;
    const sessionId = client.handshake.query.sessionId as string;

    await this.collaborationService.releaseLock(
      sessionId,
      userId,
      data.targetId,
    );

    // Broadcast lock release
    client.to(sessionId).emit('lock:release', {
      targetId: data.targetId,
      userId,
      timestamp: new Date(),
    });

    return { success: true };
  }

  /**
   * Handle presence update
   */
  @SubscribeMessage('presence:update')
  async handlePresenceUpdate(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: any,
  ) {
    const userId = client.handshake.auth.userId;
    const sessionId = client.handshake.query.sessionId as string;

    await this.collaborationService.updatePresence(
      sessionId,
      userId,
      data,
    );

    // Broadcast presence update
    client.to(sessionId).emit('presence:update', {
      userId,
      ...data,
      timestamp: new Date(),
    });
  }

  /**
   * Handle full sync request
   */
  @SubscribeMessage('sync:request')
  async handleSyncRequest(@ConnectedSocket() client: Socket) {
    const sessionId = client.handshake.query.sessionId as string;

    const sessionState = await this.collaborationService.getSessionState(
      sessionId,
    );

    client.emit('sync:response', sessionState);
  }

  /**
   * Handle heartbeat
   */
  @SubscribeMessage('heartbeat')
  async handleHeartbeat(@ConnectedSocket() client: Socket) {
    const userId = client.handshake.auth.userId;
    const sessionId = client.handshake.query.sessionId as string;

    await this.collaborationService.updateLastActive(sessionId, userId);

    return { success: true, timestamp: new Date() };
  }
}
```

---

## 🔐 **Authentication & Authorization**

### **JWT Authentication**

```typescript
// auth.service.ts

import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  constructor(
    private jwtService: JwtService,
    private usersService: UsersService,
  ) {}

  async validateUser(email: string, password: string) {
    const user = await this.usersService.findByEmail(email);
    
    if (user && await bcrypt.compare(password, user.passwordHash)) {
      const { passwordHash, ...result } = user;
      return result;
    }
    
    return null;
  }

  async login(user: any) {
    const payload = { 
      sub: user.id, 
      email: user.email,
      role: user.role,
    };
    
    return {
      accessToken: this.jwtService.sign(payload),
      refreshToken: this.jwtService.sign(payload, { expiresIn: '7d' }),
      user,
    };
  }

  async register(email: string, password: string, name: string) {
    const passwordHash = await bcrypt.hash(password, 10);
    
    const user = await this.usersService.create({
      email,
      passwordHash,
      name,
    });
    
    return this.login(user);
  }
}

// WebSocket JWT validation
@WebSocketGateway()
export class CollaborationGateway {
  async handleConnection(client: Socket) {
    const token = client.handshake.auth.token;
    
    try {
      const payload = this.jwtService.verify(token);
      client.handshake.auth.userId = payload.sub;
      // ... continue connection
    } catch (error) {
      client.disconnect();
    }
  }
}
```

---

## 📈 **Scaling Strategy**

### **Horizontal Scaling with Redis**

```typescript
// Use Redis adapter for Socket.io to sync across multiple servers

import { createAdapter } from '@socket.io/redis-adapter';
import { createClient } from 'redis';

const pubClient = createClient({ url: 'redis://localhost:6379' });
const subClient = pubClient.duplicate();

await Promise.all([pubClient.connect(), subClient.connect()]);

io.adapter(createAdapter(pubClient, subClient));
```

### **Load Balancer Configuration (NGINX)**

```nginx
upstream websocket_backend {
    ip_hash; # Sticky sessions
    server backend1:3000;
    server backend2:3000;
    server backend3:3000;
}

server {
    listen 80;
    
    location /collaboration {
        proxy_pass http://websocket_backend;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

---

## 🐳 **Docker Deployment**

### **docker-compose.yml**

```yaml
version: '3.8'

services:
  # Application
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
      - DATABASE_URL=postgresql://user:pass@postgres:5432/db
      - REDIS_URL=redis://redis:6379
      - MONGODB_URL=mongodb://mongo:27017/diagrams
    depends_on:
      - postgres
      - redis
      - mongo
    deploy:
      replicas: 3
      
  # PostgreSQL
  postgres:
    image: postgres:15-alpine
    environment:
      POSTGRES_DB: collaboration
      POSTGRES_USER: user
      POSTGRES_PASSWORD: password
    volumes:
      - postgres_data:/var/lib/postgresql/data
    ports:
      - "5432:5432"
      
  # Redis
  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
    volumes:
      - redis_data:/data
      
  # MongoDB
  mongo:
    image: mongo:7
    ports:
      - "27017:27017"
    volumes:
      - mongo_data:/data/db
      
  # NGINX Load Balancer
  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf
    depends_on:
      - app

volumes:
  postgres_data:
  redis_data:
  mongo_data:
```

---

## 📊 **Monitoring & Analytics**

### **Prometheus + Grafana**

```typescript
// metrics.service.ts

import { Injectable } from '@nestjs/common';
import { Counter, Histogram, Gauge } from 'prom-client';

@Injectable()
export class MetricsService {
  private connectionCounter = new Counter({
    name: 'collaboration_connections_total',
    help: 'Total WebSocket connections',
  });

  private operationsCounter = new Counter({
    name: 'collaboration_operations_total',
    help: 'Total operations broadcast',
    labelNames: ['type'],
  });

  private sessionGauge = new Gauge({
    name: 'collaboration_active_sessions',
    help: 'Number of active sessions',
  });

  private operationDuration = new Histogram({
    name: 'collaboration_operation_duration_seconds',
    help: 'Operation processing time',
    buckets: [0.001, 0.005, 0.01, 0.05, 0.1, 0.5, 1],
  });

  incrementConnections() {
    this.connectionCounter.inc();
  }

  incrementOperations(type: string) {
    this.operationsCounter.inc({ type });
  }

  setActiveSessions(count: number) {
    this.sessionGauge.set(count);
  }

  recordOperationDuration(duration: number) {
    this.operationDuration.observe(duration);
  }
}
```

---

## 🔒 **Security Best Practices**

1. **Rate Limiting**
```typescript
@UseGuards(ThrottlerGuard)
@Throttle(100, 60) // 100 requests per minute
```

2. **Input Validation**
```typescript
import { IsString, IsUUID, ValidateNested } from 'class-validator';

class OperationDto {
  @IsString()
  type: string;

  @IsUUID()
  nodeId?: string;

  @ValidateNested()
  data: any;
}
```

3. **CORS Configuration**
```typescript
app.enableCors({
  origin: process.env.ALLOWED_ORIGINS.split(','),
  credentials: true,
});
```

---

## 💰 **Cost Estimation (AWS)**

```
Monthly costs for 1000 concurrent users:

- EC2 (t3.medium x3): $75
- RDS PostgreSQL (db.t3.medium): $80
- ElastiCache Redis (cache.t3.medium): $50
- DocumentDB MongoDB (db.t3.medium): $90
- S3 Storage (100GB): $3
- Load Balancer (ALB): $25
- Data Transfer (500GB): $45

Total: ~$370/month
```

---

## 🚀 **Deployment Checklist**

- [ ] Set up PostgreSQL with replication
- [ ] Configure Redis cluster for HA
- [ ] Deploy MongoDB with replica set
- [ ] Set up SSL certificates (Let's Encrypt)
- [ ] Configure NGINX load balancer
- [ ] Set up monitoring (Prometheus + Grafana)
- [ ] Configure logging (ELK stack)
- [ ] Set up CI/CD pipeline
- [ ] Configure auto-scaling
- [ ] Set up backup strategy
- [ ] Configure CDN for static assets
- [ ] Set up error tracking (Sentry)

---

## 📚 **Additional Resources**

- Socket.io Docs: https://socket.io/docs/
- NestJS WebSocket: https://docs.nestjs.com/websockets/gateways
- Redis Pub/Sub: https://redis.io/docs/manual/pubsub/
- PostgreSQL HA: https://www.postgresql.org/docs/current/high-availability.html

---

**Built for scale, optimized for performance! 🚀**
