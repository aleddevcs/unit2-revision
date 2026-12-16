# should fail: shows-price


def ticket_price(age):
    if age < 16:
        price = 5
    elif age >= 65:
        price = 4
    else:
        price = 8
    return price


age = int(input("Age: "))
prnt("Ticket price: £" + str(ticket_price(age)))
