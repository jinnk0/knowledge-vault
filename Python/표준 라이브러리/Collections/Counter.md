---
created: 2026-12-12
tags: [python, 표준라이브러리, 자료구조, collections]
publish: true
---

`Counter`는 요소를 딕셔너리의 키로, 그 요소의 개수를 값으로 저장하는 컨테이너다. [[Python/표준 라이브러리/Collections/Collections.md|Collections]] 모듈에 포함되어 있다.

```python
from collections import Counter

my_list = [1, 1, 2, 3, 4, 5, 3, 2, 3, 4, 2, 1, 2, 3]

print(Counter(my_list))
# 출력: Counter({2: 4, 3: 4, 1: 3, 4: 2, 5: 1})

print(Counter(my_list).items())
# 출력: [(1, 3), (2, 4), (3, 4), (4, 2), (5, 1)]

print(Counter(my_list).keys())
# 출력: [1, 2, 3, 4, 5]

print(Counter(my_list).values())
# 출력: [3, 4, 4, 2, 1]
```
