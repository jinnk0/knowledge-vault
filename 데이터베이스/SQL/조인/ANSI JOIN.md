---
created: 2026-12-12
tags: [데이터베이스, sql, sqld, 조인]
publish: true
---

ANSI JOIN은 ANSI/ISO SQL에서 FROM 절에 표시하는 [[데이터베이스/SQL/조인/조인.md|조인]]의 형태로, 다음과 같다.

- INNER JOIN
- NATURAL JOIN
- USING 조건절
- ON 조건절
- CROSS JOIN
- OUTER JOIN (LEFT, RIGHT, FULL)

아래 설명에서는 다음 두 테이블을 예로 든다. 사원 박은 부서번호가 NULL이고, 부서 30(인사)에는 소속 사원이 없다.

| 사원.이름 | 사원.부서번호 |
|---|---|
| 김 | 10 |
| 이 | 20 |
| 박 | NULL |

| 부서.부서번호 | 부서.부서명 |
|---|---|
| 10 | 영업 |
| 20 | 개발 |
| 30 | 인사 |

## INNER JOIN

INNER JOIN은 OUTER(외부) JOIN과 대비하여 내부 JOIN이라고 하며, JOIN 조건에서 동일한 값이 있는 행만 반환한다. 양쪽 테이블 모두에 해당 값이 존재해야만 반환된다.

```sql
SELECT 사원.이름, 부서.부서명
FROM 사원 INNER JOIN 부서
ON 사원.부서번호 = 부서.부서번호;
-- 결과: (김, 영업), (이, 개발) → 2건
```

## CROSS JOIN

CROSS JOIN은 테이블 간 JOIN 조건이 없는 경우 생길 수 있는 모든 데이터의 조합을 말한다. 결과는 양쪽 집합의 M\*N 건의 데이터 조합이 발생한다. 관계 대수의 [[데이터베이스/SQL/관계 대수/일반 집합 연산자.md|일반 집합 연산자]] 중 PRODUCT 연산을 구현한 것이다.

```sql
SELECT 사원.이름, 부서.부서명
FROM 사원 CROSS JOIN 부서;
-- 결과: 사원 3건 × 부서 3건 = 9건
```

## OUTER JOIN

OUTER JOIN은 JOIN 조건에 맞는 값이 없는 행도 결과에 포함하며, 어느 테이블을 기준으로 삼느냐에 따라 LEFT, RIGHT, FULL로 나뉜다.

- **LEFT OUTER JOIN**: 조인 수행 시 먼저 표기된 좌측 테이블에 해당하는 데이터를 먼저 읽은 후, 나중 표기된 우측 테이블에서 JOIN 대상 데이터를 읽어 온다. 즉 Table A와 B가 있을 때 A가 기준이 된다. A와 B를 비교해서 B의 JOIN 컬럼에 같은 값이 있으면 그 데이터를 가져오고, 같은 값이 없으면 B 테이블에서 가져오는 컬럼들을 [[데이터베이스/NULL.md|NULL]] 값으로 채운다.
- **RIGHT OUTER JOIN**: LEFT OUTER JOIN과 반대로, 나중에 표기된 우측 테이블이 기준이 된다.
- **FULL OUTER JOIN**: 조인 수행 시 좌측, 우측 테이블의 모든 데이터를 읽어 JOIN하여 결과를 생성한다. 즉 A와 B가 모두 기준이 되며, LEFT OUTER JOIN과 RIGHT OUTER JOIN의 결과를 합집합으로 처리한 결과와 동일하다.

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
