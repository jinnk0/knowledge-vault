---
created: 2026-12-31
tags: [데이터베이스, sql, 조인, ansijoin, sqld]
publish: true
---

CROSS JOIN은 조건 없이 두 테이블의 모든 행 조합을 만드는 [[데이터베이스/SQL/조인/ANSI JOIN/ANSI JOIN.md|ANSI JOIN]]이다. 관계 대수의 PRODUCT(곱집합)를 SQL로 구현한 것이다.

CROSS JOIN은 테이블 간 JOIN 조건이 없는 경우 생길 수 있는 모든 데이터의 조합을 말한다. 결과는 양쪽 집합의 M\*N 건의 데이터 조합이 발생한다. 관계 대수의 [[데이터베이스/SQL/관계 대수/일반 집합 연산자.md|일반 집합 연산자]] 중 PRODUCT 연산을 구현한 것이다.

```sql
SELECT 사원.이름, 부서.부서명
FROM 사원 CROSS JOIN 부서;
-- 결과: 사원 3건 × 부서 3건 = 9건
```
