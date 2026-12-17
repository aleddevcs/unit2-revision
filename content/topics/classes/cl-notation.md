---
id: cl-notation
title: "Class diagram symbols"
section: A
type: choice
skill: classes
stage: learn
marks: 5
items:
  - id: plus
    ask: "In a class diagram, what does + mean?"
    options: [Public, Private, Protected]
    answer: Public
  - id: minus
    ask: "What does - mean?"
    options: [Private, Public, Protected]
    answer: Private
  - id: hash
    ask: "What does # mean?"
    options: [Protected, Private, Public]
    answer: Protected
    explain: "Protected: the class and its subclasses can use it, but nothing else."
  - id: inherits
    ask: "A subclass gets…"
    options:
      - All the attributes and methods of its superclass, plus its own
      - Only the methods of its superclass
      - Nothing from its superclass unless they're copied in
    answer: All the attributes and methods of its superclass, plus its own
  - id: format
    ask: Which is written the way a class diagram shows an attribute?
    options:
      - "- price : Real"
      - "price = Real"
      - "Real price()"
    answer: "- price : Real"
    explain: "Visibility, name, a colon, then the data type."
---
A **class** is a template for objects. A class diagram shows it as a box in three parts: the **name**, the **attributes** (data), then the **methods** (what it can do).

```text
┌──────────────────────────────┐
│ Account                      │
├──────────────────────────────┤
│ - balance : Real             │
│ # accountNumber : String     │
├──────────────────────────────┤
│ + getBalance() : Real        │
│ + deposit(amount : Real)     │
└──────────────────────────────┘
```

The symbol in front is the **visibility**:

| Symbol | Name | Who can use it |
| --- | --- | --- |
| `+` | public | any code |
| `-` | private | only this class's own methods |
| `#` | protected | this class and its subclasses |

Attributes are written `name : type`. Methods are written `name(parameters) : return type`. A method that returns nothing has no return type.

**Inheritance:** a **subclass** (child) gets everything from its **superclass** (parent) and adds its own attributes and methods. The arrow, with a hollow triangle head, points **from the subclass to the superclass**.
