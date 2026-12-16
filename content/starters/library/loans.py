# Library loans
# Each line of loans.txt is one loan: book ID, title, borrower's cypher.
# find_book() has two gaps, and count_loans() needs writing. Each gap is marked with ...

LOANS_FILE = "loans.txt"


def find_book(book_id):
    with open(LOANS_FILE, "r") as loans:
        for line in loans:
            fields = line.strip().split(",")
            ...  # If this line is for book_id, return the book's title
    ...  # The book wasn't in the file: return "Not found"


def count_loans(cypher):
    ...  # Return how many books the borrower with this cypher has


book_id = input("Book ID: ")
print("Title:", find_book(book_id))
cypher = input("Borrower's cypher: ")
print("Books on loan:", count_loans(cypher))
