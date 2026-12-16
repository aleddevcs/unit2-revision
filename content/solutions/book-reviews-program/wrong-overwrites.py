# should fail: saves-review
def add_review():
    valid = False
    while valid == False:
        title = input("Title (1-30 characters): ")
        if title == "":
            print("Title cannot be empty.")
        elif len(title) > 30:
            print("Title must be no more than 30 characters.")
        else:
            valid = True

    valid = False
    while valid == False:
        author = input("Author (1-25 characters): ")
        if author == "":
            print("Author cannot be empty.")
        elif len(author) > 25:
            print("Author must be no more than 25 characters.")
        else:
            valid = True

    valid = False
    while valid == False:
        rating = input("Rating (1-5): ")
        if not rating.isdigit():
            print("Rating must be a whole number.")
        elif int(rating) < 1 or int(rating) > 5:
            print("Rating must be between 1 and 5.")
        else:
            valid = True

    record = title.ljust(30) + author.ljust(25) + rating.ljust(1) + "\n"

    with open("reviews.txt", "w") as file:
        file.write(record)

    print("Review saved successfully.")


def show_reviews():
    try:
        with open("reviews.txt", "r") as file:
            for line in file:
                print(line[0:30].strip(), "by", line[30:55].strip(), "-", line[55:56].strip(), "out of 5")
    except FileNotFoundError:
        print("No reviews file exists yet.")


def main():
    option = ""

    while option != "3":
        print("\nBook Club Reviews")
        print("1. Add Review")
        print("2. Show Reviews")
        print("3. Exit")

        option = input("Choose option: ")

        if option == "1":
            add_review()
        elif option == "2":
            show_reviews()
        elif option == "3":
            print("System closed.")
        else:
            print("Invalid option.")


main()
