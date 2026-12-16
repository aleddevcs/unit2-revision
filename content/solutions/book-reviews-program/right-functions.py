# Another correct answer: a get_ function per detail, organised differently and worded differently.
REVIEWS_FILE = "reviews.txt"


def get_text(prompt, longest):
    valid = False
    while valid == False:
        text = input(prompt)
        if len(text) < 1 or len(text) > longest:
            print("Please type 1 to", longest, "characters.")
        else:
            valid = True
    return text


def get_rating():
    valid = False
    while valid == False:
        rating = input("Rating out of 5: ")
        if len(rating) == 1 and rating in "12345":
            valid = True
        else:
            print("Please type a whole number from 1 to 5.")
    return rating


def save_review(title, author, rating):
    with open(REVIEWS_FILE, "a") as f:
        f.write(title.ljust(30) + author.ljust(25) + rating + "\n")
    print("Thanks, your review has been saved.")


def show_reviews():
    with open(REVIEWS_FILE, "r") as f:
        for line in f:
            print(f"{line[0:30].strip()} ({line[30:55].strip()}): {line[55:56]}/5")


choice = ""
while choice != "3":
    choice = input("1 = add a review, 2 = show reviews, 3 = exit: ")
    if choice == "1":
        title = get_text("Book title: ", 30)
        author = get_text("Author: ", 25)
        save_review(title, author, get_rating())
    elif choice == "2":
        show_reviews()
    elif choice != "3":
        print("That's not a valid choice.")
