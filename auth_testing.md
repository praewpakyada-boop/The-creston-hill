# Auth Testing Playbook — The Creston Hill

Combined playbook for Emergent Google Auth (session_token) + Email/Password JWT (access_token/refresh_token).

## Step 1: Create Test User & Google-style Session (mongosh)
```bash
mongosh --eval "
use('test_database');
var userId = 'test-user-' + Date.now();
var sessionToken = 'test_session_' + Date.now();
db.users.insertOne({
  user_id: userId,
  email: 'test.user.' + Date.now() + '@example.com',
  name: 'Test User',
  picture: 'https://via.placeholder.com/150',
  auth_provider: 'google',
  created_at: new Date().toISOString()
});
db.user_sessions.insertOne({
  user_id: userId,
  session_token: sessionToken,
  expires_at: new Date(Date.now() + 7*24*60*60*1000).toISOString(),
  created_at: new Date().toISOString()
});
print('Session token: ' + sessionToken);
"
```

## Step 2: Backend API Tests
```bash
API=$(grep REACT_APP_BACKEND_URL /app/frontend/.env | cut -d '=' -f2)

# Session-token auth
curl -s -X GET "$API/api/auth/me" -H "Authorization: Bearer <SESSION_TOKEN>"

# Email/password register + login
curl -s -c /tmp/cookies.txt -X POST "$API/api/auth/register" -H "Content-Type: application/json" \
  -d '{"name":"Demo User","email":"demo@example.com","password":"Demo12345!"}'
curl -s -b /tmp/cookies.txt "$API/api/auth/me"
curl -s -X POST "$API/api/auth/login" -H "Content-Type: application/json" \
  -d '{"email":"demo@example.com","password":"Demo12345!"}'

# Protected endpoint
curl -s -b /tmp/cookies.txt "$API/api/private/overview"

# Logout
curl -s -b /tmp/cookies.txt -X POST "$API/api/auth/logout"
```

## Step 3: Browser Testing
Set cookie then navigate:
```python
await page.context.add_cookies([{
    "name": "session_token", "value": "<SESSION_TOKEN>",
    "domain": "creston-hill-living.preview.emergentagent.com",
    "path": "/", "httpOnly": True, "secure": True, "sameSite": "None"
}])
await page.goto("https://creston-hill-living.preview.emergentagent.com/private")
```

## Concierge
```bash
curl -s -N -X POST "$API/api/concierge/chat" -H "Content-Type: application/json" \
  -d '{"session_id":"test_session_ui","message":"What residence types exist?","model":"chatgpt","lang":"en"}'
```

## Success indicators
- /api/auth/me returns user (user_id, email, name) — not 401
- /private renders dossier cards, no redirect to /login
- Public routes render WITHOUT any auth
- Concierge streams text word-by-word

## Failure indicators
- 401 on /api/auth/me with valid cookie
- Redirect loop to /login
- Missing user_id field in user docs
