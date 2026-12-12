---
created: 2026-12-12
tags: [python, 함수형프로그래밍, 함수]
publish: true
---

`reduce(func, iterable[, initial])`는 인자 2개를 받는 함수를 반복 가능한 객체의 요소에 누적적으로 적용하며, 초기값을 선택적으로 지정할 수 있다. [[Python/함수/함수형 프로그래밍/함수형 프로그래밍.md|함수형 프로그래밍]]의 도구 중 하나다. 내장 함수가 아니라 `functools` 모듈에서 불러와야 한다.

예를 들어 리스트 `[1, 2, 3]`의 합은 다음과 같이 구한다.

```python
from functools import reduce
print(reduce(lambda x, y: x + y, [1, 2, 3]))
# 6 출력
```

초기값을 지정하면 그 값을 시작점으로 두고 줄여나간다. 리스트의 맨 앞에 초기값을 추가하는 것과 같다.

```python
from functools import reduce
print(reduce(lambda x, y: x + y, [1, 2, 3], -3))
# 3 출력

from math import gcd
print(reduce(gcd, [2, 4, 8], 3))
# 1 출력
```
