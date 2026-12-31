---
created: 2026-12-31
tags: [데이터베이스, sql, case표현식, sqld]
publish: true
---

DECODE 함수는 [[데이터베이스/SQL/CASE 표현식/단순 CASE문.md|단순 CASE문]]과 같은 일을 함수 형태로 수행하는 Oracle 전용 함수로, [[데이터베이스/SQL/CASE 표현식/CASE 표현식.md|CASE 표현식]]과 같은 용도로 쓴다. `DECODE(컬럼, 값, 결과, 기본값)` 형태로 쓰며, 컬럼이 값과 같으면 결과를, 다르면 기본값을 반환한다. 값과 결과의 쌍은 여러 번 이어서 쓸 수 있다. (출처: Oracle SQL Language Reference)

```sql
-- 위의 단순 CASE문 예시와 같은 결과
SELECT 이름,
       DECODE(부서번호, 10, '영업', 20, '개발', '기타') AS 부서명
FROM 사원;
```

> DECODE는 NULL과 NULL을 같은 값으로 보지만, CASE문은 NULL끼리의 비교를 같다고 보지 않는다. 그래서 `DECODE(보너스, NULL, '없음', '있음')`은 보너스가 NULL일 때 '없음'을 반환하지만, 단순 CASE문의 `WHEN NULL`은 일치하지 않는다. (출처: Oracle SQL Language Reference)

NULL 값을 다른 값으로 바꾸는 NVL, COALESCE 같은 함수는 [[데이터베이스/SQL/SQL 함수/단일행 함수/단일행 함수.md|단일행 함수]]에서 다룬다.
