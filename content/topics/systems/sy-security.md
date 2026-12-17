---
id: sy-security
title: "Backup, security, integrity and modes of operation"
section: A
type: choice
skill: systems
stage: learn
marks: 6
items:
  - id: access
    ask: Receptionists can see patients' bills but can't change them. This is…
    options: [Levels of access (access rights), Encryption, A backup]
    answer: Levels of access (access rights)
  - id: gfs
    ask: What is grandfather-father-son?
    options:
      - Keeping three generations of backup, so data can be rolled back
      - Three people who must each enter a password
      - Copying data to three different computers at once
    answer: Keeping three generations of backup, so data can be rolled back
  - id: offsite
    ask: Why keep a backup away from the office?
    options:
      - So a fire or theft at the office doesn't destroy the backup too
      - So it's quicker to restore
      - So staff can't see it
    answer: So a fire or theft at the office doesn't destroy the backup too
  - id: encryption
    ask: What does encryption do?
    options:
      - Makes data unreadable without the key, so stolen data is useless
      - Stops data being deleted
      - Checks data is sensible
    answer: Makes data unreadable without the key, so stolen data is useless
  - id: integrity
    ask: Which protects data integrity (that data is correct and sensible) rather than security?
    options: [Validation, Passwords, Encryption]
    answer: Validation
  - id: mode
    ask: An online booking system must stop two people booking the last room. Which mode of operation?
    options: [Real-time transaction processing, Batch processing]
    answer: Real-time transaction processing
    explain: Batch processing saves jobs up to run later, with no interaction, so both bookings could go through.
---
Discussion questions ask how a business should keep its data safe. Know the difference:

- **Security** keeps data from people who shouldn't have it: passwords, **levels of access**, encryption, antivirus, firewalls, procedures like locking screens.
- **Integrity** keeps data correct: **validation**, verification, write-protection, and **backups**.

**Backups:** a backup policy says how often backups are made, to what (cloud, external hard disk, tape) and where they're kept. Keep them **off site**. The **grandfather-father-son** system keeps three generations, so data can be rolled back to an older version.

**Modes of operation:** **batch processing** saves jobs up and runs them later with no user interaction (e.g. payroll overnight). **Real-time transaction processing** deals with each transaction straight away, so it suits bookings and sales.
