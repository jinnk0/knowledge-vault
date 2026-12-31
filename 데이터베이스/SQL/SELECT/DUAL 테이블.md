---
created: 2026-12-31
tags: [데이터베이스, sql, select, sqld]
publish: true
---

DUAL 테이블은 [[데이터베이스/SQL/SELECT/SELECT.md|SELECT]] ~ FROM ~ 의 형식을 갖추기 위한 Oracle의 DUMMY 테이블이다. 특정 테이블의 데이터가 아니라 [[데이터베이스/SQL/SQL 함수/단일행 함수/단일행 함수.md|단일행 함수]]의 결과나 상수 값만 보고 싶을 때도 FROM 절이 필요하므로, 이 테이블을 빌려 쓴다.

- 사용자 SYS가 소유하며, 모든 사용자가 액세스할 수 있다.
- DUMMY라는 문자열 유형의 컬럼에 'X'라는 값이 들어 있는 행을 1건 포함하고 있다.

```sql
SELECT SYSDATE FROM DUAL;  -- 행이 1건뿐이므로 결과도 1건 출력된다
```
