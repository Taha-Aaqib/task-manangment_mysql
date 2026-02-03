# MySQL Setup Guide

## Prerequisites

- MySQL Server installed and running
- Node.js installed

## Setup Steps

### 1. Create Database

```sql
CREATE DATABASE myAppDB;
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment

Create `.env` file in the project root:

```env
DB_HOST=127.0.0.1
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=myAppDB
JWT_SECRET=supersecretkey123
JWT_EXPIRES_IN=1d
```

### 4. Start Server

```bash
npm start
```

The server will automatically create tables on startup.

## Key Changes from MongoDB

| MongoDB             | MySQL (Sequelize)                            |
| ------------------- | -------------------------------------------- |
| `_id`               | `id` (auto-increment)                        |
| `User.findOne()`    | `User.findOne({ where: {...} })`             |
| `Task.find()`       | `Task.findAll({ where: {...} })`             |
| `await task.save()` | `await task.update(data)`                    |
| Nested arrays       | Separate `Attachment` model with foreign key |

## Attachments

- Attachments are now stored in a separate `attachments` table
- File references use `taskId` instead of embedding in Task

## API Response Changes

- User ID: `user._id` → `user.id`
- Task ID: `task._id` → `task.id`
- Attachments: Now an array of attachment objects with IDs instead of embedded documents
