---
created: 2026-12-31
tags: [데이터베이스, sql, 조인, ansijoin, sqld]
publish: true
---

INNER JOIN은 양쪽 테이블에서 JOIN 조건에 맞는 행만 결합하는 [[데이터베이스/SQL/조인/ANSI JOIN/ANSI JOIN.md|ANSI JOIN]]이다. 아래 예시는 사원과 부서 테이블에서 부서번호가 같은 행만 남긴다.

INNER JOIN은 OUTER(외부) JOIN과 대비하여 내부 JOIN이라고 하며, JOIN 조건에서 동일한 값이 있는 행만 반환한다. 양쪽 테이블 모두에 해당 값이 존재해야만 반환된다.

```sql
SELECT 사원.이름, 부서.부서명
FROM 사원 INNER JOIN 부서
ON 사원.부서번호 = 부서.부서번호;
-- 결과: (김, 영업), (이, 개발) → 2건
```
