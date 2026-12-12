---
created: 2026-12-12
tags: [python, 표준라이브러리, 자료구조, collections]
publish: true
---

`deque`(Doubly Ended Queue)는 컨테이너의 양쪽 끝에서 `append`, `pop` 연산을 빠르게 수행할 수 있도록 최적화된 자료구조다. [[Python/표준 라이브러리/Collections/Collections.md|Collections]] 모듈에 포함되어 있다. [[Python/자료형/컬렉션/리스트/리스트.md|리스트]]는 오른쪽 끝에서의 추가·제거는 $O(1)$이지만 왼쪽 끝에서는 요소를 모두 옮겨야 해 $O(n)$이 걸리는 반면, `deque`는 양쪽 끝 모두에서 $O(1)$의 시간 복잡도를 제공한다. (출처: [Python 공식 문서 - collections.deque](https://docs.python.org/3/library/collections.html#collections.deque))

```python
from collections import deque

d = deque()
d.append(1)
print(d)
# 출력: deque([1])

d.appendleft(2)
print(d)
# 출력: deque([2, 1])

d.clear()  # deque 비우기

d.extend('1')
print(d)
# 출력: deque(['1'])

d.extendleft('234')
print(d)
# 출력: deque(['4', '3', '2', '1'])

print(d.count('1'))
# 출력: 1

print(d.pop())
# 출력: '1'

print(d)
# 출력: deque(['4', '3', '2'])

print(d.popleft())
# 출력: '4'

print(d)
# 출력: deque(['3', '2'])

d.extend('7896')
print(d)
# 출력: deque(['3', '2', '7', '8', '9', '6'])

d.remove('2')
print(d)
# 출력: deque(['3', '7', '8', '9', '6'])

d.reverse()
print(d)
# 출력: deque(['6', '9', '8', '7', '3'])

d.rotate(3)
print(d)
# 출력: deque(['8', '7', '3', '6', '9'])
```
