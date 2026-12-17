---
id: travel-data-tables
title: "Travel agency: data structure tables"
section: A
type: written
skill: data-structures
stage: exam
marks: 10
paper: 2016
source:
  text: Based on WJEC Eduqas AS Unit 2, Summer 2016, Section A Q1
  url: https://www.eduqas.co.uk/qualifications/computer-science-asa-level/
format: table
columns: [Table, Field name, Key field?, Data type, Length, Validation]
rows: 10
---
**The scenario.** A new travel agency in a mid-Wales town sells many kinds of holiday: all-inclusive, luxury, family, beach, ski and cruise. Customers will be able to book at a touch-screen kiosk in the shop, or by asking a member of staff, who looks up the holidays for them.

The new system will store details of customers, the holidays on offer, and each customer's bookings. It must:

- store and search customers' details,
- store holidays and search them by what customers want (for example every ski holiday, or every 5-star holiday),
- store each customer's bookings.

The agency has started an ERD:

| Customers | Bookings | Holidays |
| --- | --- | --- |
| CustomerID | BookingID | HolidayID |
| … | BookingDate | … |
| … | BookingTime | … |
| | … | |

**Question 1.** Create **two** data structure tables, one to store customers' details and one to store holiday details.

Add a row for each field and say which table it's in.
