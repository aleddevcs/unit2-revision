---
id: plumber-erd
title: "Plumbers: complete the ERD"
section: A
type: written
skill: erd
stage: exam
marks: 6
paper: 2017
source:
  text: Based on WJEC Eduqas AS Unit 2, Summer 2017, Section A Q1
  url: https://www.eduqas.co.uk/qualifications/computer-science-asa-level/
format: text
---
**The scenario.** A plumbing firm on the west Wales coast wants to send the best plumber for each job, and wants a computer system for booking jobs. Clients will get prices and time estimates online, or from a member of staff who uses the system for them.

The system will store details of clients and of each plumber, including their call-out charge and hourly rate. Clients book a job with a particular plumber, chosen for their expertise. The system must:

- store and search clients' details,
- store plumbers' details and search them in different ways: every drainage specialist, every plumber qualified for gas heating, by call-out charge, by hourly rate, by years of experience, or by name,
- work out an estimated price for a job.

The firm has started an ERD:

| Clients | Job Bookings | Plumbers |
| --- | --- | --- |
| ClientID | JobID | PlumberID |
| … | … | … |

**Question 1.** Complete the firm's entity relationship diagram. Add example fields to every table, the foreign keys, and the relationships.

Write it as text: list each table with its fields (mark the primary key and any foreign key), then the relationships, like `Team 1 — M Player`.
