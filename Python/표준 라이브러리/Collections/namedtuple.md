---
created: 2026-12-12
tags: [python, 표준라이브러리, 자료구조, collections]
publish: true
---

`namedtuple`은 만들기 쉬운 경량 객체 타입으로, [[Python/자료형/컬렉션/튜플.md|튜플]]을 정수 인덱스 대신 이름으로 멤버에 접근할 수 있는 컨테이너로 바꿔준다. [[Python/표준 라이브러리/Collections/Collections.md|Collections]] 모듈에 포함되어 있다.

```python
from collections import namedtuple

Point = namedtuple('Point', 'x,y')
pt1 = Point(1, 2)
pt2 = Point(3, 4)

dot_product = (pt1.x * pt2.x) + (pt1.y * pt2.y)
print(dot_product)
# 출력: 11
```
