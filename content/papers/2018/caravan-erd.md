---
id: caravan-erd
title: "Caravan park: complete the ERD"
section: A
type: written
skill: erd
stage: exam
marks: 6
paper: 2018
source:
  text: Based on WJEC Eduqas AS Unit 2, Summer 2018, Section A Q1
  url: https://www.eduqas.co.uk/qualifications/computer-science-asa-level/
format: text
---
**The scenario.** A caravan park in a coastal national park rents out luxury holiday caravans. It wants a new computer booking system, which staff will use to book particular caravans and work out the charges at the end of each holiday.

The system must:

- store and search customers' details,
- store and search caravans' details and when they're available,
- let different members of staff see and change different data,
- do simple calculations, such as the cost of WiFi, or extra charges for gas used on long stays.

The park has started an ERD:

| Customer | Booking | Caravan |
| --- | --- | --- |
| … | … | CaravanID |
| | | Plot |
| | | Size |
| | | Quality |
| | | AvailableDates |
| | | CostPerNight |

**Question 1.** Complete the park's entity relationship diagram. Add the key fields, example fields for Customer and Booking, the foreign keys, and the relationships.

Write it as text: list each table with its fields (mark the primary key and any foreign key), then the relationships, like `Team 1 — M Player`.
