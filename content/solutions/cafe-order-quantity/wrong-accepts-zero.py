# should fail: rejects-out-of-range
# College cafe orders
# get_quantity() should keep asking until the quantity is a whole number from 1 to 20.
# Fill in the gap marked with ... and don't change the other lines.


def get_quantity():
    valid = False
    while valid == False:
        quantity = input("Quantity (1-20): ")
        if not quantity.isdigit():
            print("Please type a whole number, like 3.")
        elif int(quantity) < 0:
            print("The quantity must be at least 1.")
        elif int(quantity) > 20:
            print("The most you can order is 20.")
        else:
            valid = True
    return int(quantity)


# Main program
item = input("Item: ")
quantity = get_quantity()
print("Order:", quantity, "x", item)
