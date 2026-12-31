---
created: 2026-12-31
tags: [데이터베이스, sql, case표현식, sqld]
publish: true
---

검색 CASE문은 `CASE WHEN 조건` 형태로 WHEN 뒤에 조건식을 자유롭게 쓰는 [[데이터베이스/SQL/CASE 표현식/CASE 표현식.md|CASE 표현식]]이다. 같은지 여부뿐 아니라 범위 비교나 여러 컬럼을 엮은 조건도 표현할 수 있다.

```sql
SELECT 이름,
       CASE
           WHEN 급여 >= 5000 THEN '고액'
           WHEN 급여 >= 3000 THEN '중간'
           ELSE '일반'
       END AS 급여구분
FROM 사원;
```
