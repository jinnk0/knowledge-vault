---
created: 2026-11-12
tags: [데이터베이스, sql, sqld]
publish: true
---

CASE 표현식은 [[데이터베이스/SQL/SQL.md|SQL]]에서 조건에 따라 서로 다른 값을 반환하는 표현식으로, 흔히 CASE문이라고도 부른다. 비교 방식에 따라 단순 CASE문과 검색 CASE문으로 나뉘고, Oracle에는 단순 CASE와 같은 일을 하는 DECODE 함수도 있다.

| 구분 | 비교 방식 | 사용 가능한 DBMS |
|---|---|---|
| [[데이터베이스/SQL/CASE 표현식/단순 CASE문.md\|단순 CASE문]] | 한 컬럼이 특정 값과 같은지(`=`)만 비교 | 표준 SQL |
| [[데이터베이스/SQL/CASE 표현식/검색 CASE문.md\|검색 CASE문]] | WHEN 뒤에 조건식을 자유롭게 사용 | 표준 SQL |
| [[데이터베이스/SQL/CASE 표현식/DECODE 함수.md\|DECODE 함수]] | 단순 CASE와 같은 비교를 함수 형태로 수행 | Oracle 전용 |

조건에 맞는 값이 없을 때 CASE문은 ELSE의 값을, DECODE는 기본값을 반환한다. ELSE나 기본값을 생략했다면 NULL을 반환한다. (출처: Oracle SQL Language Reference)

