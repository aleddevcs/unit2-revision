---
id: karate-erd
title: "Karate club: entity relationship diagram"
section: A
type: written
skill: erd
stage: exam
marks: 6
paper: 2019
source:
  text: Based on WJEC Eduqas AS Unit 2, Summer 2019, Section A Q1
  url: https://www.eduqas.co.uk/qualifications/computer-science-asa-level/
format: text
---
**The scenario.** A karate club runs training sessions for different ages and abilities. It employs several instructors, and keeps all its records on paper. It wants a computer system to store details of its instructors, the groups they teach, and the pupils in each group.

An instructor can be in charge of many groups, and a group has many pupils. A pupil is in one group at a time, and each group has one instructor in charge.

The system must be able to:

- store details of instructors, groups and pupils,
- work out pupils' grades from their test results,
- take electronic payments for sessions in the future,
- do simple calculations, such as the total price of several sessions.

The club plans to use three tables: **Instructor**, **Group** and **Pupil**.

**Question 1.** Create an entity relationship diagram for the club.

Write it as text: list each table with its fields (mark the primary key and any foreign key), then the relationships, like `Team 1 — M Player`.
