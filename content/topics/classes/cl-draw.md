---
id: cl-draw
title: "Exam-style: draw a class diagram"
section: A
type: written
skill: classes
stage: independent
marks: 7
format: text
---
A leisure centre has two kinds of member.

- Every member has a member ID and a name. The system must be able to get a member's name, and record a visit.
- **Junior** members (under 16) also need a parent's phone number, which the system must be able to get.
- **Senior** members (over 65) get a discount percentage, which the system must be able to change.

Draw a class diagram for the members. Show the superclass and subclasses, each class's attributes and methods with their visibility and data types, and the inheritance.

In Word you'd draw boxes and arrows. Here, write each class as text, like this:

```text
ClassName (inherits from OtherClass)
  - attribute : Type
  + method(parameter : Type) : ReturnType
```
