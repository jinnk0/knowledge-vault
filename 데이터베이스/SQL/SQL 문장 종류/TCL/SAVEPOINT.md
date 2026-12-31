---
created: 2026-12-31
tags: [데이터베이스, sql, sql문장종류, tcl, sqld]
publish: true
---

SAVEPOINT는 트랜잭션 중간에 저장점을 표시하는 [[데이터베이스/SQL/SQL 문장 종류/TCL/TCL.md|TCL]] 명령어로, `ROLLBACK TO SAVEPOINT 이름`으로 그 지점까지만 되돌리는 부분 롤백을 가능하게 한다. 저장점 자체는 아무것도 확정하지 않으며, 저장점 이후의 변경만 나중에 되돌릴 수 있다.

단, COMMIT을 하는 순간 그 이전의 SAVEPOINT는 모두 사라진다. 다음 흐름을 따라가 보자.

```sql
INSERT INTO TBL VALUES (1);

SAVEPOINT SP1;                  -- 저장점

INSERT INTO TBL VALUES (2);

ROLLBACK TO SAVEPOINT SP1;      -- (2)만 취소, (1)은 남는다 → 부분 롤백

COMMIT;                         -- (1)이 확정되고 SP1은 소멸한다

ROLLBACK TO SAVEPOINT SP1;      -- 오류: COMMIT 뒤라 SP1이 없다
```

`ROLLBACK TO SP1` 후에는 행 (1)만 남고, 이어지는 COMMIT으로 (1)이 확정되면서 SP1은 소멸한다. 롤백 방식에 따른 결과는 다음과 같다.

| 상황 | 결과 |
|---|---|
| `ROLLBACK TO SAVEPOINT 이름` | 그 저장점 이후의 변경만 취소한다 (이전 변경은 유지) |
| `ROLLBACK` (이름 없음) | 마지막 COMMIT 이후의 변경을 전체 취소한다 |
| COMMIT 이후 같은 이름으로 롤백 | 오류가 난다 (저장점이 이미 소멸) |

> "COMMIT 후에도 이전 SAVEPOINT로 롤백할 수 있다"고 보면 틀린다. COMMIT은 저장점을 지운다.
