---
created: 2026-12-12
tags: [python, 표준라이브러리, 자료구조, collections]
publish: true
---

`ChainMap`은 여러 딕셔너리를 하나의 단위로 묶어서 다룰 수 있게 해주는 컨테이너다. [[Python/표준 라이브러리/Collections/Collections.md|Collections]] 모듈에 포함되어 있다.

```python
from collections import ChainMap

d1 = {'a': 1, 'b': 2}
d2 = {'c': 3, 'd': 4}
d3 = {'e': 5, 'f': 6}

c = ChainMap(d1, d2, d3)

print(c)
# 출력: ChainMap({'a': 1, 'b': 2},
#        {'c': 3, 'd': 4}, {'e': 5, 'f': 6})

# 키 이름을 사용하여 값에 접근
print(c['a'])
# 출력: 1

# values() 메서드를 사용하여 값들에 접근
print(c.values())
# 출력: ValuesView(ChainMap({'a': 1, 'b': 2},
#        {'c': 3, 'd': 4}, {'e': 5, 'f': 6}))

# keys() 메서드를 사용하여 키들에 접근
print(c.keys())
# 출력: KeysView(ChainMap({'a': 1, 'b': 2},
#        {'c': 3, 'd': 4}, {'e': 5, 'f': 6}))
```
