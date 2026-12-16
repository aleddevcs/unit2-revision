# should fail: prices-right


def ticket_price(age):
    if age < 16:
        price = 5
    elif age >= 65:
        price = 4
    else:
        pass
    price = 8
    return price


age = int(input("Age: "))
print("Ticket price: £" + str(ticket_price(age)))
