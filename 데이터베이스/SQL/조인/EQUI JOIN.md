---
created: 2026-12-12
tags: [데이터베이스, sql, sqld, 조인]
publish: true
---

EQUI JOIN은 조인에 관여하는 테이블 간의 컬럼 값들이 정확하게 일치하는 경우에 사용하는 방법이다. [[데이터베이스/SQL/조인/조인.md|조인]]의 한 종류다. `=` 연산자에 의해서만 수행되며, 그 밖의 비교 연산자를 사용하는 조인은 모두 NON EQUI JOIN이다.

EQUI JOIN은 조인 조건을 어디에 쓰느냐에 따라 두 가지 방식으로 작성할 수 있다.

```sql
-- WHERE 절에 JOIN 조건을 넣는다
SELECT 테이블1.컬럼명, 테이블2.컬럼명
FROM 테이블1, 테이블2
WHERE 테이블1.컬럼명 = 테이블2.컬럼명;

-- ANSI/ISO SQL 표준: ON 절에 JOIN 조건을 넣는다
SELECT 테이블1.컬럼명, 테이블2.컬럼명
FROM 테이블1 INNER JOIN 테이블2
ON 테이블1.컬럼명1 = 테이블2.컬럼명2;
```
