# Test report

Generated on 2026-12-11 12:13 UTC with Node v22.23.5. Reproduce with `npm run test:coverage` in each folder.

## Backend

```

 RUN  v5.1.2 .
      Coverage enabled with v8

 ✓ tests/bookings.test.ts > Bookings API > POST /api/events/:id/book > records the booking and reduces the seats 292ms
 ✓ tests/bookings.test.ts > Bookings API > POST /api/events/:id/book > keeps the price paid even if the ticket price changes later 240ms
 ✓ tests/bookings.test.ts > Bookings API > POST /api/events/:id/book > allows booking exactly the remaining seats, then reports sold out 262ms
 ✓ tests/bookings.test.ts > Bookings API > POST /api/events/:id/book > rejects more tickets than are available and changes nothing 264ms
 ✓ tests/bookings.test.ts > Bookings API > POST /api/events/:id/book > rejects 0 as a ticket count and changes nothing 276ms
 ✓ tests/bookings.test.ts > Bookings API > POST /api/events/:id/book > rejects -2 as a ticket count and changes nothing 243ms
 ✓ tests/bookings.test.ts > Bookings API > POST /api/events/:id/book > rejects 1.5 as a ticket count and changes nothing 250ms
 ✓ tests/bookings.test.ts > Bookings API > POST /api/events/:id/book > rejects "2" as a ticket count and changes nothing 213ms
 ✓ tests/bookings.test.ts > Bookings API > POST /api/events/:id/book > rejects null as a ticket count and changes nothing 213ms
 ✓ tests/bookings.test.ts > Bookings API > POST /api/events/:id/book > rejects undefined as a ticket count and changes nothing 213ms
 ✓ tests/bookings.test.ts > Bookings API > POST /api/events/:id/book > refuses an event that has just started 214ms
 ✓ tests/bookings.test.ts > Bookings API > POST /api/events/:id/book > refuses an event that is over 224ms
 ✓ tests/bookings.test.ts > Bookings API > POST /api/events/:id/book > returns 404 for an unknown event 220ms
 ✓ tests/bookings.test.ts > Bookings API > POST /api/events/:id/book > requires authentication 224ms
 ✓ tests/bookings.test.ts > Bookings API > POST /api/events/:id/add-seats > lets an admin add seats 225ms
 ✓ tests/bookings.test.ts > Bookings API > POST /api/events/:id/add-seats > rejects 0 seats 223ms
 ✓ tests/bookings.test.ts > Bookings API > POST /api/events/:id/add-seats > rejects -5 seats 253ms
 ✓ tests/bookings.test.ts > Bookings API > POST /api/events/:id/add-seats > rejects 2.5 seats 254ms
 ✓ tests/bookings.test.ts > Bookings API > POST /api/events/:id/add-seats > rejects "5" seats 221ms
 ✓ tests/bookings.test.ts > Bookings API > POST /api/events/:id/add-seats > is forbidden for normal users 251ms
 ✓ tests/bookings.test.ts > Bookings API > GET /api/bookings/me > shows only my bookings, newest first, with event details 332ms
 ✓ tests/bookings.test.ts > Bookings API > GET /api/bookings/me > marks bookings as not cancellable once the event starts 230ms
 ✓ tests/bookings.test.ts > Bookings API > POST /api/bookings/:id/cancel > cancels the booking and returns the seats 247ms
 ✓ tests/bookings.test.ts > Bookings API > POST /api/bookings/:id/cancel > cannot be done twice 222ms
 ✓ tests/bookings.test.ts > Bookings API > POST /api/bookings/:id/cancel > is refused for anyone but the owner, even an admin 325ms
 ✓ tests/bookings.test.ts > Bookings API > POST /api/bookings/:id/cancel > is refused once the event has started 230ms
 ✓ tests/bookings.test.ts > Bookings API > POST /api/bookings/:id/cancel > returns 404 for an unknown booking 225ms
 ✓ tests/bookings.test.ts > Bookings API > deleting an event that has bookings > is refused while upcoming tickets are still confirmed 248ms
 ✓ tests/bookings.test.ts > Bookings API > deleting an event that has bookings > is allowed after cancellation and keeps the booking history 237ms
 ✓ tests/bookings.test.ts > Bookings API > deleting an event that has bookings > is allowed for a past event 255ms
 ✓ tests/events.test.ts > Events API > POST /api/events > lets an admin add an event with every required field 310ms
 ✓ tests/events.test.ts > Events API > POST /api/events > is forbidden for normal users 240ms
 ✓ tests/events.test.ts > Events API > POST /api/events > rejects a duplicate event code, ignoring case 228ms
 ✓ tests/events.test.ts > Events API > POST /api/events > rejects empty code 220ms
 ✓ tests/events.test.ts > Events API > POST /api/events > rejects empty name 275ms
 ✓ tests/events.test.ts > Events API > POST /api/events > rejects empty venue 213ms
 ✓ tests/events.test.ts > Events API > POST /api/events > rejects unknown category 230ms
 ✓ tests/events.test.ts > Events API > POST /api/events > rejects date without a timezone 247ms
 ✓ tests/events.test.ts > Events API > POST /api/events > rejects negative price 217ms
 ✓ tests/events.test.ts > Events API > POST /api/events > rejects price with three decimals 214ms
 ✓ tests/events.test.ts > Events API > POST /api/events > rejects fractional seats 214ms
 ✓ tests/events.test.ts > Events API > POST /api/events > rejects negative seats 213ms
 ✓ tests/events.test.ts > Events API > GET /api/events > lists only upcoming events, soonest first 222ms
 ✓ tests/events.test.ts > Events API > PUT /api/events/:id > lets an admin change selected details 222ms
 ✓ tests/events.test.ts > Events API > PUT /api/events/:id > allows an event to keep its own code 235ms
 ✓ tests/events.test.ts > Events API > PUT /api/events/:id > rejects a code that belongs to another event 232ms
 ✓ tests/events.test.ts > Events API > PUT /api/events/:id > rejects an empty update 237ms
 ✓ tests/events.test.ts > Events API > PUT /api/events/:id > returns 404 for an unknown or non-numeric id 222ms
 ✓ tests/events.test.ts > Events API > PUT /api/events/:id > is forbidden for normal users 212ms
 ✓ tests/events.test.ts > Events API > DELETE /api/events/:id > lets an admin delete an event and frees its code 219ms
 ✓ tests/events.test.ts > Events API > DELETE /api/events/:id > returns 404 when the event is already gone 248ms
 ✓ tests/events.test.ts > Events API > DELETE /api/events/:id > is forbidden for normal users 229ms
 ✓ tests/search.test.ts > GET /api/events/search > filters by part of the name, any case 318ms
 ✓ tests/search.test.ts > GET /api/events/search > filters by venue 252ms
 ✓ tests/search.test.ts > GET /api/events/search > filters by category 220ms
 ✓ tests/search.test.ts > GET /api/events/search > filters by start of a date range 239ms
 ✓ tests/search.test.ts > GET /api/events/search > filters by end date, including that whole day 241ms
 ✓ tests/search.test.ts > GET /api/events/search > filters by minimum price, inclusive 229ms
 ✓ tests/search.test.ts > GET /api/events/search > filters by maximum price, inclusive 218ms
 ✓ tests/search.test.ts > GET /api/events/search > filters by several filters together 220ms
 ✓ tests/search.test.ts > GET /api/events/search > filters by a literal % character 247ms
 ✓ tests/search.test.ts > GET /api/events/search > treats blank filters as not set 232ms
 ✓ tests/search.test.ts > GET /api/events/search > also finds events that have already started 218ms
 ✓ tests/search.test.ts > GET /api/events/search > rejects an unknown category 223ms
 ✓ tests/search.test.ts > GET /api/events/search > rejects a price that is not a number 223ms
 ✓ tests/search.test.ts > GET /api/events/search > rejects an unreadable date 220ms
 ✓ tests/search.test.ts > GET /api/events/search > rejects a reversed price range 220ms
 ✓ tests/search.test.ts > GET /api/events/search > rejects a reversed date range 223ms
 ✓ tests/auth.test.ts > Auth API > POST /api/auth/register > creates a user and returns a token without exposing the password 137ms
 ✓ tests/auth.test.ts > Auth API > POST /api/auth/register > stores a hash instead of the plain password 94ms
 ✓ tests/auth.test.ts > Auth API > POST /api/auth/register > rejects an email that is already registered, ignoring case 81ms
 ✓ tests/auth.test.ts > Auth API > POST /api/auth/register > rejects missing name 3ms
 ✓ tests/auth.test.ts > Auth API > POST /api/auth/register > rejects invalid email 2ms
 ✓ tests/auth.test.ts > Auth API > POST /api/auth/register > rejects short password 2ms
 ✓ tests/auth.test.ts > Auth API > POST /api/auth/register > never lets a caller register themselves as admin 72ms
 ✓ tests/auth.test.ts > Auth API > POST /api/auth/register > answers malformed JSON with 400 4ms
 ✓ tests/auth.test.ts > Auth API > POST /api/auth/login > returns a token for valid credentials 144ms
 ✓ tests/auth.test.ts > Auth API > POST /api/auth/login > rejects a wrong password with the same message 149ms
 ✓ tests/auth.test.ts > Auth API > POST /api/auth/login > rejects an unknown email with the same message 80ms
 ✓ tests/auth.test.ts > Auth API > protected routes > requires a token 3ms
 ✓ tests/auth.test.ts > Auth API > protected routes > rejects a forged token 2ms
 ✓ tests/auth.test.ts > oversized requests > answers a body over the size limit with 413 3ms
 ✓ tests/config.test.ts > loadConfig > has working defaults for local development 2ms
 ✓ tests/config.test.ts > loadConfig > refuses to run in production without a JWT secret 1ms
 ✓ tests/config.test.ts > loadConfig > refuses to run in production with the default admin password 0ms
 ✓ tests/config.test.ts > seedDatabase > creates the admin and demo events once, however often it runs 96ms

 Test Files  5 passed (5)
      Tests  86 passed (86)
   Start at  17:43:25
   Duration  18.84s (tests 94%, import 5%, transform 1%)

 % Coverage report from v8
-------------------|---------|----------|---------|---------|-------------------
File               | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s 
-------------------|---------|----------|---------|---------|-------------------
All files          |   98.54 |    95.68 |   98.94 |   98.78 |                   
 src               |   95.45 |       95 |   66.66 |      95 |                   
  app.ts           |   92.85 |        0 |      50 |   92.85 | 24                
 src/db            |   94.44 |       80 |     100 |     100 |                   
  database.ts      |    87.5 |       50 |     100 |     100 | 47                
 src/http          |   93.93 |    91.66 |     100 |    93.1 |                   
  ...middleware.ts |   83.33 |    83.33 |     100 |   83.33 | 17-18             
  validate.ts      |     100 |    83.33 |     100 |     100 | 6                 
 src/routes        |     100 |     90.9 |     100 |     100 |                   
  event.schemas.ts |     100 |     90.9 |     100 |     100 | 45                
-------------------|---------|----------|---------|---------|-------------------

=============================== Coverage summary ===============================
Statements   : 98.54% ( 270/274 )
Branches     : 95.68% ( 111/116 )
Functions    : 98.94% ( 94/95 )
Lines        : 98.78% ( 244/247 )
================================================================================
```

