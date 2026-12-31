---
created: 2026-11-13
tags: [데이터베이스, sql, sqld, sql문장종류]
publish: true
---

DML(Data Manipulation Language, 데이터 조작어)은 테이블 안의 데이터를 조작하는 [[데이터베이스/SQL/SQL.md|SQL]] 명령어다. 데이터를 조회하는 [[데이터베이스/SQL/SELECT/SELECT.md|SELECT]]도 DML에 속하며, 이 노트에서는 데이터를 변경하는 INSERT, UPDATE, DELETE, MERGE를 다룬다.

## 기본형

| 명령 | 하는 일 | 기본형 |
|---|---|---|
| [[데이터베이스/SQL/SQL 문장 종류/DML/INSERT.md\|INSERT]] | 새 행을 삽입한다 | `INSERT INTO 사원 (사번, 이름) VALUES (101, '홍길동');` |
| [[데이터베이스/SQL/SQL 문장 종류/DML/UPDATE.md\|UPDATE]] | 행의 값을 수정한다 | `UPDATE 사원 SET 부서 = '기획' WHERE 사번 = 101;` |
| [[데이터베이스/SQL/SQL 문장 종류/DML/DELETE.md\|DELETE]] | 행을 삭제한다 | `DELETE FROM 사원 WHERE 부서 = '영업';` |
| [[데이터베이스/SQL/SQL 문장 종류/DML/MERGE.md\|MERGE]] | 조건에 따라 수정 또는 삽입한다 | `MERGE INTO 대상 USING 원본 ON (조건) WHEN MATCHED THEN UPDATE ... WHEN NOT MATCHED THEN INSERT ...` |

## DELETE, TRUNCATE, DROP 비교

세 명령은 모두 데이터를 지우지만, 분류와 대상, 롤백 가능 여부가 다르다.

| 구분 | DELETE | TRUNCATE | DROP |
|---|---|---|---|
| 분류 | DML | DDL | DDL |
| 대상 | 조건에 맞는 행 (WHERE가 없으면 전체 행) | 전체 행 | 테이블 자체 |
| Oracle에서 롤백 | 커밋 전 가능 | 불가 | 불가 |

세 명령 중 DELETE만 DML이므로, Oracle에서는 커밋(COMMIT) 전에 롤백(ROLLBACK)할 수 있다. TRUNCATE와 DROP은 [[데이터베이스/SQL/SQL 문장 종류/DDL/DDL.md|DDL]]이어서 실행하면 암시적 커밋(Implicit Commit)이 발생하므로 롤백할 수 없다.

> 클라이언트가 자동 커밋(Auto-commit)으로 설정된 상태라면, DML인 DELETE도 실행 즉시 커밋되므로 되돌릴 수 없다.
