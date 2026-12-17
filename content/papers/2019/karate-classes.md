---
id: karate-classes
title: "Karate club: read a class diagram"
section: A
type: choice
skill: classes
stage: exam
marks: 6
paper: 2019
source:
  text: Based on WJEC Eduqas AS Unit 2, Summer 2019, Section A Q5
  url: https://www.eduqas.co.uk/qualifications/computer-science-asa-level/
items:
  - id: subclass
    ask: Which of these is a subclass?
    options: [Payment, Refund, r1]
    answer: Refund
  - id: superclass
    ask: Which is the superclass?
    options: [Payment, Refund, Charge]
    answer: Payment
    explain: Refund and Charge both inherit from Payment.
  - id: methods
    ask: An object r1 is made from the class Refund. Which methods does r1 have?
    options: [getCardNumber(), getPaymentID(), setAmount(), setReason(), setFee()]
    answer: [getCardNumber(), getPaymentID(), setAmount(), setReason()]
    explain: It has Refund's own methods, and inherits Payment's. setFee() belongs to Charge, a different subclass.
  - id: attributes
    ask: Which attributes can be used inside r1?
    options: [cardNumber, paymentID, amount, reason, fee]
    answer: [cardNumber, paymentID, amount, reason]
    explain: cardNumber is protected (#), so a subclass can use it. fee belongs to Charge.
---
**Question 5.** The club has been given this class diagram for taking payments.

```text
          ┌─────────────────────────────┐
          │ Payment                     │
          ├─────────────────────────────┤
          │ #cardNumber : String        │
          │ +paymentID : Integer        │
          ├─────────────────────────────┤
          │ +getCardNumber() : String   │
          │ +getPaymentID() : Integer   │
          └─────────────────────────────┘
                 △              △
                 │              │
┌────────────────────────┐  ┌─────────────────┐
│ Refund                 │  │ Charge          │
├────────────────────────┤  ├─────────────────┤
│ -amount : Real         │  │ -fee : Real     │
│ -reason : String       │  ├─────────────────┤
├────────────────────────┤  │ +setFee(Real)   │
│ +setAmount(Real)       │  └─────────────────┘
│ +setReason(String)     │
└────────────────────────┘
```

Answer the questions about it. (Choose all that apply for the last two.)
