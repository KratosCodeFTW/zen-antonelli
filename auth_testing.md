# Auth Testing Playbook

## Test Identity Setup

### Whitelisted admin emails (env: ADMIN_EMAILS)
- Any email in the whitelist can access admin dashboard
- Default whitelist: The first user to sign in becomes admin (bootstrap)

### Test Cookie Setup for Playwright
```javascript
await page.context.add_cookies([{
    "name": "session_token",
    "value": "YOUR_SESSION_TOKEN",
    "domain": "zen-antonelli-5.preview.emergentagent.com",
    "path": "/",
    "httpOnly": true,
    "secure": true,
    "sameSite": "None"
}]);
```

### Create Test Session in MongoDB
```bash
mongosh --eval "
use('test_database');
var userId = 'admin-test-' + Date.now();
var sessionToken = 'test_session_admin_' + Date.now();
db.admin_users.insertOne({
  user_id: userId,
  email: 'admin.test@apex.com',
  name: 'Test Admin',
  picture: 'https://via.placeholder.com/150',
  is_admin: true,
  created_at: new Date()
});
db.admin_sessions.insertOne({
  user_id: userId,
  session_token: sessionToken,
  expires_at: new Date(Date.now() + 7*24*60*60*1000),
  created_at: new Date()
});
print('Session token: ' + sessionToken);
"
```

### Endpoints to test
- `GET /api/auth/me` (with cookie/bearer) — returns user or 401
- `POST /api/auth/session` — exchanges session_id for session_token
- `POST /api/auth/logout` — clears session
- `GET /api/admin/bookings` — protected, returns all bookings
- `PATCH /api/admin/bookings/{id}/status` — protected, update booking status
