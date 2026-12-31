---
created: 2026-12-31
tags: [데이터베이스, sql, sql문장종류, dml, sqld]
publish: true
---

INSERT는 테이블에 새 행을 삽입하는 [[데이터베이스/SQL/SQL 문장 종류/DML/DML.md|DML]] 명령어다. INSERT는 VALUES로 값을 직접 넣는 방식 외에, `INSERT INTO ... SELECT ...` 구문으로 다른 테이블의 조회 결과를 넣을 수도 있다.

```sql
INSERT INTO 퇴사자 (사번, 이름)
SELECT 사번, 이름 FROM 사원 WHERE 퇴사일 IS NOT NULL;
```

컬럼 목록을 생략할 경우에는 테이블 정의 순서에 맞춰 모든 대상 컬럼의 값을 제공해야 한다.
