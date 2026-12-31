---
created: 2026-12-31
tags: [데이터베이스, sql, 조인, ansijoin, sqld]
publish: true
---

OUTER JOIN은 JOIN 조건에 맞는 값이 없는 행도 결과에 포함하는 [[데이터베이스/SQL/조인/ANSI JOIN/ANSI JOIN.md|ANSI JOIN]]으로, 어느 테이블을 기준으로 삼느냐에 따라 LEFT, RIGHT, FULL로 나뉜다.

- **[[데이터베이스/SQL/조인/ANSI JOIN/OUTER JOIN/LEFT OUTER JOIN.md|LEFT OUTER JOIN]]**: 조인 수행 시 먼저 표기된 좌측 테이블에 해당하는 데이터를 먼저 읽은 후, 나중 표기된 우측 테이블에서 JOIN 대상 데이터를 읽어 온다.
- **[[데이터베이스/SQL/조인/ANSI JOIN/OUTER JOIN/RIGHT OUTER JOIN.md|RIGHT OUTER JOIN]]**: LEFT OUTER JOIN과 반대로, 나중에 표기된 우측 테이블이 기준이 된다.
- **[[데이터베이스/SQL/조인/ANSI JOIN/OUTER JOIN/FULL OUTER JOIN.md|FULL OUTER JOIN]]**: 조인 수행 시 좌측, 우측 테이블의 모든 데이터를 읽어 JOIN하여 결과를 생성한다.

```sql
SELECT 사원.이름, 부서.부서명
FROM 사원 LEFT OUTER JOIN 부서
ON 사원.부서번호 = 부서.부서번호;
-- 결과: (김, 영업), (이, 개발), (박, NULL) → 3건

SELECT 사원.이름, 부서.부서명
FROM 사원 FULL OUTER JOIN 부서
ON 사원.부서번호 = 부서.부서번호;
-- 결과: (김, 영업), (이, 개발), (박, NULL), (NULL, 인사) → 4건
```

예시 테이블에 각 조인을 적용한 결과 건수를 비교하면 다음과 같다.

| 조인 | 결과 건수 | 이유 |
|---|---|---|
| INNER JOIN | 2 | 양쪽에 같은 부서번호가 있는 김, 이만 남는다 |
| LEFT OUTER JOIN | 3 | 사원은 모두 남고, 박의 부서명은 NULL로 채워진다 |
| FULL OUTER JOIN | 4 | LEFT 결과에 사원이 없는 부서 인사까지 더해진다 |
| CROSS JOIN | 9 | 조건 없이 3 × 3의 모든 조합이 만들어진다 |
