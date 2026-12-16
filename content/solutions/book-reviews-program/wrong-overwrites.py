# should fail: saves-review
REVIEWS_FILE = "reviews.txt"


def get_title():
    valid = False
    while valid == False:
        title = input("Book title (1 to 30 characters): ")
        if len(title) == 0:
            print("Type the book's title.")
        elif len(title) > 30:
            print("The title can't be more than 30 characters.")
        else:
            valid = True
    return title


def get_author():
    valid = False
    while valid == False:
        author = input("Author (1 to 25 characters): ")
        if len(author) == 0:
            print("Type the author's name.")
        elif len(author) > 25:
            print("The author can't be more than 25 characters.")
        else:
            valid = True
    return author


def get_rating():
    valid = False
    while valid == False:
        rating = input("Rating (1 to 5): ")
        if not rating.isdigit():
            print("Type a whole number for the rating.")
        elif int(rating) < 1 or int(rating) > 5:
            print("The rating must be from 1 to 5.")
        else:
            valid = True
    return int(rating)


def save_review(title, author, rating):
    with open(REVIEWS_FILE, "w") as reviews:
        reviews.write(title + "," + author + "," + str(rating) + "\n")
    print("Your review of", title, "has been saved.")


def show_reviews():
    print()
    print("All reviews")
    with open(REVIEWS_FILE, "r") as reviews:
        for line in reviews:
            fields = line.strip().split(",")
            print(fields[0], "by", fields[1], "-", fields[2], "out of 5")


title = get_title()
author = get_author()
rating = get_rating()
save_review(title, author, rating)
show_reviews()
