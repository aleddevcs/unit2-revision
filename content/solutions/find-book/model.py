# Library loans
# Each line of loans.txt is one loan: book ID, title, borrower's cypher.
# find_book() has two gaps, and count_loans() needs writing. Each gap is marked with ...

LOANS_FILE = "loans.txt"


def find_book(book_id):
    with open(LOANS_FILE, "r") as loans:
        for line in loans:
            fields = line.strip().split(",")
            if fields[0] == book_id:
                return fields[1]
    return "Not found"


def count_loans(cypher):
    count = 0
    with open(LOANS_FILE, "r") as loans:
        for line in loans:
            fields = line.strip().split(",")
            if fields[2] == cypher:
                count = count + 1
    return count


book_id = input("Book ID: ")
print("Title:", find_book(book_id))
cypher = input("Borrower's cypher: ")
print("Books on loan:", count_loans(cypher))
