---
id: cl-read
title: "Reading a class diagram"
section: A
type: choice
skill: classes
stage: guided
marks: 6
hints:
  - "A Van gets everything from Vehicle, plus its own parts. It doesn't get anything from Car."
items:
  - id: superclass
    ask: Which class is the superclass?
    options: [Vehicle, Car, Van]
    answer: Vehicle
  - id: van-methods
    ask: Which methods can a Van object use?
    options:
      - getRegistration()
      - addMiles()
      - getLoadSpace()
      - getSeats()
    answer: [getRegistration(), addMiles(), getLoadSpace()]
    explain: Inherited methods from Vehicle, plus Van's own. Not Car's.
  - id: car-attributes
    ask: Which attributes does a Car object have?
    options: [registration, mileage, seats, loadSpace]
    answer: [registration, mileage, seats]
  - id: private
    ask: Can a method written in the Car class change mileage directly?
    options:
      - No, it's private to Vehicle. Car would use addMiles() instead.
      - Yes, Car inherits it so it can change it.
      - Only if the Car is new.
    answer: No, it's private to Vehicle. Car would use addMiles() instead.
  - id: protected
    ask: Can a method written in the Van class use registration directly?
    options:
      - Yes, protected attributes can be used by subclasses.
      - No, only Vehicle can use it.
      - No, only public attributes are inherited.
    answer: Yes, protected attributes can be used by subclasses.
  - id: return-type
    ask: What does getLoadSpace() give back?
    options: [A Real number, Nothing, A String]
    answer: A Real number
---
A garage's system has this class diagram:

```text
┌──────────────────────────────┐
│ Vehicle                      │
├──────────────────────────────┤
│ # registration : String      │
│ - mileage : Integer          │
├──────────────────────────────┤
│ + getRegistration() : String │
│ + addMiles(miles : Integer)  │
└──────────────────────────────┘
   △
   │   ┌────────────────────────┐
   ├───┤ Car                    │
   │   ├────────────────────────┤
   │   │ - seats : Integer      │
   │   ├────────────────────────┤
   │   │ + getSeats() : Integer │
   │   └────────────────────────┘
   │   ┌────────────────────────┐
   └───┤ Van                    │
       ├────────────────────────┤
       │ - loadSpace : Real     │
       ├────────────────────────┤
       │ + getLoadSpace() : Real│
       └────────────────────────┘
```

The triangle points from Car and Van up to Vehicle. Answer the questions. The 2019 and 2022 papers asked this kind of question.
