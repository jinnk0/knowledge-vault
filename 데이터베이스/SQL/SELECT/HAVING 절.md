---
created: 2026-12-31
tags: [데이터베이스, sql, select, sqld]
publish: true
---

HAVING 절은 [[데이터베이스/SQL/SELECT/GROUP BY 절.md|GROUP BY 절]]로 묶인 소그룹에 조건을 거는 절로, 소그룹별 [[데이터베이스/SQL/SQL 함수/집계 함수.md|집계]] 결과 중 조건을 만족하는 내용만 출력한다.

## WHERE 절과의 차이

[[데이터베이스/SQL/SELECT/WHERE 절.md|WHERE 절]]과 HAVING 절은 둘 다 조건을 거는 절이지만, 조건이 적용되는 시점과 대상이 다르다.

| 구분 | WHERE 절 | HAVING 절 |
|---|---|---|
| 적용 시점 | 전체 데이터를 그룹으로 나누기 전 | GROUP BY 절로 소그룹을 만든 후 |
| 조건 대상 | 개별 행 | GROUP BY 절의 기준 항목이나 소그룹의 집계 함수 |
| 집계 함수 | 사용할 수 없다 | 사용할 수 있다 |
| 위치 | FROM 절 다음 | 일반적으로 GROUP BY 절 뒤 |

WHERE 절은 전체 데이터를 그룹으로 나누기 전에 행들을 미리 제거한다. 집계 함수는 WHERE 절에 올 수 없는데, 집계 함수를 사용할 수 있는 GROUP BY 절보다 WHERE 절이 먼저 수행되기 때문이다.

반면 HAVING 절은 GROUP BY 절에 의해 소그룹별로 만들어진 집계 데이터 중, 제한 조건을 만족하는 내용만 출력한다.

```sql
SELECT 부서번호, AVG(급여) AS 평균급여
FROM 사원
WHERE 입사일 >= DATE '2020-01-01'  -- 그룹으로 나누기 전에 행을 거른다
GROUP BY 부서번호                   -- 여기서는 평균급여라는 ALIAS를 쓸 수 없다
HAVING AVG(급여) >= 3000;           -- 소그룹의 집계 결과에 조건을 건다
```
