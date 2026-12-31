---
created: 2026-12-12
tags: [데이터베이스, sql, sqld, 조인]
publish: true
---

ANSI JOIN은 ANSI/ISO SQL에서 FROM 절에 표시하는 [[데이터베이스/SQL/조인/조인.md|조인]]의 형태로, 다음과 같다.

- [[데이터베이스/SQL/조인/ANSI JOIN/INNER JOIN.md|INNER JOIN]]
- NATURAL JOIN
- USING 조건절
- ON 조건절
- [[데이터베이스/SQL/조인/ANSI JOIN/CROSS JOIN.md|CROSS JOIN]]
- [[데이터베이스/SQL/조인/ANSI JOIN/OUTER JOIN/OUTER JOIN.md|OUTER JOIN]] (LEFT, RIGHT, FULL)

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