## Frontend

```

 RUN  v5.1.2 .
      Coverage enabled with v8

 ✓ tests/events.test.tsx > events dashboard > disables booking for sold out and started events 115ms
 ✓ tests/events.test.tsx > events dashboard > books the chosen number of tickets and refreshes the seats 106ms
 ✓ tests/events.test.tsx > events dashboard > will not submit 0 tickets when 10 are left 71ms
 ✓ tests/events.test.tsx > events dashboard > will not submit 11 tickets when 10 are left 59ms
 ✓ tests/events.test.tsx > events dashboard > will not submit 1.5 tickets when 10 are left 54ms
 ✓ tests/events.test.tsx > events dashboard > searches with only the filters that were filled in 91ms
 ✓ tests/events.test.tsx > events dashboard > keeps past events out of search results unless asked for 70ms
 ✓ tests/events.test.tsx > events dashboard > updates the open booking dialog when seats run out underneath it 93ms
 ✓ tests/events.test.tsx > events dashboard > does not leave old results under a failed search 66ms
 ✓ tests/admin.test.tsx > Manage events > adds an event with numbers and an ISO date 336ms
 ✓ tests/admin.test.tsx > Manage events > updates details without overwriting the seat count 78ms
 ✓ tests/admin.test.tsx > Manage events > shows the duplicate code error inside the form 36ms
 ✓ tests/admin.test.tsx > Manage events > adds seats 50ms
 ✓ tests/admin.test.tsx > Manage events > deletes only after confirmation 33ms
 ✓ tests/app.test.tsx > signing in > sends visitors without a session to the login form 84ms
 ✓ tests/app.test.tsx > signing in > logs in and shows upcoming events 131ms
 ✓ tests/app.test.tsx > signing in > shows the server message when registration fails 95ms
 ✓ tests/app.test.tsx > signing in > logs out when the server rejects the token 17ms
 ✓ tests/app.test.tsx > signing in > hides the admin area from normal users 14ms
 ✓ tests/bookings.test.tsx > My bookings > offers Cancel only on bookings that can still be cancelled 112ms
 ✓ tests/bookings.test.tsx > My bookings > cancels after confirmation 43ms
 ✓ tests/bookings.test.tsx > My bookings > invites the user to browse when there are no bookings 7ms

 Test Files  4 passed (4)
      Tests  22 passed (22)
   Start at  17:43:44
   Duration  4.58s (tests 45%, environment 34%, setup 11%, import 6%, worker 3%, transform 1%)

    Isolate  4 workers spawned · ~416ms startup each (spawn + environment, per file)
             at least ~1.25s faster with isolate: false — reuses workers across files instead of one per file

 % Coverage report from v8
-------------------|---------|----------|---------|---------|-------------------
File               | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s 
-------------------|---------|----------|---------|---------|-------------------
All files          |   94.14 |    92.56 |    93.1 |   96.22 |                   
 src/api           |   86.66 |    94.44 |      75 |   91.66 |                   
  client.ts        |   86.66 |    94.44 |      75 |   91.66 | 26                
 src/auth          |   89.47 |    83.33 |     100 |   94.44 |                   
  AuthContext.tsx  |   89.47 |    83.33 |     100 |   94.44 | 21                
 src/components    |   93.75 |    91.52 |   96.29 |   95.83 |                   
  ...ormDialog.tsx |     100 |    93.75 |     100 |     100 | 14                
  Header.tsx       |     100 |       75 |     100 |     100 | 22                
  Modal.tsx        |     100 |       50 |     100 |     100 | 10                
  ...chFilters.tsx |   79.16 |    66.66 |    87.5 |      85 | 61-63             
 src/lib           |   95.12 |    71.42 |   94.44 |     100 |                   
  format.ts        |     100 |       50 |     100 |     100 | 18                
  useNow.ts        |    87.5 |      100 |      80 |     100 |                   
  useResource.ts   |   94.73 |       75 |     100 |     100 | 17                
 src/pages         |   96.05 |    96.07 |      90 |   95.83 |                   
  AdminPage.tsx    |     100 |    86.66 |     100 |     100 | 45-57             
  AuthPage.tsx     |   93.75 |      100 |   66.66 |   93.33 | 58                
  BookingsPage.tsx |   92.85 |      100 |   83.33 |   92.85 | 78                
  EventsPage.tsx   |   95.45 |      100 |    87.5 |      95 | 63                
-------------------|---------|----------|---------|---------|-------------------

=============================== Coverage summary ===============================
Statements   : 94.14% ( 225/239 )
Branches     : 92.56% ( 137/148 )
Functions    : 93.1% ( 81/87 )
Lines        : 96.22% ( 204/212 )
================================================================================
```
