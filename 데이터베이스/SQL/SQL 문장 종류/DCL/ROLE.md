---
created: 2026-12-31
tags: [데이터베이스, sql, sql문장종류, dcl, sqld]
publish: true
---

ROLE은 여러 권한을 묶는 객체로, [[데이터베이스/SQL/SQL 문장 종류/DCL/DCL.md|DCL]]의 GRANT·REVOKE로 사용자에게 부여하고 회수한다. 사용자마다 권한을 하나씩 주는 대신, 권한을 ROLE에 모아 두고 ROLE을 사용자에게 부여해 권한 관리를 단순화한다.

ROLE을 만들고 없애는 것과, ROLE에 권한을 넣고 배정하는 것은 서로 다른 명령으로 한다.

- **생성과 삭제**: ROLE 자체는 `CREATE ROLE`로 만들고 `DROP ROLE`로 삭제한다.
- **권한 배정**: ROLE에 권한을 넣거나, 사용자 또는 다른 ROLE에 ROLE을 부여·회수할 때는 GRANT·REVOKE를 사용한다.

```sql
CREATE ROLE clerk_role;
GRANT SELECT, INSERT ON 사원 TO clerk_role;  -- ROLE에 권한을 넣는다
GRANT clerk_role TO user1;                   -- 사용자에게 ROLE을 부여한다
REVOKE clerk_role FROM user1;                -- 사용자에게서 ROLE을 회수한다
DROP ROLE clerk_role;
```
