---
created: 2026-12-31
tags: [데이터베이스, sql, sql문장종류, dml, sqld]
publish: true
---

UPDATE는 테이블에 있는 행의 값을 수정하는 [[데이터베이스/SQL/SQL 문장 종류/DML/DML.md|DML]] 명령어다.

```sql
UPDATE 사원 SET 부서 = '기획' WHERE 사번 = 101;
```

UPDATE나 DELETE에서 [[데이터베이스/SQL/SELECT/WHERE 절.md|WHERE 절]]을 누락하면 테이블의 모든 행에 적용된다.

```sql
-- WHERE가 없으므로 모든 사원의 급여가 0이 된다
UPDATE 사원 SET 급여 = 0;
```
