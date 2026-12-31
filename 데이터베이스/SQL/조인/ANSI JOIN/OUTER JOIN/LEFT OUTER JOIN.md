---
created: 2026-12-31
tags: [데이터베이스, sql, 조인, ansijoin, outerjoin, sqld]
publish: true
---

LEFT OUTER JOIN은 먼저 표기된 좌측 테이블을 기준으로 삼는 [[데이터베이스/SQL/조인/ANSI JOIN/OUTER JOIN/OUTER JOIN.md|OUTER JOIN]]이다. 조인 수행 시 먼저 표기된 좌측 테이블에 해당하는 데이터를 먼저 읽은 후, 나중 표기된 우측 테이블에서 JOIN 대상 데이터를 읽어 온다. 즉 Table A와 B가 있을 때 A가 기준이 된다. A와 B를 비교해서 B의 JOIN 컬럼에 같은 값이 있으면 그 데이터를 가져오고, 같은 값이 없으면 B 테이블에서 가져오는 컬럼들을 [[데이터베이스/NULL.md|NULL]] 값으로 채운다.
