---
created: 2026-11-10
tags: [데이터베이스, sql, select, sqld]
publish: true
---

GROUP BY 절은 [[데이터베이스/SQL/SELECT/SELECT.md|SELECT]] 문에서 행들을 소그룹으로 묶는 절이고, HAVING 절은 그렇게 묶인 소그룹에 조건을 거는 절이다. ([[데이터베이스/SQL/SELECT/HAVING 절.md|HAVING 절]])

## 문법

```sql
SELECT [DISTINCT] 컬럼명 [ALIAS명]
FROM 테이블명
[WHERE 조건식]
[GROUP BY 컬럼이나 표현식]
[HAVING 그룹조건식];
```

## GROUP BY 절

GROUP BY 절을 통해 소그룹별 기준을 정한 후, SELECT 절에 [[데이터베이스/SQL/SQL 함수/집계 함수.md|집계 함수]]를 사용한다. 이때 집계 함수의 통계 정보는 [[데이터베이스/NULL.md|NULL]] 값을 가진 행을 제외하고 계산한다.

GROUP BY 절에서는 SELECT 절과 달리 ALIAS명을 사용할 수 없다.

소그룹에 조건을 거는 방법은 [[데이터베이스/SQL/SELECT/HAVING 절.md|HAVING 절]]에서 다룬다.

