---
created: 2026-12-31
tags: [데이터베이스, sql, sql문장종류, dml, sqld]
publish: true
---

MERGE(병합)는 조건(ON)에 매칭되는지 여부에 따라 수정 또는 삽입으로 분기하여 처리하는 [[데이터베이스/SQL/SQL 문장 종류/DML/DML.md|DML]] 명령어다. 매칭되면 UPDATE를, 매칭되지 않으면 INSERT를 수행한다.

```sql
MERGE INTO 사원 T
USING 입력 S
ON (T.사번 = S.사번)
WHEN MATCHED THEN
    UPDATE SET T.급여 = S.급여
WHEN NOT MATCHED THEN
    INSERT (사번, 급여) VALUES (S.사번, S.급여);
```

Oracle에서 MERGE로 행을 삭제할 때는 독립된 `WHEN MATCHED THEN DELETE` 형태가 아니라, `WHEN MATCHED THEN UPDATE ... DELETE WHERE ...`처럼 UPDATE 절 뒤에 DELETE WHERE를 붙이는 형태로 작성한다. 이 삭제는 갱신한 대상 행 중 삭제 조건을 만족한 행에 적용된다.

```sql
MERGE INTO 사원 T
USING 입력 S
ON (T.사번 = S.사번)
WHEN MATCHED THEN
    UPDATE SET T.급여 = S.급여
    DELETE WHERE T.퇴사여부 = 'Y';  -- 갱신된 행 중 퇴사자만 삭제
```
