---
created: 2026-12-31
tags: [데이터베이스, sql, 계층형질의, connectby, sqld]
publish: true
---

PRIOR는 [[데이터베이스/SQL/계층형 질의/CONNECT BY/CONNECT BY.md|CONNECT BY]] 절에 사용되어 현재 읽은 컬럼을 지정하는 키워드다. PRIOR를 어느 쪽에 붙이느냐에 따라 전개 방향이 달라진다.

| 형태 | 전개 방향 | 이름 |
|---|---|---|
| `PRIOR 자식 = 부모` | 부모 데이터 → 자식 데이터 | 순방향 전개 |
| `PRIOR 부모 = 자식` | 자식 데이터 → 부모 데이터 | 역방향 전개 |

위 사원 테이블에서는 사원번호가 자식 쪽, 관리자번호가 부모 쪽 컬럼이다. 그래서 `CONNECT BY PRIOR 사원번호 = 관리자번호`는 방금 읽은 행의 사원번호를 관리자번호로 가진 행, 즉 부하 직원을 찾아 내려가는 순방향 전개다.

```sql
-- 역방향 전개: 최에서 출발해 관리자 방향으로 올라간다 (최 → 이 → 김)
SELECT 사원번호, 이름
FROM 사원
START WITH 이름 = '최'
CONNECT BY PRIOR 관리자번호 = 사원번호;
```

PRIOR 키워드는 CONNECT BY 절뿐만 아니라 SELECT 절, WHERE 절에서도 사용할 수 있다.
