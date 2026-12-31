---
created: 2026-12-12
tags: [python, 표준라이브러리, 자료구조, collections]
publish: true
---

`defaultdict`는 아직 설정되지 않은 키에 접근하면 `default_factory`로 지정한 타입의 기본값을 자동으로 채워 주는 딕셔너리 타입으로, [[Python/표준 라이브러리/Collections/Collections.md|Collections]] 모듈이 제공한다.

일반 [[Python/자료형/컬렉션/딕셔너리.md|딕셔너리]]는 존재하지 않는 키에 접근하면 예외가 발생하므로, 키가 있는지 먼저 확인하고 없으면 원하는 값으로 설정해줘야 한다. `defaultdict`는 아직 설정되지 않은 키에 접근할 때 `default_factory`로 지정한 타입의 기본값을 자동으로 채워준다는 점이 다르다.

```python
from collections import defaultdict

# int를 default_factory로 전달하면 기본값이 0인 defaultdict가 생성된다.
d = defaultdict(int)

my_list = [1, 2, 3, 2, 4, 2, 4, 1, 2]

# 개수를 세기 위해 리스트 순회
for i in my_list:
    # 기본값이 0이므로 키를 먼저 생성할 필요가 없다.
    d[i] += 1

print(d)
# 출력: defaultdict(<class 'int'>, {1: 2, 2: 3, 3: 1, 4: 2})
```
