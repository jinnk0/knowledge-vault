---
created: 2026-12-31
tags: [데이터베이스, sql, case표현식, sqld]
publish: true
---

단순 CASE문은 CASE 뒤에 비교할 컬럼을 하나 두고, 그 컬럼이 WHEN 뒤의 값과 같은지(`=`)만 비교하는 [[데이터베이스/SQL/CASE 표현식/CASE 표현식.md|CASE 표현식]]이다.

```sql
SELECT 이름,
       CASE 부서번호
           WHEN 10 THEN '영업'
           WHEN 20 THEN '개발'
           ELSE '기타'
       END AS 부서명
FROM 사원;
```
